/* =========================================================
   CAFÉ JOSEFINA — chat assistant answers (cafe.html)
   To add a question: copy one { keys, answer } block below.
   ========================================================= */
(function () {
  const K = window.KV || {}, C = K.CAFE || {};
  const reserve = {label: "Reserve a table", go: "reserve", solid: true}, menu = {label: "View the menu", go: C.MENU_URL || "#"};
  const next = () => Object.keys(C.HOLIDAYS || {}).filter(d => d >= new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10)).sort().slice(0, 3)
    .map(d => `<li>${C.HOLIDAYS[d]} (${new Date(d + "T12:00:00").toLocaleDateString("en-PH", {month: "short", day: "numeric"})})</li>`).join("");

  window.CHATBOT = {
    id: "cafe", name: "Café Josefina", logo: "",
    tagline: "Instant answers · our team replies here, by text or Messenger",
    api: K.API_URL,
    messenger: C.MESSENGER || "https://m.me/CafeJosefina",
    replyTime: "within the day",
    theme: {color: "#4B5530", accent: "#D2B48C", ink: "#FFFFFF", font: "'Plus Jakarta Sans', system-ui, sans-serif"},
    side: "left", bottom: 22, bottomMobile: 92,
    greeting: "Hi! ☕ I'm the Café Josefina assistant. Ask me about our menu, hours, or reserving a table.",
    quick: ["Menu", "Event hall", "How do I reserve?", "Opening hours", "Holidays", "Talk to the team"],
    actions: { reserve: () => window.cafeGo && cafeGo(), hall: () => { window.cafeOpen && cafeOpen(); window.cafeMode && cafeMode("hall"); const m = document.getElementById("hallMode"); m && m.scrollIntoView({behavior: "smooth"}); } },
    intents: [
      {keys: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "kumusta", "musta"], answer: "Hello! ☕ How can I help? Ask about the menu, hours, or reserving a table."},
      {keys: ["menu", "food", "price", "prices", "how much", "magkano", "eat", "drinks", "coffee", "pizza", "pasta", "dessert", "pagkain"],
        answer: "Our full menu, with photos and prices, is one tap away. Prices already include 12% VAT; a 10% service charge applies to all orders.", acts: [menu, reserve]},
      {keys: ["hours", "open", "close", "closing", "opening", "time", "anong oras", "bukas"], answer: () => `We're open <b>${C.HOURS || "daily, 9AM – 10PM"}</b>. Reservations can be made in 1-hour slots during opening hours.`, acts: [reserve]},
      {keys: ["reserve", "reservation", "book", "booking", "table", "pa reserve", "paano"],
        answer: "Reserving takes a minute:<ul><li>Pick your date and time.</li><li>Choose how many guests, and indoor or outdoor.</li><li>Add your details and tap <b>Reserve</b>.</li></ul>Your table is confirmed once you get our <b>confirmation email</b>. No payment needed.", acts: [reserve]},
      {keys: ["confirm", "confirmed", "confirmation", "pending", "status", "cj-", "email"],
        answer: "After you reserve, it's <b>pending</b> until our team confirms, usually within the day. You'll get a confirmation email. Not in your inbox? Check Spam, or message us.", acts: [{label: "Talk to the team", go: "live", solid: true}]},
      {keys: ["holiday", "holidays", "christmas", "new year", "walk in", "walk-in", "walkin"],
        answer: () => `We don't take reservations on holidays, but <b>walk-ins are welcome</b>.${next() ? " Coming up:<ul>" + next() + "</ul>" : ""}`},
      {keys: ["event hall", "hall", "venue", "private event", "party", "birthday", "christening", "binyag", "debut", "reception", "celebration", "event", "package", "packages", "rent", "rental"],
        answer: "Our event hall hosts private celebrations for <b>50 to 80 guests</b>:<ul><li>Event fee <b>₱5,000</b> for 3 hours (electricity included), extra hours ₱1,000 each</li><li>Café Josefina buffet sets from <b>₱495 per guest</b> (+5% service charge)</li><li>Lights &amp; sounds: basic ₱10,000, standard ₱18,000</li><li>Free tables and chairs</li></ul>Book at least 7 days ahead. A 50% non-refundable deposit blocks your date.", acts: [{label: "Book the event hall", go: "hall", solid: true}]},
      {keys: ["corkage", "lechon", "outside food", "bring", "grazing", "photo booth", "photobooth", "stylist", "mobile bar"],
        answer: "For the event hall: outside food isn't allowed except <b>lechon</b> (₱1,000 per piece). Carts like a mobile bar, grazing table or candy booth are ₱500 each, an outside photo booth ₱1,000. External stylists leave a ₱5,000 refundable deposit. Outside catering, coffee bars and lights &amp; sounds aren't allowed.", acts: [{label: "Book the event hall", go: "hall", solid: true}]},
      {keys: ["group", "big group", "barkada", "many", "20"],
        answer: () => `Table reservations are for up to ${C.MAX_PAX || 20} guests. For 50 to 80 guests, book our event hall. In between? Call us at <b>${C.PHONE || ""}</b>.`, acts: [{label: "Book the event hall", go: "hall", solid: true}, {label: "Talk to the team", go: "live"}]},
      {keys: ["indoor", "outdoor", "aircon", "air-conditioned", "lake", "deck", "garden", "view", "seat", "seating"],
        answer: "Choose <b>indoor</b> (air-conditioned, by the coffee bar) or <b>outdoor</b> (the garden deck by the lake) when you reserve. Want a favorite table? Add its number, and we'll try our best.", acts: [reserve]},
      {keys: ["late", "arrive", "grace", "hold", "cancel", "change", "move", "resched"],
        answer: () => `We hold your table for <b>15 minutes</b>. To change or cancel, call or text us at <b>${C.PHONE || ""}</b>.`},
      {keys: ["where", "location", "address", "saan", "directions", "map", "parking"],
        answer: "We're inside <b>Kastelo Verde</b>, McArthur Highway, Brgy. Talaga, Capas, Tarlac.", acts: [{label: "Open in Google Maps", go: "https://www.google.com/maps/search/?api=1&query=Cafe+Josefina+Capas+Tarlac"}]},
      {keys: ["catering", "cater", "buffet"], answer: "Café Josefina Catering serves buffet sets for events at Kastelo Verde or at your own venue. See the sets and book on the Kastelo Verde site.", acts: [{label: "See catering", go: "index.html#catering"}]},
      {keys: ["contact", "number", "phone", "call", "text", "agent", "human", "person", "staff", "talk to the team", "kausap"],
        answer: () => `Call or text us at <b>${C.PHONE || ""}</b>, or chat with our team right here.`, acts: [{label: "Talk to the team", go: "live", solid: true}, {label: "Messenger", go: "messenger"}]},
      {keys: ["thank", "thanks", "salamat", "ty", "ok", "okay", "sige"], answer: "You're welcome! ☕ See you at the café."}
    ]
  };
})();
