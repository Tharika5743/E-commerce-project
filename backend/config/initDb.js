const db = require('./db');

async function init() {
  await db.query(`CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user','admin') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
  await db.query(`CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
  await db.query(`CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('PLACED','PROCESSING','SHIPPED','DELIVERED','CANCELLED') DEFAULT 'PLACED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id))`);
  await db.query(`CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id))`);

  const [rows] = await db.query('SELECT COUNT(*) AS n FROM products');
  if (rows[0].n === 0) {
    await db.query(`INSERT INTO products (name, description, price, image_url, stock) VALUES
      ('Wireless Headphones','Comfortable over-ear headphones',1499,'https://placehold.co/600x400?text=Headphones',20),
      ('Classic Backpack','Backpack for school and travel',899,'https://placehold.co/600x400?text=Backpack',25),
      ('Desk Lamp','Adjustable LED desk lamp',599,'https://placehold.co/600x400?text=Desk+Lamp',30),
      ('Water Bottle','Reusable steel bottle',399,'https://placehold.co/600x400?text=Water+Bottle',40)`);
  }
  console.log('Database ready');
}

init().catch(err => console.error('DB init failed:', err.message));
