/*// views-stats.js
const express = require('express');
const router  = express.Router();
const db      = require('../db'); // mysql2 pool

router.get('/', async (req, res) => {
  const deviceId = req.query.device_id;

  if (!deviceId) {
    return res.status(400).json({ error: 'Missing device_id param' });
  }

  try {
    const [[row]] = await db.query(`
      SELECT
        ?                                          AS device_id,
        COALESCE(v.unique_views, 0)                AS unique_views,
        COALESCE(r.unique_ratings, 0)              AS unique_ratings
      FROM
        (SELECT 1) dummy
      LEFT JOIN (
        SELECT COUNT(DISTINCT place_id) AS unique_views
        FROM views
        WHERE device_id = ?
      ) v ON 1
      LEFT JOIN (
        SELECT COUNT(DISTINCT place_id) AS unique_ratings
        FROM ratings
        WHERE device_id = ?
      ) r ON 1;
    `, [deviceId, deviceId, deviceId]);

    res.json(row || { device_id: deviceId, unique_views: 0, unique_ratings: 0 });
  } catch (err) {
    console.error('❌ Error fetching stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;*/