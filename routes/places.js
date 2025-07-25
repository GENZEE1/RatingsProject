const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  const page        = parseInt(req.query.page)  || 1;
  const limit       = parseInt(req.query.limit) || 20;
  const offset      = (page - 1) * limit;
  let { category_id, subcategory_id, location_id, name } = req.query;

  const filters = [];
  const values  = [];

  // Log incoming params
  console.log("📥 Query Params:", {
    category_id,
    subcategory_id,
    location_id,
    name,
    page,
    limit
  });

  // Category filter
  if (category_id) {
    filters.push('p.category_id = ?');
    values.push(category_id);
    console.log(`🔎 Filtering by category_id = ${category_id}`);
  }

  // Subcategory guard + logging
  if (subcategory_id) {
    if (category_id) {
      const [[valid]] = await db.query(
        'SELECT 1 FROM subcategories WHERE id = ? AND category_id = ?',
        [subcategory_id, category_id]
      );
      if (!valid) {
        console.warn(
          `⚠️ Ignoring subcategory_id=${subcategory_id} ` +
          `because it doesn’t belong to category_id=${category_id}`
        );
        subcategory_id = null;
      } else {
        console.log(
          `✅ Applying subcategory_id = ${subcategory_id} ` +
          `under category_id = ${category_id}`
        );
      }
    }
    if (subcategory_id) {
      filters.push('p.subcategory_id = ?');
      values.push(subcategory_id);
    }
  }

  // Location filter
  if (location_id) {
    filters.push('p.location_id = ?');
    values.push(location_id);
    console.log(`🔎 Filtering by location_id = ${location_id}`);
  }

  // Name search
  if (name) {
    filters.push('p.name LIKE ?');
    values.push(`%${name}%`);
    console.log(`🔎 Filtering by name LIKE '%${name}%'`);
  }

  const whereClause = filters.length
    ? `WHERE ${filters.join(' AND ')}`
    : '';

  const baseQuery = `
    FROM places p
    LEFT JOIN categories c     ON p.category_id    = c.id
    LEFT JOIN subcategories s  ON p.subcategory_id = s.id
    LEFT JOIN locations l      ON p.location_id    = l.id
    LEFT JOIN ratings r        ON r.place_id       = p.id
    ${whereClause}
  `;

  try {
    const [placesResult, countResult] = await Promise.all([
      db.query(
        `SELECT
           p.*,
           c.name AS category_name,
           s.name AS subcategory_name,
           l.name AS location_name,
           ROUND(AVG(r.rating),2) AS average_rating,
           COUNT(r.id)        AS reviews_count
         ${baseQuery}
         GROUP BY p.id
         ORDER BY p.id DESC
         LIMIT ? OFFSET ?`,
        [...values, limit, offset]
      ),
      db.query(
        `SELECT COUNT(DISTINCT p.id) AS total ${baseQuery}`,
        values
      )
    ]);

    const [data]        = placesResult;
    const [[{ total }]] = countResult;
    const hasMore       = page * limit < total;

    console.log(
      `✅ Returned ${data.length} places ` +
      `(total: ${total}, hasMore: ${hasMore})`
    );

    res.json({ data, page, limit, hasMore });
  }
  catch (err) {
    console.error("❌ SQL Error:", err);
    res.status(500).json({ error: 'Internal server error' });
  }
});



router.get('/:id', async (req, res) => {
    const placeId = parseInt(req.params.id);
  
    if (isNaN(placeId)) {
      return res.status(400).json({ error: 'Invalid place ID' });
    }
  
    try {
      // Get place details with average rating
      const [placeRows] = await db.query(
        `
        SELECT p.*, COALESCE(AVG(c.rating), 0) AS average_rating
        FROM places p
        LEFT JOIN comments c ON c.place_id = p.id
        WHERE p.id = ?
        GROUP BY p.id
        `,
        [placeId]
      );
  
      if (placeRows.length === 0) {
        return res.status(404).json({ error: 'Place not found' });
      }
  
      const place = placeRows[0];
  
      // Get comments for this place
      const [comments] = await db.query(
        `
        SELECT comment_text, rating, created_at
        FROM comments
        WHERE place_id = ?
        ORDER BY created_at DESC
        `,
        [placeId]
      );
  
      res.json({
        ...place,
        comments
      });
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  

module.exports = router;
