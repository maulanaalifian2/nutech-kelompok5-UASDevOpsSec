const { Pool } = require('pg');
const { initialProducts, validateOrder } = require('./store');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});

const PRODUCT_COLUMNS = 'id, name, category, price, stock, description';
const ORDER_COLUMNS = `id, product_id AS "productId", product_name AS "productName",
  quantity, total_price AS "totalPrice", customer_name AS "customerName",
  created_at AS "createdAt"`;

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL, stock INTEGER NOT NULL, description TEXT NOT NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL, quantity INTEGER NOT NULL,
    total_price INTEGER NOT NULL, customer_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  for (const p of initialProducts) {
    await pool.query(
      `INSERT INTO products (${PRODUCT_COLUMNS})
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
      [p.id, p.name, p.category, p.price, p.stock, p.description]
    );
  }
}

async function getAllProducts(category) {
  const result = await pool.query(
    `SELECT ${PRODUCT_COLUMNS} FROM products
     WHERE $1::text IS NULL OR LOWER(category) = LOWER($1) ORDER BY id`,
    [category ? String(category) : null]
  );
  return result.rows;
}

async function getProductById(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0 || numId > 2147483647) {
    return null;
  }
  const result = await pool.query(
    `SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`,
    [numId]
  );
  return result.rows[0] || null;
}

async function createOrder({ productId, quantity, customerName }) {
  const invalid = validateOrder({ quantity, customerName });
  if (invalid) {
    return invalid;
  }
  const product = await getProductById(productId);
  if (!product) {
    return { error: 'Product not found', status: 404 };
  }
  // Satu pernyataan SQL: stok dikurangi dan order dibuat sekaligus
  const result = await pool.query(
    `WITH p AS (
       UPDATE products SET stock = stock - $2
       WHERE id = $1 AND stock >= $2
       RETURNING id, name, price
     )
     INSERT INTO orders (product_id, product_name, quantity, total_price, customer_name)
     SELECT id, name, $2, price * $2, $3 FROM p
     RETURNING ${ORDER_COLUMNS}`,
    [product.id, quantity, customerName.trim()]
  );
  if (result.rows.length === 0) {
    return { error: 'Insufficient product stock', status: 409 };
  }
  return { order: result.rows[0], status: 201 };
}

async function getAllOrders() {
  const result = await pool.query(`SELECT ${ORDER_COLUMNS} FROM orders ORDER BY id`);
  return result.rows;
}

module.exports = { init, getAllProducts, getProductById, createOrder, getAllOrders };
