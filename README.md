# 🛒 NovaMart DZ-Shop — Backend API

**Master 1 STIC · Advanced Web Development · University of Mila — 2025/2026**

---

## 🏗️ Stack Technique

- **Node.js** + **Express.js** — serveur web
- **PostgreSQL** — base de données
- **Sequelize ORM** — modèles + validations + associations
- **JWT (jsonwebtoken)** — authentification par token
- **bcryptjs** — hachage des mots de passe
- **dotenv** — variables d'environnement

---

## 📁 Structure du projet

```
dz-shop-backend/
├── config/
│   └── database.js          # Connexion Sequelize + PostgreSQL
├── models/
│   ├── User.js              # Modèle utilisateur (email validation)
│   ├── Product.js           # Modèle produit (price >= 0, stock)
│   ├── Order.js             # Modèle commande
│   ├── OrderItem.js         # Table de jonction (Many-to-Many)
│   └── index.js             # Associations entre modèles
├── controllers/
│   ├── authController.js    # register, login, getMe
│   ├── productController.js # CRUD produits + pagination + seed
│   └── orderController.js   # Commandes + gestion stock
├── middleware/
│   └── auth.js              # protect (JWT) + adminOnly
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   └── orderRoutes.js
├── seeders/
│   └── seed.js              # Script pour insérer 22 produits
├── server.js                # Point d'entrée
├── .env.example             # Variables d'environnement
└── package.json
```

---

## ⚙️ Installation et démarrage

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer la base de données
```bash
# Copier le fichier exemple
cp .env.example .env

# Modifier .env avec vos identifiants PostgreSQL
```

Contenu du `.env` :
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dz_shop
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
JWT_SECRET=novamart_super_secret_key_2026
JWT_EXPIRES_IN=7d
```

### 3. Créer la base de données dans PostgreSQL
```sql
CREATE DATABASE dz_shop;
```

### 4. Démarrer le serveur
```bash
# Développement (avec nodemon)
npm run dev

# Production
npm start
```

Le serveur tourne sur **http://localhost:5000**

---

## 🌱 Seeding — Critère 1 (1.0 pt)

### Option A — Route HTTP (la plus simple pour la démo)
```http
POST http://localhost:5000/api/products/seed
```
→ Insère **22 produits** dans la base de données automatiquement.

### Option B — Script Node.js
```bash
npm run seed
```

**Résultat :** 22 produits dans 7 catégories (Electronics, Fashion, Beauty, Home, Food, Sports).

---

## 🔗 Many-to-Many — Critère 2 (1.5 pts)

Association implémentée via **Sequelize `belongsToMany`** :

```
Order ←→ Product   via   OrderItem (junction table)
```

**OrderItem** contient : `orderId`, `productId`, `quantity`, `unitPrice`

---

## 📄 Endpoints API

### AUTH

| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/api/auth/register` | Créer un compte | ❌ |
| POST | `/api/auth/login` | Connexion → reçoit un JWT | ❌ |
| GET | `/api/auth/me` | Profil utilisateur connecté | ✅ Bearer |

---

### PRODUCTS — Critère 3 (Pagination + Filtres)

| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | `/api/products` | Liste paginée + filtrée | ❌ |
| GET | `/api/products/:id` | Détail d'un produit | ❌ |
| POST | `/api/products/seed` | Seed 22 produits | ❌ |
| POST | `/api/products` | Créer un produit | ✅ Admin |
| PUT | `/api/products/:id` | Modifier un produit | ✅ Admin |
| DELETE | `/api/products/:id` | Supprimer un produit | ✅ Admin |

**Query strings disponibles :**
```
GET /api/products?page=1&limit=5
GET /api/products?category=Electronics
GET /api/products?minPrice=5000&maxPrice=15000
GET /api/products?search=argan
GET /api/products?page=1&limit=10&category=Electronics
```

---

### ORDERS — Critères 2, 4, 5

| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | `/api/orders` | Mes commandes | ✅ Bearer |
| GET | `/api/orders/:id` | Détail commande | ✅ Bearer |
| POST | `/api/orders` | Passer une commande | ✅ Bearer |
| PATCH | `/api/orders/:id/status` | Changer statut | ✅ Admin |

**Body pour créer une commande :**
```json
{
  "shippingAddress": "12 Rue de la Liberté, Mila, Algérie",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

---

## 🧪 Guide de test Postman (par critère)

### Critère 1 — Database Seeding
```
POST http://localhost:5000/api/products/seed
→ Réponse: { "count": 22, "message": "22 produits insérés" }
Vérification: GET /api/products → doit retourner 22 produits
```

### Critère 2 — Many-to-Many (OrderItems)
```
1. POST /api/auth/register  { "name": "Test", "email": "t@t.com", "password": "123456" }
2. POST /api/orders  (avec Bearer token)
   Body: { "items": [{"productId":1,"quantity":2},{"productId":3,"quantity":1}], "shippingAddress": "Mila" }
3. Vérifier pgAdmin → table OrderItems doit avoir 2 lignes
```

### Critère 3 — Pagination & Filtrage
```
GET /api/products?limit=5              → retourne exactement 5 produits
GET /api/products?page=2&limit=5       → retourne la page 2
GET /api/products?category=Electronics → retourne seulement Electronics
GET /api/products?minPrice=5000&maxPrice=15000
```

### Critère 4 — JWT Auth
```
POST /api/products  (sans token) → 401 Unauthorized ✅
POST /api/products  (avec token user normal) → 403 Forbidden ✅
POST /api/products  (avec token admin) → 201 Created ✅
POST /api/orders    (sans token) → 401 Unauthorized ✅
```

**Pour tester avec token admin :**
```json
// Register avec role admin (modifier manuellement en DB)
// Ou utiliser Postman: Headers → Authorization: Bearer <votre_token>
```

### Critère 5 — Inventory Management
```
1. GET /api/products/1  → noter le stock (ex: 8)
2. POST /api/orders  { items: [{productId:1, quantity:2}] }
   → stock devient 6 ✅
3. POST /api/orders  { items: [{productId:1, quantity:1000}] }
   → 400 Bad Request: "Stock insuffisant" ✅
```

### Critère 6 — Data Validation
```
POST /api/products  { "price": -50, ... }
→ 400 Bad Request: "Le prix ne peut pas être négatif." ✅

POST /api/auth/register  { "email": "pasunemail", ... }
→ 400 Bad Request: "L'adresse email n'est pas valide." ✅
```

---

## ✅ Récapitulatif des critères

| # | Critère | Points | Implémentation |
|---|---------|--------|----------------|
| 1 | Database Seeding | 1.0 pt | `POST /api/products/seed` → 22 produits via `bulkCreate()` |
| 2 | Many-to-Many (OrderItems) | 1.5 pt | `belongsToMany` Order ↔ Product via OrderItem |
| 3 | Pagination & Filtering | 1.5 pt | `limit`, `offset`, `where` Sequelize + `req.query` |
| 4 | JWT Authentication | 1.0 pt | middleware `protect` → 401 sans token |
| 5 | Inventory Management | 1.0 pt | Check stock avant commande, déduction après |
| 6 | Data Validation | 1.0 pt | `isEmail`, `min: 0` sur price via Sequelize |
| **Total** | | **7.0 pts** | |
