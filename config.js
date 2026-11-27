/* Kastelo Verde website settings — edit text/prices/photos here, no coding needed. */
window.KV = {
  API_URL: "https://script.google.com/macros/s/AKfycbwZQC2iK6IPBZ-jKmE42GIYOwwulOH3OL_jkw_aZzVX4l5xuXmJJg4wbGW0KEp52P833w/exec",   // paste the Apps Script /exec link here after deploying Code.gs

  // The Craft Central link: shows the mobile bar add-on with live prices and dates. Leave empty to hide it.
  TCC_API_URL: "https://script.google.com/macros/s/AKfycbz4nCKEfQ-rsyuloQdA1vQwrV2HC1deD5uDK5U9BPqI8gZyEM1l6QIEiSPf5VxkFIb0/exec",

  CONTACT: {
    phone: "+63 949 714 3853",
    address: "Along McArthur Highway, Brgy. Talaga, Capas, Tarlac",
    facebook: "https://www.facebook.com/KasteloVerdeEventsPlace/",
    instagram: "https://www.instagram.com/kasteloverdeofficial/",
    google: "https://share.google/kR7GdbeS6trgLUWtN",
    mapQuery: "Kastelo Verde, Capas, Tarlac"
  },

  PROMO: "",

  // Kastelo Verde online booking (venues, villas, photoshoots). false = shows "Opening soon" instead of the booking form.
  // Café Josefina (tables + event hall + catering), Hey Fina, The Craft Central, site visits and "My booking" stay open either way.
  // Keep the same as KV_BOOKING_OPEN in Code.gs.
  BOOKING_OPEN: false,

  // Newsletter pop-up ("A letter from the castle"): shows on every visit until the visitor joins (or snoozes it for 24 hours)
  NEWSLETTER: { ENABLED: true, DELAY_SECONDS: 3 },

  // Café Josefina table reservations (cafe.html). Keep HOLIDAYS the same as CAFE_HOLIDAYS in Code.gs.
  CAFE: {
    MENU_URL: "https://canva.link/ai8rvutsb7pghny",   // the QR code image is assets/cafe-menu-qr.png (points to this link)
    PHONE: "0961 795 6178",
    EMAIL: "cafejosefina.inquiry@gmail.com",
    HOURS: "Monday – Sunday · 9AM – 10PM",
    MESSENGER: "https://m.me/CafeJosefina",
    MAX_PAX: 20,
    SLOTS: ["9–10 AM","10–11 AM","11 AM–12 NN","12–1 PM","1–2 PM","2–3 PM","3–4 PM","4–5 PM","5–6 PM","6–7 PM","7–8 PM","8–9 PM","9–10 PM"],
    HOLIDAYS: {
      "2026-11-30":"Bonifacio Day","2026-12-08":"Feast of the Immaculate Conception","2026-12-24":"Christmas Eve","2026-12-25":"Christmas Day",
      "2026-12-30":"Rizal Day","2026-12-31":"New Year's Eve","2027-01-01":"New Year's Day","2027-02-06":"Chinese New Year",
      "2027-02-25":"EDSA Anniversary","2027-03-25":"Maundy Thursday","2027-03-26":"Good Friday","2027-03-27":"Black Saturday",
      "2027-04-09":"Araw ng Kagitingan","2027-05-01":"Labor Day","2027-06-12":"Independence Day","2027-08-21":"Ninoy Aquino Day",
      "2027-08-30":"National Heroes Day","2027-11-01":"All Saints' Day","2027-11-02":"All Souls' Day","2027-11-30":"Bonifacio Day",
      "2027-12-08":"Feast of the Immaculate Conception","2027-12-24":"Christmas Eve","2027-12-25":"Christmas Day","2027-12-30":"Rizal Day","2027-12-31":"New Year's Eve"
    }
  },

  // Hey Fina Beauty Lounge appointments (heyfina.html). Prices from the July 2026 price list (12% VAT included).
  // Keep SLOTS the same as FINA_SLOTS in Code.gs. To change a price, edit it here.
  FINA: {
    PRICE_LIST_URL: "https://canva.link/2026july-heyfina-pricelist",   // the QR code image is assets/heyfina-pricelist-qr.png
    PHONE: "+63 952 445 8900",
    INSTAGRAM: "https://www.instagram.com/heyfinalounge/",
    MESSENGER: "https://m.me/61580056550528",
    HOURS: "Open daily · 10AM – 8PM",   // ← please confirm Hey Fina's opening hours
    MAX_PAX: 6,
    SLOTS: ["10:00 AM","11:00 AM","12:00 NN","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM","7:00 PM"],
    MAX_SERVICES: 8,
    MENU: [
      { cat: "Nails", items: [
        ["Fina Gel Manicure · Cleaning only", 118], ["Fina Gel Manicure · Regular polish", 178], ["Fina Gel Manicure · Gel polish", 348],
        ["Fina Gel Pedicure · Cleaning only", 118], ["Fina Gel Pedicure · Regular polish", 178], ["Fina Gel Pedicure · Gel polish", 348],
        ["Gel removal · Hey Fina work", 98], ["Gel removal · Other salon work", 198],
        ["Soft gel nail extensions with gel polish", 888], ["Soft gel removal", 148],
        ["Quick polish change · Regular (hands)", 148], ["Quick polish change · Regular (feet)", 148], ["Quick polish change · Gel (hands)", 338], ["Quick polish change · Gel (feet)", 348],
        ["Nail art (choose designs at the lounge)", 0] ] },
      { cat: "Packages", items: [
        ["Relax & Glow · The Reset (cleaning)", 478], ["Relax & Glow · The Classic (mani & pedi, regular)", 498], ["Relax & Glow · The Signature (mani gel, pedi regular)", 658], ["Relax & Glow · The Balance (mani regular, pedi gel)", 658], ["Relax & Glow · The Complete (mani & pedi gel)", 808],
        ["Glow White · The Bright Reset", 498], ["Glow White · The Glow Classic", 548], ["Glow White · The Glow Signature", 698], ["Glow White · The Glow Balance", 698], ["Glow White · The Glow Complete", 848],
        ["Fina Luxe · The Luxe Reset", 518], ["Fina Luxe · The Luxe Classic", 608], ["Fina Luxe · The Luxe Signature", 798], ["Fina Luxe · The Luxe Balance", 798], ["Fina Luxe · The Luxe Complete", 948] ] },
      { cat: "Lashes & Brows", items: [
        ["Classic lashes · Natural looking", 458], ["Classic lashes · Doll eyes", 548], ["Classic lashes · Wispy doll eyes", 598], ["Classic lashes · Cat eye", 648],
        ["Volume lashes · Classic volume", 658], ["Volume lashes · Hybrid", 698], ["Volume lashes · Doll eye", 758], ["Volume lashes · Cat eye", 798], ["Volume lashes · Wispy", 898], ["Volume lashes · Mega volume", 958],
        ["Lash removal · Hey Fina work", 98], ["Lash removal · Other salon work", 148], ["UV glue upgrade (longer retention)", 148],
        ["Fina Signature Brows (ombre powder)", 488], ["Fina Lash Lift", 198], ["Fina Brow Laminate", 288], ["Fina Lash Tint", 188], ["Fina Brow Tint", 288], ["Fina Lash Lift with Tint", 378] ] },
      { cat: "Threading & Wax", items: [
        ["Threading · Brow clean", 138], ["Threading · Brow shaping", 178], ["Threading · Upper lip", 148], ["Threading · Lower lip / chin", 178], ["Threading · Whole face", 288],
        ["Wax · Eyebrow", 118], ["Wax · Upper lip", 178], ["Wax · Underarm", 248], ["Wax · Chest", 398], ["Wax · Full back", 398], ["Wax · Half legs", 398], ["Wax · Full legs", 498], ["Wax · Bikini", 398] ] },
      { cat: "Facials & Peels", items: [
        ["FINA Fresh Start (clarifying facial)", 548], ["Breakout, Be Gone (acne facial with PDT)", 888], ["Intensive Glow Whitening Facial", 698], ["Golden Hour Skin (anti-aging facial)", 888], ["Korean Glass Skin Facial", 998], ["The HeyFINA Signature Facial", 998],
        ["Add-on · Vitamins & serum infusion", 188], ["Add-on · Ultrasonic treatment", 418], ["Add-on · Collagen eye patch", 48], ["Add-on · Lip vitamin patch", 48],
        ["Peel · Arm Smooth", 398], ["Peel · Diamond Peel with PDT", 928], ["Peel · Diamond Peel Signature with PDT", 988], ["Peel · Legs Smooth", 498], ["Peel · Neck Glow", 288], ["Peel · Diamond Peel Glow with serum infusion", 698] ] },
      { cat: "Spa", items: [
        ["Foot spa · Relax & Glow (basic)", 398], ["Foot spa · Relax & Glow with pedicure, regular polish", 448], ["Foot spa · Relax & Glow with pedicure, gel polish", 558],
        ["Foot spa · Glow White", 448], ["Foot spa · Glow White with pedicure, regular polish", 498], ["Foot spa · Glow White with pedicure, gel polish", 598],
        ["Foot spa · Hey Fina Luxe", 468], ["Foot spa · Hey Fina Luxe with pedicure, regular polish", 558], ["Foot spa · Hey Fina Luxe with pedicure, gel polish", 698],
        ["Foot spa · Kids", 198] ] },
      { cat: "Gluta & Boosters", items: [
        ["Push · Whitening Glow Shot", 688], ["Push · Fina Double Radiance", 988], ["Push · Fina Signature Boost", 1048],
        ["Drip · Fina Classic Drip", 1288], ["Drip · Fina Hustle Drip", 1498], ["Drip · La Fina Cinderella Drip", 1888],
        ["Booster · Fina C Glow", 148], ["Booster · Fina B Energized (Vit B complex)", 198], ["Booster · Fina Collagen Lift", 348], ["Booster · Fina Slim Boost (L-carnitine)", 398] ] },
      { cat: "Lasers & Diode", items: [
        ["Carbon Glow Laser · Underarm", 598], ["Carbon Glow Laser · Neck", 388], ["Carbon Glow Laser · Knee", 498], ["Carbon Glow Laser · Face", 988], ["Carbon Glow Laser · Elbow", 498], ["Carbon Glow Laser · Groin", 498], ["Carbon Glow Laser · Buttocks", 1498],
        ["Diode hair removal · Upper lip", 498], ["Diode hair removal · Underarm", 598], ["Diode hair removal · Full arm", 1498], ["Diode hair removal · Full face", 888], ["Diode hair removal · Chin", 498], ["Diode hair removal · Full leg", 2498], ["Diode hair removal · Brazilian", 998] ] }
    ]
  },

  PENCIL_DAYS: 14,  // how long a pencil booking holds the date before payment, never past 2 weeks before the event (keep the same as HOLD_DAYS in Code.gs)

  // Payment methods — fill these in when ready. Leave empty and the site says "we'll send payment details".
  // { name: "GCash", number: "09xx xxx xxxx", accountName: "Kastelo Verde", qr: "assets/pay-gcash.jpg" }
  PAYMENTS: [
    { name: "PNB · Venue, villas & add-ons", number: "2029 1010 4182", accountName: "Kastelo Verde Resort" },
    { name: "PS Bank · Café Josefina catering only", number: "1691 1002 2122", accountName: "Lenny Lim Catacutan" }
  ],
  PAY_NOTE: "30% non-refundable deposit secures your date; full payment is due 2 weeks before the event. Card and cash are accepted on site. Ask us for a QR code for bank transfers.",

  // Event packages: leave empty to show "coming soon"
  PACKAGES: [],

  // Café Josefina Catering (buffet). Used for catering-only bookings (at Kastelo Verde or at the client's own venue).
  MESSENGER: "https://m.me/KasteloVerdeEventsPlace",   // Messenger link for the chat button, e.g. "https://m.me/YourPageName" (blank = opens the Facebook page)

  CATERING: {
    sets: [
      { k: "Ising", price: 495 }, { k: "Miring", price: 495 }, { k: "Alfredo", price: 595 },
      { k: "Anghel", price: 595 }, { k: "Josefina", price: 795 }, { k: "Lolita", price: 795 }
    ],
    minInside: 50, minOutside: 100, chargeInside: 5, chargeOutside: 10,
    photo: "assets/cafe-hall-2.jpg",
    terms: "Buffet style (plated service for VIP tables available). Free food tasting for 3 with 80+ guests, booked 7 days ahead. Final guest count and menu 1 week before. 50% non-refundable deposit, paid in cash; balance 1 month before (or at least 1 week before)."
  },
  HEYFINA: {
    name: "Hey Fina Beauty Lounge", photo: "assets/heyfina.jpg", instagram: "https://www.instagram.com/heyfinalounge/", phone: "+63 952 445 8900",
    text: "Nails, lashes, brows, facials and spa, right beside Café Josefina. Brides who book La Fina Grand Hall get ₱1,000 worth of services free; anything above that is paid by the client.",
    perk: "La Fina brides get ₱1,000 worth of Hey Fina services free"
  },
  // "Also inside the compound": shown under Hey Fina so guests see what else is on the estate
  COMPOUND: [
    { name: "Café Josefina", tag: "Café & restaurant", photo: "assets/cafe-josefina.jpg",
      text: "Coffee, meals and desserts inside the estate, and home of the Café Josefina Conference Hall.",
      links: [ { label: "Reserve a table", url: "cafe.html" }, { label: "Facebook", url: "https://www.facebook.com/CafeJosefina/" }, { label: "Instagram", url: "https://www.instagram.com/cafejosefina.capas/" } ] },
    { name: "The Craft Central", tag: "Mobile bar", photo: "assets/tcc-bar.jpg",
      text: "Craft cocktail and shots bar for weddings, debuts and parties. Add it to your Kastelo booking or book it on its own.",
      links: [ { label: "Book The Craft Central", url: "https://thecraftcentralph.netlify.app/", self: true }, { label: "Facebook", url: "https://www.facebook.com/profile.php?id=61565437176673" }, { label: "Instagram", url: "https://www.instagram.com/thecraftcentral.ph/" } ] },
    { name: "Café Josefina Catering", tag: "Catering & events", photo: "assets/cafe-hall-styled.jpg",
      text: "Buffet catering for events at Kastelo Verde or at your own venue, with per-guest sets from ₱495.",
      links: [ { label: "See buffet sets", url: "#catering" }, { label: "Facebook", url: "https://www.facebook.com/cafejosefina.cateringandevents/" } ] }
  ],
  CAFE_IG: "https://www.instagram.com/cafejosefina.capas/",   // e.g. "Book a December wedding and get the red carpet free" (blank = hidden)

  // Photos: put files in the assets folder and write the file name, e.g. "assets/emerald-hall.jpg"
  PHOTOS: { hero: "assets/chapel-path.jpg", emerald: "assets/emerald-hall.jpg", lafina: "assets/lafina-main.jpg", gardens: "assets/garden-pavilion.jpg", chapel: "assets/chapel-front.jpg", cafe: "assets/cafe-hall-2.jpg" },

  // Gallery photos (from the brochure). Add more: { src: "assets/....jpg", label: "..." }
  GALLERY: [
    { src: "assets/lafina-main.jpg", label: "La Fina Grand Hall" },
    { src: "assets/garden-wedding.jpg", label: "Garden ceremony" },
    { src: "assets/chapel-front.jpg", label: "The Crystal Chapel" },
    { src: "assets/lafina-left.jpg", label: "La Fina · Left Hall" },
    { src: "assets/garden-lawn.jpg", label: "Emerald Gardens" },
    { src: "assets/lafina-right.jpg", label: "La Fina · Right Hall" },
    { src: "assets/emerald-hall.jpg", label: "The Emerald Hall" },
    { src: "assets/lafina-wide.jpg", label: "La Fina Grand Hall" },
    { src: "assets/garden-pavilion.jpg", label: "Garden pavilion" },
    { src: "assets/cafe-hall-1.jpg", label: "Café Josefina Hall" },
    { src: "assets/cafe-hall-3.jpg", label: "Café Josefina Hall" },
    { src: "assets/cafe-josefina.jpg", label: "Café Josefina" },
    { src: "assets/aerial.jpg", label: "The estate" }
  ],

  // Past events — add one line per event. photo is optional.
  // { title: "Paolo & Bea", type: "Wedding", venue: "Crystal Chapel + Emerald Hall", date: "Oct 2026", photo: "assets/events/paolo-bea.jpg" }
  EVENTS: [],

  // Reviews — copy them from Google / Facebook. stars 1–5.
  // { name: "Ana S.", event: "Debut", text: "Beautiful venue and very helpful staff!", stars: 5, source: "Google" }
  REVIEWS: [
    { name: "Laurence Sicat", event: "2 years ago", stars: 5, source: "Google", text: "A perfect venue to celebrate occasions, as this place has a wide, extensive and spacious function hall, which can fit hundreds of guests. It also sports a beautifully landscaped garden with lovely plants and colorful flowers for picturesque and Instragramably shots. This place is highly recommended as it offers a fair price for its amusing view." },
    { name: "Dave Guy", event: "3 years ago", stars: 5, source: "Google", text: "Lovely gardens and easy to find a private spot to enjoy the ambience and a coffee. Salads where great, however some of the local dishes were lacking according to the group. Definately worth a visit." },
    { name: "Liri Viliri", event: "3 years ago", stars: 4, source: "Google", text: "Renting this place is not cheap but I suppose that they are charging just right for the ambience of the venue, and there's no need to rent out the place if you're just coming here to eat and enjoy the view." }
  ],
  RATING: { score: "", count: "" },   // e.g. score: "4.8", count: "120" (from Google) — blank = hidden

  VENUES: [
    { key: "emerald", name: "The Emerald Hall", tag: "Function hall · up to 500 guests", blurb: "Our signature function hall with an LED wall, made for grand receptions — book it whole, or one half for more intimate parties. One event per day, so the hall is all yours.",
      options: [
        { v: "Emerald Hall — Full", label: "Full function hall", cap: 500, rate: 88000 },
        { v: "Emerald Hall — Half (LED Wall)", label: "Half · LED-wall side", cap: 300, rate: 53500 },
        { v: "Emerald Hall — Half (Main Entrance)", label: "Half · main-entrance side", cap: 200, rate: 48500 } ] },
    { key: "lafina", name: "La Fina Grand Hall", tag: "Grand hall · up to 500 guests", blurb: "A grand event hall that opens up or divides into sections, so it fits a 100-guest dinner as well as a 500-guest wedding. One event per section (left, middle, right) per day.",
      options: [
        { v: "La Fina Grand Hall — Full", label: "Full event hall", cap: 500, rate: 118000 },
        { v: "La Fina — Side + Middle Hall", label: "Side + middle hall", cap: 300, rate: 88000 },
        { v: "La Fina — Side Hall", label: "Right or left side hall", cap: 200, rate: 68000 },
        { v: "La Fina — Middle Hall", label: "Middle hall", cap: 100, rate: 58000 } ] },
    { key: "gardens", name: "The Emerald Gardens", tag: "Garden venue · 150–200 guests", blurb: "An open-air garden for sunset vows and al-fresco receptions, surrounded by greenery and peacocks.",
      options: [
        { v: "Emerald Gardens — Ceremony & Reception", label: "Ceremony & reception", cap: 200, rate: 25000 },
        { v: "Emerald Gardens — Ceremony", label: "Ceremony only", cap: 200, rate: 17000 } ] },
    { key: "cafe", name: "Café Josefina Conference Hall", tag: "Meeting & party hall · up to 80 guests", blurb: "An intimate hall at Café Josefina for meetings, small parties and christening receptions. Includes tables and chairs for 80, a TV, speaker and microphone; catering, coffee bar and lights & sounds by Café Josefina only.",
      options: [ { v: "Café Josefina Conference Hall", label: "₱5,000 consumable · 3 hours + catering package", cap: 80, rate: 5000 } ] },
    { key: "chapel", name: "The Crystal Chapel", tag: "Regina Familiae glass chapel · 80 guests", blurb: "A glass chapel filled with natural light — just steps from every reception venue.",
      options: [ { v: "Crystal Chapel", label: "Chapel ceremony", cap: 80, rate: 20000 } ] }
  ],

  VILLAS: [
    { v: "Villa 1 (1BR)", name: "Private Villa 1", info: "1 bedroom · 22-hour stay", rate: 8000, photo: "assets/villa-bedroom.jpg" },
    { v: "Villa 2 (2BR)", name: "Private Villa 2", info: "2 bedrooms · 22-hour stay", rate: 12000, photo: "assets/villa-living.jpg" },
    { v: "Premium Villa 3 (3BR + pool)", name: "Premium Villa 3", info: "3 bedrooms + private pool · 22-hour stay", rate: 22000, photo: "assets/villa-exterior.jpg" }
  ],
  PHOTOSHOOT: [
    { name: "Villa 1 photoshoot package", info: "up to 10 people · 6 hours", rate: 8000 },
    { name: "Photoshoot without villa", info: "up to 4 people · 6 hours", rate: 4000 }
  ],
  ADDONS: [
    // Café Josefina catering (buffet, per guest, min. 50 guests, +5% service charge). Pick one set.
    { k: "cat_ising", name: "Catering · Ising set (buffet)", rate: 495, per: "guest", qty: "guests", group: "catering" },
    { k: "cat_miring", name: "Catering · Miring set (buffet)", rate: 495, per: "guest", qty: "guests", group: "catering" },
    { k: "cat_alfredo", name: "Catering · Alfredo set (buffet)", rate: 595, per: "guest", qty: "guests", group: "catering" },
    { k: "cat_anghel", name: "Catering · Anghel set (buffet)", rate: 595, per: "guest", qty: "guests", group: "catering" },
    { k: "cat_josefina", name: "Catering · Josefina set (buffet)", rate: 795, per: "guest", qty: "guests", group: "catering" },
    { k: "cat_lolita", name: "Catering · Lolita set (buffet)", rate: 795, per: "guest", qty: "guests", group: "catering" },
    { k: "led", name: "LED wall (4 hours)", rate: 22000, for: "emerald" },
    { k: "lsBasic", name: "Basic lights & sounds (4 hours)", rate: 10000, for: "lafina" },
    { k: "lsStd", name: "Standard lights & sounds (4 hours)", rate: 18000, for: "lafina" },
    { k: "ledExtra", name: "LED wall extra hour", rate: 4000, per: "hour", qty: 1, for: "emerald" },
    { k: "cafeExtra", name: "Conference Hall extra hour", rate: 1000, per: "hour", qty: 1, for: "cafe" },
    { k: "carpet", name: "Red carpet (full)", rate: 5000 },
    { k: "carpetHalf", name: "Red carpet (half)", rate: 2500 },
    { k: "celeb", name: "Celebrator’s chair", rate: 2500 },
    { k: "tiffany", name: "Tiffany chairs with cushion", rate: 75, per: "chair", qty: "guests" },
    { k: "olivia", name: "Washington (Olivia) chairs", rate: 150, per: "chair", qty: "guests" },
    { k: "spandex", name: "Spandex chairs", rate: 80, per: "chair", qty: "guests" },
    { k: "glass", name: "Glass chairs", rate: 100, per: "chair", qty: "guests" },
    { k: "round10", name: "Round tables (10 seats)", rate: 120, per: "table", qty: "tables" },
    { k: "presidential", name: "Presidential table", rate: 300 }
  ],
  ACTIVITIES: [
    { name: "ATV riding", text: "Explore the scenic grounds on an all-terrain vehicle.", photo: "assets/aerial.jpg" },
    { name: "Kayaking", text: "Paddle the calm waters with on-site kayak rentals.", photo: "assets/cafe-lake.jpg" },
    { name: "Café Josefina", text: "Coffee, bites and a charming spot for photoshoots.", photo: "assets/cafe-josefina.jpg" },
    { name: "Peacocks & birds", text: "Spend time with the peacocks and birds that roam the grounds.", photo: "assets/entrance.jpg" }
  ]
};