/* ==========================================================
   MAJNOON GRILL – MENU DATA (edit this file only)
   ----------------------------------------------------------
   • Prices are in PKR (numbers only, no commas).
   • soldOut: true  → item shows "Sold out" and cannot be added.
   • large: price for the Large size (leave out if there is no size choice).
   • opts: which choices the customise window shows for this item:
       "size", "spice", "extras", "remove"
     Leave opts empty [] to add the item straight to the order.
   • img: file name inside the img/ folder (only used where a photo is shown).
   • shawarmas: number of shawarmas in a deal; the customer picks Beef or Chicken for each.
   ========================================================== */

window.MAJNOON = {
  /* WhatsApp number that receives the orders.
     International format, digits only, e.g. "923001234567".
     Left empty, the WhatsApp button lets the customer pick a chat. */
  whatsapp: "",

  shop: {
    name: "Majnoon Grill",
    phone: "0325 6256666",
    phoneIntl: "+923256256666",
    address: "Shop 4, Plaza 11B, Commercial Block D, Valencia Town, Lahore",
    timings: "Call to confirm today's timings"
  },

  /* Prices for the customise window */
  extras: [
    { id: "garlic",  name: "Extra garlic sauce", price: 80 },
    { id: "cheese",  name: "Cheese",             price: 120 },
    { id: "fries",   name: "Fries inside",       price: 100 },
    { id: "pickles", name: "Extra pickles",      price: 50 }
  ],
  removes: [
    { id: "onion",   name: "No onion" },
    { id: "pickles", name: "No pickles" },
    { id: "sauce",   name: "No sauce" }
  ],
  spices: ["Mild", "Medium", "Majnoon hot"],

  categories: [
    { id: "shawarma", name: "Shawarma", items: [
      { id: "beef-shawarma",   name: "Beef Shawarma",          desc: "Thin-sliced spiced beef, toum, pickles and tahini in warm pita.", price: 650, large: 850, opts: ["size","spice","extras","remove"], img: "best-beef-shawarma.webp", best: true },
      { id: "chicken-shawarma",name: "Chicken Shawarma",       desc: "Marinated chicken off the spit with garlic sauce and pickles.",   price: 550, large: 750, opts: ["size","spice","extras","remove"], img: "best-chicken-shawarma.webp", best: true },
      { id: "beef-arabic",     name: "Beef Arabic Shawarma",   desc: "Wrap cut into bites, served with fries and garlic dip.",          price: 850, large: 1100, opts: ["size","spice","extras","remove"] },
      { id: "chicken-arabic",  name: "Chicken Arabic Shawarma",desc: "Chicken wrap cut into bites with fries and garlic dip.",          price: 750, large: 990, opts: ["size","spice","extras","remove"] },
      { id: "cheese-shawarma", name: "Majnoon Cheese Shawarma",desc: "Beef shawarma with melted cheese and a hit of chilli.",           price: 750, large: 950, opts: ["size","spice","extras","remove"] }
    ]},
    { id: "grill", name: "Grill", items: [
      { id: "half-chicken",    name: "Grilled Chicken (Half)", desc: "Charcoal-grilled half chicken with toum and pita.",               price: 950,  opts: ["spice","extras"], img: "best-grilled-chicken.webp", best: true },
      { id: "full-chicken",    name: "Grilled Chicken (Full)", desc: "Whole chicken off the coals, garlic sauce and pickles.",         price: 1750, opts: ["spice","extras"] },
      { id: "shish-tawook",    name: "Shish Tawook",           desc: "Lemon-garlic chicken cubes on skewers with grilled tomato.",     price: 850,  opts: ["spice","extras"] },
      { id: "kofta",           name: "Kofta Kebab",            desc: "Minced beef with parsley and onion, grilled on skewers.",        price: 900,  opts: ["spice","extras","remove"] },
      { id: "beef-skewer",     name: "Beef Kebab Skewers",     desc: "Marinated beef chunks with charred peppers and onion.",          price: 1100, opts: ["spice","extras","remove"], soldOut: true }
    ]},
    { id: "platters", name: "Platters", items: [
      { id: "beef-platter",    name: "Beef Shawarma Platter",  desc: "Sliced beef shawarma, fries, hummus, salad and pita.",           price: 1350, opts: ["spice","extras","remove"], img: "best-platter.webp", best: true },
      { id: "chicken-platter", name: "Chicken Shawarma Platter",desc: "Chicken shawarma, fries, garlic sauce, salad and pita.",        price: 1150, opts: ["spice","extras","remove"] },
      { id: "tawook-platter",  name: "Tawook Platter",         desc: "Two shish tawook skewers, rice, fries and toum.",               price: 1250, opts: ["spice","extras"] },
      { id: "mixed-grill",     name: "Mixed Grill Platter",    desc: "Tawook, kofta and half chicken with fries and dips.",           price: 2200, opts: ["spice","extras"] },
      { id: "mega-platter",    name: "Majnoon Mega Platter",   desc: "Beef and chicken shawarma, grill, fries and three dips. Feeds 3 to 4.", price: 3500, opts: ["spice","extras"] }
    ]},
    { id: "sides", name: "Sides and Dips", items: [
      { id: "fries",           name: "Fries",                  desc: "Crispy salted fries.",                                           price: 300, opts: [] },
      { id: "garlic-fries",    name: "Garlic Fries",           desc: "Fries tossed in toum and parsley.",                              price: 380, opts: [] },
      { id: "hummus",          name: "Hummus with Pita",       desc: "Creamy chickpea hummus, olive oil and warm pita.",               price: 450, opts: [] },
      { id: "toum",            name: "Toum Garlic Sauce",      desc: "Our whipped garlic sauce, 100 ml tub.",                          price: 120, opts: [] },
      { id: "fattoush",        name: "Fattoush Salad",         desc: "Fresh vegetables, crispy pita and sumac dressing.",              price: 450, opts: [] }
    ]},
    { id: "drinks", name: "Drinks", items: [
      { id: "mint-margarita",  name: "Mint Margarita",         desc: "Blended lemon and fresh mint.",                                  price: 350, opts: [] },
      { id: "ayran",           name: "Ayran",                  desc: "Chilled salted yoghurt drink.",                                  price: 250, opts: [] },
      { id: "fresh-lime",      name: "Fresh Lime",             desc: "Fresh lime with soda or water.",                                 price: 250, opts: [] },
      { id: "soft-drink",      name: "Soft Drink (Can)",       desc: "Chilled 330 ml can.",                                            price: 150, opts: [] },
      { id: "water",           name: "Mineral Water",          desc: "500 ml bottle.",                                                 price: 100, opts: [] }
    ]},
    { id: "desserts", name: "Desserts", items: [
      { id: "kunafa",          name: "Kunafa",                 desc: "Crispy kataifi with melted cheese and sugar syrup.",             price: 650, opts: [] },
      { id: "baklava",         name: "Baklava (3 pieces)",     desc: "Layered filo with pistachio and honey syrup.",                   price: 550, opts: [] },
      { id: "nutella-crepe",   name: "Nutella Crepe",          desc: "Thin crepe folded with Nutella and banana.",                     price: 550, opts: [] },
      { id: "muhallabia",      name: "Muhallabia",             desc: "Chilled milk pudding with rose water and pistachio.",            price: 400, opts: [] },
      { id: "kunafa-roll",     name: "Kunafa Cheese Roll",     desc: "Golden kataifi roll filled with sweet cheese.",                  price: 500, opts: [] }
    ]}
  ],

  deals: [
    { id: "deal-solo",   name: "Solo Deal",   desc: "1 Beef Shawarma, 1 Fries, 1 Soft Drink",                                   price: 990,  img: "deal-solo.webp",   opts: ["spice"] },
    { id: "deal-duo",    name: "Duo Deal",    desc: "2 Shawarmas (beef or chicken), 2 Fries, 2 Soft Drinks",                     price: 1890, img: "deal-duo.webp",    opts: ["spice"], shawarmas: 2 },
    { id: "deal-family", name: "Family Deal", desc: "4 Shawarmas, 1 Grilled Half Chicken, 2 Fries, Hummus, 1.5 L Soft Drink",     price: 4290, img: "deal-family.webp", opts: ["spice"], shawarmas: 4 }
  ]
};
