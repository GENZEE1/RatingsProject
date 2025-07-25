const express = require('express');
const router = express.Router();
const db = require('../db');

// 💬 Lebanese-style Message Generators
function getLebaneseIntro(location) {
  const intros = [
    `🔥 7abibi, you better not miss this in ${location}!`,
    `🎉 Ya mama! Here's what you gotta check out in ${location}:`,
    `😮‍💨 Ufff, ${location} is calling your name!`,
    `🙈 Walay! You won’t believe what's in ${location}:`,
    `🧿 Ya setir ya rab, look what we found in ${location}!`,
    `💃 Ayy nari nari! ${location} has the vibes.`,
    `👀 Wallah bro, ${location} is not joking today!`,
    `🤯 Ya zalame, you have to see this in ${location}!`,
    `🫣 Mch ma32oul! ${location} is full of surprises.`,
    `🚗 Mashina mashina... ${location} is your next stop!`
  ];
  return intros[Math.floor(Math.random() * intros.length)];
}

function getNotPresentMessage(location) {
  const messages = [
    `😶 ${location}? Wallah mafiy shi at all...`,
    `🤷‍♂️ ${location} is still off the radar.`,
    `🙈 ${location} is empty... for now!`,
    `🫢 We couldn’t find anything in ${location}, maybe next time.`,
    `🫠 ${location} is hiding its gems...`,
    `😅 ${location}? We tried, we failed.`
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

function getNoResultName() {
  const names = [
    "🫤 Ma l2ayna shi ya zalame...",
    "😞 Mafi wala ma7al ya bro.",
    "🙃 Mafi shi sorry.",
    "📭 Empty, like my wallet.",
    "🫠 Weyn l makan? Gone with the wind.",
    "🤷‍♂️ Ma fi wala shi l2ayne.",
    "💤 Still searching... ma la2ayna wala chi.",
    "📉 Nada. Zero. Flat.",
    "😮‍💨 Dawarna wala makan fata7 ma3na.",
    "⛔ No vibes, no places, just regrets.",
    "🚧 Under construction... or destruction?",
    "🕵️‍♂️ 3am nfattesh wala chi jehiz.",
    "🙈 Mkhabeen 7alun mni7.",
    "🚫 Spot l makan mesh available halla2.",
    "📦 Shelves empty... locations empty.",
    "🧊 Cold. Silent. Nada.",
    "🧭 GPS kharab, ma l2aynelk shi.",
    "📡 Signal fine, but mafi maken.",
    "🤖 Even AI ma la2a wala maken.",
    "🕳️ Fadyeh ya bro."
  ];

  return names[Math.floor(Math.random() * names.length)];
}



function shufflePickTwo(arr) {
  if (arr.length < 2) return [arr[0], arr[0]];
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 2);
}

function getSuccessMessage(placeName, subcategory) {
  const messagesBySub = {
    "Fast Food": [
      `🍔 ${placeName}? El burger bdaweb!`,
      `🍟 Fries khayele ya bro!.`
    ],
    "Fine Dining": [
      `🕯️ ${placeName} 3anjad classy.`,
      `🍷 Elegance la 2a3la 7add.`
    ],
    "Italian": [
      `🍝 ${placeName} yi3mol pasta bel 7elm.`,
      `🍕 Mamma mia, sho taybe!`
    ],
    "Lebanese": [
      `🇱🇧 ${placeName}? Kibbeh w tawou2 raw3a.`,
      `🥙 Authentic w akel bet nasik martak w hmumak.`
    ],
    "Man2uch": [
      `🫓 ${placeName} 3am y3mol revolution bil zaatar.`,
      `🔥 Man2oushe bel jebneh bet7alle l nhar.`
    ],
    "Sushi": [
      `🐟 ${placeName}? Fresh min el ba7er.`,
      `🍣 Wasabi w vibes like Tokyo.`
    ],
    "Thai": [
      `🌶️ ${placeName} by7rek el lsen w el alb.`,
      `🍜 Thai el 3anjad, not knock-off.`
    ],
    "Coffeeshop": [
      `☕ ${placeName} ahla coffeeshop bl kon.`,
      `🧁 Coffee w sweets b zabtulk your day.`
    ],
    "Shisha": [
      `💨 ${placeName}? Ma7al 3anjad top arguilto.`,
      `😮‍💨 Nafas w vibes ma byt2awmo!`
    ],
    "Traditional Gym": [
      `🏋️‍♂️ ${placeName} hay kermel el gainz.`,
      `💪 Dumbbells w motivation 3ala akher.`
    ],
    "Private Studio": [
      `🏠 ${placeName}? Privacy w focus level elite.`,
      `🎯 Studio bel calm w energy.`
    ],
    "Pilates ": [
      `🧘‍♀️ ${placeName} b yerawwe2 el 3a2el.`,
      `🌀 Stretch w balance w osas w alo w matcha.`
    ],
    "Guesthouse": [
      `🏡 ${placeName} b 7eb el guest w el host.`,
      `🛌 Cozy like teta's house.`
    ],
    "Hotel": [
      `🛏️ ${placeName} 5-star experience men el alb.`,
      `🛎️ Service lal kings ya king.`
    ],
    "Supermarket": [
      `🛒 ${placeName}? Everything men el labné lal Nutella.`,
      `🧺 Shelves full w prices bel ma32oul.`
    ],
    "Clothing - Men": [
      `🧥 ${placeName} ybayyenak boss.`,
      `👟 Style 3al silent mode.`
    ],
    "Clothing - Women": [
      `👗 ${placeName} fashionista heaven.`,
      `👠 Classy looks ma bten7aka.`
    ],
    "Sportswear": [
      `👟 ${placeName} bkhalik tsir ready lal marathon.`,
      `🏃‍♂️ Fits lal motivation.`
    ],
    "Jewelry": [
      `💎 ${placeName} ykhalle kil she shine.`,
      `👑 Bling bling, w el style 3ala full.`
    ],
    "Perfume & Makeup": [
      `💋 ${placeName} ri7to btesba2ak.`,
      `💄 Glam squad ready.`
    ],
    "Gift Shop": [
      `🎁 ${placeName} b ykhalle el gift y7ki.`,
      `🧸 Cute w clever.`
    ],
    "Electronics": [
      `🔌 ${placeName}? men 3alam tene.`,
      `📱 Smart devices w smart prices.`
    ],
    "Football Field": [
      `⚽ ${placeName} goal after goal.`,
      ` Turf w vibes lal team.`
    ],
    "Tennis Court": [
      `🎾 ${placeName} btsir mtl Federer.`,
      `🧺 Match point b tamer.`
    ],
    "Padel Court": [
      `🏓 ${placeName} pure padel energy.`,
      `💥 Vibes w raket bel hawa w nswen.`
    ],
    "Sunset Bar": [
      `🌅 ${placeName} sunset ya bro mesh normal. shi jnun!`,
      `🍹 Drinks w views ta nense el denye.`
    ],
    "Nightclub": [
      `🕺 ${placeName}? DJ w lights ma b y7ello.`,
      `🎧 Beats 3al akher.`
    ],
    "Men’s Hair Salon": [
      `✂️ ${placeName} y3mellak aset chaara bteb2a bel memory.`,
      `💈 El style y7ki 3annak.`
    ],
    "Women’s Hair Salon": [
      `💇‍♀️ ${placeName} hair w glamour ensemble.`,
      `✨ Tresse w shine without filter.`
    ],
    "Nail Salon": [
      `💅 ${placeName} claws on fleek.`,
      `🎨 Color palette mashallah.`
    ],
    "Makeup Studio": [
      `💄 ${placeName} 3am y3mol faces transform.`,
      `👁️ El eyeliner snipes.`
    ],
    "Laser & Skincare": [
      `✨ ${placeName}? Skin like glass.`,
      `🧖‍♀️ Glow up activated.`
    ],
    "Ice Cream": [
      `🍦 ${placeName} mnih bl shob.`,
      `🍨 Flavors ma btensiyun wlo.`
    ],
    "Cake & Pastries": [
      `🎂 ${placeName} byetla3 re7to mn sherke.`,
      `🧁 Sugar rush.`
    ],
    "Crepes": [
      `🥞 ${placeName} Nutella overdose!`,
      `🍫 Folded goodness bel da2.`
    ],
    "Arabic Sweets": [
      `🍮 ${placeName} 3asal w semsem bel 2alb.`,
      `🍬 Ma3moul atyab mn ma3mul setak.`
    ],
    "Kaak": [
      `🥖 ${placeName} kaaké men ri7ta.`,
      `🌰 Crunch w nostalgia together.`
    ],
    "Donuts": [
      `🍩 ${placeName}? Donuts like dreams.`,
      `🎯 Fluffy w glazed perfection.`
    ],
    "Natural Places": [
      `🌿 ${placeName}? Like nature’s own selfie spot.`,
      `🌞 Sun, breeze, w 7elwe l view... All at ${placeName}.`
    ],
    "Religious Sites": [
      `🙏 A sacred stop , ${placeName}.`
    ],
    "Museums": [
      `🖼️ ${placeName} 3am ye7ki tari5 w style.`,
      `📚 Msh just info... ${placeName} is an experience.`
    ]
    
    
  };

  const fallback = [`😎 ${placeName} is lit for ${subcategory}.`, `🔥 ${placeName}? You must try ${subcategory}.`];

  const lines = messagesBySub[subcategory] || fallback;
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
  const messages = messagesBySub[subcategory] || fallback;
  return messages[Math.floor(Math.random() * messages.length)];
}

//
// 🔥 MAIN API ROUTE
//
router.post('/', async (req, res) => {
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
            description: fullMsg
          });

          resultLines.push(fullMsg);
        } else {
          const noResultName = getNoResultName(); // 🔥 cache once
          const failMsg = ` ${getFailureMessage(entry.subcategory)}`;
          picks.push({
            name: noResultName,
            subcategory: entry.subcategory,
            description: failMsg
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
});


  
module.exports = router;
