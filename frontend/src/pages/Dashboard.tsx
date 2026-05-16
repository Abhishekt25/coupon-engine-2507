import { useState, useEffect, useCallback } from "react";
import {
  Tag, Plus, ShieldCheck, CheckCircle2, XCircle,
  AlertTriangle, RefreshCw, Search, Ticket
} from "lucide-react";
import { Coupon, PaginatedResponse } from "../types";
import { couponApi } from "../services/couponApi";
import CouponCard from "../components/CouponCard";
import CreateCouponModal from "../components/CreateCouponModal";
import ValidateCouponModal from "../components/ValidateCouponModal";
import { StatCard, EmptyState, SkeletonRow } from "../components/ui";

export default function Dashboard() {
  const [data, setData] = useState<PaginatedResponse<Coupon> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showValidate, setShowValidate] = useState(false);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await couponApi.list(page, 10);
      setData(result);
    } catch {
      setError("Failed to load coupons. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchCoupons(); }, [fetchCoupons]);

  const coupons = data?.coupons ?? [];
  const filtered = search
    ? coupons.filter((c) => c.code.toLowerCase().includes(search.toLowerCase()))
    : coupons;

  // Stats derived from current page
  const activeCount = coupons.filter((c) => c.isActive && (!c.expiryDate || new Date(c.expiryDate) > new Date())).length;
  const expiredCount = coupons.filter((c) => c.expiryDate && new Date(c.expiryDate) < new Date()).length;
  const inactiveCount = coupons.filter((c) => !c.isActive).length;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between"
        style={{
          background: "rgba(10,10,10,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)", boxShadow: "0 0 20px rgba(249,115,22,0.4)" }}
          >
            <Ticket size={16} color="white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-none" style={{ color: "var(--text)" }}>
              CouponEngine
            </h1>
            <p className="text-xs" style={{ color: "var(--text-dim)" }}>Admin Panel</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="btn-ghost"
            onClick={() => setShowValidate(true)}
          >
            <ShieldCheck size={14} />
            <span className="hidden sm:inline">Validate</span>
          </button>
          <button
            className="btn-primary"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={14} />
            <span className="hidden sm:inline">New Coupon</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            label="Total Coupons"
            value={data?.total ?? "—"}
            icon={<Tag size={18} />}
            accent="var(--accent)"
          />
          <StatCard
            label="Active"
            value={activeCount}
            icon={<CheckCircle2 size={18} />}
            accent="var(--green)"
          />
          <StatCard
            label="Inactive"
            value={inactiveCount}
            icon={<XCircle size={18} />}
            accent="var(--text-muted)"
          />
          <StatCard
            label="Expired"
            value={expiredCount}
            icon={<AlertTriangle size={18} />}
            accent="var(--red)"
          />
        </div>

        {/* Coupon List */}
        <div className="flex flex-col gap-4">
          {/* Toolbar */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-dim)" }}
              />
              <input
                className="input-base pl-9"
                placeholder="Search by code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              className="btn-ghost"
              onClick={fetchCoupons}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            </button>
            <span className="text-xs" style={{ color: "var(--text-dim)" }}>
              {data ? `${data.total} total` : ""}
            </span>
          </div>

          {/* List */}
          {error && (
            <div
              className="card p-6 text-center"
              style={{ color: "var(--red)", borderColor: "rgba(239,68,68,0.3)" }}
            >
              <p className="font-medium">{error}</p>
              <button className="btn-ghost mt-3 mx-auto" onClick={fetchCoupons}>
                <RefreshCw size={13} /> Retry
              </button>
            </div>
          )}

          {loading && !error && (
            <div className="card overflow-hidden">
              {[...Array(4)].map((_, i) => <SkeletonRow key={i} />)}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              icon={<Tag size={24} />}
              title={search ? "No coupons found" : "No coupons yet"}
              description={search ? `No coupons match "${search}"` : "Create your first coupon to get started"}
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="flex flex-col gap-3">
              {filtered.map((coupon) => (
                <CouponCard key={coupon.id} coupon={coupon} onRefresh={fetchCoupons} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                className="btn-ghost"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Prev
              </button>
              <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                Page {data.page} of {data.totalPages}
              </span>
              <button
                className="btn-ghost"
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </div>

        {/* API Reference footer */}
        <div
          className="card p-5"
          style={{ borderStyle: "dashed" }}
        >
          <p className="section-label mb-3">API Endpoints</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { method: "POST", path: "/coupons", desc: "Create coupon" },
              { method: "GET", path: "/coupons", desc: "List coupons" },
              { method: "GET", path: "/coupons/:id", desc: "Get by ID" },
              { method: "PATCH", path: "/coupons/:id/toggle", desc: "Toggle active" },
              { method: "DELETE", path: "/coupons/:id", desc: "Delete" },
              { method: "POST", path: "/coupons/validate", desc: "Validate coupon" },
              { method: "POST", path: "/coupons/redeem", desc: "Redeem coupon" },
            ].map((ep) => (
              <div key={`${ep.method}-${ep.path}`} className="flex items-center gap-2">
                <span
                  className="badge"
                  style={{
                    background: ep.method === "GET" ? "var(--blue-dim)" : ep.method === "POST" ? "var(--green-dim)" : ep.method === "PATCH" ? "var(--yellow-dim)" : "var(--red-dim)",
                    color: ep.method === "GET" ? "var(--blue)" : ep.method === "POST" ? "var(--green)" : ep.method === "PATCH" ? "var(--yellow)" : "var(--red)",
                    border: "none",
                    minWidth: 52,
                    justifyContent: "center",
                    fontSize: 10,
                  }}
                >
                  {ep.method}
                </span>
                <code className="mono text-xs" style={{ color: "var(--text-muted)" }}>{ep.path}</code>
                <span className="text-xs" style={{ color: "var(--text-dim)" }}>— {ep.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modals */}
      <CreateCouponModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={fetchCoupons}
      />
      <ValidateCouponModal
        open={showValidate}
        onClose={() => setShowValidate(false)}
      />
    </div>
  );
}