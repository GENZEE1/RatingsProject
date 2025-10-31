const express = require('express');
const router = express.Router();
//const db = require('../db');
const supabase = require('../db'); // This is now Supabase client
const { categories, subcategories } = require('./constants.js');

// 💬 Lebanese-style Message Generators
function getLebaneseIntro(location) {
  const intros = [
    `🔥 7abibi, you better not miss this in ${location}!`,
    `🤯 Ya zalame, you have to see this in ${location}!`,
    `🫣 Mch ma32oul! ${location} is full of surprises.`,
    `🚗 Mashina mashina... ${location} is your next stop!`
  ];
  return intros[Math.floor(Math.random() * intros.length)];
}

function getNotPresentMessage(location) {
  const messages = [
    `😶 ${location}? Wallah mafiy shi at all...`,
    `🙈 ${location} is empty... for now!`,
    `🫢 We couldn’t find anything in ${location}, maybe next time.`,
  
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

function getNoResultName() {
  const names = [
    "🫤 Ma l2ayna shi.",
    "😞 Mafi wala ma7al.",
    "🙃 Mafi shi sorry.",
  ];

  return names[Math.floor(Math.random() * names.length)];
}



function shufflePickTwo(arr) {
  if (arr.length < 2) return [arr[0], arr[0]];
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 2);
}

function getSuccessMessage(placeName, subcategory) {
  const fallback = [
    `😎 ${placeName} 3anjad top spot for ${subcategory}.`,
    `🫡 ${subcategory} w ${placeName}? combo kteer awiye ya boss.`,
    `🚀 ${subcategory} experience b ${placeName} top.`,
    `🥳 ${subcategory}? ${placeName} is the answer ya mama.`,
    `🫡 ${placeName} always champion in ${subcategory}.`
  ];

  const lines = fallback;
  const message = lines[Math.floor(Math.random() * lines.length)];
  return `${subcategory}? ${message}`;
}



function getFailureMessage(subcategory) {
  const messagesBySub = {
    "Fast Food": ["🍔 Ma 3enna fast food hon.", "😅 El burger flew away."],
    "Fine Dining": ["🍷 No fancy makan here.", "👀 Weyn el elegance?"],
    "Italian": ["🍝 Italian? Lah ykhalle el risotto.", "🍕 Pizza ma fi."],
    "Lebanese": ["🇱🇧 Tabbouleh w kibbeh? Mesh hon.", "😓 Lebanese? Gone."],
    "Man2uch": ["🫓 Man2ouch? Ma l2ayna wala forn.", "💔 Forn ma3atel."],
    "Sushi": ["🍣 Sushi? Ma fi wala samakeh!", "😵 Sushi drowned."],
    "Thai": ["🍜 Thai food? Mesh mawjoudeh.", "🌶️ Thai? No spice."],
    "Coffeeshop": ["☕ Coffee vibes still loading...", "📵 No caffeine here."],
    "Shisha": ["💨 Shisha? No nafas ya bro.", "🚫 Hookah zone gone."],
    "Traditional Gym": ["🏋️‍♂️ Gym? Ma l2ayna weights.", "📉 Dumbbells on order."],
    "Private Studio": ["🏠 Private studio? Mesh hon.", "👻 Studio disappeared."],
    "Pilates ": ["🧘‍♀️ Pilates? Ma fi mat.", "🤸‍♀️ Pilates went zen."],
    "Guesthouse": ["🏡 Guesthouse? La2 ma7al la guests.", "🙃 No room here."],
    "Hotel": ["🛏️ Hotel? Mesh available.", "🏨 No reception."],
    "Supermarket": ["🛒 Shelves are empty bro.", "📦 Grocery mafiy shi."],
    "Clothing - Men": ["👔 No men’s fashion.", "😩 Ma fi jacket."],
    "Clothing - Women": ["👗 Women’s fashion? La2.", "👜 Boutique gone."],
    "Sportswear": ["👟 Sportswear? Ma fi even shooz.", "🎽 No track pants."],
    "Jewelry": ["💍 No bling here.", "👑 Crowns? Not here."],
    "Perfume & Makeup": ["💋 Makeup missing.", "🧴 No scent."],
    "Gift Shop": ["🎁 No gifts, just thoughts.", "📦 No teddy or mug."],
    "Electronics": ["📱 Electronics? Charger 7arban.", "🔌 Power cut zone."],
    "Football Field": ["⚽ Ball? Field gone.", "🥅 No goals."],
    "Tennis Court": ["🎾 Court mawjoud b dreams.", "🧺 No nets."],
    "Padel Court": ["🏓 Padel? Paddles missing.", "🙃 Not even fake court."],
    "Sunset Bar": ["🌅 Sunset? Bar mesh hon.", "🍹 Drink gone with sun."],
    "Nightclub": ["🪩 No party here.", "🥱 DJ went offline."],
    "Men’s Hair Salon": ["✂️ No fades today.", "💈 Barber 3am yet2akhar."],
    "Women’s Hair Salon": ["💇‍♀️ Salon? Ma fi brush.", "🌪️ Hair, no salon."],
    "Nail Salon": ["💅 No polish today.", "🖐️ Buffer still loading."],
    "Makeup Studio": ["💄 Makeup? Studio gone.", "👁️ Liner missing too."],
    "Laser & Skincare": ["✨ Laser mesh mawjoudeh.", "📴 Glow-up postponed."],
    "Ice Cream": ["🍦 Ice cream melted.", "🥵 Freezer broken."],
    "Cake & Pastries": ["🎂 Cake? Oven mafiy.", "🥐 Croissant still rising."],
    "Crepes": ["🥞 Crepes? No Nutella here.", "🍫 Try home maybe."],
    "Arabic Sweets": ["🍮 No ma3moul ya bro.", "🎁 Sweets hiding."],
    "Kaak": ["🥖 Kaak? No cart.", "🍞 Sesame missing."],
    "Donuts": ["🍩 Donuts gone... just holes.", "💤 Still baking."],
    "Natural Places": ["🌱 Ma la2ayna wala view yriye7 l bal."],
    "Religious Sites": ["🌱 Ma la2ayna wala shi for Religious Sites ."],
    "Museums": ["🖼️ Ma la2ayna wala museum.","📚 L tareekh mkhabe hal marra."],
    
    
    

  };

  const fallback = [`😞 Ma l2ayna wala shi for ${subcategory}.`];
  const messages = fallback;
  return messages[Math.floor(Math.random() * messages.length)];
}

//
// 🔥 MAIN API ROUTE
//
/*router.post('/', async (req, res) => {
  const results = req.body.results;

  if (!Array.isArray(results) || results.length === 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  // 🧩 Parse triplets
  const triplets = results.map(result => {
    const parts = result.replace("🌍 ", "").split(" → ");
    const triplet = {
      location: parts[0],
      category: parts[1],
      subcategory: parts[2]
    };
    console.log(`🧩 Triplet received → ${triplet.location} → ${triplet.category} → ${triplet.subcategory}`);
    return triplet;
  });

  try {
    const promises = triplets.map(async ({ location, category, subcategory }) => {
      const [rows] = await db.query(
        `
        SELECT 
          p.name, 
          p.description,
          s.name AS subcategory_name,
          l.name AS location_name
        FROM places p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN subcategories s ON p.subcategory_id = s.id
        LEFT JOIN locations l ON p.location_id = l.id
        WHERE c.name = ? AND s.name = ? AND l.name = ?
        ORDER BY RAND()
        LIMIT 1
        `,
        [category, subcategory, location]
      );

      if (rows.length > 0) {
        console.log(`✅ Match found for ${location} → ${subcategory}: ${rows[0].name}`);
        return { location, subcategory, place: rows[0] };
      } else {
        console.warn(`❌ No match found for ${location} → ${subcategory}`);
        return { location, subcategory, place: null };
      }
    });

    const resultsRaw = await Promise.all(promises);

    // 📦 Group by location
    const grouped = {};

    for (const entry of resultsRaw) {
      const { location, subcategory, place } = entry;
      if (!grouped[location]) grouped[location] = [];

      grouped[location].push({ place, subcategory });
    }

    const response = Object.entries(grouped).map(([location, entries]) => {
      const picks = [];
      const resultLines = [];

      for (const entry of entries) {
        if (entry.place) {
          // Build the full line for result and description
          const msgBody = getSuccessMessage(entry.place.name, entry.place.subcategory_name); // already includes emoji + place
          const fullMsg = ` ${msgBody}`;

          picks.push({
            name: entry.place.name,
            subcategory: entry.place.subcategory_name,
            
          });

          resultLines.push(fullMsg);
        } else {
          const noResultName = getNoResultName(); // 🔥 cache once
          const failMsg = ` ${getFailureMessage(entry.subcategory)}`;
          picks.push({
            name: noResultName,
            subcategory: entry.subcategory,
            
          });

          resultLines.push(failMsg);
        }
      }

      const allMissing = picks.every(p => p.name === "🫤 Ma l2ayna shi ya zalame...");
      return {
        location,
        message: allMissing ? getNotPresentMessage(location) : getLebaneseIntro(location),
        result: resultLines.join(" "),
        picks
      };
    });

    console.log("📤 Final grouped response:", JSON.stringify(response, null, 2));
    res.json({ data: response });

  } catch (err) {
    console.error("❌ Trip results error:", err);
    res.status(500).json({ error: 'Internal server error' });
  }
});*/


/*router.post('/', async (req, res) => {
  const results = req.body.results;

  if (!Array.isArray(results) || results.length === 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  // 🧩 Parse triplets (now just category → subcategory)
  const pairs = results.map(result => {
    const parts = result.replace("🌍 ", "").split(" → ");
    const pair = {
      category: parts[0],
      subcategory: parts[1]
    };
    return pair;
  });

  try {
    // Get all places and ratings in single queries
    const [allPlaces] = await db.query(`
      SELECT p.*, ra.total_ratings, ra.sum_ratings 
      FROM places p 
      LEFT JOIN ratings_aggregated ra ON p.id = ra.place_id 
      WHERE p.is_active = TRUE
    `);
    
    const [allRatings] = await db.query(`SELECT place_id, total_ratings, sum_ratings FROM ratings_aggregated`);

    const promises = pairs.map(async ({ category, subcategory }) => {
      // Find category and subcategory IDs from constants
      const categoryObj = categories.find(c => c.name === category);
      const subcategoryObj = subcategories.find(s => s.name === subcategory && s.categoryId === categoryObj?.id);
      
      if (!categoryObj || !subcategoryObj) {
        return { category, subcategory, place: null };
      }

      // Find matching places from in-memory array
      const matchingPlaces = allPlaces.filter(place => 
        place.category_id === categoryObj.id && 
        place.subcategory_id === subcategoryObj.id
      );

      if (matchingPlaces.length > 0) {
        // Pick random place
        const randomPlace = matchingPlaces[Math.floor(Math.random() * matchingPlaces.length)];
        
        // Calculate rating
        const placeRating = allRatings.find(r => r.place_id === randomPlace.id);
        const average_rating = placeRating && placeRating.total_ratings > 0 
          ? parseFloat((placeRating.sum_ratings / placeRating.total_ratings).toFixed(2))
          : 0;

        // Get names from constants
        const categoryName = categoryObj.name;
        const subcategoryName = subcategoryObj.name;

        const placeWithDetails = {
          ...randomPlace,
          category_name: categoryName,
          subcategory_name: subcategoryName,
          average_rating,
          reviews_count: placeRating?.total_ratings || 0
        };

        return { category, subcategory, place: placeWithDetails };
      } else {
        return { category, subcategory, place: null };
      }
    });

    const resultsRaw = await Promise.all(promises);

    // 📦 Group all results under single location (since no location anymore)
    const picks = [];
    const resultLines = [];

    for (const entry of resultsRaw) {
      if (entry.place) {
        const msgBody = getSuccessMessage(entry.place.name, entry.place.subcategory_name);
        const fullMsg = ` ${msgBody}`;

        picks.push({
          name: entry.place.name,
          subcategory: entry.place.subcategory_name,
          average_rating: entry.place.average_rating,
          reviews_count: entry.place.reviews_count
        });

        resultLines.push(fullMsg);
      } else {
        const noResultName = getNoResultName();
        const failMsg = ` ${getFailureMessage(entry.subcategory)}`;
        
        picks.push({
          name: noResultName,
          subcategory: entry.subcategory,
          average_rating: 0,
          reviews_count: 0
        });

        resultLines.push(failMsg);
      }
    }

    const allMissing = picks.every(p => p.name === "🫤 Ma l2ayna shi ya zalame...");
    const response = [{
      location: "All Locations", // Single location since we removed location filtering
      message: allMissing ? getNotPresentMessage("all locations") : getLebaneseIntro("all locations"),
      result: resultLines.join(" "),
      picks
    }];

    res.json({ data: response });

  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});
  
module.exports = router;
*/



router.post('/', async (req, res) => {
  const results = req.body.results;

  if (!Array.isArray(results) || results.length === 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  // 🧩 Parse triplets (now just category → subcategory)
  const pairs = results.map(result => {
    const parts = result.replace("🌍 ", "").split(" → ");
    const pair = {
      category: parts[0],
      subcategory: parts[1]
    };
    return pair;
  });

  try {
    // Get all places with ratings in single Supabase query
    const { data: allPlaces, error: placesError } = await supabase
      .from('places')
      .select(`
        *,
        ratings_aggregated (total_ratings, sum_ratings)
      `)
      .eq('is_active', true);

    if (placesError) throw placesError;

    const promises = pairs.map(async ({ category, subcategory }) => {
      // Find category and subcategory IDs from constants
      const categoryObj = categories.find(c => c.name === category);
      const subcategoryObj = subcategories.find(s => s.name === subcategory && s.categoryId === categoryObj?.id);
      
      if (!categoryObj || !subcategoryObj) {
        return { category, subcategory, place: null };
      }

      // Find matching places from in-memory array
      const matchingPlaces = allPlaces.filter(place => 
        place.category_id === categoryObj.id && 
        place.subcategory_id === subcategoryObj.id
      );

      if (matchingPlaces.length > 0) {
        // Pick random place
        const randomPlace = matchingPlaces[Math.floor(Math.random() * matchingPlaces.length)];
        
        // Calculate rating
        const placeRating = randomPlace.ratings_aggregated;
        const average_rating = placeRating && placeRating.total_ratings > 0 
          ? parseFloat((placeRating.sum_ratings / placeRating.total_ratings).toFixed(2))
          : 0;

        // Get names from constants
        const categoryName = categoryObj.name;
        const subcategoryName = subcategoryObj.name;

        const placeWithDetails = {
          ...randomPlace,
          category_name: categoryName,
          subcategory_name: subcategoryName,
          average_rating,
          reviews_count: placeRating?.total_ratings || 0
        };

        return { category, subcategory, place: placeWithDetails };
      } else {
        return { category, subcategory, place: null };
      }
    });

    const resultsRaw = await Promise.all(promises);

    // 📦 Group all results under single location (since no location anymore)
    const picks = [];
    const resultLines = [];

    for (const entry of resultsRaw) {
      if (entry.place) {
        const msgBody = getSuccessMessage(entry.place.name, entry.place.subcategory_name);
        const fullMsg = ` ${msgBody}`;

        picks.push({
          name: entry.place.name,
          subcategory: entry.place.subcategory_name,
          average_rating: entry.place.average_rating,
          reviews_count: entry.place.reviews_count
        });

        resultLines.push(fullMsg);
      } else {
        const noResultName = getNoResultName();
        const failMsg = ` ${getFailureMessage(entry.subcategory)}`;
        
        picks.push({
          name: noResultName,
          subcategory: entry.subcategory,
          average_rating: 0,
          reviews_count: 0
        });

        resultLines.push(failMsg);
      }
    }

    const allMissing = picks.every(p => p.name === "🫤 Ma l2ayna shi ya zalame...");
    const response = [{
      location: "All Locations", // Single location since we removed location filtering
      message: allMissing ? getNotPresentMessage("all locations") : getLebaneseIntro("all locations"),
      result: resultLines.join(" "),
      picks
    }];

    res.json({ data: response });

  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
