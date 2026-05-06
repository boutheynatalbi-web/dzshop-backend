const express = require("express");
const router = express.Router();
const { getOrders, getOrder, createOrder, updateOrderStatus } = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/auth");

// All order routes require authentication
// GET /api/orders
router.get("/", protect, getOrders);

// GET /api/orders/:id
router.get("/:id", protect, getOrder);

// POST /api/orders  → requires Bearer token (user must be logged in)
router.post("/", protect, createOrder);

// PATCH /api/orders/:id/status  → admin only
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
