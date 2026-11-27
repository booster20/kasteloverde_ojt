/* =========================================================
   HEY FINA BEAUTY LOUNGE — chat assistant answers (heyfina.html)
   Prices come from FINA.MENU in config.js automatically.
   To add a question: copy one { keys, answer } block below.
   ========================================================= */
(function () {
  const K = window.KV || {}, F = K.FINA || {}, HF = K.HEYFINA || {}, P = n => "₱" + Number(n || 0).toLocaleString("en-PH");
  const cat = name => (F.MENU || []).find(c => c.cat === name) || {items: []};
  const list = (name, n) => `<ul>${cat(name).items.filter(i => i[1]).slice(0, n || 8).map(i => `<li>${i[0]}: <b>${P(i[1])}</b></li>`).join("")}</ul>`;
  const from = name => { const p = cat(name).items.map(i => i[1]).filter(Boolean); return p.length ? P(Math.min(...p)) : ""; };
  const book = {label: "Book an appointment", go: "book", solid: true}, prices = {label: "Full price list", go: F.PRICE_LIST_URL || "#"};

  window.CHATBOT = {
    id: "fina", name: "Hey Fina Beauty Lounge", logo: "",
    tagline: "Instant answers · our team replies here, by text or Messenger",
    api: K.API_URL,
    messenger: F.MESSENGER || "https://m.me/61580056550528",
    replyTime: "within the day",
    theme: {color: "#9E5E61", accent: "#E9C2BD", ink: "#FFFFFF", font: "'Montserrat', system-ui, sans-serif"},
    side: "left", bottom: 22, bottomMobile: 92,
    greeting: "Hi, gorgeous! 💕 I'm the Hey Fina assistant. Ask me about our services, prices, or how to book.",
    quick: ["Price list", "Nails", "Lashes & brows", "Facials", "How do I book?", "Talk to the team"],
    actions: { book: () => window.finaGo && finaGo() },
    intents: [
      {keys: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "kumusta", "musta"], answer: "Hello! 💕 What can I help you with today? Nails, lashes, facials, gluta, lasers or booking?"},
      {keys: ["price", "prices", "price list", "menu", "rates", "how much", "magkano", "presyo", "services", "service"],
        answer: () => `Here's a quick look (12% VAT included):<ul>${(F.MENU || []).map(c => `<li><b>${c.cat}</b>${from(c.cat) ? ": from " + from(c.cat) : ""}</li>`).join("")}</ul>Tap below for the full price list.`, acts: [prices, book]},
      {keys: ["nail", "nails", "manicure", "mani", "pedicure", "pedi", "gel", "polish", "extension", "extensions", "nail art", "kuko"],
        answer: () => `Fina Nail Care:${list("Nails", 10)}Nail art starts at ₱30 per nail. Love a combo? Our mani-pedi <b>packages</b> start at ${from("Packages")}.`, acts: [book, {label: "Packages", ask: "packages"}]},
      {keys: ["package", "packages", "combo", "mani pedi", "mani-pedi", "glow white", "luxe", "relax"],
        answer: () => `Mani &amp; pedi packages:<ul><li><b>Relax &amp; Glow</b>: ₱478 – ₱808</li><li><b>Glow White</b> (brighter hands &amp; feet): ₱498 – ₱848</li><li><b>Fina Luxe</b> (our most luxurious): ₱518 – ₱948</li></ul>`, acts: [book, prices]},
      {keys: ["lash", "lashes", "eyelash", "extensions", "volume", "classic lashes", "lash lift", "brow", "brows", "eyebrow", "laminate", "tint", "kilay", "pilikmata"],
        answer: () => `Lashes &amp; brows:${list("Lashes & Brows", 19).replace(/<li>Lash removal[^]*?<\/li>|<li>UV glue[^]*?<\/li>/g, "")}`, acts: [book, prices]},
      {keys: ["thread", "threading", "wax", "waxing", "underarm wax", "bikini", "legs", "hair removal wax"],
        answer: () => `Threading &amp; waxing:${list("Threading & Wax", 13)}`, acts: [book]},
      {keys: ["facial", "facials", "acne", "pimple", "glass skin", "anti aging", "anti-aging", "peel", "diamond peel", "skin"],
        answer: () => `Skin studio facials:${list("Facials & Peels", 6)}Add-ons and diamond peels are on the full price list.`, acts: [book, prices]},
      {keys: ["gluta", "glutathione", "drip", "iv", "push", "booster", "whitening", "vitamin"],
        answer: () => `Gluta &amp; boosters:${list("Gluta & Boosters", 10)}`, acts: [book, prices]},
      {keys: ["laser", "diode", "carbon", "hair removal", "permanent"],
        answer: () => `Lasers &amp; diode hair removal:${list("Lasers & Diode", 14)}`, acts: [book, prices]},
      {keys: ["spa", "foot spa", "massage", "relax", "kids"],
        answer: () => `Fina foot spa:${list("Spa", 10)}`, acts: [book]},
      {keys: ["book", "booking", "appointment", "reserve", "reservation", "schedule", "slot", "pa book", "paano"],
        answer: "Booking takes a minute:<ul><li>Pick your services, or choose <b>I'll choose at the lounge</b>.</li><li>Choose your date and start time.</li><li>Add your details and tap <b>Book</b>.</li></ul>We'll email you once your slot is confirmed. No payment needed online.", acts: [book]},
      {keys: ["confirm", "confirmed", "confirmation", "pending", "status", "hf-"],
        answer: "After you book, your appointment is <b>pending</b> until our team confirms it, usually within the day. You'll get a confirmation email. Didn't get it? Check Spam, or message us.", acts: [{label: "Talk to the team", go: "live", solid: true}]},
      {keys: ["group", "bridal", "bride", "entourage", "barkada", "friends", "party", "many"],
        answer: () => `You can book for up to ${F.MAX_PAX || 6} people online. For bridal parties and bigger groups, message us and we'll arrange technicians and time. ${HF.perk ? "Bonus: " + HF.perk + "." : ""}`, acts: [{label: "Talk to the team", go: "live", solid: true}, {label: "Messenger", go: "messenger"}]},
      {keys: ["hours", "open", "close", "closing", "opening", "time", "anong oras"], answer: () => `We're ${(F.HOURS || "open daily").replace(/^Open /, "open ").toLowerCase()}. Booking ahead is the surest way to get your slot.`, acts: [book]},
      {keys: ["where", "location", "address", "saan", "directions", "map"],
        answer: "We're inside <b>Kastelo Verde</b>, McArthur Highway, Brgy. Talaga, Capas, Tarlac, near Café Josefina.", acts: [{label: "Open in Google Maps", go: "https://www.google.com/maps/search/?api=1&query=Kastelo+Verde+Capas+Tarlac"}]},
      {keys: ["contact", "number", "phone", "call", "text", "instagram", "ig", "agent", "human", "person", "staff", "talk to the team", "kausap"],
        answer: () => `Call or text us at <b>${F.PHONE || ""}</b>, find us on Instagram <b>@heyfinalounge</b>, or chat with our team here.`, acts: [{label: "Talk to the team", go: "live", solid: true}, {label: "Messenger", go: "messenger"}]},
      {keys: ["thank", "thanks", "salamat", "ty", "ok", "okay", "sige"], answer: "You're welcome! 💕 See you at the lounge."}
    ]
  };
})();
