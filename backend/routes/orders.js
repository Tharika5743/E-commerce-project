const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  const items = req.body.items;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    let total = 0;
    const validated = [];

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new Error('Invalid cart item.');
      }
      const [rows] = await connection.execute(
        'SELECT id, price, stock FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );
      if (!rows.length || rows[0].stock < quantity) throw new Error('A product is unavailable or has insufficient stock.');
      const price = Number(rows[0].price);
      total += price * quantity;
      validated.push({ productId, quantity, price });
    }

    const [orderResult] = await connection.execute(
      'INSERT INTO orders (user_id, total) VALUES (?, ?)',
      [req.user.id, total.toFixed(2)]
    );

    for (const item of validated) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderResult.insertId, item.productId, item.quantity, item.price]
      );
      await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Order placed successfully.', orderId: orderResult.insertId, total: total.toFixed(2) });
  } catch (error) {
    await connection.rollback();
    res.status(400).json({ message: error.message || 'Could not place order.' });
  } finally {
    connection.release();
  }
});

router.get('/my', requireAuth, async (req, res) => {
  try {
    const [orders] = await db.execute(
      'SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    for (const order of orders) {
      const [items] = await db.execute(
        `SELECT oi.product_id, p.name, oi.quantity, oi.unit_price
         FROM order_items oi JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load orders.' });
  }
});
const jwt = require('jsonwebtoken');

function adminOnly(req, res, next) {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin only.' });
    next();
  } catch (e) {
    res.status(401).json({ message: 'Please log in again.' });
  }
}

router.get('/all', adminOnly, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT o.id, o.total, o.status, u.name FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC'
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Could not load orders.' });
  }
});

router.put('/:id/status', adminOnly, async (req, res) => {
  try {
    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ message: 'Status updated.' });
  } catch (e) {
    res.status(400).json({ message: 'Invalid status.' });
  }
});

module.exports = router;
