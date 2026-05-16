import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.coupon.createMany({
    data: [
      { code: "WELCOME10", discountType: "percentage", discountValue: 10, maxDiscount: 500, minCartValue: 1000, expiryDate: new Date("2026-12-31T23:59:59Z"), totalUsageLimit: 100, perUserUsageLimit: 1, allowedCategories: ["electronics", "books"] },
      { code: "FLAT200", discountType: "flat", discountValue: 200, minCartValue: 500, expiryDate: new Date("2026-06-30T23:59:59Z"), totalUsageLimit: 50, perUserUsageLimit: 2, allowedCategories: [] },
      { code: "SUMMER15", discountType: "percentage", discountValue: 15, maxDiscount: 750, minCartValue: 2000, expiryDate: new Date("2026-08-31T23:59:59Z"), totalUsageLimit: 200, perUserUsageLimit: 1, allowedCategories: ["clothing", "accessories"] },
      { code: "UNLIMITED5", discountType: "percentage", discountValue: 5, allowedCategories: [] },
    ],
  });
  console.log("Seeding complete!");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
