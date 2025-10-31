const express = require('express');
const router = express.Router();
//const db = require('../db');
const { categories, subcategories } = require('./constants.js');
const supabase = require('../db'); // This is now Supabase client



/*router.get('/', async (req, res) => {
  const page        = parseInt(req.query.page)  || 1;
  const limit       = 300;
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
      else {
        console.warn(
          `⚠️ Ignoring subcategory_id=${subcategory_id} because category_id is null/undefined`
        );
        subcategory_id = null;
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
});*/


/*
router.get('/', async (req, res) => {
  try {
    // Single optimized query with calculated rating for sorting
    const [places] = await db.query(`
      SELECT 
        p.*,
        ra.total_ratings,
        ra.sum_ratings,
        CASE 
          WHEN ra.total_ratings > 0 THEN ra.sum_ratings / ra.total_ratings 
          ELSE 0 
        END AS calculated_rating
      FROM places p
      LEFT JOIN ratings_aggregated ra ON p.id = ra.place_id
      WHERE p.is_active = TRUE
      ORDER BY calculated_rating DESC, p.id DESC
    `);

    // Map data in Node.js
    const data = places.map(place => {
      const category = categories.find(c => c.id === place.category_id);
      const subcategory = subcategories.find(s => s.id === place.subcategory_id);
      
      return {
        id: place.id,
        name: place.name,
        description: place.description,
        category_id: place.category_id,
        subcategory_id: place.subcategory_id,
        category_name: category?.name || 'Unknown',
        subcategory_name: subcategory?.name || 'Unknown',
        average_rating: parseFloat(place.calculated_rating.toFixed(1)),
        reviews_count: place.total_ratings || 0
      };
    });

    res.json({ data });
  }
  catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

*/
// GET /:id  -> return filters only for that place

/*router.get('/:id', async (req, res) => {
   const placeId = Number(req.params.id);
   if (!Number.isInteger(placeId) || placeId <= 0) {
    return res.status(400).json({ error: 'Invalid place ID' });
   }

  try {
    // (Optional) verify place exists — keeps semantics clean
    const [placeRows] = await db.query('SELECT id FROM places WHERE id = ? LIMIT 1', [placeId]);
    if (placeRows.length === 0) {
      return res.status(404).json({ error: 'Place not found' });
    }

    // Run all lookups in parallel; DISTINCT keeps payloads small
    const [
      [brands],
      [sizes],
      [gendersRows],
      [categories],
    ] = await Promise.all([
      db.query(
        `
        SELECT DISTINCT b.id, b.name
        FROM products p
        JOIN brands b ON b.id = p.brand_id
        WHERE p.place_id = ? AND p.brand_id IS NOT NULL
        ORDER BY b.name ASC
        `,
        [placeId]
      ),
      db.query(
        `
        SELECT DISTINCT s.id, s.label
        FROM products p
        JOIN sizes s ON s.id = p.size_id
        WHERE p.place_id = ? AND p.size_id IS NOT NULL
        ORDER BY s.label ASC
        `,
        [placeId]
      ),
      db.query(
        `
        SELECT DISTINCT p.gender
        FROM products p
        WHERE p.place_id = ? AND p.gender IS NOT NULL
        ORDER BY p.gender ASC
        `,
        [placeId]
      ),
      db.query(
        `
        SELECT DISTINCT pc.id, pc.name
        FROM products p
        JOIN product_categories pc ON pc.id = p.product_category_id
        WHERE p.place_id = ?
        ORDER BY pc.name ASC
        `,
        [placeId]
      ),
    ]);

    // Flatten genders to a simple array of strings
    const genders = gendersRows.map(r => r.gender);

    return res.json({
      place_id: placeId,
      brands,                 // [{ id, name }]
      sizes,                  // [{ id, label }]
      genders,                // ["men","women","unisex","kids"]
      product_categories: categories, // [{ id, name }]
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


router.get('/:id/products', async (req, res) => {
  const placeId = Number(req.params.id);
  if (!Number.isInteger(placeId) || placeId <= 0) {
    return res.status(400).json({ error: 'Invalid place ID' });
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));

  const brandId = req.query.brandId ? Number(req.query.brandId) : null;
  const sizeId = req.query.sizeId ? Number(req.query.sizeId) : null;
  const gender = req.query.gender || null; // 'men' | 'women' | 'unisex' | 'kids'
  const productCategoryId = req.query.productCategoryId ? Number(req.query.productCategoryId) : null;

  // sorting
  const sort = (req.query.sort || 'price_asc').toString();
  const sortMap = {
    'price_asc':  'p.price_usd ASC, p.id ASC',
    'price_desc': 'p.price_usd DESC, p.id DESC',
    'name_asc':   'p.name ASC, p.id ASC',
    'name_desc':  'p.name DESC, p.id DESC',
  };
  const orderBy = sortMap[sort] || sortMap.price_asc;

  // build WHERE with safe params
  const where = ['p.place_id = ?'];
  const params = [placeId];

  if (brandId) { where.push('p.brand_id = ?'); params.push(brandId); }
  if (sizeId) { where.push('p.size_id = ?'); params.push(sizeId); }
  if (gender) { where.push('p.gender = ?'); params.push(gender); }
  if (productCategoryId) { where.push('p.product_category_id = ?'); params.push(productCategoryId); }

  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  try {
    // Verify place exists (optional but nice)
    const [exists] = await db.query('SELECT 1 FROM places WHERE id = ? LIMIT 1', [placeId]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Place not found' });
    }

    // Get total count (for UI pagination)
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM products p ${whereSql}`,
      params
    );

    // Fetch page of products; include primary image (lowest sort_order)
    const offset = (page - 1) * pageSize;
    const [rows] = await db.query(
      `
      SELECT
        p.id,
        p.name,
        p.short_description,
        p.price_usd,
        p.brand_id,
        b.name AS brand_name,
        p.gender,
        p.size_id,
        s.label AS size_label,
        p.product_category_id,
        pc.name AS product_category_name,
        -- primary image (if any)
        (
          SELECT i.url
          FROM product_images i
          WHERE i.product_id = p.id
          ORDER BY i.sort_order ASC, i.id ASC
          LIMIT 1
        ) AS image_url
      FROM products p
      LEFT JOIN brands b ON b.id = p.brand_id
      LEFT JOIN sizes s ON s.id = p.size_id
      LEFT JOIN product_categories pc ON pc.id = p.product_category_id
      ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
      `,
      [...params, pageSize, offset]
    );

    return res.json({
      place_id: placeId,
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      items: rows
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
*/

/*router.get('/:id', async (req, res) => {
  const placeId = Number(req.params.id);
  if (!Number.isInteger(placeId) || placeId <= 0) {
    return res.status(400).json({ error: 'Invalid place ID' });
  }

  try {
    // Get place details with rating
    const [placeRows] = await db.query(`
      SELECT 
        p.*,
        ra.total_ratings AS reviews_count,
        ra.sum_ratings
      FROM places p
      LEFT JOIN ratings_aggregated ra ON p.id = ra.place_id
      WHERE p.id = ? AND p.is_active = TRUE
      LIMIT 1
    `, [placeId]);

    if (placeRows.length === 0) {
      return res.status(404).json({ error: 'Place not found' });
    }

    const place = placeRows[0];
    const category = categories.find(c => c.id === place.category_id);
    const subcategory = subcategories.find(s => s.id === place.subcategory_id);
    
    const average_rating = place.reviews_count > 0 
      ? parseFloat((place.sum_ratings / place.reviews_count).toFixed(2))
      : 0;

    // Return place details
    res.json({
      id: place.id,
      name: place.name,
      description: place.description,
      category_id: place.category_id,
      subcategory_id: place.subcategory_id,
      category_name: category?.name || 'Unknown',
      subcategory_name: subcategory?.name || 'Unknown',
      average_rating,
      reviews_count: place.reviews_count || 0
    });

  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

*/

router.get('/', async (req, res) => {
  try {
    // Get places with ratings using Supabase
    const { data: places, error } = await supabase
      .from('places')
      .select(`
        *,
        ratings_aggregated (
          total_ratings,
          sum_ratings
        )
      `)
      .eq('is_active', true);

    if (error) throw error;

    // Map data in Node.js with rating calculation
    const data = places.map(place => {
      const category = categories.find(c => c.id === place.category_id);
      const subcategory = subcategories.find(s => s.id === place.subcategory_id);
      
      // Calculate average rating
      const totalRatings = place.ratings_aggregated?.total_ratings || 0;
      const sumRatings = place.ratings_aggregated?.sum_ratings || 0;
      const average_rating = totalRatings > 0 
        ? parseFloat((sumRatings / totalRatings).toFixed(1))
        : 0;

      return {
        id: place.id,
        name: place.name,
        description: place.description,
        category_id: place.category_id,
        subcategory_id: place.subcategory_id,
        category_name: category?.name || 'Unknown',
        subcategory_name: subcategory?.name || 'Unknown',
        average_rating,
        reviews_count: totalRatings
      };
    });

    // Sort by highest rating first (descending)
    data.sort((a, b) => b.average_rating - a.average_rating);

    res.json({ data });
  }
  catch (err) {
    console.error("Error fetching places:", err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const { categories, subcategories } = require('../constants');

router.get('/:id', async (req, res) => {
  const placeId = Number(req.params.id);
  if (!Number.isInteger(placeId) || placeId <= 0) {
    return res.status(400).json({ error: 'Invalid place ID' });
  }

  try {
    // Get place details with rating using Supabase
    const { data: places, error } = await supabase
      .from('places')
      .select(`
        *,
        ratings_aggregated (
          total_ratings,
          sum_ratings
        )
      `)
      .eq('id', placeId)
      .eq('is_active', true)
      .limit(1)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // No rows found
        return res.status(404).json({ error: 'Place not found' });
      }
      throw error;
    }

    // Calculate average rating
    const totalRatings = places.ratings_aggregated?.total_ratings || 0;
    const sumRatings = places.ratings_aggregated?.sum_ratings || 0;
    const average_rating = totalRatings > 0 
      ? parseFloat((sumRatings / totalRatings).toFixed(2))
      : 0;

    // Get category names from constants
    const category = categories.find(c => c.id === places.category_id);
    const subcategory = subcategories.find(s => s.id === places.subcategory_id);

    // Return place details
    res.json({
      id: places.id,
      name: places.name,
      description: places.description,
      category_id: places.category_id,
      subcategory_id: places.subcategory_id,
      category_name: category?.name || 'Unknown',
      subcategory_name: subcategory?.name || 'Unknown',
      average_rating,
      reviews_count: totalRatings,
      is_active: places.is_active
    });

  } catch (err) {
    console.error("Error fetching place:", err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
module.exports = router;
