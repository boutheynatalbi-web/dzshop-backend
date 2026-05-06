const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Product = sequelize.define("Product", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Le nom du produit est requis." },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: { args: [0], msg: "Le prix ne peut pas être négatif." },
      isFloat: { msg: "Le prix doit être un nombre valide." },
    },
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: "Le stock ne peut pas être négatif." },
      isInt: { msg: "Le stock doit être un entier." },
    },
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "La catégorie est requise." },
    },
  },
  image: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  rating: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: "La note minimum est 0." },
      max: { args: [5], msg: "La note maximum est 5." },
    },
  },
  reviews: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  specs: {
    type: DataTypes.JSONB,
    defaultValue: [],
  },
});

module.exports = Product;
