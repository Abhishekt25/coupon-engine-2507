import { CouponModel } from "../types";
import { CartItem } from "../validators/coupon.validator";

export interface RuleContext {
  coupon: CouponModel;
  userId: string;
  items: CartItem[];
  cartTotal: number;
  userUsageCount: number;
}

export interface RuleResult {
  passed: boolean;
  reason?: string;
}

export interface CouponRule {
  name: string;
  validate(ctx: RuleContext): RuleResult;
}

export class ActiveStatusRule implements CouponRule {
  name = "ActiveStatusRule";
  validate(ctx: RuleContext): RuleResult {
    if (!ctx.coupon.isActive) return { passed: false, reason: "Coupon is no longer active" };
    return { passed: true };
  }
}

export class ExpiryRule implements CouponRule {
  name = "ExpiryRule";
  validate(ctx: RuleContext): RuleResult {
    if (!ctx.coupon.expiryDate) return { passed: true };
    const now = new Date();
    if (now > ctx.coupon.expiryDate) {
      const formatted = ctx.coupon.expiryDate.toISOString().split("T")[0];
      return { passed: false, reason: `Coupon expired on ${formatted}` };
    }
    return { passed: true };
  }
}

export class MinCartValueRule implements CouponRule {
  name = "MinCartValueRule";
  validate(ctx: RuleContext): RuleResult {
    if (!ctx.coupon.minCartValue) return { passed: true };
    if (ctx.cartTotal < ctx.coupon.minCartValue) {
      return {
        passed: false,
        reason: `Minimum cart value of \u20b9${ctx.coupon.minCartValue.toLocaleString()} not met (your cart: \u20b9${ctx.cartTotal.toLocaleString()})`,
      };
    }
    return { passed: true };
  }
}

export class TotalUsageLimitRule implements CouponRule {
  name = "TotalUsageLimitRule";
  validate(ctx: RuleContext): RuleResult {
    if (!ctx.coupon.totalUsageLimit) return { passed: true };
    if (ctx.coupon.totalUsed >= ctx.coupon.totalUsageLimit) {
      return { passed: false, reason: `Coupon usage limit of ${ctx.coupon.totalUsageLimit} has been exhausted` };
    }
    return { passed: true };
  }
}

export class PerUserUsageLimitRule implements CouponRule {
  name = "PerUserUsageLimitRule";
  validate(ctx: RuleContext): RuleResult {
    if (!ctx.coupon.perUserUsageLimit) return { passed: true };
    if (ctx.userUsageCount >= ctx.coupon.perUserUsageLimit) {
      return {
        passed: false,
        reason: `You have already used this coupon ${ctx.userUsageCount} time(s). Limit is ${ctx.coupon.perUserUsageLimit} per user`,
      };
    }
    return { passed: true };
  }
}

export class AllowedCategoriesRule implements CouponRule {
  name = "AllowedCategoriesRule";
  validate(ctx: RuleContext): RuleResult {
    const { allowedCategories } = ctx.coupon;
    if (!allowedCategories || allowedCategories.length === 0) return { passed: true };
    const cartCategories = new Set(ctx.items.map((item) => item.category.toLowerCase()));
    const allowed = new Set(allowedCategories.map((c) => c.toLowerCase()));
    const hasEligibleItem = [...cartCategories].some((cat) => allowed.has(cat));
    if (!hasEligibleItem) {
      return {
        passed: false,
        reason: `Coupon is only applicable for: ${allowedCategories.join(", ")}. No eligible items found in your cart`,
      };
    }
    return { passed: true };
  }
}

export function calculateDiscount(coupon: CouponModel, items: CartItem[]): number {
  const { discountType, discountValue, maxDiscount, allowedCategories } = coupon;
  let eligibleTotal: number;
  if (allowedCategories && allowedCategories.length > 0) {
    const allowed = new Set(allowedCategories.map((c) => c.toLowerCase()));
    eligibleTotal = items
      .filter((item) => allowed.has(item.category.toLowerCase()))
      .reduce((sum, item) => sum + item.price * item.qty, 0);
  } else {
    eligibleTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }
  let discount: number;
  if (discountType === "flat") {
    discount = discountValue;
  } else {
    discount = (eligibleTotal * discountValue) / 100;
    if (maxDiscount && discount > maxDiscount) discount = maxDiscount;
  }
  return Math.min(discount, eligibleTotal);
}

export class CouponRuleEngine {
  private rules: CouponRule[];
  constructor(rules: CouponRule[]) { this.rules = rules; }

  validate(ctx: RuleContext): { passed: boolean; reason?: string } {
    for (const rule of this.rules) {
      const result = rule.validate(ctx);
      if (!result.passed) return { passed: false, reason: result.reason };
    }
    return { passed: true };
  }

  static createDefault(): CouponRuleEngine {
    return new CouponRuleEngine([
      new ActiveStatusRule(),
      new ExpiryRule(),
      new MinCartValueRule(),
      new TotalUsageLimitRule(),
      new PerUserUsageLimitRule(),
      new AllowedCategoriesRule(),
    ]);
  }
}
