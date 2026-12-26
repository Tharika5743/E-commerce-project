const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const router = express.Router();

function adminOnly(req, res, next) {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin only.' });
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please log in again.' });
  }
}

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, description, price, image_url, stock FROM products ORDER BY id DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load products.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, description, price, image_url, stock FROM products WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load product.' });
  }
});

router.post('/', adminOnly, async (req, res) => {
  try {
    const { name, description, price, image_url, stock } = req.body;
    if (!name || !(Number(price) > 0)) return res.status(400).json({ message: 'Name and price required.' });
    await db.execute(
      'INSERT INTO products (name, description, price, image_url, stock) VALUES (?,?,?,?,?)',
      [name, description || '', Number(price), image_url || null, Number(stock) || 0]
    );
    res.status(201).json({ message: 'Product added.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not add product.' });
  }
});

router.delete('/:id', adminOnly, async (req, res) => {
  try {
    await db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted.' });
  } catch (error) {
    res.status(400).json({ message: 'Cannot delete a product that is already ordered.' });
  }
});

module.exports = router;
