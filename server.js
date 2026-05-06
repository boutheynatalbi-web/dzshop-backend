require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");

// Route files
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"], // Vite + CRA frontend
  credentials: true,
}));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🛒 NovaMart DZ-Shop API is running!",
    version: "1.0.0",
    endpoints: {
      auth:     "/api/auth   → POST /register, POST /login, GET /me",
      products: "/api/products → GET / (paginated+filtered), GET /:id, POST / (admin), PUT /:id (admin), DELETE /:id (admin), POST /seed",
      orders:   "/api/orders  → GET / (auth), GET /:id (auth), POST / (auth), PATCH /:id/status (admin)",
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} introuvable.` });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Erreur interne du serveur.", error: err.message });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");

    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: true });
    console.log("✅ Database tables synced.");

    app.listen(PORT, () => {
      console.log(`\n🚀 NovaMart API running on http://localhost:${PORT}`);
      console.log(`📦 Seed products: POST http://localhost:${PORT}/api/products/seed`);
      console.log(`🔑 Register admin: POST http://localhost:${PORT}/api/auth/register`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
