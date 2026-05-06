const { Op } = require("sequelize");
const { Product } = require("../models");

// GET /api/products?page=1&limit=10&category=Electronics
const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { category, minPrice, maxPrice, search } = req.query;

    // Build WHERE clause dynamically
    const where = {};
    if (category) where.category = category;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { category: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: products } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Produit introuvable." });
    }
    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// POST /api/products  (Admin only - protected)
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json({ success: true, message: "Produit créé avec succès.", data: product });
  } catch (err) {
    if (err.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation.",
        errors: err.errors.map((e) => e.message),
      });
    }
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// PUT /api/products/:id  (Admin only - protected)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Produit introuvable." });
    }
    await product.update(req.body);
    return res.status(200).json({ success: true, message: "Produit mis à jour.", data: product });
  } catch (err) {
    if (err.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation.",
        errors: err.errors.map((e) => e.message),
      });
    }
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// DELETE /api/products/:id  (Admin only - protected)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Produit introuvable." });
    }
    await product.destroy();
    return res.status(200).json({ success: true, message: "Produit supprimé." });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur serveur.", error: err.message });
  }
};

// POST /api/products/seed  (hidden route to seed the database)
const seedProducts = async (req, res) => {
  try {
    const productsData = [
      { name: "Wireless Noise-Cancelling Headphones", price: 12500, category: "Electronics", stock: 8, rating: 4.8, reviews: 312, description: "Experience studio-quality sound with industry-leading noise cancellation. Up to 30 hours of battery life.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80", specs: ["30hr battery", "Bluetooth 5.2", "40mm drivers", "USB-C charging"] },
      { name: "Premium Leather Backpack", price: 8900, category: "Fashion", stock: 3, rating: 4.6, reviews: 189, description: "Crafted from full-grain genuine leather. Padded laptop sleeve fits up to 15.6 inch.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80", specs: ["Genuine leather", "Fits 15.6\" laptop", "30L capacity", "Water-resistant"] },
      { name: "Smart Fitness Watch", price: 18000, category: "Electronics", stock: 15, rating: 4.7, reviews: 245, description: "Track your health 24/7 with GPS, heart rate monitoring, sleep tracking and 50+ workout modes.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80", specs: ["AMOLED display", "7-day battery", "GPS + heart rate", "50m waterproof"] },
      { name: "Organic Argan Oil Set", price: 3200, category: "Beauty", stock: 22, rating: 4.9, reviews: 421, description: "100% pure cold-pressed Moroccan argan oil set. Includes hair oil, face serum, and body butter.", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&q=80", specs: ["100% organic", "Cold-pressed", "No parabens", "Dermatologist tested"] },
      { name: "Handwoven Kabyle Rug", price: 22000, category: "Home", stock: 2, rating: 5.0, reviews: 67, description: "Masterpiece of Algerian artisanal heritage. 100% natural wool with traditional geometric patterns.", image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=600&q=80", specs: ["100% natural wool", "Handwoven", "200x300 cm", "Unique piece"] },
      { name: "Portable Bluetooth Speaker", price: 6500, category: "Electronics", stock: 11, rating: 4.5, reviews: 198, description: "360° immersive sound. IPX7 waterproof, perfect for beach and outdoor adventures.", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80", specs: ["IPX7 waterproof", "20hr battery", "360° sound", "Bluetooth 5.0"] },
      { name: "Espresso Coffee Maker", price: 14500, category: "Home", stock: 6, rating: 4.7, reviews: 156, description: "15-bar pressure extraction and built-in milk frother. Create lattes and cappuccinos at home.", image: "https://images.unsplash.com/photo-1570486704084-d93d0befd42c?w=600&q=80", specs: ["15-bar pressure", "Built-in frother", "1.5L water tank", "25s heat-up"] },
      { name: "Linen Summer Shirt", price: 2800, category: "Fashion", stock: 30, rating: 4.4, reviews: 93, description: "Stay cool and stylish with this breathable 100% linen shirt. Relaxed fit, multiple colors.", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80", specs: ["100% linen", "Relaxed fit", "Machine washable", "Sizes S-XXL"] },
      { name: "Mechanical Keyboard RGB", price: 9800, category: "Electronics", stock: 9, rating: 4.6, reviews: 278, description: "Cherry MX switches with per-key RGB backlighting. Durable aluminum frame.", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80", specs: ["Cherry MX switches", "Per-key RGB", "Aluminum frame", "USB-C detachable"] },
      { name: "Moroccan Spice Gift Box", price: 1900, category: "Food", stock: 40, rating: 4.8, reviews: 334, description: "8 premium North African spices including ras el hanout, harissa, saffron. 100% natural.", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80", specs: ["8 premium spices", "100% natural", "No preservatives", "Gift-ready packaging"] },
      { name: "Ceramic Dinner Set (6pc)", price: 7200, category: "Home", stock: 7, rating: 4.5, reviews: 112, description: "Elegant hand-painted ceramic dinner set for 6. Traditional geometric patterns in modern matte finish.", image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=600&q=80", specs: ["24-piece set", "Handcrafted ceramic", "Microwave safe", "Dishwasher safe"] },
      { name: "Running Shoes Pro", price: 11500, category: "Sports", stock: 18, rating: 4.7, reviews: 389, description: "Responsive foam cushioning and breathable mesh upper. Ideal for road and trail running.", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80", specs: ["Responsive foam", "Breathable mesh", "Carbon rubber outsole", "Drop 8mm"] },
      { name: "Algerian Olive Oil Extra Virgin", price: 850, category: "Food", stock: 60, rating: 4.9, reviews: 520, description: "First cold-press extra virgin olive oil from Béjaïa region. Rich in polyphenols and antioxidants.", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80", specs: ["Extra virgin", "Cold-pressed", "0.3% acidity", "500ml bottle"] },
      { name: "Smart Air Purifier", price: 15000, category: "Home", stock: 5, rating: 4.6, reviews: 87, description: "H13 True HEPA filter removes 99.97% of particles. Smart app control, auto mode.", image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80", specs: ["H13 HEPA filter", "App controlled", "Auto mode", "Coverage 50m²"] },
      { name: "Yoga Mat Premium", price: 3500, category: "Sports", stock: 25, rating: 4.5, reviews: 143, description: "6mm thick non-slip yoga mat with alignment lines. Eco-friendly natural rubber.", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80", specs: ["6mm thickness", "Natural rubber", "Non-slip surface", "Includes carry strap"] },
      { name: "Kabyle Traditional Jewellery Set", price: 9500, category: "Fashion", stock: 4, rating: 4.8, reviews: 56, description: "Handcrafted silver Kabyle jewellery set. Includes necklace, bracelet, and earrings with coral stones.", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80", specs: ["925 sterling silver", "Handcrafted", "Coral stones", "Gift box included"] },
      { name: "Gaming Mouse Wireless", price: 5800, category: "Electronics", stock: 14, rating: 4.6, reviews: 231, description: "25,600 DPI optical sensor, 70hr battery, ultra-lightweight at 63g.", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80", specs: ["25600 DPI sensor", "70hr battery", "63g weight", "USB receiver"] },
      { name: "Moroccan Leather Pouffe", price: 4200, category: "Home", stock: 10, rating: 4.4, reviews: 78, description: "Authentic hand-stitched leather pouffe. Filled with foam, perfect as footrest or extra seating.", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80", specs: ["Genuine leather", "Hand-stitched", "40cm diameter", "Foam filled"] },
      { name: "Protein Powder Chocolate", price: 4500, category: "Sports", stock: 35, rating: 4.3, reviews: 167, description: "Whey protein isolate, 25g protein per serving. Chocolate flavor, low in sugar.", image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600&q=80", specs: ["25g protein/serving", "Whey isolate", "Low sugar", "1kg tub"] },
      { name: "Skin Care Routine Set", price: 5600, category: "Beauty", stock: 20, rating: 4.7, reviews: 298, description: "Complete 5-step skincare routine: cleanser, toner, serum, moisturizer, and SPF50 sunscreen.", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80", specs: ["5-step routine", "SPF50 sunscreen", "Hyaluronic acid serum", "Suitable all skin types"] },
      { name: "Date Palm Honey (Dibs)", price: 1200, category: "Food", stock: 50, rating: 4.9, reviews: 410, description: "100% natural Algerian date molasses (Dibs). Rich in iron and natural sugars. No additives.", image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80", specs: ["100% natural", "No additives", "Rich in iron", "500g jar"] },
      { name: "USB-C Hub 7-in-1", price: 3800, category: "Electronics", stock: 19, rating: 4.5, reviews: 184, description: "7-in-1 USB-C hub with 4K HDMI, 100W PD, 3x USB-A, SD/microSD card reader.", image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&q=80", specs: ["4K HDMI output", "100W PD charging", "3x USB-A 3.0", "SD + microSD"] },
    ];

    await Product.bulkCreate(productsData, { ignoreDuplicates: false });

    return res.status(201).json({
      success: true,
      message: `✅ ${productsData.length} produits insérés avec succès dans la base de données.`,
      count: productsData.length,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur lors du seeding.", error: err.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, seedProducts };
