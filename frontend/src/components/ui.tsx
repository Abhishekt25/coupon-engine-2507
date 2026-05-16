import React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

// ─── Field Wrapper ─────────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function Field({ label, error, hint, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1 text-sm font-medium" style={{ color: "var(--text)" }}>
        {label}
        {required && <span style={{ color: "var(--accent)" }}>*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs" style={{ color: "var(--text-dim)" }}>{hint}</p>
      )}
      {error && (
        <p className="text-xs flex items-center gap-1" style={{ color: "var(--red)" }}>
          <AlertCircle size={11} /> {error}
        </p>
      )}
    </div>
  );
}

// ─── Input ─────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ error, className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`input-base ${error ? "input-error" : ""} ${className}`}
      {...props}
    />
  )
);
Input.displayName = "Input";

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, className = "", children, ...props }, ref) => (
    <select
      ref={ref}
      className={`input-base ${error ? "input-error" : ""} ${className}`}
      style={{ cursor: "pointer" }}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";

// ─── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: string;
}

export function Modal({ open, onClose, title, children, width = "560px" }: ModalProps) {
  React.useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full flex flex-col animate-slide-up"
        style={{
          maxWidth: width,
          background: "var(--surface)",
          border: "1px solid var(--border-light)",
          borderRadius: 16,
          maxHeight: "90vh",
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <h2 className="font-semibold text-base" style={{ color: "var(--text)" }}>{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-3)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

// ─── Alert Box ────────────────────────────────────────────────────────────────
interface AlertProps {
  type: "success" | "error" | "info";
  message: string;
  subtext?: string;
}

export function Alert({ type, message, subtext }: AlertProps) {
  const config = {
    success: { bg: "var(--green-dim)", border: "rgba(34,197,94,0.25)", color: "var(--green)", icon: <CheckCircle2 size={16} /> },
    error: { bg: "var(--red-dim)", border: "rgba(239,68,68,0.25)", color: "var(--red)", icon: <AlertCircle size={16} /> },
    info: { bg: "var(--blue-dim)", border: "rgba(59,130,246,0.25)", color: "var(--blue)", icon: <Info size={16} /> },
  }[type];

  return (
    <div
      className="rounded-xl p-4 flex gap-3"
      style={{ background: config.bg, border: `1px solid ${config.border}` }}
    >
      <span style={{ color: config.color, flexShrink: 0, marginTop: 1 }}>{config.icon}</span>
      <div>
        <p className="font-medium text-sm" style={{ color: config.color }}>{message}</p>
        {subtext && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{subtext}</p>}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: "var(--surface-2)", color: "var(--text-dim)", border: "1px solid var(--border)" }}>
        {icon}
      </div>
      <div className="text-center">
        <p className="font-semibold" style={{ color: "var(--text)" }}>{title}</p>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{description}</p>
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-6 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="skeleton h-4 w-24 rounded" />
      <div className="skeleton h-4 w-32 rounded flex-1" />
      <div className="skeleton h-4 w-16 rounded" />
      <div className="skeleton h-4 w-20 rounded" />
      <div className="skeleton h-6 w-14 rounded-full" />
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent?: string;
}

export function StatCard({ label, value, sub, icon, accent = "var(--accent)" }: StatCardProps) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${accent}18`, color: accent }}
      >
        {icon}
      </div>
      <div>
        <p className="section-label mb-1">{label}</p>
        <p className="text-2xl font-bold" style={{ color: "var(--text)" }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{sub}</p>}
      </div>
    </div>
  );
}
