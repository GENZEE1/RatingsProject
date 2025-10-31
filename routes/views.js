/*const express = require('express');
const router = express.Router();
const db = require('../db'); // your mysql2/promise pool

router.post('/', async (req, res) => {
    const { device_id, place_id } = req.body;

    if (!device_id || !place_id) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        // Insert or update timestamp if already exists (upsert)
        await db.query(`
            INSERT INTO views (device_id, place_id, viewed_at)
            VALUES (?, ?, NOW())
          
        `, [device_id, place_id]);

        res.status(200).json({ message: "View logged" });
    } catch (err) {
        console.error("❌ Error logging view:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;
*/