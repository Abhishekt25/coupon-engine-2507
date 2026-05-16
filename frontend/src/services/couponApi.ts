import axios from "axios";
import {
  Coupon,
  CreateCouponInput,
  ValidateCouponInput,
  ValidateResult,
  PaginatedResponse,
} from "../types";

const api = axios.create({
 baseURL: `${import.meta.env.VITE_API_URL}/coupons`,
  headers: { "Content-Type": "application/json" },
});

// ─── Coupon CRUD ──────────────────────────────────────────────────────────────
export const couponApi = {
  create: async (data: CreateCouponInput): Promise<Coupon> => {
    const res = await api.post("/", data);
    return res.data.data;
  },

  list: async (page = 1, limit = 10): Promise<PaginatedResponse<Coupon>> => {
    const res = await api.get("/", { params: { page, limit } });
    return res.data.data;
  },

  getById: async (id: string): Promise<Coupon> => {
    const res = await api.get(`/${id}`);
    return res.data.data;
  },

  toggle: async (id: string): Promise<Coupon> => {
    const res = await api.patch(`/${id}/toggle`);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/${id}`);
  },

  validate: async (data: ValidateCouponInput): Promise<ValidateResult> => {
    const res = await api.post("/validate", data);
    return res.data;
  },

  redeem: async (data: ValidateCouponInput): Promise<ValidateResult> => {
    const res = await api.post("/redeem", data);
    return res.data;
  },
};

export default api;
