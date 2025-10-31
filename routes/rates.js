const express = require('express');
const router = express.Router();
const db = require('../db');

/*router.post('/', async (req, res) => {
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
  });*/

router.post('/', async (req, res) => {
    const { device_id, place_id, rating } = req.body;
  
    if (!device_id || !place_id || !rating) {
        return res.status(400).json({ error: "Missing required fields bro!" });
    }

    // Validate rating range
    const ratingValue = Number(rating);
    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
        return res.status(400).json({ error: "Rating must be integer between 1-5" });
    }

    // Validate place_id
    const placeId = Number(place_id);
    if (!Number.isInteger(placeId) || placeId <= 0) {
        return res.status(400).json({ error: "Invalid place_id" });
    }

    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        // Step 1: Get existing rating (if any)
        const [existingRatings] = await connection.query(
            `SELECT rating FROM ratings WHERE place_id = ? AND device_id = ? LIMIT 1`,
            [placeId, device_id]
        );

        const oldRating = existingRatings.length > 0 ? existingRatings[0].rating : null;

        // Step 2: Update individual ratings table
        await connection.query(`
            INSERT INTO ratings (device_id, place_id, rating, rated_at)
            VALUES (?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE rating = VALUES(rating), rated_at = NOW()
        `, [device_id, placeId, ratingValue]);

        // Step 3: Update aggregated table
        if (oldRating === null) {
            // New rating - increment count and add rating
            await connection.query(`
                INSERT INTO ratings_aggregated (place_id, total_ratings, sum_ratings)
                VALUES (?, 1, ?)
                ON DUPLICATE KEY UPDATE 
                    total_ratings = total_ratings + 1,
                    sum_ratings = sum_ratings + ?
            `, [placeId, ratingValue, ratingValue]);
        } else {
            // Update existing rating - adjust sum (no count change)
            const ratingDiff = ratingValue - oldRating;
            await connection.query(`
                INSERT INTO ratings_aggregated (place_id, total_ratings, sum_ratings)
                VALUES (?, 1, ?)
                ON DUPLICATE KEY UPDATE 
                    sum_ratings = sum_ratings + ?
            `, [placeId, ratingValue, ratingDiff]);
        }

        await connection.commit();
        res.status(200).json({ message: "Rating saved" });

    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: "Internal server error" });
    } finally {
        connection.release();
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
  

module.exports  = router;
//3awwwwwww 