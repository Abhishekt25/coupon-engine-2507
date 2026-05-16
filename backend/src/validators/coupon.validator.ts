import { z } from "zod";

export const CreateCouponSchema = z.object({
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(20, "Code must be at most 20 characters")
    .regex(/^[A-Z0-9_-]+$/, "Code must be uppercase alphanumeric with _ or -"),
  discountType: z.enum(["flat", "percentage"], {
    errorMap: () => ({ message: 'discountType must be "flat" or "percentage"' }),
  }),
  discountValue: z
    .number()
    .positive("discountValue must be positive")
    .max(100, "Percentage discount cannot exceed 100%")
    .or(z.number().positive("discountValue must be positive")),
  maxDiscount: z.number().positive("maxDiscount must be positive").optional(),
  minCartValue: z.number().positive("minCartValue must be positive").optional(),
  expiryDate: z.string().datetime("expiryDate must be a valid ISO 8601 datetime").optional(),
  totalUsageLimit: z
    .number()
    .int("totalUsageLimit must be an integer")
    .positive("totalUsageLimit must be positive")
    .optional(),
  perUserUsageLimit: z
    .number()
    .int("perUserUsageLimit must be an integer")
    .positive("perUserUsageLimit must be positive")
    .optional(),
  allowedCategories: z.array(z.string().min(1)).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

export const CartItemSchema = z.object({
  productId: z.string().min(1, "productId is required"),
  category: z.string().min(1, "category is required"),
  price: z.number().positive("price must be positive"),
  qty: z.number().int("qty must be an integer").positive("qty must be positive"),
});

export const ValidateCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  userId: z.string().min(1, "userId is required"),
  items: z.array(CartItemSchema).min(1, "Cart must have at least one item"),
});

export type CreateCouponInput = z.infer<typeof CreateCouponSchema>;
export type ValidateCouponInput = z.infer<typeof ValidateCouponSchema>;
export type CartItem = z.infer<typeof CartItemSchema>;
