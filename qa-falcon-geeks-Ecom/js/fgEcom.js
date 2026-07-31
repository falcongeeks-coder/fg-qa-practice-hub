// ============================================================
// CATALOG DATA
// Single source of truth for the store's category taxonomy and product
// listings. Category tiles, filter tabs, the "All Categories" search
// dropdown, and the product shelf are all generated from this data
// instead of being hand-authored piecemeal in the DOM/JS.
// ============================================================

// Master category -> its subcategories (id + short description) and the
// icon shown on its tile / the search dropdown.
const CATEGORY_TAXONOMY = [
  {
    master: "Fashion",
    icon: "👗",
    subcategories: [
      { id: "Women", desc: "Dresses, Tops, Bottoms, Activewear, Outerwear" },
      { id: "Men", desc: "Shirts, T-shirts, Pants, Jackets" },
      { id: "Kids", desc: "Clothing for children of all ages" },
    ],
  },
  {
    master: "Apparel",
    icon: "👟",
    subcategories: [{ id: "Footwear", desc: "Shoes, Boots, Sandals, Sneakers" }],
  },
  {
    master: "Accessories",
    icon: "👜",
    subcategories: [
      { id: "Accessories", desc: "Jewelry, Watches, Bags, Belts, Hats" },
    ],
  },
  {
    master: "Gadgets",
    icon: "📱",
    subcategories: [
      { id: "Mobiles & Tablets", desc: "Smartphones, Tablets, Smartwatches, Power Banks" },
      { id: "Computers & Laptops", desc: "Desktops, Laptops, Keyboards, Monitors" },
      { id: "Audio", desc: "Headphones, Earbuds, Speakers" },
    ],
  },
  {
    master: "Electronics",
    icon: "🔌",
    subcategories: [
      { id: "Smart Home & Appliances", desc: "Smart thermostats, security systems, kitchen appliances" },
    ],
  },
  {
    master: "Furniture",
    icon: "🛋️",
    subcategories: [{ id: "Furniture", desc: "Living Room, Bedroom, Office, Outdoor" }],
  },
  {
    master: "Home",
    icon: "🏠",
    subcategories: [
      { id: "Decor", desc: "Rugs, Lighting, Wall Art, Cushions" },
      { id: "Bath", desc: "Towels, Shower Accessories, Bathmats" },
    ],
  },
  {
    master: "Kitchen",
    icon: "🍽️",
    subcategories: [{ id: "Kitchen & Dining", desc: "Cookware, Tableware, Storage" }],
  },
  {
    master: "Beauty & Personal Care",
    icon: "💄",
    subcategories: [
      { id: "Skincare", desc: "Cleansers, moisturizers, serums" },
      { id: "Haircare", desc: "Shampoos, conditioners, treatments" },
      { id: "Personal Care", desc: "Deodorants, soaps, lotions" },
      { id: "Makeup", desc: "Foundation, concealer, powder" },
    ],
  },
  {
    master: "Sports, Fitness & Outdoors",
    icon: "🏋️",
    subcategories: [
      { id: "Exercise & Fitness", desc: "Yoga mats, dumbbells, treadmills" },
      { id: "Outdoor Recreation", desc: "Hiking boots, camping gear, fishing equipment" },
      { id: "Sports Gear", desc: "Team sports equipment, racquet sports gear" },
    ],
  },
  {
    master: "Baby, Kids & Toys",
    icon: "🧸",
    subcategories: [
      { id: "Toys", desc: "Educational toys, games, dolls" },
      { id: "Baby Gear", desc: "Strollers, car seats, cribs" },
      { id: "Kids Apparel", desc: "Clothing for children of all ages" },
    ],
  },
  {
    master: "Learning Kits",
    icon: "🎓",
    subcategories: [
      { id: "java", desc: "Java programming courses and bootcamps" },
      { id: "selenium", desc: "Selenium & Playwright automation courses" },
      { id: "bundle", desc: "Combo packs and multi-course bundles" },
      { id: "ebook", desc: "Digital guides and quick-reference eBooks" },
    ],
  },
];

// Flat list of { id, name (master), desc } — kept so existing code that
// reads/filters by subcategory id doesn't need to change.
const newCategories = CATEGORY_TAXONOMY.flatMap((group) =>
  group.subcategories.map((sub) => ({
    id: sub.id,
    name: group.master,
    desc: sub.desc,
  })),
);

// Every subcategory id in the taxonomy above is already unique, so this is
// just the flat list — no de-duping needed, unlike the old hand-built array.
const uniqueCategories = newCategories;

// Master category name -> its subcategory ids, e.g. "Fashion" -> ["Women","Men","Kids"]
const masterCategoryMap = CATEGORY_TAXONOMY.reduce((acc, group) => {
  acc[group.master] = group.subcategories.map((sub) => sub.id);
  return acc;
}, {});

// Master category name -> icon (category tiles + search dropdown read this).
const masterCategoryIcons = CATEGORY_TAXONOMY.reduce((acc, group) => {
  acc[group.master] = group.icon;
  return acc;
}, {});


// ------------------------------------------------------------
// Product catalog — at least 10 products per subcategory, keyed by
// subcategory id. Each entry is a compact [name, price, description]
// tuple; buildCatalog() below expands these into full product records
// so the data stays easy to scan and extend.
// ------------------------------------------------------------
const PRODUCT_CATALOG = {
  Women: [
    ["Floral Wrap Dress", 1799, "Breathable floral print wrap dress for everyday wear."],
    ["High-Waist Skinny Jeans", 1499, "Stretch-fit denim jeans with a flattering high waist."],
    ["Silk Blouse", 1999, "Elegant satin-finish blouse for office or evening wear."],
    ["Quilted Denim Jacket", 2299, "Classic denim jacket with quilted lining for layering."],
    ["Yoga Leggings", 899, "Squat-proof stretch leggings for workouts and everyday wear."],
    ["Wool Blend Trench Coat", 3499, "Double-breasted trench coat for a polished winter look."],
    ["Floral Maxi Sundress", 1699, "Flowy maxi dress with adjustable straps for summer days."],
    ["Cropped Knit Cardigan", 1099, "Soft knit cardigan that pairs easily with any outfit."],
    ["Pleated Midi Skirt", 1299, "A-line pleated skirt with a comfortable elastic waistband."],
    ["Satin Slip Dress", 1899, "Bias-cut satin slip dress for date nights and parties."],
  ],
  Men: [
    ["Slim Fit Chinos", 1399, "Wrinkle-resistant chinos with a tailored slim fit."],
    ["Oxford Cotton Shirt", 1299, "Breathable oxford weave shirt for smart-casual wear."],
    ["Bomber Jacket", 2499, "Lightweight bomber jacket with ribbed cuffs and hem."],
    ["Graphic Print T-Shirt", 599, "100% cotton tee with a bold front print."],
    ["Cargo Shorts", 999, "Multi-pocket cotton cargo shorts for everyday comfort."],
    ["Wool Blend Sweater", 1799, "Crew-neck sweater that keeps you warm without the bulk."],
    ["Classic Denim Jacket", 2199, "Rugged denim jacket with a classic button-front design."],
    ["Tapered Track Pants", 899, "Tapered joggers with zip pockets for gym or travel."],
    ["Formal Blazer", 3999, "Two-button blazer tailored for weddings and business meets."],
    ["Henley Long Sleeve Tee", 799, "Soft cotton henley with a three-button placket."],
  ],
  Kids: [
    ["Cartoon Print T-Shirt", 399, "Soft cotton tee with a fun cartoon print for kids."],
    ["Denim Dungaree Set", 899, "Adjustable-strap dungaree with a printed tee underneath."],
    ["Fleece Hoodie", 799, "Cozy fleece hoodie with a kangaroo pocket."],
    ["Cotton Pyjama Set", 599, "Breathable cotton nightwear set for comfortable sleep."],
    ["Party Frock", 1199, "Layered tulle frock for birthdays and special occasions."],
    ["Kids Raincoat with Bag", 699, "Waterproof raincoat with a matching hood-attached bag."],
    ["School Uniform Shirt", 449, "Durable cotton-poly shirt built for daily school wear."],
    ["Winter Puffer Jacket", 1399, "Insulated puffer jacket to keep kids warm outdoors."],
    ["Character Print Sneakers", 999, "Lightweight sneakers with a favorite-character print."],
    ["Toddler Cotton Romper", 549, "Snap-button romper for easy toddler dressing."],
  ],
  Footwear: [
    ["Running Shoes", 2499, "Cushioned running shoes with breathable mesh upper."],
    ["Canvas Sneakers", 1299, "Classic lace-up canvas sneakers for daily wear."],
    ["Leather Loafers", 2999, "Slip-on leather loafers for a smart-casual look."],
    ["Ankle Boots", 3299, "Zip-up ankle boots with a low block heel."],
    ["Flip Flops", 399, "Lightweight rubber flip-flops for home and the beach."],
    ["Sports Sandals", 999, "Adjustable-strap sandals with grippy outdoor soles."],
    ["Formal Oxford Shoes", 3499, "Leather oxford shoes finished for formal occasions."],
    ["High-Top Sneakers", 2199, "Padded-collar high-tops with a retro silhouette."],
    ["Ballet Flats", 1199, "Soft round-toe flats for all-day comfort."],
    ["Waterproof Hiking Boots", 3999, "Ankle-support boots with a waterproof membrane."],
  ],
  Accessories: [
    ["Genuine Leather Wallet", 999, "Slim bi-fold wallet with multiple card slots."],
    ["Analog Wristwatch", 2499, "Stainless steel analog watch with a scratch-resistant dial."],
    ["Polarized Sunglasses", 1299, "UV400 polarized sunglasses with a lightweight frame."],
    ["Canvas Tote Bag", 799, "Durable canvas tote for daily errands and books."],
    ["Silver Hoop Earrings", 599, "Lightweight hoops finished in tarnish-resistant silver."],
    ["Reversible Leather Belt", 899, "Two-tone reversible belt with a rotating buckle."],
    ["Printed Silk Scarf", 1099, "Lightweight silk-blend scarf with an all-season print."],
    ["Classic Baseball Cap", 499, "Adjustable cotton cap with embroidered detailing."],
    ["Crossbody Sling Bag", 1499, "Compact sling bag with a padded adjustable strap."],
    ["Beaded Charm Bracelet", 699, "Handcrafted bead bracelet with a magnetic clasp."],
  ],
  "Mobiles & Tablets": [
    ["Smartphone X100", 15999, "Latest 5G smartphone with OLED display."],
    ["Tab Pro 11", 12999, "Lightweight tablet with stylus support."],
    ["Budget Smartphone Lite", 8999, "Reliable everyday smartphone with a large battery."],
    ["Rugged Outdoor Phone", 13999, "Shockproof, dustproof phone built for the outdoors."],
    ["Kids Learning Tablet 10-inch", 6999, "Parental-control tablet preloaded with learning apps."],
    ["Stylus Pro Drawing Tablet", 21999, "Pressure-sensitive tablet for sketching and note-taking."],
    ["Foldable Smartphone Flex", 89999, "Foldable-display flagship with a multi-tasking mode."],
    ["5G Smartphone Pro Max", 42999, "Flagship smartphone with a pro-grade camera system."],
    ["E-Reader Paperlight", 9999, "Glare-free e-ink reader with weeks of battery life."],
    ["Dual-SIM Smartphone Neo", 10999, "Dual-SIM phone with a 6.5-inch display and fast charging."],
  ],
  "Computers & Laptops": [
    ["ZenBook Pro Laptop", 75000, "Powerful laptop for creators."],
    ["15-inch Business Laptop", 54999, "Reliable everyday laptop built for office work."],
    ["Ultrabook Air 13", 68999, "Thin-and-light ultrabook with all-day battery life."],
    ["Gaming Laptop RTX Edition", 98999, "High-refresh gaming laptop with dedicated graphics."],
    ["2-in-1 Convertible Laptop", 61999, "Touchscreen convertible that flips into tablet mode."],
    ["Mechanical Keyboard RGB", 3499, "Hot-swappable mechanical keyboard with per-key RGB."],
    ["Wireless Ergonomic Mouse", 1299, "Silent-click wireless mouse with an ergonomic grip."],
    ["27-inch 4K Monitor", 27999, "IPS 4K monitor with slim bezels for multitasking."],
    ["External SSD 1TB", 8999, "Portable SSD with fast USB-C transfer speeds."],
    ["HD Webcam Pro", 2999, "1080p webcam with autofocus for video calls."],
  ],
  Audio: [
    ["Wireless Earbuds Pro", 3999, "True wireless earbuds with active noise cancellation."],
    ["Over-Ear Noise Cancelling Headphones", 8999, "Studio-grade headphones with 30-hour battery life."],
    ["BoomBox Mini Speaker", 2999, "Portable Bluetooth speaker with deep bass."],
    ["Soundbar 2.1 Home Theatre", 6999, "Compact soundbar with a wireless subwoofer."],
    ["Sport Earbuds Waterproof", 2499, "Sweat-proof earbuds with secure ear hooks."],
    ["Studio Monitor Headphones", 5999, "Flat-response headphones for mixing and mastering."],
    ["Portable Party Speaker", 4499, "Splash-resistant speaker with built-in party lights."],
    ["Smart Speaker with Assistant", 3499, "Voice-controlled speaker for music and smart home control."],
    ["Gaming Headset 7.1", 3299, "Surround-sound headset with a detachable mic."],
    ["Bluetooth Turntable Speaker", 12999, "Vinyl turntable with built-in Bluetooth speakers."],
  ],
  "Smart Home & Appliances": [
    ["CoolAir 1.5 Ton AC", 24999, "Energy efficient split AC."],
    ["UltraView 55-inch 4K TV", 35000, "Smart LED TV with HDR."],
    ["WashMate 7Kg Washing Machine", 18999, "Fully automatic washing machine for families."],
    ["Robot Vacuum Cleaner", 15999, "App-controlled robot vacuum with auto-recharge."],
    ["Smart WiFi Bulb 4-Pack", 1999, "Dimmable smart bulbs controllable from your phone."],
    ["Double Door Refrigerator", 28999, "Frost-free refrigerator with a large vegetable crisper."],
    ["Microwave Convection Oven", 9999, "20L convection oven with grill and bake modes."],
    ["Smart Video Doorbell", 4999, "HD doorbell camera with motion alerts and two-way audio."],
    ["HEPA Air Purifier", 11999, "True HEPA purifier for allergen and odor removal."],
    ["RO+UV Water Purifier", 13999, "Multi-stage purifier for safe, great-tasting drinking water."],
  ],
  Furniture: [
    ["Modern 3-Seater Sofa", 45000, "Comfortable and stylish sofa set for your living room."],
    ["Dining Table Set 6-Seater", 25000, "Elegant dining table set for your home."],
    ["Study Table with Drawer", 6999, "Compact study desk with a built-in storage drawer."],
    ["Queen Size Bed Frame", 18999, "Solid-wood bed frame with a padded headboard."],
    ["5-Tier Bookshelf", 7999, "Open-shelf bookcase for books, decor, and storage."],
    ["Recliner Armchair", 22999, "Push-back recliner with a padded footrest."],
    ["3-Door Wardrobe", 19999, "Spacious wardrobe with hanging space and shelves."],
    ["TV Entertainment Unit", 10999, "Media console with cable-management and storage drawers."],
    ["Ergonomic Office Chair", 8999, "Adjustable-height chair with lumbar support."],
    ["Bean Bag Lounger XXL", 2499, "Fabric bean bag filled with premium foam beads."],
  ],
  Decor: [
    ["Wall Art Canvas Set (3-Piece)", 1999, "Framed canvas set for living room and bedroom walls."],
    ["Warm White LED String Lights", 599, "10-meter fairy lights for festive and everyday decor."],
    ["Area Rug 5x7", 3499, "Machine-washable area rug with a geometric pattern."],
    ["Ceramic Table Lamp", 1799, "Bedside lamp with a fabric shade and warm glow."],
    ["Throw Pillow Covers (Set of 2)", 699, "Textured cushion covers to refresh any sofa."],
    ["Round Wall Mirror", 2299, "Metal-framed mirror for entryways and living rooms."],
    ["Artificial Plant Set", 1299, "Realistic potted plants that need zero maintenance."],
    ["Collage Photo Frame Set", 999, "Multi-opening frame for displaying favorite memories."],
    ["Scented Candle Gift Set", 899, "Soy-wax candles in three relaxing fragrances."],
    ["Modern Wall Clock", 1199, "Silent-sweep wall clock with a minimalist dial."],
  ],
  Bath: [
    ["Cotton Bath Towel Set", 999, "Quick-dry cotton towels in a set of four."],
    ["Waterproof Shower Curtain", 599, "Mold-resistant shower curtain with rust-proof grommets."],
    ["Anti-Slip Bathmat", 499, "Memory-foam bathmat with a non-slip backing."],
    ["Bathroom Storage Caddy", 799, "Rust-proof caddy for shampoo, soap, and loofahs."],
    ["Loofah & Sponge Set", 299, "Exfoliating bath sponges for daily use."],
    ["Ceramic Soap Dispenser Set", 699, "Matching dispenser set for sinks and showers."],
    ["Toilet Brush & Holder", 449, "Compact brush with a spill-proof holder."],
    ["Cotton Bath Robe", 1499, "Absorbent bathrobe with a tie-waist and hood."],
    ["Rain Shower Head", 1299, "Wide rain-style shower head with adjustable settings."],
    ["Bathroom Storage Cabinet", 3499, "Freestanding cabinet with shelves for towels and toiletries."],
  ],
  "Kitchen & Dining": [
    ["Non-Stick Cookware Set (5-Piece)", 3499, "Induction-friendly cookware with a durable non-stick coating."],
    ["Stainless Steel Cutlery Set", 1499, "24-piece cutlery set for everyday dining."],
    ["Dinner Plate Set (12-Piece)", 1999, "Chip-resistant ceramic dinnerware for daily use."],
    ["Mixer Grinder 750W", 3999, "Multi-jar grinder for chutneys, batters, and spices."],
    ["Air Fryer 4L", 6999, "Oil-free air fryer for crispy, healthier meals."],
    ["Bamboo Chopping Board Set", 899, "Set of 3 boards for meat, veg, and fruit."],
    ["Glass Storage Container Set", 1299, "Airtight glass containers for pantry storage."],
    ["Electric Kettle 1.5L", 1199, "Auto-shutoff kettle that boils water in minutes."],
    ["Ceramic Coffee Mug Set", 799, "Set of 6 mugs for coffee and tea lovers."],
    ["Wooden Knife Block Set", 2499, "6-piece knife set with a stand and sharpener."],
  ],
  Skincare: [
    ["Vitamin C Face Serum", 799, "Brightening serum for even-toned, glowing skin."],
    ["Hydrating Face Moisturizer", 599, "Lightweight, non-greasy daily moisturizer."],
    ["Sunscreen SPF 50", 549, "Broad-spectrum sunscreen with a matte finish."],
    ["Detoxifying Clay Face Mask", 449, "Deep-cleansing mask for oily and combination skin."],
    ["Micellar Cleansing Water", 399, "No-rinse cleanser that removes makeup and impurities."],
    ["Under Eye Cream", 699, "Cooling gel cream for puffiness and dark circles."],
    ["Exfoliating Face Scrub", 349, "Gentle scrub with natural exfoliating beads."],
    ["Rosewater Facial Toner", 299, "Alcohol-free toner that refreshes and hydrates."],
    ["Aloe Vera Soothing Gel", 249, "99% pure gel for skin and sun-care relief."],
    ["Night Repair Cream", 899, "Overnight cream that nourishes while you sleep."],
  ],
  Haircare: [
    ["Anti-Dandruff Shampoo", 349, "Medicated shampoo that controls flakes and itching."],
    ["Argan Oil Hair Conditioner", 399, "Deep-conditioning formula for smooth, frizz-free hair."],
    ["Hair Growth Serum", 899, "Lightweight serum that targets thinning hair."],
    ["Keratin Hair Mask", 599, "Weekly repair mask for damaged, chemically-treated hair."],
    ["Dry Shampoo Spray", 449, "Refreshes hair and absorbs oil between washes."],
    ["Hair Straightening Cream", 349, "Heat-activated cream for a smooth, sleek finish."],
    ["Curl Defining Cream", 499, "Frizz-control cream that enhances natural curls."],
    ["Wooden Scalp Massager Brush", 299, "Gentle massaging brush for shampooing and scalp care."],
    ["Heat Protectant Spray", 399, "Shields hair from heat styling damage up to 230°C."],
    ["Ayurvedic Hair Oil Blend", 349, "Traditional oil blend for stronger, nourished hair."],
  ],
  "Personal Care": [
    ["Roll-On Deodorant", 199, "24-hour odor protection with a light fragrance."],
    ["Moisturizing Body Wash", 299, "Creamy body wash that cleanses without drying skin."],
    ["Hand Cream Trio Set", 449, "Travel-size hand creams in three fragrances."],
    ["Electric Toothbrush", 1999, "Rechargeable toothbrush with multiple cleaning modes."],
    ["Shea Butter Body Lotion", 349, "Rich lotion for 48-hour moisturization."],
    ["Lip Balm Set (Pack of 3)", 249, "Nourishing balms with SPF protection."],
    ["Cordless Hair Removal Trimmer", 899, "Painless trimmer for face and body."],
    ["Handmade Bar Soap Gift Set", 599, "Set of 4 natural soaps in assorted scents."],
    ["Cracked Foot Repair Cream", 349, "Intensive cream for dry, cracked heels."],
    ["Perfume Body Mist", 449, "Long-lasting fragrance mist for everyday freshness."],
  ],
  Makeup: [
    ["Matte Liquid Lipstick", 449, "Transfer-proof matte lipstick in a rich pigment."],
    ["Compact Foundation SPF", 599, "Buildable coverage compact with sun protection."],
    ["12-Color Eyeshadow Palette", 799, "Matte and shimmer shades for day-to-night looks."],
    ["Waterproof Mascara", 399, "Smudge-proof mascara for long, defined lashes."],
    ["Makeup Setting Spray", 549, "All-day setting spray for a fresh, matte finish."],
    ["Blush Duo Compact", 449, "Two-tone blush for a natural flush of color."],
    ["Black Eyeliner Pen", 299, "Precision-tip liner for sharp, smudge-free lines."],
    ["10-Piece Makeup Brush Set", 899, "Soft synthetic brushes with a travel pouch."],
    ["BB Cream SPF 30", 399, "Lightweight tinted cream that evens skin tone."],
    ["Highlighter Palette", 599, "Shimmering shades for a luminous, lit-from-within glow."],
  ],
  "Exercise & Fitness": [
    ["Non-Slip Yoga Mat", 899, "6mm cushioned mat with a non-slip surface."],
    ["Adjustable Dumbbell Set", 3999, "Space-saving dumbbells adjustable from 2.5kg to 20kg."],
    ["Resistance Bands Set", 599, "5-level resistance bands for strength and mobility training."],
    ["Foldable Treadmill", 24999, "Space-saving treadmill with incline and speed presets."],
    ["Speed Skipping Rope", 399, "Ball-bearing rope for cardio and HIIT workouts."],
    ["High-Density Foam Roller", 699, "Muscle-recovery roller for pre and post-workout use."],
    ["Stationary Exercise Bike", 15999, "Magnetic-resistance bike with an LCD tracker."],
    ["Doorway Pull-Up Bar", 999, "No-drill pull-up bar for home upper-body workouts."],
    ["Padded Gym Gloves", 499, "Breathable gloves with wrist support for lifting."],
    ["Fitness Tracker Band", 2499, "Heart-rate and step tracker with sleep monitoring."],
  ],
  "Outdoor Recreation": [
    ["Hiking Backpack 40L", 2999, "Trail-ready backpack with a rain cover and hydration sleeve."],
    ["4-Person Camping Tent", 5999, "Waterproof tent that sets up in minutes."],
    ["Trekking Pole Pair", 1499, "Adjustable aluminum poles with shock absorbers."],
    ["All-Season Sleeping Bag", 2499, "Insulated sleeping bag rated for cold-weather camping."],
    ["Insulated Water Bottle 1L", 899, "Keeps drinks cold for 24 hours, hot for 12."],
    ["Portable Camping Stove", 1799, "Compact butane stove for outdoor cooking."],
    ["Fishing Rod & Reel Combo", 2499, "Beginner-friendly combo for freshwater fishing."],
    ["Compact Binoculars 10x42", 3499, "Lightweight binoculars for hiking and bird watching."],
    ["Rechargeable LED Headlamp", 799, "Hands-free headlamp with multiple brightness modes."],
    ["Waterproof Picnic Blanket", 999, "Foldable blanket with a waterproof underside."],
  ],
  "Sports Gear": [
    ["Size 5 Football", 899, "Match-quality football for turf and grass play."],
    ["Badminton Racket Set (2 Rackets)", 1299, "Lightweight rackets with shuttlecocks included."],
    ["Cricket Bat - Kashmir Willow", 1999, "Full-size bat suited for tennis-ball cricket."],
    ["Indoor/Outdoor Basketball", 999, "Composite-leather basketball for all court surfaces."],
    ["Table Tennis Paddle Set", 799, "2 paddles with 3 balls for casual play."],
    ["Cycling Helmet", 1499, "Ventilated helmet with an adjustable fit dial."],
    ["Anti-Fog Swimming Goggles", 499, "UV-protected goggles with a leak-proof seal."],
    ["Yoga Block Set (2-Pack)", 599, "High-density foam blocks for support and stability."],
    ["Boxing Gloves 12oz", 1299, "Padded gloves for training and sparring."],
    ["Official Size Volleyball", 899, "Soft-touch volleyball for indoor and beach play."],
  ],
  Toys: [
    ["Building Blocks Set (150 pcs)", 999, "Colorful interlocking blocks for creative building play."],
    ["Remote Control Car", 1499, "High-speed RC car with a rechargeable battery."],
    ["100-Piece Jigsaw Puzzle", 499, "Educational puzzle for family game time."],
    ["Plush Teddy Bear", 699, "Soft, huggable teddy bear for all ages."],
    ["Family Board Game Pack", 899, "Classic board game for game nights with the family."],
    ["Art & Craft Kit", 799, "All-in-one kit with colors, paper, and craft supplies."],
    ["Wooden Dollhouse Playset", 2499, "Multi-room dollhouse with furniture accessories."],
    ["Action Figure Set", 999, "Poseable action figures with accessories."],
    ["Musical Toy Piano", 1299, "Mini piano with keys, songs, and light-up buttons."],
    ["Mini Drone for Kids", 1999, "Beginner-friendly drone with altitude hold."],
  ],
  "Baby Gear": [
    ["Lightweight Baby Stroller", 6999, "Foldable stroller with a reclining seat and canopy."],
    ["Convertible Car Seat", 8999, "Rear- and forward-facing car seat for growing kids."],
    ["Wooden Baby Crib", 12999, "Solid-wood crib with adjustable mattress height."],
    ["Video Baby Monitor", 4999, "Night-vision monitor with two-way audio."],
    ["Diaper Bag Backpack", 1999, "Multi-pocket backpack with an insulated bottle pocket."],
    ["Baby Bottle Warmer", 1499, "Quick, even warming for bottles and baby food."],
    ["Foldable High Chair", 3499, "Adjustable-height high chair with a removable tray."],
    ["Ergonomic Baby Carrier", 2499, "Multi-position carrier for newborns to toddlers."],
    ["Nursery Night Light", 899, "Soft-glow night light with adjustable brightness."],
    ["Baby Bath Tub", 999, "Contoured tub with a non-slip support sling."],
  ],
  "Kids Apparel": [
    ["Kids Winter Jacket", 1299, "Insulated jacket to keep kids warm in cold weather."],
    ["Girls Party Dress", 1199, "Tulle-layered dress for parties and celebrations."],
    ["Boys Denim Jeans", 799, "Durable stretch-denim jeans for everyday play."],
    ["Kids Casual Sneakers", 999, "Easy-velcro sneakers for growing feet."],
    ["School Backpack", 899, "Padded-strap backpack with multiple compartments."],
    ["Kids Rain Boots", 599, "Waterproof boots with a fun printed design."],
    ["Toddler Sun Hat", 349, "Wide-brim hat with UPF sun protection."],
    ["Kids Cotton Pajama Set", 549, "Soft cotton sleepwear set for kids."],
    ["Kids Swimwear Set", 699, "Quick-dry swimwear with UPF sun protection."],
    ["Kids Sports Shoes", 899, "Lightweight shoes built for running and play."],
  ],
};

// Turns a category id into a URL/id-safe slug, e.g. "Mobiles & Tablets" -> "mobiles-and-tablets"
function slugify(str) {
  return str
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");
}

// Expands PRODUCT_CATALOG's compact tuples into full product records with
// a globally-unique productId (category slug + index — collision-proof
// even across categories with similar names, e.g. "Kids" vs "Kids Apparel").
function buildCatalog(catalog, taxonomy) {
  const subcategoryToMaster = taxonomy.reduce((acc, group) => {
    group.subcategories.forEach((sub) => {
      acc[sub.id] = group.master;
    });
    return acc;
  }, {});

  return Object.entries(catalog).flatMap(([categoryId, items]) => {
    const master = subcategoryToMaster[categoryId] || categoryId;
    const slug = slugify(categoryId);
    return items.map(([name, price, desc], index) => ({
      productId: `P-${slug}-${index + 1}`,
      categoryId,
      category: master,
      name,
      price,
      desc,
    }));
  });
}

// ------------------------------------------------------------
// Learning Kit products — migrated from the old hardcoded HTML product
// cards. Kept as fully explicit records (rather than PRODUCT_CATALOG
// tuples) so every id, price, rating, and badge stays byte-identical to
// what was previously hand-authored in index.html — anything (e.g. a
// Selenium test) that locates these by id/name/text keeps working.
// ------------------------------------------------------------
const LEARNING_KIT_PRODUCTS = [
  {
    productId: "p1",
    categoryId: "java",
    category: "Learning Kits",
    name: "Java Fundamentals Bootcamp",
    price: 499,
    originalPrice: 899,
    desc: "Master syntax, variables, loops, arrays, OOP, and collections through structured lessons and coding examples.",
    badge: "Top Rated",
    stars: "★★★★★",
    ratingLabel: "4.9 • 2.1k learners",
    shape: "course",
  },
  {
    productId: "p2",
    categoryId: "selenium",
    category: "Learning Kits",
    name: "Selenium WebDriver Essentials",
    price: 799,
    originalPrice: 1299,
    desc: "Practice locators, waits, forms, tables, alerts, windows, and real-world browser automation workflows.",
    badge: "Hot",
    stars: "★★★★★",
    ratingLabel: "4.8 • 1.7k learners",
    shape: "selenium",
  },
  {
    productId: "p3",
    categoryId: "bundle",
    category: "Learning Kits",
    name: "Java + Selenium Combo Kit",
    price: 1299,
    originalPrice: 2199,
    desc: "A complete path covering Java foundations, Selenium, test structure, reusable methods, and mini projects.",
    badge: "Bundle",
    stars: "★★★★★",
    ratingLabel: "5.0 • 3.4k learners",
    shape: "combo",
  },
  {
    productId: "p4",
    categoryId: "ebook",
    category: "Learning Kits",
    name: "Automation Interview E-book Pack",
    price: 299,
    originalPrice: 599,
    desc: "Quick prep notes covering Java, Selenium, TestNG, framework design, and practical interview questions.",
    badge: "E-book",
    stars: "★★★★☆",
    ratingLabel: "4.6 • 980 learners",
    shape: "bookstack",
  },
  {
    productId: "p5",
    categoryId: "selenium",
    category: "Learning Kits",
    name: "Selenium Practice Project Vault",
    price: 999,
    originalPrice: 1599,
    desc: "Mock shopping, login, checkout, and user flows ideal for selectors, assertions, and automation exercises.",
    badge: "New",
    stars: "★★★★★",
    ratingLabel: "4.9 • 1.2k learners",
    shape: "console",
  },
  {
    productId: "p6",
    categoryId: "java",
    category: "Learning Kits",
    name: "Java Collections & Streams Deep Dive",
    price: 649,
    originalPrice: 1099,
    desc: "Understand advanced collection APIs, stream processing, comparators, and efficient Java patterns.",
    badge: "Popular",
    stars: "★★★★★",
    ratingLabel: "4.7 • 1.4k learners",
    shape: "course",
  },
  {
    productId: "p7",
    categoryId: "bundle",
    category: "Learning Kits",
    name: "Framework Builder Pro Bundle",
    price: 1599,
    originalPrice: 2799,
    desc: "Page Object Model, utilities, reusable waits, reporting ideas, and framework folder strategies.",
    badge: "Pro",
    stars: "★★★★★",
    ratingLabel: "5.0 • 860 learners",
    shape: "combo",
  },
  {
    productId: "p8",
    categoryId: "ebook",
    category: "Learning Kits",
    name: "Locator Cheat Sheet & Wait Guide",
    price: 199,
    originalPrice: 349,
    desc: "A compact reference for XPath, CSS selectors, implicit waits, explicit waits, and timing patterns.",
    badge: "Guide",
    stars: "★★★★☆",
    ratingLabel: "4.5 • 650 learners",
    shape: "bookstack",
  },
];


const newProducts = [
  ...buildCatalog(PRODUCT_CATALOG, CATEGORY_TAXONOMY),
  ...LEARNING_KIT_PRODUCTS,
];


const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartOpenBtn = document.getElementById("cartOpenBtn");
const ordersOpenBtn = document.getElementById("ordersOpenBtn");
const ordersDialog = document.getElementById("ordersDialog");
const ordersDialogContent = document.getElementById("ordersDialogContent");
const ordersDialogCloseBtn = document.getElementById("ordersDialogCloseBtn");
const orderDetailsModal = document.getElementById("orderDetailsModal");
const orderDetailsBody = document.getElementById("orderDetailsBody");
const orderDetailsCloseBtn = document.getElementById("orderDetailsCloseBtn");
const cartCloseBtn = document.getElementById("cartCloseBtn");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const toast = document.getElementById("toast");
const productGrid = document.getElementById("productGrid");
const sortSelect = document.getElementById("sortSelect");
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const newsletterForm = document.getElementById("newsletterForm");
const checkoutFlow = document.getElementById("checkoutFlow");
const checkoutCartItems = document.getElementById("checkoutCartItems");
const toPaymentBtn = document.getElementById("toPaymentBtn");
const paymentForm = document.getElementById("paymentForm");
const toShippingBtn = document.getElementById("toShippingBtn");
const shippingForm = document.getElementById("shippingForm");
const orderSummary = document.getElementById("orderSummary");
const newOrderBtn = document.getElementById("newOrderBtn");
const checkoutTrigger = document.querySelector(".checkout-btn");

// Login / account elements
const accountBtn = document.getElementById("accountBtn");
const accountDropdown = document.getElementById("accountDropdown");
const accountDropdownName = document.getElementById("accountDropdownName");
const accountDropdownEmail = document.getElementById("accountDropdownEmail");
const accountLabel = document.getElementById("accountLabel");
const logoutBtn = document.getElementById("logoutBtn");
const authModal = document.getElementById("authModal");
const authModalCloseBtn = document.getElementById("authModalCloseBtn");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginError = document.getElementById("loginError");

// Wishlist elements
const wishlistOpenBtn = document.getElementById("wishlistOpenBtn");
const wishlistDrawer = document.getElementById("wishlistDrawer");
const wishlistCloseBtn = document.getElementById("wishlistCloseBtn");
const wishlistItemsEl = document.getElementById("wishlistItems");
const wishlistCountEl = document.getElementById("wishlistCount");
const wishlistMoveAllBtn = document.getElementById("wishlistMoveAllBtn");

// Shared browser storage keys (also read/written by product.html so state
// carries over when a product opens in a new tab)
const CART_STORAGE_KEY = "fg_cart_v1";
const USER_STORAGE_KEY = "fg_user_v1";
const WISHLIST_STORAGE_KEY = "fg_wishlist_v1";

let cart = loadCart();
let wishlist = loadWishlist();
let activeFilter = "all";
let activeSearchQuery = "";
let orders = [];
let currentOrderId = null;
let selectedReason = "Changed my mind";
// NEW: holds active subcategory ids when a master category is selected (e.g. Fashion → Women, Men, Kids)
let activeSubcategories = null;
let selectedSearchCategory = "all";


function formatPrice(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}


// ---- Deterministic "realistic data" helpers ----
// Same seed always produces the same result, so a given product's rating,
// discount, and badge stay stable across reloads instead of re-randomizing.
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}


function pseudoRating(seed) {
  const h = hashString(seed);
  const rating = (4.2 + (h % 8) / 10).toFixed(1);
  const sold = 100 + (h % 24) * 87;
  const soldLabel = sold >= 1000 ? (sold / 1000).toFixed(1) + "k" : String(sold);
  const fullStars = Math.round(Number(rating));
  const stars = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
  return { rating, soldLabel, stars };
}


function pseudoDiscount(seed, price) {
  const h = hashString(seed + "-discount");
  const percent = 10 + (h % 26);
  const original = Math.round(price / (1 - percent / 100));
  return { percent, original };
}


const PRODUCT_BADGES = ["Bestseller", "New Arrival", "Top Rated", "Limited Deal", "Editor's Pick"];
function pseudoBadge(seed) {
  return PRODUCT_BADGES[hashString(seed + "-badge") % PRODUCT_BADGES.length];
}


function categoryIcon(masterName) {
  return masterCategoryIcons[masterName] || "🛍️";
}


// We don't have real product photography to work with, so every product
// gets a generated placeholder image instead: a soft gradient (color is
// derived from the product name, so it's stable across reloads) with its
// category icon centered on top. This replaces the old CSS-shape visuals
// with something that behaves like a real <img> (renders in new tabs,
// works as an og:image target, etc.) without needing any network fetch
// or reproducing anyone else's copyrighted photography.
function generateProductImage(name, icon) {
  const h = hashString(name);
  const hue1 = h % 360;
  const hue2 = (hue1 + 42) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="hsl(${hue1} 70% 89%)" />
        <stop offset="100%" stop-color="hsl(${hue2} 62% 78%)" />
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#g)" />
    <text x="200" y="215" font-size="150" text-anchor="middle" dominant-baseline="middle">${icon}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}


// ---- Shared cart storage (persists across the site and across tabs) ----
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}


function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    /* storage unavailable, cart still works for this tab/session */
  }
}


// ---- Shared wishlist storage (persists across the site and across tabs) ----
function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}


function saveWishlist() {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  } catch (err) {
    /* storage unavailable, wishlist still works for this tab/session */
  }
}


function isWishlisted(productId) {
  return wishlist.some((item) => item.id === productId);
}


function toggleWishlistItem(id, name, price) {
  const index = wishlist.findIndex((item) => item.id === id);
  if (index === -1) {
    wishlist.push({ id, name, price: Number(price) || 0 });
  } else {
    wishlist.splice(index, 1);
  }
  saveWishlist();
  renderWishlist();
  return index === -1; // true = just added, false = just removed
}


// ---- Shared login/account storage ----
function getUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}


function setUser(user) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (err) {
    /* ignore */
  }
}


function clearUser() {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    /* ignore */
  }
}


function renderAccountUI() {
  const user = getUser();
  if (!accountLabel) return;
  if (user) {
    accountLabel.textContent = user.name || "Account";
    if (accountDropdownName) accountDropdownName.textContent = user.name || "";
    if (accountDropdownEmail) accountDropdownEmail.textContent = user.email || "";
  } else {
    accountLabel.textContent = "Account";
    if (accountDropdownName) accountDropdownName.textContent = "";
    if (accountDropdownEmail) accountDropdownEmail.textContent = "";
    closeAccountDropdown();
  }
}


function openAccountDropdown() {
  accountDropdown?.classList.add("open");
}


function closeAccountDropdown() {
  accountDropdown?.classList.remove("open");
}


function openAuthModal() {
  if (!authModal) return;
  closeAllPanels();
  loginError && (loginError.hidden = true);
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeAuthModal() {
  if (!authModal) return;
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
  if (
    !ordersDialog?.classList.contains("open") &&
    !orderDetailsModal?.classList.contains("open") &&
    !cartDrawer.classList.contains("open") &&
    !checkoutFlow?.classList.contains("open") &&
    !wishlistDrawer?.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}


function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeCart() {
  cartDrawer.classList.remove("open");
  if (
    !ordersDialog?.classList.contains("open") &&
    !orderDetailsModal?.classList.contains("open") &&
    !authModal?.classList.contains("open") &&
    !checkoutFlow?.classList.contains("open") &&
    !wishlistDrawer?.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function openWishlist() {
  if (!wishlistDrawer) return;
  closeCart();
  closeOrdersDialog();
  closeOrderDetailsModal();
  closeAuthModal();
  wishlistDrawer.classList.add("open");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeWishlist() {
  if (!wishlistDrawer) return;
  wishlistDrawer.classList.remove("open");
  if (
    !ordersDialog?.classList.contains("open") &&
    !orderDetailsModal?.classList.contains("open") &&
    !authModal?.classList.contains("open") &&
    !checkoutFlow?.classList.contains("open") &&
    !cartDrawer.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function closeAllPanels() {
  closeCart();
  closeOrdersDialog();
  closeOrderDetailsModal();
  closeAuthModal();
  closeCheckoutModal();
  closeWishlist();
}


function openCheckoutModal() {
  if (!checkoutFlow) return;
  closeCart();
  closeOrdersDialog();
  closeOrderDetailsModal();
  closeAuthModal();
  closeWishlist();
  checkoutFlow.classList.add("open");
  checkoutFlow.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeCheckoutModal() {
  if (!checkoutFlow) return;
  checkoutFlow.classList.remove("open");
  checkoutFlow.setAttribute("aria-hidden", "true");
  if (
    !ordersDialog?.classList.contains("open") &&
    !orderDetailsModal?.classList.contains("open") &&
    !cartDrawer.classList.contains("open") &&
    !authModal?.classList.contains("open") &&
    !wishlistDrawer?.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function updateCheckoutProgress(step) {
  const order = ["cartReview", "payment", "confirmation", "shipping", "orderManager"];
  const currentIndex = order.indexOf(step);
  document.querySelectorAll("[data-progress-step]").forEach((el) => {
    const stepIndex = order.indexOf(el.dataset.progressStep);
    el.classList.remove("active", "done");
    if (stepIndex === currentIndex) el.classList.add("active");
    else if (stepIndex < currentIndex) el.classList.add("done");
  });
}


function showHome(targetId = null) {
  closeCheckoutModal();
  closeOrdersDialog();
  closeOrderDetailsModal();
  document.body.style.overflow = "";
  if (targetId) {
    const target = document.getElementById(targetId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}


function showCheckoutStep(step) {
  if (step === "home") {
    closeCheckoutModal();
    return;
  }
  openCheckoutModal();
  document.querySelectorAll("#checkoutSteps .step").forEach((el) => {
    el.style.display = el.dataset.step === step ? "block" : "none";
  });
  updateCheckoutProgress(step);
  checkoutFlow.querySelector(".checkout-modal-panel")?.scrollTo({ top: 0, behavior: "instant" });
}


function getOrderTotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}


function getOrderStatusMeta(status) {
  const key = String(status || "Pending").toLowerCase();
  const map = {
    pending: { label: "Pending", className: "order-status-pending" },
    processing: { label: "Processing", className: "order-status-processing" },
    shipped: { label: "Shipped", className: "order-status-shipped" },
    delivered: { label: "Delivered", className: "order-status-delivered" },
    cancelled: { label: "Cancelled", className: "order-status-cancelled" },
    refunded: { label: "Refunded", className: "order-status-refunded" },
    returned: { label: "Returned", className: "order-status-returned" },
  };
  return (
    map[key] || {
      label: status || "Pending",
      className: "order-status-pending",
    }
  );
}


function getReadablePayment(order) {
  if (!order || !order.payment) return "Card details unavailable";
  const card = order.payment.cardNumber
    ? `Card ending in ${order.payment.cardNumber}`
    : "Card payment";
  const expiry = order.payment.expiry ? ` • Exp ${order.payment.expiry}` : "";
  return `${card}${expiry}`;
}


function getOrderPreviewItems(order) {
  return order.items
    .slice(0, 3)
    .map((item) => `${item.name} × ${item.qty}`)
    .join(", ");
}


function enhanceNewOrderStatus(order) {
  if (!order.status || order.status === "Processing") {
    order.status = "Pending";
  }
  if (
    !order.history.some((entry) => String(entry.label).includes("Order placed"))
  ) {
    order.history.unshift({
      label: "Order placed and awaiting processing",
      time: new Date().toLocaleString("en-IN"),
    });
  }
}


function renderOrdersDialog() {
  if (!ordersDialogContent) return;
  if (!orders.length) {
    ordersDialogContent.innerHTML =
      '<div class="order-empty-state">No orders yet. Complete checkout to see your current and previous orders here.</div>';
    return;
  }


  ordersDialogContent.innerHTML = `<div class="orders-list">${orders
    .map((order) => {
      const status = getOrderStatusMeta(order.status);
      return `
          <article class="order-list-card">
            <div class="order-list-top">
              <div>
                <h4>${order.id}</h4>
                <div class="order-list-meta">
                  <span>${order.date}</span>
                  <span>•</span>
                  <span>${formatPrice(getOrderTotal(order))}</span>
                </div>
              </div>
              <span class="order-status-badge ${status.className}">${status.label}</span>
            </div>
            <ul class="order-list-items">
              ${order.items.map((item) => `<li>${item.name} × ${item.qty} — ${formatPrice(item.price * item.qty)}</li>`).join("")}
            </ul>
            <div class="order-list-actions">
              <button type="button" class="btn order-outline-btn" data-view-order-details="${order.id}">View Details</button>
              <button type="button" class="btn btn-secondary" data-open-checkout-order="${order.id}" style="color:var(--brand-dark);border:1px solid rgba(74,57,51,.12);background:rgba(255,255,255,.78);">Manage in Checkout</button>
            </div>
          </article>
        `;
    })
    .join("")}</div>`;
}


function openOrdersDialog() {
  closeCart();
  closeWishlist();
  renderOrdersDialog();
  ordersDialog.classList.add("open");
  ordersDialog.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeOrdersDialog() {
  if (!ordersDialog) return;
  ordersDialog.classList.remove("open");
  ordersDialog.setAttribute("aria-hidden", "true");
  if (
    !orderDetailsModal?.classList.contains("open") &&
    !cartDrawer.classList.contains("open") &&
    !authModal?.classList.contains("open") &&
    !checkoutFlow?.classList.contains("open") &&
    !wishlistDrawer?.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function renderOrderDetails(orderId) {
  const order = orders.find((o) => o.id === orderId);
  if (!order || !orderDetailsBody) return;
  const status = getOrderStatusMeta(order.status);
  orderDetailsBody.innerHTML = `
        <div class="order-detail-grid">
          <section class="order-details-section">
            <div class="order-list-top" style="margin-bottom:.4rem;">
              <div>
                <h4>${order.id}</h4>
                <div class="order-detail-meta">
                  <span>${order.date}</span>
                  <span>•</span>
                  <span>${formatPrice(getOrderTotal(order))}</span>
                </div>
              </div>
              <span class="order-status-badge ${status.className}">${status.label}</span>
            </div>
            <p class="order-payment-text">${getReadablePayment(order)}</p>
          </section>


          <section class="order-details-section">
            <h4>Items</h4>
            <table class="order-items-table">
              <thead>
                <tr><th>Product</th><th>Qty</th><th>Total</th></tr>
              </thead>
              <tbody>
                ${order.items.map((item) => `<tr><td>${item.name}</td><td>${item.qty}</td><td>${formatPrice(item.price * item.qty)}</td></tr>`).join("")}
              </tbody>
            </table>
          </section>


          <section class="order-details-section">
            <h4>Shipping Address</h4>
            <p class="order-address">${order.shipping.fullName}<br>${order.shipping.address}<br>${order.shipping.city} - ${order.shipping.postalCode}<br>Phone: ${order.shipping.phone}</p>
          </section>


          <section class="order-details-section">
            <h4>Activity Timeline</h4>
            <div class="order-timeline">
              ${order.history.map((entry) => `<div class="order-timeline-item"><span class="order-timeline-dot" aria-hidden="true"></span><div><p>${entry.label}</p><small>${entry.time}</small></div></div>`).join("")}
            </div>
          </section>
        </div>
      `;
}


function openOrderDetailsModal(orderId) {
  renderOrderDetails(orderId);
  orderDetailsModal.classList.add("open");
  orderDetailsModal.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}


function closeOrderDetailsModal() {
  if (!orderDetailsModal) return;
  orderDetailsModal.classList.remove("open");
  orderDetailsModal.setAttribute("aria-hidden", "true");
  if (
    !ordersDialog?.classList.contains("open") &&
    !cartDrawer.classList.contains("open") &&
    !authModal?.classList.contains("open") &&
    !checkoutFlow?.classList.contains("open") &&
    !wishlistDrawer?.classList.contains("open")
  ) {
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  }
}


function createProductCard(prod) {
  const card = document.createElement("article");
  card.className = "product-card reveal";
  card.dataset.category = prod.categoryId; // use categoryId for filtering
  card.dataset.categoryName = prod.category; // master category, e.g. "Fashion"
  card.dataset.price = prod.price;
  card.dataset.name = prod.name;

  // Products that carry their own presentation (badge/stars/rating/price)
  // — currently the migrated Learning Kit items — render exactly as
  // authored. Everything else gets deterministic-but-varied placeholder
  // data generated from its productId.
  const hasExplicitPresentation = Boolean(
    prod.badge && prod.stars && prod.ratingLabel,
  );
  let badge, stars, ratingLabel, originalPrice, percent;
  if (hasExplicitPresentation) {
    badge = prod.badge;
    stars = prod.stars;
    ratingLabel = prod.ratingLabel;
    originalPrice = prod.originalPrice || prod.price;
    percent = Math.round(
      ((originalPrice - prod.price) / originalPrice) * 100,
    );
  } else {
    const { rating, soldLabel, stars: genStars } = pseudoRating(prod.productId);
    const { percent: genPercent, original } = pseudoDiscount(
      prod.productId,
      prod.price,
    );
    badge = pseudoBadge(prod.productId);
    stars = genStars;
    ratingLabel = `${rating} • ${soldLabel} sold`;
    originalPrice = original;
    percent = genPercent;
  }

  const icon = categoryIcon(prod.category);
  const imageSrc = generateProductImage(prod.name, icon);
  card.dataset.icon = icon;

  card.innerHTML = `
        <div class="product-media">
          <span class="badge">${badge}</span>
          <button class="wishlist" aria-label="Add to wishlist">♡</button>
          <div class="visual">
            <img class="product-image" src="${imageSrc}" alt="${prod.name}" loading="lazy" />
          </div>
        </div>
        <div class="product-body">
          <div class="rating"><span class="stars">${stars}</span><span>${ratingLabel}</span></div>
          <h3 class="product-title">${prod.name}</h3>
          <p class="product-desc">${prod.desc}</p>
          <div class="product-meta">
            <div class="product-price">${formatPrice(prod.price)} <small>${formatPrice(originalPrice)}</small></div>
            <span class="discount-tag">${percent}% off</span>
          </div>
          <p class="stock-line">✅ In stock — ships in 2-3 days</p>
          <div class="product-actions">
            <button class="icon-btn" aria-label="View full details (opens in a new tab)" data-testid="view-details-btn">↗</button>
            <button class="add-btn add-to-cart" data-id="${prod.productId}" data-name="${prod.name}" data-price="${prod.price}">Add to Cart</button>
          </div>
        </div>
      `;
  return card;
}


// UPDATED: addNewCategories to create master category tiles, subcategory tabs,
// and populate the header's "All Categories" search dropdown.
function addNewCategories() {
  const filterTabsContainer = document.querySelector(".filter-tabs");
  const categoryGrid = document.querySelector(".category-grid");
  const searchCatMenu = document.getElementById("searchCatMenu");
  if (!filterTabsContainer || !categoryGrid) return;

  // 1) Master category tiles (Fashion, Electronics, etc.) using `name`
  Object.entries(masterCategoryMap).forEach(([masterName, subIds]) => {
    const productCount = newProducts.filter((p) =>
      subIds.includes(p.categoryId),
    ).length;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "category-tile reveal";
    tile.dataset.masterCategory = masterName;
    tile.dataset.testid = "category-tile";
    tile.innerHTML = `
      <div class="category-tile-icon" aria-hidden="true">${categoryIcon(masterName)}</div>
      <h3>${masterName}</h3>
      <p>${subIds.join(", ")}</p>
      <span class="category-tile-count">${productCount} item${productCount === 1 ? "" : "s"}</span>
      <span class="category-tile-link">Explore ${masterName} →</span>
      <div class="shape cart" aria-hidden="true"></div>
    `;
    categoryGrid.appendChild(tile);

    // Keep the header search dropdown in sync with the real categories
    if (searchCatMenu) {
      const option = document.createElement("li");
      option.setAttribute("role", "option");
      option.dataset.value = masterName;
      option.dataset.testid = "search-category-option";
      option.textContent = masterName;
      searchCatMenu.appendChild(option);
    }
  });

  // 2) Subcategory filter tabs (Women, Men, Kids, etc.) using `id`
  uniqueCategories.forEach((cat) => {
    let btn = filterTabsContainer.querySelector(`[data-filter="${cat.id}"]`);
    if (!btn) {
      btn = document.createElement("button");
      btn.className = "filter-tab";
      btn.dataset.filter = cat.id;
      btn.textContent = cat.id; // show subcategory name (Women, Men, Kids)
      filterTabsContainer.appendChild(btn);
    }
  });
}


function addNewProducts() {
  newProducts.forEach((prod) => {
    if (
      !productGrid.querySelector(
        `[data-name="${prod.name.replace(/"/g, "&quot;")}"]`,
      )
    ) {
      productGrid.appendChild(createProductCard(prod));
    }
  });
}


function bindDynamicEvents() {
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    if (btn.dataset.bound === "true") return;
    btn.dataset.bound = "true";
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price, btn);
    });
  });


  document.querySelectorAll(".wishlist").forEach((btn) => {
    if (btn.dataset.bound === "true") return;
    btn.dataset.bound = "true";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const card = btn.closest(".product-card");
      const addBtn = card?.querySelector(".add-to-cart");
      if (!addBtn) return;
      const justAdded = toggleWishlistItem(
        addBtn.dataset.id,
        addBtn.dataset.name,
        addBtn.dataset.price,
      );
      btn.classList.toggle("active", justAdded);
      btn.textContent = justAdded ? "♥" : "♡";
      btn.setAttribute(
        "aria-label",
        justAdded ? "Remove from wishlist" : "Add to wishlist",
      );
      showToast(
        justAdded
          ? `${addBtn.dataset.name} added to wishlist`
          : `${addBtn.dataset.name} removed from wishlist`,
      );
    });
  });


  syncWishlistButtons();
  bindProductCardClicks();
  enhanceProductCardExtras();
}


// Backfills the discount tag + stock line onto the hand-authored product
// cards (which already have their own price/rating markup) so every card on
// the shelf looks consistent, without touching what's already there.
function enhanceProductCardExtras() {
  document.querySelectorAll(".product-card").forEach((card) => {
    if (card.dataset.extrasBound === "true") return;
    card.dataset.extrasBound = "true";

    const meta = card.querySelector(".product-meta");
    const priceEl = card.querySelector(".product-price");
    if (meta && priceEl && !meta.querySelector(".discount-tag")) {
      const originalEl = priceEl.querySelector("small");
      const price = Number(card.dataset.price || 0);
      const originalValue = originalEl
        ? Number(originalEl.textContent.replace(/[^\d]/g, "")) || price
        : price;
      if (originalValue > price) {
        const percent = Math.round(((originalValue - price) / originalValue) * 100);
        const tag = document.createElement("span");
        tag.className = "discount-tag";
        tag.textContent = `${percent}% off`;
        meta.appendChild(tag);
      }
    }

    const body = card.querySelector(".product-body");
    const actions = card.querySelector(".product-actions");
    if (body && actions && !body.querySelector(".stock-line")) {
      const stockLine = document.createElement("p");
      stockLine.className = "stock-line";
      stockLine.textContent = "✅ In stock — ships in 2-3 days";
      body.insertBefore(stockLine, actions);
    }
  });
}


// Opening a product in its own page (new tab) lets a shopper view full
// details, then add to cart / checkout from there — cart & login state are
// shared through localStorage so the flow continues seamlessly.
function bindProductCardClicks() {
  document.querySelectorAll(".product-card").forEach((card) => {
    if (card.dataset.detailBound === "true") return;
    card.dataset.detailBound = "true";
    card.addEventListener("click", (e) => {
      if (e.target.closest(".add-to-cart, .wishlist")) return;
      openProductDetail(card);
    });
  });
}


function openProductDetail(card) {
  const addBtn = card.querySelector(".add-to-cart");
  const params = new URLSearchParams({
    id: addBtn?.dataset.id || card.dataset.name || "",
    name: card.dataset.name || "",
    price: card.dataset.price || "0",
    category: card.dataset.category || "",
    desc: card.querySelector(".product-desc")?.textContent.trim() || "",
    rating:
      card.querySelector(".rating")?.textContent.replace(/\s+/g, " ").trim() ||
      "",
    badge: card.querySelector(".badge")?.textContent.trim() || "",
    icon: card.dataset.icon || "🛍️",
  });
  window.open(`./product.html?${params.toString()}`, "_blank", "noopener");
}


function renderCart() {
  saveCart();
  cartCountEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotalEl.textContent = formatPrice(total);


  if (cart.length === 0) {
    cartItemsEl.innerHTML =
      '<div class="cart-empty">Your cart is empty. Add some products to test cart interactions.</div>';
    return;
  }


  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div class="cart-thumb" aria-hidden="true"></div>
          <div class="cart-info">
            <h5>${item.name}</h5>
            <span>${formatPrice(item.price)} × ${item.qty}</span>
          </div>
          <button class="cart-remove" data-remove="${item.id}">Remove</button>
        </div>
      `,
    )
    .join("");


  document.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-remove");
      cart = cart.filter((item) => item.id !== id);
      renderCart();
      renderCheckoutCart();
      showToast("Item removed from cart");
    });
  });
}


function renderWishlist() {
  if (!wishlistItemsEl) return;
  saveWishlist();
  if (wishlistCountEl) wishlistCountEl.textContent = wishlist.length;

  if (wishlist.length === 0) {
    wishlistItemsEl.innerHTML =
      '<div class="cart-empty">Your wishlist is empty. Tap the ♡ on any product to save it here.</div>';
    return;
  }

  wishlistItemsEl.innerHTML = wishlist
    .map(
      (item) => `
        <div class="cart-item">
          <div class="cart-thumb" aria-hidden="true"></div>
          <div class="cart-info">
            <h5>${item.name}</h5>
            <span>${formatPrice(item.price)}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:.4rem; align-items:flex-end;">
            <button class="cart-remove" data-wishlist-move="${item.id}">Move to Cart</button>
            <button class="cart-remove" data-wishlist-remove="${item.id}">Remove</button>
          </div>
        </div>
      `,
    )
    .join("");

  wishlistItemsEl.querySelectorAll("[data-wishlist-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-wishlist-remove");
      wishlist = wishlist.filter((item) => item.id !== id);
      renderWishlist();
      syncWishlistButtons();
      showToast("Removed from wishlist");
    });
  });

  wishlistItemsEl.querySelectorAll("[data-wishlist-move]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-wishlist-move");
      const item = wishlist.find((w) => w.id === id);
      if (!item) return;
      addToCart(item.id, item.name, item.price);
      wishlist = wishlist.filter((w) => w.id !== id);
      renderWishlist();
      syncWishlistButtons();
      showToast(`${item.name} moved to cart`);
    });
  });
}


// Keeps every ♡ button on the page in sync with the persisted wishlist —
// called after render and whenever the wishlist changes elsewhere (e.g.
// removing an item from the drawer should un-fill its card's heart too).
function syncWishlistButtons() {
  document.querySelectorAll(".product-card").forEach((card) => {
    const btn = card.querySelector(".wishlist");
    const addBtn = card.querySelector(".add-to-cart");
    if (!btn || !addBtn) return;
    const active = isWishlisted(addBtn.dataset.id);
    btn.classList.toggle("active", active);
    btn.textContent = active ? "♥" : "♡";
    btn.setAttribute(
      "aria-label",
      active ? "Remove from wishlist" : "Add to wishlist",
    );
  });
}


function addToCart(id, name, price, button) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price: Number(price), qty: 1 });
  }
  renderCart();
  renderCheckoutCart();
  button?.classList.add("added");
  if (button) button.textContent = "Added";
  setTimeout(() => {
    button?.classList.remove("added");
    if (button) button.textContent = "Add to Cart";
  }, 1300);
  showToast(`${name} added to cart`);
}


// UPDATED: applyFiltersAndSort to support master → subcategories
function applyFiltersAndSort() {
  const cards = [...productGrid.querySelectorAll(".product-card")];
  cards.forEach((card) => {
    const categoryId = card.dataset.category; // subcategory id
    const text = (card.dataset.name + " " + card.innerText).toLowerCase();

    const matchesSearch =
      activeSearchQuery === "" || text.includes(activeSearchQuery);

    let matchesFilter = true;

    if (activeSubcategories && activeSubcategories.length) {
      // master category mode: Fashion → Women, Men, Kids
      matchesFilter = activeSubcategories.includes(categoryId);
    } else if (activeFilter === "all") {
      matchesFilter = true;
    } else {
      matchesFilter = categoryId === activeFilter;
    }

    card.style.display = matchesFilter && matchesSearch ? "" : "none";
  });


  const visibleCards = cards.filter((card) => card.style.display !== "none");
  const sortValue = sortSelect.value;
  visibleCards.sort((a, b) => {
    if (sortValue === "low")
      return Number(a.dataset.price) - Number(b.dataset.price);
    if (sortValue === "high")
      return Number(b.dataset.price) - Number(a.dataset.price);
    if (sortValue === "name")
      return a.dataset.name.localeCompare(b.dataset.name);
    return 0;
  });
  visibleCards.forEach((card) => productGrid.appendChild(card));
}


function renderCheckoutCart() {
  if (!checkoutCartItems) return;
  if (cart.length === 0) {
    checkoutCartItems.innerHTML = `
          <div class="cart-empty">Your cart is empty. Go back home and add products to continue.</div>
          <div class="flex-container">
            <button type="button" class="btn btn-secondary" data-home-link="products" style="color:white;border:1px solid rgba(74,57,51,.12);background: #E45826">Back to Home</button>
          </div>
        `;
    toPaymentBtn.disabled = true;
    return;
  }


  checkoutCartItems.innerHTML =
    cart
      .map(
        (item) => `
        <div class="cart-item" style="grid-template-columns:1fr auto;">
          <div class="cart-info">
            <h5>${item.name}</h5>
            <span>${formatPrice(item.price)} × ${item.qty}</span>
          </div>
          <strong>${formatPrice(item.price * item.qty)}</strong>
        </div>
      `,
      )
      .join("") +
    `
        <div class="cart-total" style="margin-top:1rem;">
          <span>Checkout Total</span>
          <strong>${formatPrice(cart.reduce((sum, item) => sum + item.price * item.qty, 0))}</strong>
        </div>
      `;
  toPaymentBtn.disabled = false;
}


function createOrder(orderData) {
  const order = {
    id: "order-" + Date.now(),
    items: orderData.items.map((item) => ({ ...item })),
    shipping: orderData.shipping,
    payment: orderData.payment,
    status: "Pending",
    date: new Date().toLocaleString("en-IN"),
    history: [
      {
        label: "Order placed successfully",
        time: new Date().toLocaleString("en-IN"),
      },
      { label: "Payment received", time: new Date().toLocaleString("en-IN") },
      {
        label: "Pending dispatch confirmation",
        time: new Date().toLocaleString("en-IN"),
      },
    ],
    actions: [],
  };
  enhanceNewOrderStatus(order);
  orders.unshift(order);
  currentOrderId = order.id;
  renderOrdersDialog();
  return order;
}


function updateOrderStatus(order, nextStatus, actionType, note) {
  order.status = nextStatus;
  order.actions.unshift({
    type: actionType,
    note,
    time: new Date().toLocaleString("en-IN"),
  });
  order.history.unshift({
    label: note,
    time: new Date().toLocaleString("en-IN"),
  });
  renderOrderManager();
}


function orderActionButtons(order) {
  if (order.status === "Cancelled") {
    return `<button class="btn btn-secondary" type="button" data-home-link="products">Continue Shopping</button>`;
  }
  if (order.status === "Refunded") {
    return `<button class="btn btn-secondary" type="button" data-home-link="products">Shop Again</button>`;
  }
  if (order.status === "Returned") {
    return `<button class="btn btn-secondary" type="button" data-home-link="products">Browse Products</button>`;
  }
  return `
        <div style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1rem;">
          <button class="btn btn-secondary" type="button" data-order-action="cancel" data-order-id="${order.id}" style="color:var(--brand-dark);border:1px solid rgba(74,57,51,.12);background:rgba(255,255,255,.7)">Cancel Order</button>
          <button class="btn btn-secondary" type="button" data-order-action="refund" data-order-id="${order.id}" style="color:var(--brand-dark);border:1px solid rgba(74,57,51,.12);background:rgba(255,255,255,.7)">Request Refund</button>
          <button class="btn btn-secondary" type="button" data-order-action="return" data-order-id="${order.id}" style="color:var(--brand-dark);border:1px solid rgba(74,57,51,.12);background:rgba(255,255,255,.7)">Return Items</button>
          <button class="btn btn-primary" type="button" data-home-link="products">Continue Shopping</button>
        </div>
      `;
}


function renderOrderManager() {
  if (!orderSummary) return;
  if (!orders.length) {
    orderSummary.innerHTML =
      '<div class="order-card"><p>No orders yet. Complete checkout to see order management here.</p></div>';
    return;
  }


  const order = orders.find((o) => o.id === currentOrderId) || orders[0];
  currentOrderId = order.id;
  orderSummary.innerHTML = `
        <div class="order-card">
          <p><strong>Order ID:</strong> ${order.id}</p>
          <p><strong>Date:</strong> ${order.date}</p>
          <p><strong>Status:</strong> ${order.status}</p>
          <p><strong>Total:</strong> ${formatPrice(getOrderTotal(order))}</p>
          <h4>Items:</h4>
          <ul>
            ${order.items.map((i) => `<li>${i.name} × ${i.qty} - ${formatPrice(i.price * i.qty)}</li>`).join("")}
          </ul>
          <h4>Shipping Address:</h4>
          <p>${order.shipping.fullName}<br>${order.shipping.address}<br>${order.shipping.city} - ${order.shipping.postalCode}<br>Phone: ${order.shipping.phone}</p>
          <h4>Activity Timeline:</h4>
          <ul>
            ${order.history.map((entry) => `<li>${entry.label} <small style="color:var(--muted)">(${entry.time})</small></li>`).join("")}
          </ul>
          <h4>Support Actions:</h4>
          ${orderActionButtons(order)}
          ${order.actions.length ? `<h4 style="margin-top:1.2rem;">Recent Requests:</h4><ul>${order.actions.map((a) => `<li>${a.type.toUpperCase()}: ${a.note} <small style="color:var(--muted)">(${a.time})</small></li>`).join("")}</ul>` : ""}
        </div>
      `;
}


function proceedCheckout() {
  closeCart();
  renderCheckoutCart();
  showCheckoutStep("cartReview");
}


const checkoutModalCloseBtn = document.getElementById("checkoutModalCloseBtn");
checkoutModalCloseBtn?.addEventListener("click", closeCheckoutModal);
cartOpenBtn.addEventListener("click", openCart);
ordersOpenBtn?.addEventListener("click", openOrdersDialog);
ordersDialogCloseBtn?.addEventListener("click", closeOrdersDialog);
orderDetailsCloseBtn?.addEventListener("click", closeOrderDetailsModal);
cartCloseBtn.addEventListener("click", closeCart);
wishlistOpenBtn?.addEventListener("click", openWishlist);
wishlistCloseBtn?.addEventListener("click", closeWishlist);
wishlistMoveAllBtn?.addEventListener("click", () => {
  if (wishlist.length === 0) return;
  wishlist.forEach((item) => addToCart(item.id, item.name, item.price));
  const count = wishlist.length;
  wishlist = [];
  renderWishlist();
  syncWishlistButtons();
  showToast(`${count} item${count === 1 ? "" : "s"} moved to cart`);
});
overlay.addEventListener("click", () => {
  closeCart();
  closeOrdersDialog();
  closeOrderDetailsModal();
  closeAuthModal();
  closeAccountDropdown();
  closeCheckoutModal();
  closeWishlist();
});
checkoutTrigger.addEventListener("click", proceedCheckout);


// ---- Login / account interactions ----
accountBtn?.addEventListener("click", () => {
  if (getUser()) {
    accountDropdown?.classList.contains("open")
      ? closeAccountDropdown()
      : openAccountDropdown();
  } else {
    openAuthModal();
  }
});


authModalCloseBtn?.addEventListener("click", closeAuthModal);


logoutBtn?.addEventListener("click", () => {
  clearUser();
  renderAccountUI();
  closeAccountDropdown();
  showToast("You have been logged out");
});


document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document
      .querySelectorAll("[data-auth-tab]")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const target = tab.dataset.authTab;
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => {
      panel.style.display = panel.dataset.authPanel === target ? "block" : "none";
    });
    if (loginError) loginError.hidden = true;
  });
});


loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(loginForm);
  const email = String(data.get("email") || "").trim();
  const password = String(data.get("password") || "");
  if (!email || password.length < 4) {
    if (loginError) {
      loginError.textContent = "Enter a valid email and a password of at least 4 characters.";
      loginError.hidden = false;
    }
    return;
  }
  setUser({ name: email.split("@")[0], email });
  renderAccountUI();
  closeAuthModal();
  loginForm.reset();
  showToast("Logged in successfully");
});


signupForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(signupForm);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  setUser({ name: name || email.split("@")[0], email });
  renderAccountUI();
  closeAuthModal();
  signupForm.reset();
  showToast("Account created — you're now logged in");
});


menuToggle?.addEventListener("click", () => {
  mobileMenu.classList.toggle("open");
});


// ---- "All Categories" search dropdown ----
const searchCatDropdown = document.getElementById("searchCatDropdown");
const searchCatBtn = document.getElementById("searchCatBtn");
const searchCatMenu = document.getElementById("searchCatMenu");
const searchCatLabel = document.getElementById("searchCatLabel");

function openSearchCatMenu() {
  searchCatDropdown?.classList.add("open");
  searchCatBtn?.setAttribute("aria-expanded", "true");
}

function closeSearchCatMenu() {
  searchCatDropdown?.classList.remove("open");
  searchCatBtn?.setAttribute("aria-expanded", "false");
}

searchCatBtn?.addEventListener("click", () => {
  searchCatDropdown?.classList.contains("open")
    ? closeSearchCatMenu()
    : openSearchCatMenu();
});

searchCatMenu?.addEventListener("click", (e) => {
  const option = e.target.closest("li[data-value]");
  if (!option) return;
  selectedSearchCategory = option.dataset.value;
  if (searchCatLabel) searchCatLabel.textContent = option.textContent;
  searchCatMenu
    .querySelectorAll("li")
    .forEach((li) => li.classList.remove("active"));
  option.classList.add("active");
  closeSearchCatMenu();
});

document.addEventListener("click", (e) => {
  if (!searchCatDropdown?.classList.contains("open")) return;
  if (e.target.closest("#searchCatDropdown")) return;
  closeSearchCatMenu();
});


document.querySelector(".search-wrap").addEventListener("submit", (e) => {
  e.preventDefault();
  activeSearchQuery = document
    .querySelector(".search-input")
    .value.trim()
    .toLowerCase();

  // Respect the chosen category alongside the free-text query
  if (selectedSearchCategory === "all") {
    activeSubcategories = null;
  } else {
    activeSubcategories = masterCategoryMap[selectedSearchCategory] || null;
    activeFilter = "all";
    document
      .querySelectorAll(".filter-tab")
      .forEach((t) => t.classList.remove("active"));
    document
      .querySelector('.filter-tab[data-filter="all"]')
      ?.classList.add("active");
  }

  applyFiltersAndSort();
  const scopeLabel =
    selectedSearchCategory === "all" ? "" : ` in ${selectedSearchCategory}`;
  showToast(
    activeSearchQuery
      ? `Showing results for "${activeSearchQuery}"${scopeLabel}`
      : `Showing all products${scopeLabel}`,
  );
  showHome("products");
});


newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  newsletterForm.reset();
  showToast("Subscribed successfully");
});


document.addEventListener("click", (e) => {
  const filterButton = e.target.closest(".filter-tab");
  if (filterButton) {
    document
      .querySelectorAll(".filter-tab")
      .forEach((t) => t.classList.remove("active"));
    filterButton.classList.add("active");
    activeFilter = filterButton.dataset.filter;
    activeSubcategories = null; // reset master selection
    applyFiltersAndSort();
  }

  // NEW: master category tile click (Fashion, Electronics & Gadgets, etc.)
  const masterTile = e.target.closest(".category-tile[data-master-category]");
  if (masterTile) {
    const masterName = masterTile.dataset.masterCategory;
    activeSubcategories = masterCategoryMap[masterName] || [];
    activeFilter = "all"; // ignore single-id filter when master is active

    document
      .querySelectorAll(".filter-tab")
      .forEach((t) => t.classList.remove("active"));

    applyFiltersAndSort();
    showToast(
      `Showing ${masterName} (${activeSubcategories.join(", ")}) products`,
    );
    showHome("products");
  }

  // OLD tile click logic (with data-target-filter) is no longer needed; tiles now use masterCategory
  // You can remove or keep this block; it will simply not match the new master tiles:
  const categoryTile = e.target.closest(".category-tile[data-target-filter]");
  if (categoryTile) {
    activeFilter = categoryTile.dataset.targetFilter;
    const targetTab = document.querySelector(
      `.filter-tab[data-filter="${activeFilter}"]`,
    );
    if (targetTab) {
      document
        .querySelectorAll(".filter-tab")
        .forEach((t) => t.classList.remove("active"));
      targetTab.classList.add("active");
    }
    activeSubcategories = null;
    applyFiltersAndSort();
  }


  const homeLink = e.target.closest("[data-home-link]");
  if (homeLink) {
    const target = homeLink.getAttribute("data-home-link");
    showHome(target || "products");
  }


  const detailsBtn = e.target.closest("[data-view-order-details]");
  if (detailsBtn) {
    openOrderDetailsModal(detailsBtn.getAttribute("data-view-order-details"));
  }


  const manageOrderBtn = e.target.closest("[data-open-checkout-order]");
  if (manageOrderBtn) {
    currentOrderId = manageOrderBtn.getAttribute("data-open-checkout-order");
    closeOrdersDialog();
    showCheckoutStep("orderManager");
    renderOrderManager();
  }


  const orderActionBtn = e.target.closest("[data-order-action]");
  if (orderActionBtn) {
    const action = orderActionBtn.dataset.orderAction;
    const order = orders.find((o) => o.id === orderActionBtn.dataset.orderId);
    if (!order) return;
    if (action === "cancel")
      updateOrderStatus(
        order,
        "Cancelled",
        "cancel",
        `Order cancelled - ${selectedReason}`,
      );
    if (action === "refund")
      updateOrderStatus(
        order,
        "Refunded",
        "refund",
        `Refund requested and approved - ${selectedReason}`,
      );
    if (action === "return")
      updateOrderStatus(
        order,
        "Returned",
        "return",
        `Return initiated - ${selectedReason}`,
      );
    showToast(`Order ${action} request updated`);
  }
});


sortSelect.addEventListener("change", applyFiltersAndSort);


toPaymentBtn.addEventListener("click", () => {
  showCheckoutStep("payment");
});


paymentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  showCheckoutStep("confirmation");
});


toShippingBtn.addEventListener("click", () => {
  showCheckoutStep("shipping");
});


shippingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const paymentData = new FormData(paymentForm);
  const shippingData = new FormData(shippingForm);
  const order = createOrder({
    items: cart,
    payment: {
      cardNumber: String(paymentData.get("cardNumber") || "").slice(-4),
      expiry: paymentData.get("expiry"),
    },
    shipping: {
      fullName: shippingData.get("fullName"),
      address: shippingData.get("address"),
      city: shippingData.get("city"),
      postalCode: shippingData.get("postalCode"),
      phone: shippingData.get("phone"),
    },
  });
  cart = [];
  renderCart();
  renderCheckoutCart();
  renderOrderManager();
  paymentForm.reset();
  shippingForm.reset();
  showCheckoutStep("orderManager");
  renderOrdersDialog();
});


newOrderBtn.addEventListener("click", () => {
  showHome("products");
});


const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 },
);


addNewCategories();
addNewProducts();
bindDynamicEvents();
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
renderCart();
renderWishlist();
renderCheckoutCart();
renderOrderManager();
applyFiltersAndSort();
renderAccountUI();


// Close the account dropdown when clicking anywhere outside of it
document.addEventListener("click", (e) => {
  if (!accountDropdown?.classList.contains("open")) return;
  if (e.target.closest("#accountBtn, #accountDropdown")) return;
  closeAccountDropdown();
});


// Enhanced Order Management Logic
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (orderDetailsModal?.classList.contains("open")) {
    closeOrderDetailsModal();
    return;
  }
  if (ordersDialog?.classList.contains("open")) {
    closeOrdersDialog();
    return;
  }
  if (checkoutFlow?.classList.contains("open")) {
    closeCheckoutModal();
    return;
  }
  if (authModal?.classList.contains("open")) {
    closeAuthModal();
    return;
  }
  if (accountDropdown?.classList.contains("open")) {
    closeAccountDropdown();
    return;
  }
  if (wishlistDrawer?.classList.contains("open")) {
    closeWishlist();
    return;
  }
  if (cartDrawer.classList.contains("open")) {
    closeCart();
    return;
  }
  if (searchCatDropdown?.classList.contains("open")) {
    closeSearchCatMenu();
  }
});


renderOrdersDialog();


// Pick up hand-offs from product.html: continuing checkout, opening the
// cart drawer, or opening the login modal, depending on what the shopper
// clicked on the product detail page.
const startupParams = new URLSearchParams(window.location.search);
if (startupParams.get("checkout") === "1") {
  proceedCheckout();
} else if (startupParams.get("openCart") === "1") {
  openCart();
} else if (startupParams.get("login") === "1" && !getUser()) {
  openAuthModal();
}
if (window.history?.replaceState && startupParams.toString()) {
  window.history.replaceState({}, "", window.location.pathname + window.location.hash);
}