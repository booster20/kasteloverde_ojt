/* =========================================================
   Website chat assistant (shared by Kastelo Verde + The Craft Central)
   - Answers common questions instantly from chat-kb.js; anything else goes to the Gemini AI on the server (action "ai")
   - "Talk to our team": sends the visitor's message + chat to the staff email
   - "Chat on Messenger": opens the Facebook page's Messenger
   Edit answers in chat-kb.js, not here.
   ========================================================= */
(function () {
  const B = window.CHATBOT; if (!B || window.__chatLoaded) return; window.__chatLoaded = true;
  const T = Object.assign({color: "#0E4A3A", accent: "#C9A24B", ink: "#FFFFFF", font: "inherit"}, B.theme || {});
  const KEY = "chat:" + (B.id || "site"), esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  let log = []; try { log = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) {}
  let misses = 0;

  /* ---------- styles ---------- */
  const css = `
  .cb-wrap{position:fixed;${B.side === "left" ? "left" : "right"}:18px;bottom:${B.bottom || 22}px;z-index:2147483000;font-family:${T.font};font-size:15px;line-height:1.45}
  @media(max-width:700px){.cb-wrap{bottom:${B.bottomMobile || B.bottom || 22}px;${B.side === "left" ? "left" : "right"}:12px}}
  body.cb-hide .cb-wrap{display:none}
  .cb-btn{display:flex;align-items:center;gap:10px;border:0;cursor:pointer;background:${T.color};color:${T.ink};border-radius:999px;padding:12px 18px 12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.25);font:600 15px/1 ${T.font};min-height:52px}
  .cb-btn svg{width:24px;height:24px}.cb-btn:focus-visible{outline:3px solid ${T.accent};outline-offset:3px}
  .cb-dot{width:9px;height:9px;border-radius:50%;background:#3DDC84;box-shadow:0 0 0 2px ${T.color}}
  .cb-panel{position:absolute;${B.side === "left" ? "left" : "right"}:0;bottom:66px;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 120px);background:#fff;color:#1d2422;border-radius:20px;box-shadow:0 18px 60px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden}
  .cb-wrap.open .cb-panel{display:flex}
  .cb-head{background:${T.color};color:${T.ink};padding:14px 14px 14px 16px;display:flex;align-items:center;gap:12px}
  .cb-head img{width:40px;height:40px;border-radius:12px;object-fit:contain;background:#fff;padding:3px}
  .cb-head b{display:block;font-size:16px}.cb-head small{opacity:.85;font-size:12.5px}
  .cb-x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:${T.ink};width:36px;height:36px;border-radius:10px;cursor:pointer;font-size:20px;line-height:1}
  .cb-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#F6F7F5}
  .cb-m{max-width:86%;padding:10px 13px;border-radius:16px;white-space:normal;word-wrap:break-word}
  .cb-m.bot{background:#fff;border:1px solid #E3E6E2;border-bottom-left-radius:6px;align-self:flex-start}
  .cb-m.me{background:${T.color};color:${T.ink};border-bottom-right-radius:6px;align-self:flex-end}
  .cb-m a{color:${T.color};font-weight:600}.cb-m.me a{color:${T.ink}}
  .cb-m ul{margin:6px 0 0;padding-left:18px}.cb-m li{margin:2px 0}
  .cb-acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}
  .cb-chip{border:1.5px solid ${T.color};background:#fff;color:${T.color};border-radius:999px;padding:7px 12px;font:600 13.5px/1.2 ${T.font};cursor:pointer;min-height:36px}
  .cb-chip.solid{background:${T.color};color:${T.ink}}
  .cb-chip:focus-visible{outline:3px solid ${T.accent};outline-offset:2px}
  .cb-foot{border-top:1px solid #E3E6E2;padding:10px;display:flex;flex-direction:column;gap:8px;background:#fff}
  .cb-row{display:flex;gap:8px}
  .cb-in{flex:1;min-width:0;border:1px solid #CFD5D1;border-radius:12px;padding:0 12px;height:44px;font:15px ${T.font}}
  .cb-send{background:${T.color};color:${T.ink};border:0;border-radius:12px;width:48px;height:44px;cursor:pointer;display:grid;place-items:center}
  .cb-links{display:flex;gap:8px}.cb-links button,.cb-links a{flex:1;text-align:center;border:1px solid #CFD5D1;background:#fff;border-radius:10px;padding:8px 6px;font:600 13px/1.2 ${T.font};color:#1d2422;cursor:pointer;text-decoration:none;min-height:36px;display:flex;align-items:center;justify-content:center;gap:6px}
  .cb-form{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #E3E6E2;border-radius:16px;padding:12px;align-self:stretch}
  .cb-form label{font-size:12.5px;color:#5b6461;font-weight:600}
  .cb-form input,.cb-form textarea{border:1px solid #CFD5D1;border-radius:10px;padding:9px 11px;font:15px ${T.font};width:100%;box-sizing:border-box}
  .cb-form textarea{min-height:70px;resize:vertical}.cb-err{color:#B3261E;font-size:13px;min-height:16px;margin:0}
  .cb-typing{align-self:flex-start;color:#6b7470;font-size:13px}
  .cb-m.agent{background:#fff;border:1.5px solid ${T.accent};border-bottom-left-radius:6px;align-self:flex-start}
  .cb-m.agent i{display:block;font-style:normal;font-size:11.5px;font-weight:700;color:${T.color};margin-bottom:2px}
  .cb-m.sys{align-self:center;background:transparent;color:#5b6461;font-size:12.5px;text-align:center;padding:2px 8px;white-space:pre-line}
  .cb-live{font-size:12px;display:flex;align-items:center;gap:6px}.cb-live:before{content:"";width:8px;height:8px;border-radius:50%;background:#9AA39F}.cb-live.on:before{background:#3DDC84}
  .cb-badge{position:absolute;top:-4px;${B.side === "left" ? "right" : "left"}:-4px;min-width:20px;height:20px;border-radius:10px;background:#D93025;color:#fff;font:700 12px/20px ${T.font};text-align:center;padding:0 5px;display:none}
  .cb-btn{position:relative}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- markup ---------- */
  const W = document.createElement("div"); W.className = "cb-wrap";
  W.innerHTML = `<div class="cb-panel" role="dialog" aria-label="${esc(B.name)} chat">
    <div class="cb-head">${B.logo ? `<img src="${esc(B.logo)}" alt="">` : ""}<div><b>${esc(B.name)}</b><small class="cb-live">Checking if our team is online…</small></div><button class="cb-x" type="button" aria-label="Close chat">×</button></div>
    <div class="cb-body" aria-live="polite"></div>
    <div class="cb-foot"><form class="cb-row"><label for="cbIn" style="position:absolute;left:-9999px">Type your question</label><input id="cbIn" class="cb-in" autocomplete="off" placeholder="Type your question…" maxlength="300"><button class="cb-send" type="submit" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>
    <div class="cb-links"><button type="button" data-cb="live">Chat with our team</button><button type="button" data-cb="human">Leave a message</button>${B.messenger ? `<a href="${esc(B.messenger)}" target="_blank" rel="noopener">Messenger</a>` : ""}</div></div></div>
    <button class="cb-btn" type="button" aria-expanded="false"><span class="cb-dot" aria-hidden="true"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>${esc(B.buttonText || "Chat with us")}<span class="cb-badge" aria-live="polite"></span></button>`;
  document.body.appendChild(W);
  const body = W.querySelector(".cb-body"), input = W.querySelector(".cb-in"), btn = W.querySelector(".cb-btn");

  // hide the bubble while a full-screen booking form is open (body scroll is locked)
  new MutationObserver(() => document.body.classList.toggle("cb-hide", document.body.style.overflow === "hidden" && !W.classList.contains("open"))).observe(document.body, {attributes: true, attributeFilter: ["style"]});

  /* ---------- rendering ---------- */
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(log.slice(-60))); } catch (e) {} }
  function add(who, html, acts, noSave) {
    const m = document.createElement("div"); m.className = "cb-m " + who; m.innerHTML = html; body.appendChild(m);
    if (acts && acts.length) { const a = document.createElement("div"); a.className = "cb-acts"; a.innerHTML = acts.map((x, i) => `<button type="button" class="cb-chip${x.solid ? " solid" : ""}" data-i="${i}">${esc(x.label)}</button>`).join(""); a._acts = acts; body.appendChild(a); }
    if (!noSave) { log.push({who, html, acts: (acts || []).map(x => ({label: x.label, ask: x.ask, go: x.go, solid: x.solid}))}); save(); }
    body.scrollTop = body.scrollHeight;
  }
  function welcome() { add("bot", B.greeting, (B.quick || []).map(q => ({label: q, ask: q}))); }
  function restore() { body.innerHTML = ""; if (!log.length) return welcome(); const L = log; log = []; L.forEach(x => add(x.who, x.html, x.acts)); }

  /* ---------- matching ---------- */
  const norm = s => " " + String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9₱ ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  function best(q) {
    const t = norm(q); let top = null, score = 0;
    (B.intents || []).forEach(it => { let s = 0; (it.keys || []).forEach(k => { const kk = norm(k); if (t.indexOf(kk) >= 0) s += kk.trim().split(" ").length + (kk.length > 8 ? 1 : 0); }); if (s > score) { score = s; top = it; } });
    best.score = score; return score > 0 ? top : null;
  }
  const SID = (() => { try { let v = sessionStorage.getItem(KEY + ":sid"); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem(KEY + ":sid", v); } return v; } catch (e) { return "anon"; } })();
  const plain = h => String(h || "").replace(/<li>/g, "\n- ").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/[ \t]+/g, " ").trim();
  function aiHTML(t) {
    const lines = esc(t).split(/\n+/); let out = "", ul = false;
    lines.forEach(l => { const m = l.match(/^\s*[-•*]\s+(.*)/); if (m) { if (!ul) { out += "<ul>"; ul = true; } out += "<li>" + m[1] + "</li>"; } else { if (ul) { out += "</ul>"; ul = false; } if (l.trim()) out += "<p style=\"margin:0 0 6px\">" + l + "</p>"; } });
    return (ul ? out + "</ul>" : out).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + `<small style="display:block;margin-top:6px;opacity:.6;font-size:11.5px">✨ AI answer · our team confirms final details</small>`;
  }
  async function askAI(q, kbFallback) {
    const hist = log.slice(-9, -1).filter(x => x.who === "me" || x.who === "bot").map(x => ({me: x.who === "me", text: plain(x.html).slice(0, 600)}));
    let r = null;
    try { r = await (await fetch(B.api, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({action: "ai", site: B.id || "", q, history: hist, sid: SID})})).json(); } catch (e) { r = null; }
    const tl = W.querySelector(".cb-typing"); if (tl) tl.remove();
    if (r && r.ok && r.text) {
      misses = 0;
      const acts = r.team ? [{label: online ? "Chat with our team now" : "Leave a message", go: online ? "live" : "human", solid: true}].concat(B.messenger ? [{label: "Messenger", go: "messenger"}] : []) : [];
      add("bot", aiHTML(r.text), acts); return;
    }
    if (kbFallback) { add("bot", typeof kbFallback.answer === "function" ? kbFallback.answer(q) : kbFallback.answer, kbFallback.acts || []); return; }
    missed();
  }
  function reply(q) {
    const it = best(q), strong = it && best.score >= 3, wordy = q.trim().split(/\s+/).length >= 7;
    if (B.api && B.ai !== false && (!it || wordy)) { askAI(q, it); return; }
    const tl = W.querySelector(".cb-typing"); if (tl) tl.remove();
    if (it) { misses = 0; const r = typeof it.answer === "function" ? it.answer(q) : it.answer; add("bot", r, it.acts || []); return; }
    missed();
  }
  function missed() {
    misses++;
    add("bot", misses > 1 ? "I'm not sure about that one. Our team can answer it directly:" : (B.fallback || "Sorry, I didn't catch that. Try one of these, or ask our team:"),
      (misses > 1 ? [] : (B.quick || []).slice(0, 4).map(x => ({label: x, ask: x}))).concat([{label: online ? "Chat with our team now" : "Leave a message", go: online ? "live" : "human", solid: true}]));
  }
  function ask(q) {
    q = String(q || "").trim(); if (!q) return; add("me", esc(q));
    const t = document.createElement("div"); t.className = "cb-typing"; t.textContent = "typing…"; body.appendChild(t); body.scrollTop = body.scrollHeight;
    setTimeout(() => reply(q), 450);
  }

  /* ---------- talk to a person ---------- */
  function humanForm(prefill) {
    const lastQ = prefill || ([...log].reverse().find(x => x.who === "me") || {}).html || "";
    const f = document.createElement("form"); f.className = "cb-form";
    f.innerHTML = `<b style="font-size:15px">Message our team</b><span style="font-size:13px;color:#5b6461">We'll email you or text you back${B.replyTime ? " " + esc(B.replyTime) : ""}.</span>
      <label for="cbN">Your name</label><input id="cbN" required maxlength="80" autocomplete="name">
      <label for="cbP">Mobile number</label><input id="cbP" required maxlength="20" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX">
      <label for="cbE">Email (optional)</label><input id="cbE" type="email" maxlength="100" autocomplete="email">
      <label for="cbQ">Your message</label><textarea id="cbQ" required maxlength="1000">${lastQ.replace(/<[^>]+>/g, "")}</textarea>
      <p class="cb-err" role="alert"></p><button class="cb-chip solid" type="submit" style="align-self:flex-end">Send to the team</button>`;
    body.appendChild(f); body.scrollTop = body.scrollHeight; f.querySelector("#cbN").focus();
    f.onsubmit = async e => {
      e.preventDefault(); const err = f.querySelector(".cb-err"), go = f.querySelector("button");
      const c = {name: f.cbN.value.trim(), mobile: f.cbP.value.trim(), email: f.cbE.value.trim(), message: f.cbQ.value.trim(), page: location.href, site: B.id || "",
        transcript: log.map(x => (x.who === "me" ? "Visitor: " : "Bot: ") + x.html.replace(/<li>/g, "\n- ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim()).join("\n")};
      if (c.name.length < 2) { err.textContent = "Please enter your name."; return; }
      if (c.mobile.replace(/\D/g, "").length < 10) { err.textContent = "Please enter a valid mobile number."; return; }
      if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) { err.textContent = "Please check your email address."; return; }
      if (c.message.length < 3) { err.textContent = "Please type your message."; return; }
      go.disabled = true; go.textContent = "Sending…";
      try {
        const r = B.api ? await (await fetch(B.api, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({action: "chat", chat: c})})).json() : {ok: true};
        if (!r.ok) throw new Error(r.error || "Couldn't send.");
        f.remove(); add("me", esc(c.message));
        add("bot", `Thanks, ${esc(c.name.split(" ")[0])}! Your message is with our team. We'll get back to you at <b>${esc(c.mobile)}</b>${c.email ? " or <b>" + esc(c.email) + "</b>" : ""}${B.replyTime ? " " + esc(B.replyTime) : ""}.`, B.messenger ? [{label: "Chat on Messenger instead", go: "messenger"}] : []);
      } catch (x) { err.textContent = (x && x.message) || "Couldn't send. Please try again or use Messenger."; go.disabled = false; go.textContent = "Send to the team"; }
    };
  }

  function run(a) {
    if (a.ask) return ask(a.ask);
    if (a.go === "human") return humanForm();
    if (a.go === "live") return startLive();
    if (a.go === "live-force") return liveForm();
    if (a.go === "messenger" && B.messenger) return window.open(B.messenger, "_blank", "noopener");
    if (typeof a.go === "string" && a.go[0] === "#") { close(); const el = document.querySelector(a.go); if (el) el.scrollIntoView({behavior: "smooth"}); else { if (location.hash === a.go) history.replaceState(null, "", location.pathname + location.search); location.hash = a.go; } return; }
    if (typeof a.go === "string" && /^https?:/.test(a.go)) return window.open(a.go, "_blank", "noopener");
    if (typeof a.go === "string" && /^[\w-]+\.html/.test(a.go)) { location.href = a.go; return; }
    if (typeof a.go === "string" && B.actions && B.actions[a.go]) { close(); setTimeout(() => B.actions[a.go](), 50); }
  }

  /* ---------- live chat with an admin ---------- */
  const LKEY = KEY + ":live"; let live = null, online = false, seen = {}, timer = null, unread = 0;
  try { live = JSON.parse(localStorage.getItem(LKEY) || "null"); } catch (e) {}
  const post = async d => B.api ? (await fetch(B.api, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(d)})).json() : {ok: false, error: "Preview mode"};
  function badge(n) { unread = n; const b = W.querySelector(".cb-badge"); b.textContent = n; b.style.display = n ? "block" : "none"; }
  async function checkOnline() {
    const el = W.querySelector(".cb-live");
    try { const r = await post({action: "lcStatus", site: B.id || ""}); online = !!(r && r.online); } catch (e) { online = false; }
    el.classList.toggle("on", online); el.textContent = online ? "Our team is online now" : "Team offline · leave a message";
    W.querySelector('[data-cb="live"]').textContent = live ? "Back to live chat" : online ? "Chat with our team" : "Chat (team offline)";
  }
  function showMsg(m) {
    if (seen[m.t + m.from]) return; seen[m.t + m.from] = 1;
    if (m.from === "s" && /^Earlier with the website assistant/.test(m.text)) return;
    const d = document.createElement("div");
    if (m.from === "v") { d.className = "cb-m me"; d.textContent = m.text; }
    else if (m.from === "a") { d.className = "cb-m agent"; d.innerHTML = `<i>${esc(m.name || "Team")} · ${esc(B.name)}</i>`; d.appendChild(document.createTextNode(m.text)); }
    else { d.className = "cb-m sys"; d.textContent = m.text; }
    body.appendChild(d); body.scrollTop = body.scrollHeight;
  }
  async function poll(first) {
    clearTimeout(timer); if (!live) return;
    try {
      const r = await post({action: "lcPoll", cid: live.cid, token: live.token, since: first ? 0 : live.since || 0});
      if (!r.ok) { if (r.error === "expired") endLive("This chat has expired. Leave a message and we'll get back to you."); return; }
      if (!W.classList.contains("open")) {   // closed: just count new replies for the badge
        const n = (r.msgs || []).filter(m => m.from === "a" && m.t > (live.notified || live.since || 0));
        if (n.length) { live.notified = Math.max(...n.map(m => m.t)); badge(unread + n.length); }
      } else (r.msgs || []).forEach(m => { showMsg(m); live.since = Math.max(live.since || 0, m.t); });
      try { localStorage.setItem(LKEY, JSON.stringify(live)); } catch (e) {}
      if (r.status === "closed") return endLive("");
    } catch (e) {}
    timer = setTimeout(poll, W.classList.contains("open") ? 3000 : 10000);
  }
  function endLive(msg) {
    clearTimeout(timer); live = null; seen = {}; try { localStorage.removeItem(LKEY); } catch (e) {}
    if (msg) add("bot", esc(msg), [{label: "Leave a message", go: "human", solid: true}], true);
    else add("bot", "Chat ended. Anything else? Ask me, or start a new chat.", [{label: "Start a new chat", go: "live"}], true);
    W.querySelector('[data-cb="live"]').textContent = "Chat with our team";
  }
  async function startLive() {
    if (live) { body.scrollTop = body.scrollHeight; input.focus(); return poll(true); }
    await checkOnline();
    if (!online) return add("bot", "Our team is offline right now. Leave a message and we'll text or email you back, or reach us on Messenger.",
      [{label: "Leave a message", go: "human", solid: true}].concat(B.messenger ? [{label: "Messenger", go: "messenger"}] : []).concat([{label: "Start a chat anyway", go: "live-force"}]));
    liveForm();
  }
  function liveForm() {
    const lastQ = ([...log].reverse().find(x => x.who === "me") || {}).html || "";
    const f = document.createElement("form"); f.className = "cb-form";
    f.innerHTML = `<b style="font-size:15px">Chat with our team</b><span style="font-size:13px;color:#5b6461">${online ? "Someone will reply here in a moment." : "We'll reply here if we come online, or text you back."}</span>
      <label for="cbLN">Your name</label><input id="cbLN" required maxlength="60" autocomplete="name">
      <label for="cbLP">Mobile number</label><input id="cbLP" required maxlength="20" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX">
      <label for="cbLE">Email (optional)</label><input id="cbLE" type="email" maxlength="100" autocomplete="email">
      <label for="cbLQ">Your message</label><textarea id="cbLQ" maxlength="800">${lastQ.replace(/<[^>]+>/g, "")}</textarea>
      <p class="cb-err" role="alert"></p><button class="cb-chip solid" type="submit" style="align-self:flex-end">Start chat</button>`;
    body.appendChild(f); body.scrollTop = body.scrollHeight; f.querySelector("#cbLN").focus();
    f.onsubmit = async e => {
      e.preventDefault(); const err = f.querySelector(".cb-err"), go = f.querySelector("button");
      const d = {action: "lcStart", name: f.cbLN.value.trim(), mobile: f.cbLP.value.trim(), email: f.cbLE.value.trim(), text: f.cbLQ.value.trim(), page: location.href, site: B.id || "",
        transcript: log.slice(-12).map(x => (x.who === "me" ? "Visitor: " : "Bot: ") + x.html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()).join("\n")};
      if (d.name.length < 2) { err.textContent = "Please enter your name."; return; }
      if (d.mobile.replace(/\D/g, "").length < 10) { err.textContent = "Please enter a valid mobile number."; return; }
      if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { err.textContent = "Please check your email address."; return; }
      go.disabled = true; go.textContent = "Connecting…";
      try {
        const r = await post(d); if (!r.ok) throw new Error(r.error || "Couldn't start the chat.");
        f.remove(); live = {cid: r.cid, token: r.token, since: 0}; try { localStorage.setItem(LKEY, JSON.stringify(live)); } catch (x) {}
        add("bot", r.online ? "You're connected! Our team will reply here shortly. Keep this page open." : "Message sent! Our team has been notified and will reply here or text you back.", [], true);
        W.querySelector('[data-cb="live"]').textContent = "Back to live chat"; poll(true);
      } catch (x) { err.textContent = (x && x.message) || "Couldn't connect. Please try again."; go.disabled = false; go.textContent = "Start chat"; }
    };
  }
  async function liveSend(q) {
    q = String(q || "").trim(); if (!q || !live) return;
    const tmp = document.createElement("div"); tmp.className = "cb-m me"; tmp.style.opacity = ".6"; tmp.textContent = q; body.appendChild(tmp); body.scrollTop = body.scrollHeight;
    try { const r = await post({action: "lcSend", cid: live.cid, token: live.token, text: q, since: live.since || 0}); tmp.remove();
      if (!r.ok) { if (r.error === "expired") endLive("This chat has expired. Leave a message and we'll get back to you."); return; }
      (r.msgs || []).forEach(m => { showMsg(m); live.since = Math.max(live.since || 0, m.t); });
    } catch (e) { tmp.style.opacity = "1"; tmp.textContent = q + " (not sent, tap send again)"; }
  }
  if (live) setTimeout(() => poll(false), 1500);   // keep listening for replies after a page change

  /* ---------- events ---------- */
  function open() { W.classList.add("open"); btn.setAttribute("aria-expanded", "true"); document.body.classList.remove("cb-hide"); if (!body.children.length) { restore(); if (live) poll(true); } else if (live) poll(false); badge(0); checkOnline(); setTimeout(() => input.focus(), 50); }
  function close() { W.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
  btn.onclick = () => W.classList.contains("open") ? close() : open();
  W.querySelector(".cb-x").onclick = close;
  W.querySelector("form.cb-row").onsubmit = e => { e.preventDefault(); const q = input.value; input.value = ""; if (live) liveSend(q); else ask(q); };
  W.querySelector('[data-cb="human"]').onclick = () => humanForm();
  W.querySelector('[data-cb="live"]').onclick = () => startLive();
  body.addEventListener("click", e => { const c = e.target.closest(".cb-chip[data-i]"); if (!c) return; const a = c.parentNode._acts[+c.dataset.i]; if (a) run(a); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && W.classList.contains("open")) close(); });
  document.addEventListener("click", e => { const o = e.target.closest("[data-open-chat]"); if (o) { e.preventDefault(); open(); } });
  window.openChat = open;
})();
