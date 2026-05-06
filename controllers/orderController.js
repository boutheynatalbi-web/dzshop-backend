const { Order, OrderItem, Product, User } = require("../models");
const sequelize = require("../config/database");

// GET /api/orders  (user sees their own orders, admin sees all)
const getOrders = async (req, res) => {
  try {
    const where = req.user.role === "admin" ? {} : { userId: req.user.id };

    const orders = await Order.findAll({
      where,
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [{ model: Product, as: "product", attributes: ["id", "name", "image", "price"] }],
        },
        { model: User, as: "user", attributes: ["id", "name", "email"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, data: orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [{ model: Product, as: "product" }],
        },
        { model: User, as: "user", attributes: ["id", "name", "email"] },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Commande introuvable." });
    }

    // Users can only see their own orders
    if (req.user.role !== "admin" && order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Accès refusé." });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// POST /api/orders  (protected - users only)
// Body: { items: [{productId: 1, quantity: 2}, {productId: 3, quantity: 1}], shippingAddress: "..." }
const createOrder = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { items, shippingAddress } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "La commande doit contenir au moins un produit.",
      });
    }

    // ─── Inventory Check & Calculation ───────────────────────────────────
    let totalAmount = 0;
    const resolvedItems = [];

    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || quantity < 1) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: "Chaque article doit avoir un productId et une quantité valide.",
        });
      }

      const product = await Product.findByPk(productId, { transaction: t });

      if (!product) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          message: `Produit ID ${productId} introuvable.`,
        });
      }

      // INVENTORY CHECK: stock < requested quantity → 400 Out of Stock
      if (product.stock < quantity) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Stock insuffisant pour "${product.name}". Stock disponible: ${product.stock}, demandé: ${quantity}.`,
          error: "OUT_OF_STOCK",
        });
      }

      totalAmount += product.price * quantity;
      resolvedItems.push({ product, quantity, unitPrice: product.price });
    }

    // ─── Create Order ─────────────────────────────────────────────────────
    const order = await Order.create(
      { userId: req.user.id, totalAmount, shippingAddress, status: "confirmed" },
      { transaction: t }
    );

    // ─── Create OrderItems & Deduct Stock ─────────────────────────────────
    for (const { product, quantity, unitPrice } of resolvedItems) {
      // Save junction table record
      await OrderItem.create(
        { orderId: order.id, productId: product.id, quantity, unitPrice },
        { transaction: t }
      );

      // Deduct stock
      await product.update(
        { stock: product.stock - quantity },
        { transaction: t }
      );
    }

    await t.commit();

    // Return the full order with items
    const fullOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [{ model: Product, as: "product", attributes: ["id", "name", "image", "price"] }],
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Commande passée avec succès ! Le stock a été mis à jour.",
      data: fullOrder,
    });
  } catch (err) {
    await t.rollback();
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// PATCH /api/orders/:id/status  (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Commande introuvable." });
    }

    await order.update({ status: req.body.status });
    return res.status(200).json({ success: true, message: "Statut mis à jour.", data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

module.exports = { getOrders, getOrder, createOrder, updateOrderStatus };
