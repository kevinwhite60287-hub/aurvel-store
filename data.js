/* ==========================================================================
   AURVEL (aurvel.art) — Precision Angling Gear Catalog
   Price range: $90.00 – $539.00 USD (+ optional rigging & accessories)
   ========================================================================== */

const STORE_CONFIG = {
  brandName: 'AURVEL',
  domain: 'aurvel.art',
  email: 'aientrikin0600@hotmail.com',
  invoiceEmail: 'aientrikin0600@hotmail.com',
  paypalMeUrl: '',
  freeShippingThresholdUSD: 150,
  standardShippingUSD: 14.95,
  currencies: {
    USD: { symbol: '$', rate: 1, label: 'USD ($)' },
    EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
    GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' }
  },
  promoCodes: {
    AURVEL10: { discountRate: 0.10, label: '10% Off First Order' },
    WELCOME15: { discountRate: 0.15, label: '15% Member Code' }
  }
};

const CATEGORIES = [
  { id: 'all', label: 'All Gear' },
  { id: 'reels', label: 'Reels' },
  { id: 'rods', label: 'Carbon Rods' },
  { id: 'combos', label: 'Fly Outfits' },
  { id: 'electronics', label: 'Marine Sonar' },
  { id: 'packs', label: 'Gear Cases' }
];

const RIGGING_ADDONS = [
  { id: 'tune-balance', label: 'Pre-Delivery Balance & Drag Calibration', price: 10 },
  { id: 'leader-pack', label: 'Fluorocarbon Leader & Titanium Swivel Pack', price: 15 },
  { id: 'braid-spool', label: 'Pre-Spool 8-Strand Braided Line (300 yd)', price: 25 },
  { id: 'travel-case', label: 'Padded Hard-Shell Travel Protection Case', price: 45 },
  { id: 'spare-part', label: 'Spare CNC Spool / Extra Carbon Tip Section', price: 60 },
  { id: 'bespoke-spec', label: 'Custom Grip / Guide Spacing / Retrieve Spec', price: 95 }
];

const CUSTOM_BUILD_TIERS = [
  { id: 'cb-95', label: 'Essential Custom Spec ($95)', price: 95 },
  { id: 'cb-145', label: 'Inshore Custom Build ($145)', price: 145 },
  { id: 'cb-195', label: 'Precision Tuned Build ($195)', price: 195 },
  { id: 'cb-275', label: 'Pro Carbon / Saltwater Build ($275)', price: 275 },
  { id: 'cb-365', label: 'Complete Matched Custom Outfit ($365)', price: 365 },
  { id: 'cb-485', label: 'Flagship Bespoke Expedition Kit ($485)', price: 485 }
];

const PRODUCTS = [
  {
    id: 'aurvel-coastline-rod-71',
    sku: 'AV-RD-71MH',
    series: 'Carbon Series',
    category: 'rods',
    water: 'freshwater',
    price: 90.00,
    compareAt: 115.00,
    rating: 4.8,
    reviews: 128,
    badge: 'Best Value',
    image: 'assets/aurvel-rod-71.jpg',
    name: 'AURVEL Coastline Carbon Casting Rod',
    tagline: 'High-Modulus 36T Carbon Blank · Split Cork Grip · Fast Action',
    desc: 'Designed for crisp lure presentation and dependable hooksets. Built on a lightweight 36T carbon blank with an ergonomic split cork-and-EVA grip and corrosion-resistant ceramic line guides.',
    variants: [
      { label: '6\'6" Light Fast', priceDelta: 0 },
      { label: '7\'1" Medium-Heavy Fast', priceDelta: 20 },
      { label: '7\'4" Heavy Fast', priceDelta: 35 }
    ],
    specs: [
      { key: 'Blank Material', val: '36T High-Modulus Carbon' },
      { key: 'Length & Power', val: '7\'1" Medium-Heavy' },
      { key: 'Action', val: 'Fast' },
      { key: 'Lure Weight', val: '3/8 – 1 oz (10 – 28 g)' },
      { key: 'Warranty', val: '2-Year AURVEL Hardware Warranty' }
    ],
    inBox: ['AURVEL Coastline 7\'1" Casting Rod', 'Breathable Protective Rod Sleeve', 'Care & Warranty Card']
  },
  {
    id: 'aurvel-tide-4000-reel',
    sku: 'AV-RL-TD4000',
    series: 'Saltwater Series',
    category: 'reels',
    water: 'saltwater',
    price: 145.00,
    compareAt: 169.00,
    rating: 4.9,
    reviews: 194,
    badge: 'Saltwater Pick',
    image: 'assets/aurvel-reel-4000.jpg',
    name: 'AURVEL Tide 4000 Monocoque Spinning Reel',
    tagline: 'One-Piece CNC Aluminum Frame · 26 lb Carbon Drag · 6.2:1',
    desc: 'A screwless one-piece anodized aluminum body eliminates flex under load while sealing internal precision-cut gears against coastal spray, sand, and heavy inshore runs.',
    variants: [
      { label: '3000S Inshore', priceDelta: -15 },
      { label: '4000D All-Round', priceDelta: 0 },
      { label: '6000H Surf / Boat', priceDelta: 25 }
    ],
    specs: [
      { key: 'Gear Ratio', val: '6.2:1 (38.8" / crank)' },
      { key: 'Max Drag', val: '26.4 lb (12 kg) Carbon Washers' },
      { key: 'Weight', val: '10.1 oz (286 g)' },
      { key: 'Bearings', val: '6+1 Sealed Stainless' },
      { key: 'Frame', val: 'One-Piece CNC Aluminum' }
    ],
    inBox: ['AURVEL Tide 4000 Spinning Reel', 'Spool Shim Washers', 'Parts Schematic & Care Guide']
  },
  {
    id: 'aurvel-meridian-3000-reel',
    sku: 'AV-RL-MR3000',
    series: 'Precision Series',
    category: 'reels',
    water: 'both',
    price: 189.00,
    compareAt: null,
    rating: 4.9,
    reviews: 276,
    badge: 'Best Seller',
    image: 'assets/aurvel-reel-3000.jpg',
    name: 'AURVEL Meridian 3000 Precision Spinning Reel',
    tagline: 'Forged Alloy Body · Labyrinth Water Seal · 20 lb Smooth Drag',
    desc: 'Balanced for both freshwater lakes and inshore coastal flats. Cold-forged drive gearing pairs with a labyrinth water-repellent seal and silent oscillation for effortless all-day retrieves.',
    variants: [
      { label: '2500HG Finesse', priceDelta: -10 },
      { label: '3000XG Versatile', priceDelta: 0 },
      { label: '4000XG Inshore', priceDelta: 15 }
    ],
    specs: [
      { key: 'Gear Ratio', val: '6.4:1 (37" / crank)' },
      { key: 'Max Drag', val: '20 lb (9 kg) Multi-Disc' },
      { key: 'Weight', val: '7.9 oz (225 g)' },
      { key: 'Bearings', val: '6+1 Shielded Anti-Rust' },
      { key: 'Sealing', val: 'Labyrinth Water-Barrier Gasket' }
    ],
    inBox: ['AURVEL Meridian 3000 Spinning Reel', 'Line-Lay Adjustment Shims', 'Owner\'s Manual']
  },
  {
    id: 'aurvel-deckvault-30l-case',
    sku: 'AV-CS-DV30L',
    series: 'Deck Storage',
    category: 'packs',
    water: 'both',
    price: 219.00,
    compareAt: 249.00,
    rating: 4.9,
    reviews: 162,
    badge: 'IP67 Waterproof',
    image: 'assets/aurvel-case-30l.jpg',
    name: 'AURVEL DeckVault 30L Waterproof Tackle Case',
    tagline: '30L Rotomolded Shell · IP67 Gasket Seal · Removable Tray',
    desc: 'Impact-resistant deck protection for reels, leaders, pliers, and marine electronics. Built with a continuous silicone lid gasket, heavy-duty draw latches, and a modular divider system.',
    variants: [
      { label: 'Slate Charcoal (30L)', priceDelta: 0 },
      { label: 'Sandstone Tan (30L)', priceDelta: 0 }
    ],
    specs: [
      { key: 'Volume', val: '30 Liters (1,830 cu in)' },
      { key: 'Dimensions', val: '20.4" × 14.8" × 11.3"' },
      { key: 'Empty Weight', val: '12.1 lbs (5.5 kg)' },
      { key: 'Rating', val: 'IP65 & IP67 Waterproof / Dustproof' },
      { key: 'Interior', val: 'Removable 3-Slot Caddy + Center Divider' }
    ],
    inBox: ['AURVEL DeckVault 30L Gear Case', 'Removable 3-Compartment Caddy', 'Interior Divider Panel']
  },
  {
    id: 'aurvel-sonar-5cv',
    sku: 'AV-EL-SN5CV',
    series: 'Marine Electronics',
    category: 'electronics',
    water: 'both',
    price: 245.00,
    compareAt: 289.00,
    rating: 4.8,
    reviews: 147,
    badge: 'Limited Offer',
    image: 'assets/aurvel-sonar-5.jpg',
    name: 'AURVEL Sonar 5" Vivid CHIRP Fishfinder',
    tagline: '5" Sunlight Color Screen · CHIRP & Down-Scan · Built-In GPS',
    desc: 'Read clear fish arches, drop-offs, and submerged structure in 7 high-contrast color palettes. Ships complete with dual-beam transom transducer, tilt bracket, and live contour depth logging.',
    variants: [
      { label: '5" Standard Transducer Kit', priceDelta: 0 },
      { label: '5" Portable Kayak Bundle', priceDelta: 45 },
      { label: '7" Pro Dual-Scan Bundle', priceDelta: 135 }
    ],
    specs: [
      { key: 'Display', val: '5" High-Contrast WVGA (800×480)' },
      { key: 'Sonar Tech', val: 'Traditional CHIRP + Down-Scanning' },
      { key: 'Transducer', val: 'Dual-Frequency Transom Transducer' },
      { key: 'GPS', val: 'Built-In Waypoint & Contour Mapping' },
      { key: 'Water Rating', val: 'IPX7 Waterproof Housing' }
    ],
    inBox: ['AURVEL 5" Fishfinder Display', 'Transducer w/ 20 ft Cable', 'Tilt/Swivel Bracket & Power Harness', 'Mounting Hardware']
  },
  {
    id: 'aurvel-apex-dc150-reel',
    sku: 'AV-RL-DC150',
    series: 'Digital Cast Series',
    category: 'reels',
    water: 'freshwater',
    price: 269.00,
    compareAt: null,
    rating: 4.9,
    reviews: 308,
    badge: 'Top Rated',
    image: 'assets/aurvel-baitcast-150.jpg',
    name: 'AURVEL Apex DC-150 Digital Baitcasting Reel',
    tagline: '4-Mode Micro-Brake Control · 7.4:1 High Speed · Alloy Frame',
    desc: 'An internal digital brake controller monitors spool rotation 1,000 times per second to apply smooth magnetic resistance — maximizing casting distance into headwinds while preventing backlashes.',
    variants: [
      { label: '150HG Right Hand (7.4:1)', priceDelta: 0 },
      { label: '151HG Left Hand (7.4:1)', priceDelta: 0 },
      { label: '150XG Right Hand (8.5:1)', priceDelta: 15 }
    ],
    specs: [
      { key: 'Braking System', val: '4-Mode Digital Magnetic Control' },
      { key: 'Gear Ratio', val: '7.4:1 (31" / crank)' },
      { key: 'Max Drag', val: '12 lb Cross-Carbon Drag' },
      { key: 'Weight', val: '7.8 oz (220 g)' },
      { key: 'Bearings', val: '6+1 Sealed Stainless' }
    ],
    inBox: ['AURVEL Apex DC-150 Baitcasting Reel', 'Brake Mode Reference Card', 'Bearing Oil & Manual']
  },
  {
    id: 'aurvel-carbonx-rod-72',
    sku: 'AV-RD-CX72',
    series: 'Tournament Series',
    category: 'rods',
    water: 'freshwater',
    price: 299.00,
    compareAt: null,
    rating: 4.9,
    reviews: 114,
    badge: 'Pro Grade',
    image: 'assets/aurvel-rod-72.jpg',
    name: 'AURVEL Carbon-X 7\'2" Pro Casting Rod',
    tagline: 'Cross-Woven 40T Carbon · Hollow Carbon Butt · Titanium Guides',
    desc: 'Engineered for high-sensitivity jig and worm techniques. A hollow monocoque carbon rear grip transmits subtle bottom transitions directly to your palm while diagonal carbon tape prevents blank twist.',
    variants: [
      { label: '6\'10" Medium Fast', priceDelta: -10 },
      { label: '7\'2" Medium-Heavy Fast', priceDelta: 0 },
      { label: '7\'6" Heavy Mod-Fast', priceDelta: 15 }
    ],
    specs: [
      { key: 'Blank Tech', val: 'Cross-Woven 40T Carbon Fiber' },
      { key: 'Handle', val: 'Hollow Carbon Monocoque + AAA Cork' },
      { key: 'Guides', val: 'Titanium-Frame SiC Inserts' },
      { key: 'Lure Rating', val: '3/8 – 1 oz (10 – 28 g)' },
      { key: 'Line Rating', val: '10 – 20 lb Fluorocarbon / Braid' }
    ],
    inBox: ['AURVEL Carbon-X 7\'2" Rod', 'Padded Neoprene Rod Sock', '2-Year Warranty Card']
  },
  {
    id: 'aurvel-offshore-4500-reel',
    sku: 'AV-RL-OS4500',
    series: 'Offshore Heavy',
    category: 'reels',
    water: 'saltwater',
    price: 345.00,
    compareAt: 379.00,
    rating: 4.9,
    reviews: 179,
    badge: 'IPX6 Sealed',
    image: 'assets/aurvel-reel-4500.jpg',
    name: 'AURVEL Offshore 4500 IPX6 Heavy Spinning Reel',
    tagline: 'IPX6 Sealed Body & Spool · CNC Solid Brass Gear · 30 lb Drag',
    desc: 'Built for surf dunks, rocky jetties, and relentless offshore runs. Features full IPX6 body-and-spool sealing, solid CNC-machined brass main gearing, and a hydrophobic line roller bearing.',
    variants: [
      { label: '3500 Inshore (30 lb Drag)', priceDelta: -20 },
      { label: '4500 Offshore (30 lb Drag)', priceDelta: 0 },
      { label: '6500 Big Game (40 lb Drag)', priceDelta: 50 },
      { label: '8500 Deep Sea (50 lb Drag)', priceDelta: 95 }
    ],
    specs: [
      { key: 'Sealing', val: 'IPX6 Sealed Body & Spool' },
      { key: 'Max Drag', val: '30 lb (13.6 kg) Sealed Carbon' },
      { key: 'Main Gear', val: 'CNC-Cut Solid Brass' },
      { key: 'Gear Ratio', val: '6.2:1 (40" / crank)' },
      { key: 'Bearings', val: '8+1 Sealed Stainless Steel' }
    ],
    inBox: ['AURVEL Offshore 4500 Spinning Reel', 'Spare Machined Power Knob', 'Maintenance Guide']
  },
  {
    id: 'aurvel-streamline-fly-outfit',
    sku: 'AV-FL-SL590',
    series: 'Fly Series',
    category: 'combos',
    water: 'freshwater',
    price: 469.00,
    compareAt: null,
    rating: 4.9,
    reviews: 136,
    badge: 'Complete Kit',
    image: 'assets/aurvel-fly-outfit.jpg',
    name: 'AURVEL Streamline 9\' 5-Wt Complete Fly Outfit',
    tagline: '4-Piece Graphite Rod · Large-Arbor Reel · Pre-Spooled + Tube',
    desc: 'Water-ready directly out of its Cordura travel tube. Balances a medium-fast 4-piece 9-foot 5-weight graphite rod with a CNC-machined large-arbor fly reel pre-loaded with floating fly line and backing.',
    variants: [
      { label: '8\'6" 4-Wt (Small Stream)', priceDelta: -20 },
      { label: '9\'0" 5-Wt (All-Water Trout)', priceDelta: 0 },
      { label: '9\'0" 8-Wt (Coastal Flats)', priceDelta: 40 },
      { label: '9\'0" 10-Wt (Offshore Salt)', priceDelta: 70 }
    ],
    specs: [
      { key: 'Rod Spec', val: '9\'0" 5-Weight (4-Piece Travel)' },
      { key: 'Reel Included', val: 'CNC Large-Arbor Aluminum Reel' },
      { key: 'Pre-Spooled', val: 'WF5F Floating Line + 20 lb Backing' },
      { key: 'Travel Case', val: 'Hard-Shell Cordura Rod Tube' },
      { key: 'Warranty', val: '2-Year AURVEL Section Replacement' }
    ],
    inBox: ['4-Piece 9\' 5-Wt Graphite Fly Rod', 'Pre-Spooled Large-Arbor Fly Reel', '9\' Tapered Leader', 'Cordura Hard Travel Tube']
  }
];

const CURATED_RIGS = [
  {
    id: 'rig-coastal-kit',
    title: 'The Coastal Day-Trip Kit',
    subtitle: 'Our Meridian 3000 sealed spinning reel paired with the IP67 waterproof DeckVault 30L storage case.',
    productIds: ['aurvel-meridian-3000-reel', 'aurvel-deckvault-30l-case'],
    bundleDiscount: 25
  },
  {
    id: 'rig-tournament-cast',
    title: 'The Precision Baitcast Rig',
    subtitle: 'Digital brake casting control matched with our cross-woven 40T hollow-carbon casting blank.',
    productIds: ['aurvel-apex-dc150-reel', 'aurvel-carbonx-rod-72'],
    bundleDiscount: 35
  }
];
