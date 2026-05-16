import express from "express";
import cors from "cors";
import couponRoutes from "./routes/coupon.routes";
import { notFound, errorHandler } from "./middleware/error.middleware";

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString(), service: "coupon-system" });
});

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use("/coupons", couponRoutes);

// ─── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🎟️  Coupon System API running at http://localhost:${PORT}`);
  console.log(`📋  Health: http://localhost:${PORT}/health\n`);
});

export default app;