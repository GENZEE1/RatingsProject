/*onst express = require('express');
const router = express.Router();
const db = require('../db'); // mysql2/promise pool

router.get('/', async (req, res) => {
  const deviceId = req.query.device_id;

  if (!deviceId || typeof deviceId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid device_id' });
  }

  try {
    // Calculate first day of current month and first day of next month
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const queries = [
      // 1️⃣ Top 3 Most Viewed Places
      `SELECT p.name AS place_name, COUNT(v.id) AS total_views
       FROM views v
       JOIN places p ON p.id = v.place_id
       WHERE v.device_id = ?
       GROUP BY v.place_id
       ORDER BY total_views DESC
       LIMIT 3`,

      // 2️⃣ Average Rating
      `SELECT AVG(r.rating) AS average_rating, COUNT(r.id) AS total_rated
       FROM ratings r
       WHERE r.device_id = ?`,

      // 3️⃣ Views for the Current Month (range query for indexing)
      `SELECT COUNT(v.id) AS views_count
       FROM views v
       WHERE v.device_id = ?
         AND v.viewed_at >= ?
         AND v.viewed_at < ?`
    ];

    const [mostViewed, avgRating, currentMonthViews] = await Promise.all([
      db.query(queries[0], [deviceId]),
      db.query(queries[1], [deviceId]),
      db.query(queries[2], [deviceId, start, end])
    ]);

    res.json({
      device_id: deviceId,
      mostViewed: mostViewed[0],
      averageRating: avgRating[0][0],
      viewsCurrentMonth: currentMonthViews[0][0].views_count || 0
    });

  } catch (err) {
    console.error('❌ Error fetching device stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
*/