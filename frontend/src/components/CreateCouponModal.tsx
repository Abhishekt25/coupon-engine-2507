import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { couponApi } from "../services/couponApi";
import { Field, Input, Select, Modal } from "./ui";

const schema = z
  .object({
    code: z.string().min(3).max(20).regex(/^[A-Z0-9_-]+$/, "Uppercase letters, numbers, _ or - only"),
    discountType: z.enum(["flat", "percentage"]),
    discountValue: z.coerce.number().positive("Must be positive"),
    maxDiscount: z.coerce.number().positive().optional().or(z.literal("")),
    minCartValue: z.coerce.number().positive().optional().or(z.literal("")),
    expiryDate: z.string().optional().or(z.literal("")),
    totalUsageLimit: z.coerce.number().int().positive().optional().or(z.literal("")),
    perUserUsageLimit: z.coerce.number().int().positive().optional().or(z.literal("")),
  })
  .refine(
    (d) => {
      if (d.discountType === "percentage" && d.discountValue > 100) return false;
      return true;
    },
    { message: "Percentage cannot exceed 100", path: ["discountValue"] }
  );

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateCouponModal({ open, onClose, onSuccess }: Props) {
  const [categories, setCategories] = useState<string[]>([]);
  const [catInput, setCatInput] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { discountType: "percentage", discountValue: 10 },
  });

  const discountType = watch("discountType");

  const addCategory = () => {
    const val = catInput.trim().toLowerCase();
    if (val && !categories.includes(val)) {
      setCategories((p) => [...p, val]);
      setCatInput("");
    }
  };

  const removeCategory = (cat: string) => setCategories((p) => p.filter((c) => c !== cat));

  const handleClose = () => {
    reset();
    setCategories([]);
    setCatInput("");
    onClose();
  };

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      await couponApi.create({
        code: data.code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        maxDiscount: data.maxDiscount ? Number(data.maxDiscount) : undefined,
        minCartValue: data.minCartValue ? Number(data.minCartValue) : undefined,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : undefined,
        totalUsageLimit: data.totalUsageLimit ? Number(data.totalUsageLimit) : undefined,
        perUserUsageLimit: data.perUserUsageLimit ? Number(data.perUserUsageLimit) : undefined,
        allowedCategories: categories,
      });
      toast.success("Coupon created!");
      handleClose();
      onSuccess();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to create coupon";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Create New Coupon" width="600px">
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-5">
        {/* Code */}
        <Field label="Coupon Code" error={errors.code?.message} required>
          <Input
            {...register("code")}
            placeholder="e.g. WELCOME10"
            error={!!errors.code}
            style={{ textTransform: "uppercase", fontFamily: "JetBrains Mono, monospace", letterSpacing: "0.08em" }}
            onChange={(e) => {
              e.target.value = e.target.value.toUpperCase();
              register("code").onChange(e);
            }}
          />
        </Field>

        {/* Discount Type + Value */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Discount Type" error={errors.discountType?.message} required>
            <Select {...register("discountType")} error={!!errors.discountType}>
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat (₹)</option>
            </Select>
          </Field>
          <Field
            label={discountType === "flat" ? "Discount Amount (₹)" : "Discount (%)"}
            error={errors.discountValue?.message}
            required
          >
            <Input
              {...register("discountValue")}
              type="number"
              step="0.01"
              placeholder={discountType === "flat" ? "200" : "10"}
              error={!!errors.discountValue}
            />
          </Field>
        </div>

        {/* Max Discount (only for percentage) */}
        {discountType === "percentage" && (
          <Field
            label="Max Discount Cap (₹)"
            error={errors.maxDiscount?.message}
            hint="Leave blank for no cap"
          >
            <Input
              {...register("maxDiscount")}
              type="number"
              step="0.01"
              placeholder="e.g. 500"
              error={!!errors.maxDiscount}
            />
          </Field>
        )}

        {/* Limits row */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Min Cart Value (₹)" error={errors.minCartValue?.message} hint="Optional">
            <Input
              {...register("minCartValue")}
              type="number"
              step="0.01"
              placeholder="e.g. 1000"
              error={!!errors.minCartValue}
            />
          </Field>
          <Field label="Expiry Date" error={errors.expiryDate?.message} hint="Optional">
            <Input
              {...register("expiryDate")}
              type="datetime-local"
              error={!!errors.expiryDate}
            />
          </Field>
        </div>

        {/* Usage limits */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Total Usage Limit" error={errors.totalUsageLimit?.message} hint="Leave blank = unlimited">
            <Input
              {...register("totalUsageLimit")}
              type="number"
              placeholder="e.g. 100"
              error={!!errors.totalUsageLimit}
            />
          </Field>
          <Field label="Per-User Limit" error={errors.perUserUsageLimit?.message} hint="Leave blank = unlimited">
            <Input
              {...register("perUserUsageLimit")}
              type="number"
              placeholder="e.g. 1"
              error={!!errors.perUserUsageLimit}
            />
          </Field>
        </div>

        {/* Categories */}
        <Field
          label="Allowed Categories"
          hint="Leave empty to allow all categories"
        >
          <div className="flex gap-2">
            <Input
              value={catInput}
              onChange={(e) => setCatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCategory(); } }}
              placeholder="e.g. electronics"
            />
            <button
              type="button"
              onClick={addCategory}
              className="btn-ghost flex-shrink-0"
              style={{ padding: "9px 14px" }}
            >
              <Plus size={14} />
            </button>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="badge badge-orange flex items-center gap-1.5"
                >
                  <Tag size={9} />
                  {cat}
                  <button type="button" onClick={() => removeCategory(cat)}>
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </Field>

        {/* Divider */}
        <div style={{ borderTop: "1px solid var(--border)" }} />

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button type="button" className="btn-ghost" onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : <Plus size={15} />}
            {loading ? "Creating..." : "Create Coupon"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
