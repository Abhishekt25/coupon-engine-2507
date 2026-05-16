import { Request, Response } from "express";
import { ZodError } from "zod";
import { CreateCouponSchema, ValidateCouponSchema } from "../validators/coupon.validator";
import * as CouponService from "../services/coupon.service";

function handleError(res: Response, err: unknown) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: err.errors.map((e) => ({ field: e.path.join("."), message: e.message })),
    });
  }
  const message = err instanceof Error ? err.message : "An unexpected error occurred";
  return res.status(400).json({ success: false, message });
}

// ─── POST /coupons ─────────────────────────────────────────────────────────────
export async function createCoupon(req: Request, res: Response) {
  try {
    const data = CreateCouponSchema.parse(req.body);
    const coupon = await CouponService.createCoupon(data);
    return res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── GET /coupons ──────────────────────────────────────────────────────────────
export async function listCoupons(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await CouponService.listCoupons(page, limit);
    return res.json({ success: true, data: result });
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── GET /coupons/:id ─────────────────────────────────────────────────────────
export async function getCoupon(req: Request, res: Response) {
  try {
    const coupon = await CouponService.getCouponById(req.params.id);
    return res.json({ success: true, data: coupon });
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── PATCH /coupons/:id/toggle ────────────────────────────────────────────────
export async function toggleCouponStatus(req: Request, res: Response) {
  try {
    const coupon = await CouponService.toggleCouponStatus(req.params.id);
    return res.json({ success: true, data: coupon });
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── DELETE /coupons/:id ──────────────────────────────────────────────────────
export async function deleteCoupon(req: Request, res: Response) {
  try {
    const result = await CouponService.deleteCoupon(req.params.id);
    return res.json({ success: true, ...result });
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── POST /coupons/validate ────────────────────────────────────────────────────
export async function validateCoupon(req: Request, res: Response) {
  try {
    const data = ValidateCouponSchema.parse(req.body);
    const result = await CouponService.validateCoupon(data);
    return res.json(result);
  } catch (err) {
    return handleError(res, err);
  }
}

// ─── POST /coupons/redeem ──────────────────────────────────────────────────────
export async function redeemCoupon(req: Request, res: Response) {
  try {
    const data = ValidateCouponSchema.parse(req.body);
    const result = await CouponService.redeemCoupon(data);
    return res.json(result);
  } catch (err) {
    return handleError(res, err);
  }
}
