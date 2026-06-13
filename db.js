import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'ecoxmart.db'));
db.pragma('journal_mode = WAL');

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    full_name TEXT,
    loyalty_points INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT,
    price REAL,
    stock INTEGER DEFAULT 100,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    discount_percent INTEGER,
    is_active BOOLEAN DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    total_amount REAL,
    status TEXT DEFAULT 'processing',
    shipping_address TEXT,
    stripe_payment_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT,
    product_id TEXT,
    quantity INTEGER,
    price_at_purchase REAL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );
`);

// Insert Seed Data if empty
const productCount = db.prepare('SELECT count(*) as c FROM products').get().c;
if (productCount === 0) {
  const insertProduct = db.prepare('INSERT INTO products (id, name, price, stock, description) VALUES (?, ?, ?, ?, ?)');
  insertProduct.run('prod_1', 'Biodegradable Phone Case', 29.99, 100, 'Protect your phone and the planet.');
  insertProduct.run('prod_2', 'Solar-Powered Smart Watch', 199.99, 50, 'An eco-friendly smartwatch.');
  insertProduct.run('prod_3', 'Recycled Ocean Plastic Laptop Sleeve', 45.00, 75, 'Sleek and durable laptop sleeve.');
  insertProduct.run('prod_4', 'Smart Bamboo Keyboard', 89.99, 20, 'Wireless keyboard made from bamboo.');
}

const couponCount = db.prepare('SELECT count(*) as c FROM coupons').get().c;
if (couponCount === 0) {
  const insertCoupon = db.prepare('INSERT INTO coupons (code, discount_percent) VALUES (?, ?)');
  insertCoupon.run('ECO10', 10);
  insertCoupon.run('SAVETHEPLANET', 20);
}

export default db;
