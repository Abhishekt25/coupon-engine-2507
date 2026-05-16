import { Router } from "express";
import * as CouponController from "../controllers/coupon.controller";

const router = Router();


router.post("/validate", CouponController.validateCoupon);
router.post("/redeem", CouponController.redeemCoupon);

// Coupon CRUD
router.post("/", CouponController.createCoupon);
router.get("/", CouponController.listCoupons);
router.get("/:id", CouponController.getCoupon);
router.patch("/:id/toggle", CouponController.toggleCouponStatus);
router.delete("/:id", CouponController.deleteCoupon);

export default router;