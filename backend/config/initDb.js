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

  const items = [
    ['Wireless Headphones','Over-ear headphones',1499,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',20],
    ['Classic Backpack','School and travel bag',899,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',25],
    ['Desk Lamp','Adjustable LED lamp',599,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600',30],
    ['Water Bottle','Reusable bottle',399,'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',40],
    ['Smart Watch','Fitness watch',1999,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',15],
    ['Running Shoes','Sports shoes',1299,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',20],
    ['Wireless Mouse','Silent mouse',499,'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600',35],
    ['Sunglasses','UV protection',699,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600',25],
    ['Keyboard','Wireless keyboard',999,'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',20],
    ['Bluetooth Speaker','Portable speaker',1199,'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600',18],
    ['Power Bank','10000mAh',899,'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600',30],
    ['Coffee Mug','Ceramic mug',249,'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600',50], 
        ['Camera','Digital camera',24999,'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',8],
    ['Tablet','10 inch tablet',12999,'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',12],
    ['T-Shirt','Cotton t-shirt',399,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',60],
    ['Perfume','Long lasting perfume',799,'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600',25],
    ['Chair','Comfortable chair',2499,'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600',10],
    ['Notebook','Ruled notebook',149,'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',80]
  ];
  for (const [name, desc, price, url, stock] of items) {
    const [found] = await db.query('SELECT id FROM products WHERE name = ?', [name]);
    if (found.length) {
      await db.query('UPDATE products SET image_url = ? WHERE name = ?', [url, name]);
    } else {
      await db.query('INSERT INTO products (name, description, price, image_url, stock) VALUES (?,?,?,?,?)', [name, desc, price, url, stock]);
    }
  }
  console.log('Database ready');
}

init().catch(err => console.error('DB init failed:', err.message));
