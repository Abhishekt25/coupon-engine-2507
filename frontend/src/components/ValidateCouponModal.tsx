import { useState, useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, ShoppingCart, CheckCircle2, XCircle, Zap } from "lucide-react";
import { couponApi } from "../services/couponApi";
import { ValidateResult } from "../types";
import { Field, Input, Modal, Alert } from "./ui";

const schema = z.object({
  code: z.string().min(1, "Coupon code required"),
  userId: z.string().min(1, "User ID required"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, "Product ID required"),
        category: z.string().min(1, "Category required"),
        price: z.coerce.number().positive("Price must be positive"),
        qty: z.coerce.number().int().positive("Qty must be ≥ 1"),
      })
    )
    .min(1, "Add at least one item"),
});

type FormValues = z.infer<typeof schema>;

const DEFAULT_VALUES: FormValues = {
  code: "",
  userId: "u_123",
  items: [{ productId: "p_1", category: "phone", price: 500, qty: 1 }],
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ValidateCouponModal({ open, onClose }: Props) {
  const [result, setResult] = useState<ValidateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"validate" | "redeem">("validate");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  // Reset form with fresh values every time modal opens
  useEffect(() => {
    if (open) {
      reset(DEFAULT_VALUES);
      setResult(null);
      setMode("validate");
    }
  }, [open, reset]);

  const onSubmit = async (data: FormValues) => {
    console.log("Submitting data:", JSON.stringify(data, null, 2));
    setLoading(true);
    setResult(null);
    try {
      const fn = mode === "redeem" ? couponApi.redeem : couponApi.validate;
      const res = await fn(data);
      setResult(res);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Request failed";
      setResult({ valid: false, discountAmount: 0, finalCartTotal: 0, message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset(DEFAULT_VALUES);
    setResult(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Validate / Redeem Coupon" width="640px">
  <form key={String(open)} onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-5">

        {/* Mode Toggle */}
        <div
          className="flex gap-1 p-1 rounded-lg"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          {(["validate", "redeem"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setResult(null); }}
              className="flex-1 py-2 rounded-md text-sm font-medium transition-all"
              style={{
                background: mode === m ? "var(--surface-3)" : "transparent",
                color: mode === m ? "var(--text)" : "var(--text-muted)",
                border: mode === m ? "1px solid var(--border-light)" : "1px solid transparent",
              }}
            >
              {m === "validate" ? "🔍 Validate" : "⚡ Redeem"}
            </button>
          ))}
        </div>

        {mode === "redeem" && (
          <Alert
            type="info"
            message="Redeem mode will consume the coupon usage"
            subtext="This records a real redemption — increments usage counters and per-user usage."
          />
        )}

        {/* Coupon Code + User ID */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Coupon Code" error={errors.code?.message} required>
            <Controller
              control={control}
              name="code"
              render={({ field }) => (
                <Input
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                  placeholder="WELCOME55"
                  error={!!errors.code}
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                />
              )}
            />
          </Field>
          <Field label="User ID" error={errors.userId?.message} required>
            <Input
              {...register("userId")}
              placeholder="u_123"
              error={!!errors.userId}
            />
          </Field>
        </div>

        {/* Cart Items */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="section-label flex items-center gap-1.5">
              <ShoppingCart size={11} /> Cart Items
            </label>
            <button
              type="button"
              className="btn-ghost"
              style={{ fontSize: 12, padding: "5px 10px" }}
              onClick={() =>
                append({ productId: `p_${fields.length + 1}`, category: "phone", price: 500, qty: 1 })
              }
            >
              <Plus size={12} /> Add Item
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {fields.map((field, idx) => (
              <div
                key={field.id}
                className="rounded-lg p-3 flex flex-col gap-2"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: "var(--text-dim)" }}>
                    Item {idx + 1}
                  </span>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className="btn-ghost"
                      style={{ padding: "3px 7px" }}
                    >
                      <Trash2 size={11} style={{ color: "var(--red)" }} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Product ID</p>
                    <Input
                      {...register(`items.${idx}.productId`)}
                      placeholder="p_1"
                      error={!!errors.items?.[idx]?.productId}
                      style={{ fontSize: 12, padding: "7px 10px" }}
                    />
                    {errors.items?.[idx]?.productId && (
                      <p className="text-xs mt-0.5" style={{ color: "var(--red)" }}>
                        {errors.items[idx]?.productId?.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Category</p>
                    <Input
                      {...register(`items.${idx}.category`)}
                      placeholder="phone"
                      error={!!errors.items?.[idx]?.category}
                      style={{ fontSize: 12, padding: "7px 10px" }}
                    />
                    {errors.items?.[idx]?.category && (
                      <p className="text-xs mt-0.5" style={{ color: "var(--red)" }}>
                        {errors.items[idx]?.category?.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Price (₹)</p>
                    <Input
                      {...register(`items.${idx}.price`)}
                      type="number"
                      placeholder="500"
                      error={!!errors.items?.[idx]?.price}
                      style={{ fontSize: 12, padding: "7px 10px" }}
                    />
                    {errors.items?.[idx]?.price && (
                      <p className="text-xs mt-0.5" style={{ color: "var(--red)" }}>
                        {errors.items[idx]?.price?.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Qty</p>
                    <Input
                      {...register(`items.${idx}.qty`)}
                      type="number"
                      placeholder="1"
                      error={!!errors.items?.[idx]?.qty}
                      style={{ fontSize: 12, padding: "7px 10px" }}
                    />
                    {errors.items?.[idx]?.qty && (
                      <p className="text-xs mt-0.5" style={{ color: "var(--red)" }}>
                        {errors.items[idx]?.qty?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Result */}
        {result && (
          <div
            className="rounded-xl p-4 flex flex-col gap-3"
            style={{
              background: result.valid ? "var(--green-dim)" : "var(--red-dim)",
              border: `1px solid ${result.valid ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
            }}
          >
            <div className="flex items-center gap-2">
              {result.valid
                ? <CheckCircle2 size={16} style={{ color: "var(--green)" }} />
                : <XCircle size={16} style={{ color: "var(--red)" }} />}
              <p className="font-semibold text-sm" style={{ color: result.valid ? "var(--green)" : "var(--red)" }}>
                {result.message}
              </p>
            </div>
            {result.valid && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg p-3" style={{ background: "rgba(0,0,0,0.2)" }}>
                  <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>Discount Applied</p>
                  <p className="text-lg font-bold" style={{ color: "var(--green)" }}>
                    − ₹{result.discountAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="rounded-lg p-3" style={{ background: "rgba(0,0,0,0.2)" }}>
                  <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>Final Total</p>
                  <p className="text-lg font-bold" style={{ color: "var(--text)" }}>
                    ₹{result.finalCartTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div
          className="flex gap-3 justify-end"
          style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}
        >
          <button type="button" className="btn-ghost" onClick={handleClose}>
            Close
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? <span className="spinner" />
              : mode === "validate"
              ? <CheckCircle2 size={15} />
              : <Zap size={15} />}
            {loading ? "Processing..." : mode === "validate" ? "Validate" : "Redeem"}
          </button>
        </div>

      </form>
    </Modal>
  );
}