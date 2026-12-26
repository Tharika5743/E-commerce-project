const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: 'Enter name, valid email and a password of at least 8 characters.' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [String(name).trim(), normalizedEmail, hash]
    );
    res.status(201).json({ message: 'Account created. You can now log in.', userId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.execute('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [String(email || '').trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password || '', rows[0].password_hash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    const u = rows[0];
    const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = adminEmail && u.email === adminEmail ? 'admin' : u.role;
    const user = { id: u.id, name: u.name, email: u.email, role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not log in.' });
  }
});

module.exports = router;
