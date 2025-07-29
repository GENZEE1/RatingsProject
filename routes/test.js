const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({ status: 'success', result: rows[0].result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'fail', error: error.message });
  }
});

module.exports = router;
