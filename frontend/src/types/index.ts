export type DiscountType = "flat" | "percentage";

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscount: number | null;
  minCartValue: number | null;
  expiryDate: string | null;
  totalUsageLimit: number | null;
  perUserUsageLimit: number | null;
  allowedCategories: string[];
  isActive: boolean;
  totalUsed: number;
  createdAt: string;
  updatedAt: string;
  _count?: { usages: number };
}

export interface CreateCouponInput {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscount?: number;
  minCartValue?: number;
  expiryDate?: string;
  totalUsageLimit?: number;
  perUserUsageLimit?: number;
  allowedCategories?: string[];
  isActive?: boolean;
}

export interface CartItem {
  productId: string;
  category: string;
  price: number;
  qty: number;
}

export interface ValidateCouponInput {
  code: string;
  userId: string;
  items: CartItem[];
}

export interface ValidateResult {
  valid: boolean;
  discountAmount: number;
  finalCartTotal: number;
  message: string;
  coupon?: {
    code: string;
    discountType: DiscountType;
    discountValue: number;
    maxDiscount: number | null;
  };
}

export interface PaginatedResponse<T> {
  coupons: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
