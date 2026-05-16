// Local type definitions that mirror Prisma-generated types
// These allow the project to compile without a live DB connection for type generation

export type DiscountType = "flat" | "percentage";

export interface CouponModel {
  id: string;
  code: string;
  discountType: DiscountType;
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
}
