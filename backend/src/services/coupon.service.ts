import prisma from "../prisma/client";
import { CreateCouponInput, ValidateCouponInput } from "../validators/coupon.validator";
import { CouponRuleEngine, calculateDiscount } from "./rule-engine";
import { CouponModel } from "../types";

const ruleEngine = CouponRuleEngine.createDefault();

export async function createCoupon(data: CreateCouponInput) {
  const existing = await prisma.coupon.findUnique({ where: { code: data.code } });
  if (existing) throw new Error(`Coupon code "${data.code}" already exists`);
  return prisma.coupon.create({
    data: {
      code: data.code,
      discountType: data.discountType,
      discountValue: data.discountValue,
      maxDiscount: data.maxDiscount ?? null,
      minCartValue: data.minCartValue ?? null,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      totalUsageLimit: data.totalUsageLimit ?? null,
      perUserUsageLimit: data.perUserUsageLimit ?? null,
      allowedCategories: data.allowedCategories ?? [],
      isActive: data.isActive ?? true,
    },
  });
}

export async function listCoupons(page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  const [coupons, total] = await Promise.all([
    prisma.coupon.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { usages: true } } },
    }),
    prisma.coupon.count(),
  ]);
  return { coupons, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getCouponById(id: string) {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    include: { _count: { select: { usages: true } } },
  });
  if (!coupon) throw new Error("Coupon not found");
  return coupon;
}

export async function toggleCouponStatus(id: string) {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error("Coupon not found");
  return prisma.coupon.update({ where: { id }, data: { isActive: !coupon.isActive } });
}

export async function deleteCoupon(id: string) {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error("Coupon not found");
  await prisma.coupon.delete({ where: { id } });
  return { message: "Coupon deleted successfully" };
}

export async function validateCoupon(input: ValidateCouponInput) {
  const { code, userId, items } = input;
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const raw = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!raw) {
    return { valid: false, discountAmount: 0, finalCartTotal: cartTotal, message: `Coupon "${code}" does not exist` };
  }

  const coupon: CouponModel = { ...raw, discountType: raw.discountType as "flat" | "percentage" };
  const userUsageCount = await prisma.couponUsage.count({ where: { couponId: coupon.id, userId } });
  const result = ruleEngine.validate({ coupon, userId, items, cartTotal, userUsageCount });

  if (!result.passed) {
    return { valid: false, discountAmount: 0, finalCartTotal: cartTotal, message: result.reason! };
  }

  const discountAmount = Math.round(calculateDiscount(coupon, items) * 100) / 100;
  const finalCartTotal = Math.round((cartTotal - discountAmount) * 100) / 100;
  return { valid: true, discountAmount, finalCartTotal, message: "Coupon applied successfully" };
}

export async function redeemCoupon(input: ValidateCouponInput) {
  const { code, userId, items } = input;
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  try {
 
    const discountAmount = await prisma.$transaction(
      async (tx: any) => {

        // Explicitly select each column by quoted name so keys match CouponModel
        const rows = await tx.$queryRaw<Array<{
          id: string;
          code: string;
          discountType: string;
          discountValue: number;
          maxDiscount: number | null;
          minCartValue: number | null;
          expiryDate: Date | null;
          totalUsageLimit: number | null;
          perUserUsageLimit: number | null;
          allowedCategories: string[];
          isActive: boolean;
          totalUsed: number;
          createdAt: Date;
          updatedAt: Date;
        }>>`
          SELECT
            id,
            code,
            "discountType",
            "discountValue",
            "maxDiscount",
            "minCartValue",
            "expiryDate",
            "totalUsageLimit",
            "perUserUsageLimit",
            "allowedCategories",
            "isActive",
            "totalUsed",
            "createdAt",
            "updatedAt"
          FROM coupons
          WHERE code = ${code.toUpperCase()}
          FOR UPDATE
        `;

        if (!rows[0]) throw new Error(`Coupon "${code}" does not exist`);
        const r = rows[0];

        console.log(`[Redeem] code=${r.code} isActive=${r.isActive} totalUsed=${r.totalUsed}`);

        // Re-check limits inside the lock (race condition protection)
        if (r.totalUsageLimit !== null && r.totalUsed >= r.totalUsageLimit) {
          throw new Error(`Coupon usage limit of ${r.totalUsageLimit} has been exhausted`);
        }

        const userCount = await tx.couponUsage.count({ where: { couponId: r.id, userId } });

        if (r.perUserUsageLimit !== null && userCount >= r.perUserUsageLimit) {
          throw new Error(
            `You have already used this coupon ${userCount} time(s). Limit is ${r.perUserUsageLimit} per user`
          );
        }

        // Build CouponModel with correctly mapped fields
        const coupon: CouponModel = {
          id: r.id,
          code: r.code,
          discountType: r.discountType as "flat" | "percentage",
          discountValue: r.discountValue,
          maxDiscount: r.maxDiscount,
          minCartValue: r.minCartValue,
          expiryDate: r.expiryDate,
          totalUsageLimit: r.totalUsageLimit,
          perUserUsageLimit: r.perUserUsageLimit,
          allowedCategories: r.allowedCategories,
          isActive: r.isActive,
          totalUsed: r.totalUsed,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        };

        // Run full rule engine (active check, expiry, min cart, categories etc.)
        const engineResult = ruleEngine.validate({ coupon, userId, items, cartTotal, userUsageCount: userCount });
        if (!engineResult.passed) throw new Error(engineResult.reason);

        const discount = Math.round(calculateDiscount(coupon, items) * 100) / 100;

        // Atomic: increment totalUsed + create usage record in one step
        await Promise.all([
          tx.coupon.update({ where: { id: r.id }, data: { totalUsed: { increment: 1 } } }),
          tx.couponUsage.create({ data: { couponId: r.id, userId } }),
        ]);

        return discount;
      },
      { isolationLevel: "Serializable" as const, timeout: 10000 }
    );

    return {
      valid: true,
      discountAmount,
      finalCartTotal: Math.round((cartTotal - discountAmount) * 100) / 100,
      message: "Coupon redeemed successfully",
    };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Redemption failed";
    return { valid: false, discountAmount: 0, finalCartTotal: cartTotal, message };
  }
}