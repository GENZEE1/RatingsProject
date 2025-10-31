/*const express = require('express');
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
*/
const express = require('express');
const router = express.Router();
const supabase = require('../db'); // This is now Supabase client

router.get('/', async (req, res) => {
  try {
    // Test Supabase connection
    const { data, error } = await supabase
      .from('places')
      .select('count')
      .limit(1);

    if (error) throw error;

    res.json({ 
      status: 'success', 
      message: 'Supabase connected successfully',
      data 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'fail', error: error.message });
  }
});

module.exports = router;