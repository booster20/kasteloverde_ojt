/* =========================================================
   Admin dashboard: live chat with website visitors
   The page sets window.LC_ADMIN = { call(action, data) -> Promise<json>, color }
   ========================================================= */
window.startLiveChat = function () {
  const A = window.LC_ADMIN; if (!A || window.__lcAdmin) return; window.__lcAdmin = true;
  const C = A.color || "#0E4A3A", esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const st = document.createElement("style");
  st.textContent = `
  .lc-fab{position:fixed;left:16px;bottom:22px;z-index:9000;display:flex;align-items:center;gap:8px;background:${C};color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;min-height:48px}
  .lc-fab .n{background:#D93025;border-radius:10px;min-width:20px;height:20px;line-height:20px;text-align:center;font-size:12px;padding:0 6px;display:none}
  .lc-fab .d{width:9px;height:9px;border-radius:50%;background:#9AA39F}.lc-fab.on .d{background:#3DDC84}
  .lc-p{position:fixed;left:16px;bottom:82px;z-index:9001;width:760px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 110px);background:#fff;color:#1d2422;border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.3);display:none;flex-direction:column;overflow:hidden;font:14.5px/1.45 system-ui,sans-serif}
  .lc-p.open{display:flex}
  .lc-top{background:${C};color:#fff;padding:10px 14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .lc-top b{font-size:16px;margin-right:auto}
  .lc-top input{height:34px;border-radius:8px;border:0;padding:0 10px;width:140px;font:14px system-ui}
  .lc-top label{display:flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer}
  .lc-top input[type=checkbox]{width:18px!important;height:18px!important;min-height:0!important;padding:0!important;margin:0;accent-color:#3DDC84}
  .lc-top .x{background:rgba(255,255,255,.18);border:0;color:#fff;width:34px;height:34px;border-radius:8px;font-size:20px;cursor:pointer}
  .lc-main{flex:1;display:flex;min-height:0}
  .lc-list{width:260px;border-right:1px solid #E3E6E2;overflow-y:auto;background:#F6F7F5}
  .lc-it{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #E3E6E2;background:transparent;padding:10px 12px;cursor:pointer;font:inherit;color:inherit}
  .lc-it.sel{background:#fff;box-shadow:inset 3px 0 0 ${C}}
  .lc-it b{display:flex;justify-content:space-between;gap:6px}.lc-it small{color:#5b6461;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .lc-tag{font-size:11px;border-radius:99px;padding:1px 7px;font-weight:700}.lc-tag.w{background:#FCE8E6;color:#A50E0E}.lc-tag.u{background:${C};color:#fff}.lc-tag.c{background:#EEE;color:#555}
  .lc-conv{flex:1;display:flex;flex-direction:column;min-width:0}
  .lc-h{padding:10px 14px;border-bottom:1px solid #E3E6E2;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .lc-h a,.lc-h button{border:1px solid #CFD5D1;background:#fff;border-radius:8px;padding:6px 10px;font:600 13px system-ui;color:#1d2422;text-decoration:none;cursor:pointer}
  .lc-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#FAFBFA}
  .lc-m{max-width:80%;padding:8px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
  .lc-m.v{background:#fff;border:1px solid #E3E6E2;align-self:flex-start}.lc-m.a{background:${C};color:#fff;align-self:flex-end}
  .lc-m.s{align-self:center;color:#5b6461;font-size:12.5px;background:transparent;max-width:95%;text-align:center}
  .lc-m i{display:block;font-style:normal;font-size:11px;opacity:.75}
  .lc-f{display:flex;gap:8px;padding:10px;border-top:1px solid #E3E6E2}
  .lc-f textarea{flex:1;min-height:44px;max-height:120px;border:1px solid #CFD5D1;border-radius:10px;padding:10px;font:14.5px system-ui;resize:vertical}
  .lc-f button{background:${C};color:#fff;border:0;border-radius:10px;padding:0 18px;font:700 14px system-ui;cursor:pointer}
  .lc-empty{margin:auto;color:#5b6461;text-align:center;padding:20px}
  @media(max-width:700px){.lc-p{left:8px;right:8px;width:auto;bottom:76px;height:calc(100vh - 100px)}.lc-list{width:100%;display:block}.lc-p.conv .lc-list{display:none}.lc-p:not(.conv) .lc-conv{display:none}}`;
  document.head.appendChild(st);
  const fab = document.createElement("button"); fab.className = "lc-fab"; fab.type = "button"; fab.innerHTML = '<span class="d" aria-hidden="true"></span>Live chat<span class="n"></span>';
  const P = document.createElement("div"); P.className = "lc-p"; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Live chat with website visitors");
  P.innerHTML = `<div class="lc-top"><b>Live chat</b><label for="lcAs">Your name</label><input id="lcAs" maxlength="40" placeholder="e.g. Irish"><label><input type="checkbox" id="lcOn"> I'm online</label><button class="x" type="button" aria-label="Close">×</button></div>
    <div class="lc-main"><div class="lc-list"></div><div class="lc-conv"><div class="lc-empty">Turn on <b>I'm online</b> so visitors can chat with you live.<br>New chats appear on the left.</div></div></div>`;
  document.body.appendChild(fab); document.body.appendChild(P);
  const $ = s => P.querySelector(s), asI = $("#lcAs"), onI = $("#lcOn");
  asI.value = localStorage.getItem("lcAs") || ""; onI.checked = localStorage.getItem("lcOn") === "1";
  let chats = [], sel = null, since = 0, tList = null, tConv = null, tBeat = null, lastWaiting = 0, origTitle = document.title;

  const beep = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .08; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .25); } catch (e) {} };
  async function heartbeat() {
    clearTimeout(tBeat); fab.classList.toggle("on", onI.checked);
    try { await A.call("lcHeartbeat", {online: onI.checked, as: asI.value.trim() || "Team"}); } catch (e) {}
    if (onI.checked) tBeat = setTimeout(heartbeat, 45000);
  }
  async function loadList() {
    clearTimeout(tList);
    try {
      const r = await A.call("lcList", {}); chats = r.chats || [];
      const waiting = chats.filter(c => c.status === "open" && (c.waiting || c.unread)).length;
      const n = fab.querySelector(".n"); n.textContent = waiting; n.style.display = waiting ? "inline-block" : "none";
      document.title = waiting ? "(" + waiting + ") Live chat · " + origTitle : origTitle;
      if (waiting > lastWaiting && onI.checked) beep(); lastWaiting = waiting;
      drawList();
    } catch (e) {}
    tList = setTimeout(loadList, P.classList.contains("open") || onI.checked ? 5000 : 30000);
  }
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "now" : m < 60 ? m + "m" : Math.round(m / 60) + "h"; };
  function drawList() {
    const L = $(".lc-list");
    L.innerHTML = chats.length ? chats.map(c => `<button type="button" class="lc-it${sel === c.cid ? " sel" : ""}" data-cid="${esc(c.cid)}"><b><span>${esc(c.name)}</span><span>${c.status === "closed" ? '<span class="lc-tag c">ended</span>' : c.waiting ? '<span class="lc-tag w">waiting</span>' : c.unread ? `<span class="lc-tag u">${c.unread} new</span>` : ""} <small style="display:inline">${ago(c.last)}</small></span></b><small>${esc(c.preview)}</small></button>`).join("")
      : '<div class="lc-empty">No chats yet.</div>';
  }
  async function openConv(cid) {
    sel = cid; since = 0; P.classList.add("conv"); drawList();
    const c = chats.find(x => x.cid === cid) || {};
    const tel = String(c.mobile || "").replace(/[^\d+]/g, "");
    $(".lc-conv").innerHTML = `<div class="lc-h"><button type="button" class="back" aria-label="Back to the list">‹</button><b style="margin-right:auto">${esc(c.name)}</b>${tel ? `<a href="tel:${esc(tel)}">Call</a><a href="sms:${esc(tel)}">Text</a>` : ""}${c.email ? `<a href="mailto:${esc(c.email)}">Email</a>` : ""}<button type="button" class="end">End chat</button></div>
      <div class="lc-msgs"></div><form class="lc-f"><label for="lcR" style="position:absolute;left:-9999px">Reply</label><textarea id="lcR" placeholder="Type a reply… (Enter to send, Shift+Enter for a new line)"></textarea><button type="submit">Send</button></form>`;
    const f = $(".lc-f"), ta = $("#lcR");
    f.onsubmit = async e => { e.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = "";
      if (!asI.value.trim()) { asI.focus(); asI.placeholder = "Your name first"; }
      try { const r = await A.call("lcReply", {cid: cid, text: t, as: asI.value.trim() || "Team", since: since}); show(r.msgs); } catch (x) { ta.value = t; alertMsg(x.message); } };
    ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } };
    $(".lc-h .end").onclick = async () => { try { const r = await A.call("lcClose", {cid: cid, as: asI.value.trim() || "our team", since: since}); show(r.msgs); loadList(); } catch (x) { alertMsg(x.message); } };
    $(".lc-h .back").onclick = () => { P.classList.remove("conv"); sel = null; clearTimeout(tConv); drawList(); };
    pollConv(); ta.focus();
  }
  function alertMsg(t) { const m = $(".lc-msgs"); if (m) { const d = document.createElement("div"); d.className = "lc-m s"; d.textContent = t; m.appendChild(d); } }
  function show(msgs) {
    const box = $(".lc-msgs"); if (!box) return;
    (msgs || []).forEach(m => { if (m.t <= since) return; since = m.t; const d = document.createElement("div"); d.className = "lc-m " + m.from;
      d.innerHTML = m.from === "s" ? "" : `<i>${m.from === "a" ? esc(m.name || "Team") : "Visitor"} · ${new Date(m.t).toLocaleTimeString([], {hour: "numeric", minute: "2-digit"})}</i>`; d.appendChild(document.createTextNode(m.text)); box.appendChild(d); });
    box.scrollTop = box.scrollHeight;
  }
  async function pollConv() {
    clearTimeout(tConv); if (!sel || !P.classList.contains("open")) return;
    try { const r = await A.call("lcAdminPoll", {cid: sel, since: since}); show(r.msgs); } catch (e) { alertMsg(e.message); return; }
    tConv = setTimeout(pollConv, 3000);
  }
  fab.onclick = () => { P.classList.toggle("open"); if (P.classList.contains("open")) { loadList(); if (sel) pollConv(); } };
  $(".x").onclick = () => P.classList.remove("open");
  P.addEventListener("click", e => { const b = e.target.closest(".lc-it"); if (b) openConv(b.dataset.cid); });
  asI.onchange = () => { localStorage.setItem("lcAs", asI.value.trim()); if (onI.checked) heartbeat(); };
  onI.onchange = () => { localStorage.setItem("lcOn", onI.checked ? "1" : "0"); if (onI.checked && !asI.value.trim()) asI.focus(); heartbeat(); loadList(); };
  window.addEventListener("pagehide", () => { if (onI.checked && A.offlineBeacon) A.offlineBeacon(); });
  if (onI.checked) heartbeat(); else fab.classList.remove("on");
  loadList();
};
