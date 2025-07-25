const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
    const { device_id, place_id, rating } = req.body;
  
    if (!device_id || !place_id || !rating) {
      return res.status(400).json({ error: "Missing required fields" });
    }
  
    try {
      await db.query(`
        INSERT INTO ratings (device_id, place_id, rating, rated_at)
        VALUES (?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE rating = VALUES(rating), rated_at = NOW()
      `, [device_id, place_id, rating]);
  
      res.status(200).json({ message: "Rating saved" });
    } catch (err) {
      console.error("❌ Error saving rating:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get('/', async (req, res) => {
    const { device_id, place_id } = req.query;
  
    console.log("📥 GET /ratings called");
    console.log("🔍 device_id:", device_id);
    console.log("🔍 place_id:", place_id);
  
    if (!device_id || !place_id) {
      console.warn("⚠️ Missing parameters");
      return res.status(400).json({ error: "Missing device_id or place_id" });
    }
  
    try {
      const [rows] = await db.query(`
        SELECT rating
        FROM ratings
        WHERE device_id = ? AND place_id = ?
        LIMIT 1
      `, [device_id, place_id]);
  
      console.log("🧾 Query result:", rows);
  
      if (rows.length === 0) {
        console.log("ℹ️ No rating found for this device/place combo.");
        return res.status(404).json({ message: "No rating found" });
      }
  
      console.log("✅ Returning rating:", rows[0].rating);
      res.status(200).json({ rating: rows[0].rating });
    } catch (err) {
      console.error("❌ Error fetching rating:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  

module.exports = router;
