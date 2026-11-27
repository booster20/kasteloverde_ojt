/* =========================================================
   KASTELO VERDE — chat assistant answers
   Prices, venues, villas and catering come from config.js automatically.
   To add a question: copy one { keys, answer } block below.
   keys = words people type (English or Tagalog). answer = what the bot says.
   ========================================================= */
(function () {
  const K = window.KV || {}, P = n => "₱" + Number(n || 0).toLocaleString("en-PH");
  const V = K.VENUES || [], VL = K.VILLAS || [], CT = K.CATERING || {}, HF = K.HEYFINA || {};
  const venue = key => V.find(v => v.key === key) || {options: []};
  const venueAns = key => { const v = venue(key); return `<b>${v.name}</b>: ${v.tag || ""}<ul>${v.options.map(o => `<li>${o.label}: <b>${P(o.rate)}</b> (up to ${o.cap} guests)</li>`).join("")}</ul>${v.blurb ? `<p style="margin:6px 0 0">${v.blurb}</p>` : ""}`; };
  const plan = {label: "Get my estimate", go: "plan", solid: true}, book = {label: "Check dates", go: "#availability"};

  window.CHATBOT = {
    id: "kv", name: "Kastelo Verde", logo: "assets/logo.png",
    tagline: "Instant answers · our team replies by email, text or Messenger",
    api: K.API_URL,
    messenger: K.MESSENGER || (K.CONTACT && K.CONTACT.facebook) || "",
    replyTime: "within the day",
    theme: {color: "#0E4A3A", accent: "#C9A24B", ink: "#FFFFFF", font: "'Plus Jakarta Sans', system-ui, sans-serif"},
    side: "left", bottom: 22, bottomMobile: 150,   // left side: the Netlify badge sits bottom-right; on phones, above the Check dates bar
    greeting: "Hi! 👋 I'm the Kastelo Verde assistant. Ask me about rates, available dates, catering, villas or how to book.",
    quick: ["Venue rates", "Is my date available?", "How do I book?", "Catering", "Villas", "Payments"],
    actions: {
      plan: () => window.openPlanner && openPlanner({}),
      mine: () => window.openMine && openMine(),
      visit: () => { const b = document.querySelector("[data-visit]"); if (b) b.click(); },
      cater: () => window.openCater && openCater({})
    },
    intents: [
      {keys: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "kumusta", "musta", "magandang"], answer: "Hello! How can I help you plan your event? You can ask about rates, dates, catering, villas or booking."},
      {keys: ["rate", "rates", "price", "prices", "how much", "magkano", "presyo", "cost", "venue", "venues", "hall", "rental", "renta"],
        answer: () => `Here are our venue rates (VAT-inclusive, 3–4 hours of event time):<ul>${V.filter(v => v.key !== "chapel").map(v => `<li><b>${v.name}</b>: from ${P(Math.min(...v.options.map(o => o.rate)))}, ${v.tag.split("·").pop().trim()}</li>`).join("")}<li><b>Crystal Chapel</b> ceremony: ${P(venue("chapel").options[0] && venue("chapel").options[0].rate)}</li></ul>Want an exact estimate with your add-ons?`,
        acts: [plan, {label: "Emerald Hall", ask: "Emerald Hall"}, {label: "La Fina", ask: "La Fina Grand Hall"}, {label: "Garden", ask: "Emerald Gardens"}]},
      {keys: ["emerald hall", "emerald", "led wall hall"], answer: () => venueAns("emerald"), acts: [plan, book]},
      {keys: ["la fina", "lafina", "grand hall"], answer: () => venueAns("lafina") + (HF.perk ? `<p style="margin:6px 0 0">Bonus: ${HF.perk}.</p>` : ""), acts: [plan, book]},
      {keys: ["garden", "gardens", "outdoor", "open air", "al fresco"], answer: () => venueAns("gardens"), acts: [plan, book]},
      {keys: ["cafe hall", "conference", "meeting", "seminar", "christening", "binyag", "small party", "cafe josefina hall"], answer: () => venueAns("cafe") + "<p style=\"margin:6px 0 0\">The Café hall needs a Café Josefina catering set (minimum 50 guests).</p>", acts: [plan]},
      {keys: ["chapel", "church", "simbahan", "ceremony", "kasal sa simbahan", "crystal"], answer: () => venueAns("chapel") + "<p style=\"margin:6px 0 0\">Please coordinate first with the Mater Dolorosa Parish Church office (McArthur Highway, Brgy. Dolores, Capas) for church requirements and fees.</p>", acts: [plan, book]},
      {keys: ["villa", "villas", "room", "rooms", "overnight", "stay", "accommodation", "hotel", "matulog", "kwarto", "pool"],
        answer: () => `Our private villas (22-hour stay):<ul>${VL.map(v => `<li><b>${v.name}</b>: ${v.info}, <b>${P(v.rate)}</b></li>`).join("")}</ul>Extra hours are ₱1,000/hour.`, acts: [plan, book]},
      {keys: ["available", "availability", "date", "dates", "schedule", "bakante", "open", "free on", "booked", "fully booked", "calendar"],
        answer: "Our calendar on the website shows open, partly booked and requested dates live. Pick your date there, or start your booking and we'll check every space for you.", acts: [book, plan]},
      {keys: ["book", "booking", "reserve", "reservation", "how to book", "paano mag book", "pa book", "magpabook", "secure"],
        answer: "Booking takes about 3 minutes:<ul><li>Tap <b>Plan your event</b> and choose your date, venue and add-ons.</li><li>Choose <b>Request to book</b> (free) or <b>Send an inquiry</b>.</li><li>We review your request and email you once it's approved (usually within the day).</li><li>Then pay the reservation fee in <b>My booking</b> with your code within 2 weeks (no later than 2 weeks before your event), and sign your contract online.</li></ul>", acts: [plan, {label: "How do requests work?", ask: "booking request"}]},
      {keys: ["pencil", "pencil book", "pencil booking", "hold", "hold the date", "request", "booking request", "approval", "approved", "confirm", "confirmation"],
        answer: "A booking request is free. Our team reviews it and emails you once it's approved, usually within the day. Please don't pay before that. After approval you have up to 2 weeks (no later than 2 weeks before your event) to pay the reservation fee under <b>My booking</b> using your code. A request doesn't lock the date: <b>whoever pays the reservation fee first gets it</b>.", acts: [plan]},
      {keys: ["payment", "payments", "pay", "deposit", "down payment", "downpayment", "dp", "bayad", "magbayad", "bank", "gcash", "transfer", "balance", "installment", "hulugan"],
        answer: () => `A <b>30% non-refundable deposit</b> secures your date (50% for the Café hall). Full payment is due <b>2 weeks before</b> the event, all at once or in parts.<ul>${(K.PAYMENTS || []).map(p => `<li>${p.name}: <b>${p.number || ""}</b> ${p.accountName ? "(" + p.accountName + ")" : ""}</li>`).join("")}</ul>Card and cash are accepted on site. Pay online and upload your proof in <b>My booking</b>.`, acts: [{label: "Open My booking", go: "mine", solid: true}]},
      {keys: ["my booking", "status", "contract", "sign", "agreement", "booking code", "kv-", "confirmation", "receipt"],
        answer: "Open <b>My booking</b> and enter your booking code (like KV-0143) plus the mobile number you used. You can pay, upload proof, see your balance and sign your contract there.", acts: [{label: "Open My booking", go: "mine", solid: true}]},
      {keys: ["catering", "cater", "food", "buffet", "menu", "pagkain", "caterer", "set", "per head", "per pax"],
        answer: () => `Café Josefina Catering buffet sets (per guest):<ul>${(CT.sets || []).map(s => `<li>${s.k} set: <b>${P(s.price)}</b></li>`).join("")}</ul>Minimum ${CT.minInside || 50} guests here (${CT.minOutside || 100} at your own venue), plus a ${CT.chargeInside || 5}% service charge (${CT.chargeOutside || 10}% off-site). Free food tasting for 3 with 80+ guests.`,
        acts: [{label: "Book catering only", go: "cater", solid: true}, {label: "Outside caterer?", ask: "outside caterer corkage"}]},
      {keys: ["corkage", "outside", "supplier", "suppliers", "own caterer", "outside caterer", "bring", "dalhin", "photobooth", "lights and sounds"],
        answer: "Outside suppliers are welcome with corkage: catering ₱3,000, lights &amp; sounds ₱5,000, mobile bar ₱2,000, photobooth ₱1,000, carts or booths ₱1,000 each, trusses ₱3,000. Outside coffee bars and LED walls aren't allowed. Suppliers post a refundable ₱5,000 security deposit."},
      {keys: ["hours", "how long", "overtime", "extension", "extend", "ilang oras", "oras", "time", "until what time"],
        answer: "Venue rates cover 3–4 hours of event time. Extensions: Emerald half ₱4,000/hr, full ₱8,000/hr; La Fina middle ₱4,000/hr, side ₱6,000/hr, side + middle ₱8,000/hr, full ₱12,000/hr; villas ₱1,000/hr. The LED wall is ₱22,000 for 4 hours, then ₱4,000/hr."},
      {keys: ["capacity", "guests", "pax", "people", "ilan", "kasya", "how many", "maximum", "max"],
        answer: () => `Capacities:<ul>${V.map(v => `<li><b>${v.name}</b>: up to ${Math.max(...v.options.map(o => o.cap))} guests</li>`).join("")}</ul>Tell us your guest count in the planner and we'll suggest the right space.`, acts: [plan]},
      {keys: ["where", "location", "address", "saan", "directions", "map", "waze", "how to get"],
        answer: () => `You'll find us at <b>${((K.CONTACT && K.CONTACT.address) || "McArthur Highway, Brgy. Talaga, Capas, Tarlac").replace(/^Along /, "")}</b>.`, acts: [{label: "Open in Google Maps", go: "https://www.google.com/maps/search/?api=1&query=Kastelo+Verde+Capas+Tarlac"}, {label: "Book a site visit", go: "visit"}]},
      {keys: ["visit", "site visit", "ocular", "tour", "see the place", "viewing", "puntahan", "tingnan"],
        answer: "We'd love to show you around! Book a free site visit and pick a day and time that suits you.", acts: [{label: "Book a site visit", go: "visit", solid: true}]},
      {keys: ["mobile bar", "bar", "drinks", "cocktail", "cocktails", "alcohol", "craft central", "tcc", "inuman"],
        answer: "Our partner <b>The Craft Central</b> brings a full mobile bar with bartenders and craft cocktails. Add it in the planner when you book, or see their packages.", acts: [plan, {label: "See bar packages", go: "https://thecraftcentralph.netlify.app/"}]},
      {keys: ["hey fina", "makeup", "make up", "hmua", "hair", "nails", "beauty", "salon", "spa", "lashes", "bride prep"],
        answer: () => `${HF.name || "Hey Fina Beauty Lounge"} is right beside Café Josefina: nails, lashes, brows, facials, spa, gluta and lasers. ${HF.perk ? HF.perk + "." : ""} You can book your appointment online.`,
        acts: [{label: "Book Hey Fina", go: "heyfina.html", solid: true}, {label: "Price list", go: "https://canva.link/2026july-heyfina-pricelist"}]},
      {keys: ["cafe josefina", "café josefina", "coffee", "restaurant", "dine", "dine in", "reserve a table", "table reservation", "kain", "where to eat"],
        answer: "Café Josefina is our café and restaurant inside the estate, open daily 9AM–10PM. Reserve a table online (indoor or by the lake).",
        acts: [{label: "Reserve a table", go: "cafe.html", solid: true}, {label: "View the menu", go: "https://canva.link/ai8rvutsb7pghny"}]},
      {keys: ["photoshoot", "photo shoot", "prenup", "pre nup", "shoot", "pictorial"],
        answer: () => `Photoshoot packages:<ul>${(K.PHOTOSHOOT || []).map(p => `<li>${p.name}: ${p.info}, <b>${P(p.rate)}</b></li>`).join("")}</ul>`, acts: [plan]},
      {keys: ["activities", "atv", "kayak", "peacock", "things to do", "kids", "pasyal"],
        answer: () => `Besides events, guests enjoy:<ul>${(K.ACTIVITIES || []).map(a => `<li><b>${a.name}</b>: ${a.text}</li>`).join("")}</ul>`},
      {keys: ["package", "packages", "all in", "all-in", "wedding package", "debut package", "inclusions"],
        answer: "All-in packages are coming soon! For now you can build your own: choose a venue, chapel, villa, catering, mobile bar and add-ons, and see your total instantly.", acts: [plan]},
      {keys: ["add on", "add-ons", "addons", "led", "lights", "sounds", "red carpet", "chairs", "tables", "tiffany", "presidential"],
        answer: () => `Popular add-ons:<ul>${(K.ADDONS || []).filter(a => !/^cat_/.test(a.k)).slice(0, 10).map(a => `<li>${a.name}: <b>${P(a.rate)}</b>${a.per ? " per " + a.per : ""}</li>`).join("")}</ul>Add them in the planner to see your total.`, acts: [plan]},
      {keys: ["cancel", "refund", "reschedule", "move", "change date", "ilipat", "postpone"],
        answer: "The 30% deposit is non-refundable, but events can be moved to another available date up to twice. Message our team and we'll help you reschedule.", acts: [{label: "Talk to our team", go: "human", solid: true}]},
      {keys: ["contact", "number", "phone", "call", "text", "email", "agent", "human", "person", "admin", "staff", "kausap", "tao"],
        answer: () => `You can reach us at <b>${(K.CONTACT && K.CONTACT.phone) || ""}</b>, or leave a message here and our team will get back to you.`, acts: [{label: "Talk to our team", go: "human", solid: true}, {label: "Chat on Messenger", go: "messenger"}]},
      {keys: ["thank", "thanks", "salamat", "ty", "ok", "okay", "sige"], answer: "You're welcome! 😊 Anything else I can help with?"}
    ]
  };
})();
