CREATE DATABASE IF NOT EXISTS ecommerce_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ecommerce_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM(
        'PLACED',
        'PROCESSING',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED'
    ) DEFAULT 'PLACED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
);

-- Sample Products
INSERT INTO products
(name, description, price, image_url, stock)
SELECT
'Wireless Headphones',
'Comfortable over-ear headphones',
1499.00,
'https://placehold.co/600x400?text=Headphones',
20
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Wireless Headphones'
);

INSERT INTO products
(name, description, price, image_url, stock)
SELECT
'Classic Backpack',
'A practical backpack for school and travel',
899.00,
'https://placehold.co/600x400?text=Backpack',
25
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Classic Backpack'
);

INSERT INTO products
(name, description, price, image_url, stock)
SELECT
'Desk Lamp',
'LED desk lamp with adjustable neck',
599.00,
'https://placehold.co/600x400?text=Desk+Lamp',
30
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Desk Lamp'
);

INSERT INTO products
(name, description, price, image_url, stock)
SELECT
'Water Bottle',
'Reusable stainless steel bottle',
399.00,
'https://placehold.co/600x400?text=Water+Bottle',
40
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Water Bottle'
);
