import { useState } from "react";
import {
  Tag, Calendar, Users, User, Layers, ToggleLeft, ToggleRight,
  Trash2, ChevronDown, ChevronUp, Percent, DollarSign, ShieldCheck
} from "lucide-react";
import toast from "react-hot-toast";
import { Coupon } from "../types";
import { couponApi } from "../services/couponApi";

interface Props {
  coupon: Coupon;
  onRefresh: () => void;
}

function formatDate(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function isExpired(d: string | null) {
  if (!d) return false;
  return new Date(d) < new Date();
}

function usagePercent(used: number, limit: number | null) {
  if (!limit) return null;
  return Math.min((used / limit) * 100, 100);
}

export default function CouponCard({ coupon, onRefresh }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const expired = isExpired(coupon.expiryDate);
  const pct = usagePercent(coupon.totalUsed, coupon.totalUsageLimit);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const updated = await couponApi.toggle(coupon.id);
      console.log("After toggle:", updated.isActive); // ← add this
      toast.success(`Coupon ${updated.isActive ? "activated" : "deactivated"}`);
      onRefresh(); // this re-fetches the list — must be called
    } catch {
      toast.error("Failed to update status");
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete coupon "${coupon.code}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await couponApi.delete(coupon.id);
      toast.success("Coupon deleted");
      onRefresh();
    } catch {
      toast.error("Failed to delete coupon");
    } finally {
      setDeleting(false);
    }
  };

  const statusBadge = expired
    ? <span className="badge badge-red">Expired</span>
    : coupon.isActive
    ? <span className="badge badge-green">Active</span>
    : <span className="badge badge-yellow">Inactive</span>;

  return (
    <div
      className="card overflow-hidden transition-all duration-200"
      style={{
        borderColor: coupon.isActive && !expired ? "var(--border)" : "var(--border)",
        opacity: (!coupon.isActive || expired) ? 0.75 : 1,
      }}
    >
      {/* Main Row */}
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Code */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: "var(--accent-dim)",
              color: "var(--accent)",
              border: "1px solid var(--accent-border)",
            }}
          >
            <Tag size={15} />
          </div>
          <div className="min-w-0">
            <p
              className="font-semibold mono text-sm truncate"
              style={{ color: "var(--text)", letterSpacing: "0.05em" }}
            >
              {coupon.code}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {coupon.discountType === "flat"
                ? `₹${coupon.discountValue} off`
                : coupon.maxDiscount
                ? `${coupon.discountValue}% off (max ₹${coupon.maxDiscount})`
                : `${coupon.discountValue}% off`}
            </p>
          </div>
        </div>

        {/* Discount Badge */}
        <div className="hidden sm:block">
          <span className={`badge ${coupon.discountType === "percentage" ? "badge-blue" : "badge-orange"}`}>
            {coupon.discountType === "percentage"
              ? <><Percent size={9} />{coupon.discountValue}%</>
              : <><DollarSign size={9} />₹{coupon.discountValue}</>}
          </span>
        </div>

        {/* Expiry */}
        <div className="hidden md:flex items-center gap-1.5" style={{ color: expired ? "var(--red)" : "var(--text-muted)" }}>
          <Calendar size={12} />
          <span className="text-xs">
            {coupon.expiryDate ? formatDate(coupon.expiryDate) : "No expiry"}
          </span>
        </div>

        {/* Usage */}
        <div className="hidden lg:flex flex-col gap-1" style={{ minWidth: 80 }}>
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {coupon.totalUsed}/{coupon.totalUsageLimit ?? "∞"}
            </span>
          </div>
          {pct !== null && (
            <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--surface-3)" }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pct}%`,
                  background: pct >= 90 ? "var(--red)" : pct >= 70 ? "var(--yellow)" : "var(--green)",
                }}
              />
            </div>
          )}
        </div>

        {/* Status */}
        <div className="flex-shrink-0">{statusBadge}</div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleToggle}
            disabled={toggling || expired}
            className="btn-ghost"
            style={{ padding: "6px 10px" }}
            title={coupon.isActive ? "Deactivate" : "Activate"}
          >
            {toggling
              ? <span className="spinner" style={{ width: 14, height: 14, borderTopColor: "var(--accent)" }} />
              : coupon.isActive
              ? <ToggleRight size={16} style={{ color: "var(--green)" }} />
              : <ToggleLeft size={16} />}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-ghost"
            style={{ padding: "6px 10px" }}
            title="Delete"
          >
            {deleting
              ? <span className="spinner" style={{ width: 14, height: 14, borderTopColor: "var(--red)" }} />
              : <Trash2 size={14} style={{ color: "var(--red)" }} />}
          </button>
          <button className="btn-ghost" style={{ padding: "6px 8px" }}>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div
          className="px-5 pb-5 pt-2 grid grid-cols-2 sm:grid-cols-3 gap-4 animate-fade-in"
          style={{ borderTop: "1px solid var(--border)", background: "var(--surface-2)" }}
        >
          <Detail
            icon={<ShieldCheck size={13} />}
            label="Discount"
            value={
              coupon.discountType === "flat"
                ? `₹${coupon.discountValue} flat off`
                : `${coupon.discountValue}%${coupon.maxDiscount ? ` (max ₹${coupon.maxDiscount})` : ""}`
            }
          />
          <Detail
            icon={<DollarSign size={13} />}
            label="Min Cart Value"
            value={coupon.minCartValue ? `₹${coupon.minCartValue.toLocaleString()}` : "None"}
          />
          <Detail
            icon={<Calendar size={13} />}
            label="Expiry"
            value={coupon.expiryDate ? formatDate(coupon.expiryDate)! : "Never"}
            accent={expired ? "var(--red)" : undefined}
          />
          <Detail
            icon={<Users size={13} />}
            label="Total Usage"
            value={`${coupon.totalUsed} / ${coupon.totalUsageLimit ?? "Unlimited"}`}
          />
          <Detail
            icon={<User size={13} />}
            label="Per-User Limit"
            value={coupon.perUserUsageLimit ? `${coupon.perUserUsageLimit} use(s)` : "Unlimited"}
          />
          <Detail
            icon={<Layers size={13} />}
            label="Categories"
            value={coupon.allowedCategories.length > 0 ? coupon.allowedCategories.join(", ") : "All categories"}
          />
        </div>
      )}
    </div>
  );
}

function Detail({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 section-label">
        <span style={{ color: "var(--text-dim)" }}>{icon}</span>
        {label}
      </div>
      <p className="text-sm font-medium" style={{ color: accent || "var(--text)" }}>{value}</p>
    </div>
  );
}
