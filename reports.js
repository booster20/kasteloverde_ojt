/* Post-event reports — admin UI shared by Kastelo Verde and The Craft Central.
   Usage: RPT_UI.mount(element, {api: (action, data) => Promise<json>, brand, expenseCats: [...], who: () => "name"}) */
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m]));
  const N = v => { const n = Number(String(v == null ? "" : v).replace(/[₱,\s]/g, "")); return isFinite(n) ? n : 0; };
  const P = n => "₱" + (Number(n) || 0).toLocaleString("en-PH", {minimumFractionDigits: 0, maximumFractionDigits: 2});
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const dl = ymd => { const [y, m, d] = String(ymd || "").split("-").map(Number); return y ? MON[m - 1] + " " + d + ", " + y : ymd; };
  const stars = n => n ? "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n) : "—";
  const thumb = id => "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w400";
  const sz = b => !b ? "" : b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
  const DOC_CATS = ["Daily sales", "Official receipt / invoice", "Expense receipts", "Signed forms / waivers", "Inventory count", "Bank / GCash proof", "Other"];
  const MAXB = 25 * 1024 * 1024;
  const view = id => "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view";

  const css = `
.rp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:4px 0 14px}
.rp-k div{background:#fff;border:1px solid #e6e1d6;border-radius:14px;padding:12px 14px}.rp-k b{display:block;font-size:20px;margin-top:2px}.rp-k small{color:#777;font-size:12px}
.rp-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.rp-bar select,.rp-bar input{padding:9px 12px;border-radius:10px;border:1px solid #d9d3c5;font:inherit;background:#fff}
.rp-list{display:grid;gap:10px}.rp-it{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;background:#fff;border:1px solid #e6e1d6;border-radius:14px;padding:13px 16px;cursor:pointer;text-align:left;font:inherit;color:inherit;width:100%}
.rp-it:hover{border-color:#bdb39c}.rp-it h4{margin:2px 0;font-size:16px}.rp-it .m{color:#777;font-size:13px}.rp-it .r{text-align:right;font-size:13px}.rp-it .r b{font-size:16px;display:block}
.rp-b{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 9px;margin-right:6px}.rp-b.no{background:#FCE8E6;color:#8A2C2C}.rp-b.dr{background:#FFF4D6;color:#7A5B00}.rp-b.fi{background:#E3F1E8;color:#1E5E3A}
.rp-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9000;overflow:auto;padding:24px 12px}
.rp-pn{max-width:900px;margin:0 auto;background:#FBF9F4;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.3);color:#222;font-size:14.5px}
.rp-hd{position:sticky;top:-24px;z-index:2;background:var(--rp-dark,#1f2a24);color:#fff;border-radius:18px 18px 0 0;padding:16px 20px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.rp-hd h3{margin:0;font-size:18px}.rp-hd small{opacity:.8}.rp-x{background:none;border:0;color:#fff;font-size:28px;cursor:pointer;line-height:1}
.rp-bd{padding:8px 20px 20px}.rp-s{background:#fff;border:1px solid #e6e1d6;border-radius:14px;padding:14px 16px;margin-top:12px}.rp-s h4{margin:0 0 10px;font-size:15px}
.rp-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.rp-s label{display:block;font-size:12.5px;color:#666}.rp-s input,.rp-s textarea,.rp-s select{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #d9d3c5;border-radius:9px;font:inherit;background:#fff;margin-top:3px}
.rp-s textarea{min-height:70px;resize:vertical}.rp-dt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:4px 14px;font-size:13.5px}.rp-dt span{color:#777}
.rp-row{display:grid;gap:8px;align-items:center;margin-bottom:8px}.rp-row input,.rp-row select{margin:0}.rp-row .del{background:none;border:0;color:#a33;font-size:20px;cursor:pointer}
.rp-r3{grid-template-columns:1.1fr 2fr 1fr 34px}.rp-rx{grid-template-columns:2.4fr 1fr auto 34px}.rp-ri{grid-template-columns:2fr .9fr auto 1.6fr auto 34px}
.rp-ck{display:flex;align-items:center;gap:5px;font-size:12.5px;white-space:nowrap}.rp-ck input{width:auto;margin:0}
.rp-add{background:none;border:1px dashed #b9b09c;border-radius:9px;padding:7px 12px;cursor:pointer;font:inherit;font-size:13px;color:#555}
.rp-fin{display:grid;grid-template-columns:1fr auto;gap:4px 16px;font-size:14px}.rp-fin .t{font-weight:700;border-top:1px solid #ddd;padding-top:5px}.rp-fin .neg{color:#8A2C2C}.rp-fin .pos{color:#1E5E3A}
.rp-ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px}.rp-ph figure{margin:0;position:relative}.rp-ph img{width:100%;height:110px;object-fit:cover;border-radius:9px;background:#eee;display:block}
.rp-ph figcaption{font-size:11.5px;color:#777}.rp-ph button{position:absolute;top:4px;right:4px;background:rgba(0,0,0,.6);color:#fff;border:0;border-radius:50%;width:24px;height:24px;cursor:pointer}
.rp-ft{position:sticky;bottom:-24px;background:#FBF9F4;border-top:1px solid #e6e1d6;padding:12px 20px;display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;border-radius:0 0 18px 18px}
.rp-btn{border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:700;cursor:pointer;background:#eee;color:#222}.rp-btn.dk{background:var(--rp-dark,#1f2a24);color:#fff}.rp-btn:disabled{opacity:.55;cursor:default}
.rp-docs{display:grid;gap:6px;margin-top:10px}.rp-doc{display:grid;grid-template-columns:28px 1fr auto 30px;gap:8px;align-items:center;border:1px solid #eee;border-radius:10px;padding:7px 10px;font-size:13.5px}.rp-doc a{color:inherit;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rp-doc .ic{font-size:18px}.rp-doc small{color:#888}.rp-doc .del{background:none;border:0;color:#a33;font-size:20px;cursor:pointer}
.rp-cost .rp-lock{background:#F4F1E6;border-radius:10px;padding:8px 12px;font-size:13px;color:#5a5245;margin-bottom:10px}.rp-cost.off .rp-cl:not(.tot){opacity:.5}
  .rp-cl{display:grid;grid-template-columns:1fr auto 34px;gap:10px;align-items:center;padding:6px 8px;border-bottom:1px solid #eee;font-size:14px}.rp-cl b{font-variant-numeric:tabular-nums}.rp-cl small{display:block;color:#9C5B3B;font-size:12px}
  .rp-sg{font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#7a6a4f;margin:14px 0 4px}.rp-sx span,.rp-sp span{display:flex;gap:6px;min-width:0}.rp-sx select{width:120px;margin:0}.rp-sx span,.rp-sp span{flex-wrap:wrap}.rp-sx span input,.rp-sp span input{margin:0;min-width:0;flex:1 1 130px;text-align:left}.rp-sx span select{flex:1 1 110px}.rp-set .rp-cl>input{width:110px;margin:0;text-align:right}
  .rp-pick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;font-size:14px}.rp-pick select{flex:1 1 220px;margin:0}.rp-pick input{width:90px;margin:0}.rp-pick small{flex-basis:100%;color:#777;font-size:12px}
  .rp-cl.ed{background:#FFF8E6}.rp-cl.tot{border-bottom:0;font-weight:700}.rp-cl input{width:110px;margin:0;text-align:right}.rp-mini{background:none;border:0;cursor:pointer;font-size:13px;color:#555;padding:2px 4px}
  .rp-fb{font-size:13.5px}.rp-fb .st{color:#C9A227;font-size:16px;letter-spacing:1px}.rp-msg{font-size:13px;color:#555;margin-right:auto;align-self:center}
@media(max-width:640px){.rp-r3,.rp-rx,.rp-ri{grid-template-columns:1fr 1fr}.rp-row .del{justify-self:end}}`;

  let O = null, root = null, LIST = null, month = "all", q = "";
  function calc(ev, d) {
    const ex = d.extras.reduce((s, x) => s + N(x.amount), 0), exC = d.extras.filter(x => x.collected).reduce((s, x) => s + N(x.amount), 0);
    const other = d.expenses.reduce((s, x) => s + N(x.amount), 0), costing = d.costing && d.costing.on !== false ? d.costing.lines.reduce((s, x) => s + N(x.amount), 0) : 0;
    const stockUsed = (d.stockUsed || []).reduce((s, x) => s + N(x.amount), 0), exp = other + costing, dmg = d.issues.reduce((s, x) => s + N(x.cost), 0), rec = d.issues.filter(x => x.deducted).reduce((s, x) => s + N(x.cost), 0);
    const S = d.settle && d.settle.on !== false ? d.settle : null, contract = S ? S.lines.reduce((t, x) => t + N(x.amount), 0) : 0, pays = S ? (S.payments || []).reduce((t, x) => t + N(x.amount), 0) : 0;
    const remitted = S && S.remit && S.remit.amount !== "" && S.remit.amount != null ? N(S.remit.amount) : null;
    const pkg = S ? contract : N(ev.total), paid = S ? pays : N(ev.paid), revenue = pkg + ex + rec, collected = paid + (S ? 0 : exC) + rec;
    return {settle: S ? {contract, bookingTotal: N(ev.total), payments: pays, bookingPaid: N(ev.paid), balance: contract + ex - pays, remitted} : null, pkg, extras: ex, costing, otherExpenses: other, stockUsed, revenue, collected, uncollected: Math.max(0, revenue - collected), expenses: exp, damages: dmg, recovered: rec, net: revenue - exp};
  }

  async function loadList() {
    root.innerHTML = `<div class="rp-msg" style="padding:20px">Loading reports…</div>`;
    const j = await O.api("rptList", {});
    if (!j || !j.ok) { root.innerHTML = `<div style="padding:20px">${E((j && j.error) || "Couldn't load reports.")} <button class="rp-btn" data-rp-reload>Try again</button></div>`; return; }
    LIST = j.events; drawList();
  }
  function drawList() {
    const months = [...new Set(LIST.map(e => e.date.slice(0, 7)))];
    const L = LIST.filter(e => (month === "all" || e.date.slice(0, 7) === month) && (!q || (e.client + " " + e.ref + " " + e.eventType).toLowerCase().includes(q.toLowerCase())));
    const sum = k => L.reduce((s, e) => s + (e.calc[k] || 0), 0), rated = L.filter(e => e.report && e.report.rating);
    const todo = L.filter(e => !e.report || e.report.status !== "Final").length;
    root.innerHTML = `
      <div class="rp-bar"><select data-rp-month><option value="all">All months</option>${months.map(m => `<option value="${m}" ${m === month ? "selected" : ""}>${MON[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}</option>`).join("")}</select>
        <input data-rp-q placeholder="Search client or code" value="${E(q)}"><span class="rp-msg">${todo ? `<b>${todo}</b> report${todo > 1 ? "s" : ""} still to finish` : "All reports finalized ✓"}</span></div>
      <div class="rp-k"><div><small>Events</small><b>${L.length}</b></div><div><small>Revenue</small><b>${P(sum("revenue"))}</b></div><div><small>Expenses</small><b>${P(sum("expenses"))}</b></div>
        <div><small>Net profit</small><b style="color:${sum("net") >= 0 ? "#1E5E3A" : "#8A2C2C"}">${P(sum("net"))}</b></div><div><small>Not yet collected</small><b>${P(sum("uncollected"))}</b></div>
        <div><small>Avg. client rating</small><b>${rated.length ? (rated.reduce((s, e) => s + Number(e.report.rating), 0) / rated.length).toFixed(1) + " ★" : "—"}</b></div></div>
      <div class="rp-list">${L.length ? L.map(e => { const r = e.report;
        const b = !r ? `<span class="rp-b no">No report</span>` : r.status === "Final" ? `<span class="rp-b fi">Final</span>` : `<span class="rp-b dr">Draft</span>`;
        return `<button class="rp-it" data-rp-open="${E(e.ref)}"><div>${b}<small class="m">${E(e.ref)} · ${dl(e.date)}</small><h4>${E(e.client)}</h4><div class="m">${E(e.eventType)}${e.venue ? " · " + E(e.venue) : ""}${e.guests ? " · " + E(e.guests) + " pax" : ""}</div></div>
          <div class="r">${r ? `<b style="color:${e.calc.net >= 0 ? "#1E5E3A" : "#8A2C2C"}">${P(e.calc.net)}</b>net${r.rating ? `<div class="rp-fb"><span class="st">${stars(Number(r.rating))}</span></div>` : r.feedbackSent ? `<div class="m">Feedback sent</div>` : ""}` : `<b>${P(e.calc.revenue)}</b>booked`}</div></button>`; }).join("")
        : `<div class="rp-msg" style="padding:16px">No past events${month !== "all" ? " this month" : ""} yet. Reports appear here the day after each event.</div>`}</div>`;
  }

  let CUR = null;
  async function openReport(ref) {
    const ov = document.createElement("div"); ov.className = "rp-ov"; ov.innerHTML = `<div class="rp-pn"><div class="rp-hd"><h3>Loading ${E(ref)}…</h3><button class="rp-x" data-rp-close>×</button></div><div class="rp-bd"></div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const j = await O.api("rptGet", {id: ref});
    if (!j || !j.ok) { ov.querySelector(".rp-bd").innerHTML = `<p>${E((j && j.error) || "Couldn't open the report.")}</p>`; return; }
    CUR = {ov, ev: j.event, rep: j.report, d: j.report.data, canEmail: j.canEmail, dirty: false, copts: j.costingOptions || null, cpick: null, chargeOpts: j.chargeOptions || null};
    if (!CUR.d.preparedBy && O.who) CUR.d.preparedBy = O.who() || "";
    drawEditor();
  }
  function closeReport(force) {
    if (!CUR) return; if (CUR.dirty && !force && !confirm("Close without saving your changes?")) return;
    CUR.ov.remove(); CUR = null; document.body.style.overflow = ""; loadList();
  }
  const row = (cls, inner, i, k) => `<div class="rp-row ${cls}" data-i="${i}" data-k="${k}">${inner}<button class="del" data-rp-del title="Remove">×</button></div>`;
  function drawEditor() {
    const {ev, rep, d} = CUR, c = calc(ev, d), cats = O.expenseCats || [];
    const fb = rep.feedback;
    CUR.ov.querySelector(".rp-pn").innerHTML = `
    <div class="rp-hd"><div><small>Post-event report · internal · ${E(ev.ref)}</small><h3>${E(ev.client)} · ${E(ev.eventType)} · ${E(ev.dateLabel)}</h3></div><div style="display:flex;gap:8px;align-items:center"><span class="rp-b ${rep.status === "Final" ? "fi" : rep.status === "Draft" ? "dr" : "no"}">${rep.status === "New" ? "Not started" : E(rep.status)}</span><button class="rp-x" data-rp-close>×</button></div></div>
    <div class="rp-bd">
      <div class="rp-s"><h4>Booking (from the system)</h4><div class="rp-dt">
        <div><span>Venue:</span> ${E(ev.venue || "—")}</div><div><span>Booked guests:</span> ${E(ev.guests || "—")}</div><div><span>Time:</span> ${E(ev.time || "—")}</div>
        <div style="grid-column:1/-1"><span>Package:</span> ${E(ev.pkg || "—").replace(/\n/g, " · ")}</div><div><span>Booking total:</span> ${P(ev.total)}</div><div><span>Paid:</span> ${P(ev.paid)}</div><div><span>Client email:</span> ${E(ev.email || "none")}</div></div></div>

      <div class="rp-s"><h4>📊 Actual vs booked</h4><div class="rp-g">
        <label>Actual guests<input inputmode="numeric" data-f="actual.guests" value="${E(d.actual.guests)}" placeholder="${E(ev.guests || "")}"></label>
        <label>Actual start<input type="time" data-f="actual.start" value="${E(d.actual.start)}"></label><label>Actual end<input type="time" data-f="actual.end" value="${E(d.actual.end)}"></label>
        <label>Overtime (hours)<input inputmode="decimal" data-f="actual.overtime" value="${E(d.actual.overtime)}" placeholder="0"></label></div>
        ${d.actual.guests && ev.guests ? `<p class="rp-msg" style="margin:8px 0 0">${N(d.actual.guests) - N(ev.guests) > 0 ? "⬆️ " + (N(d.actual.guests) - N(ev.guests)) + " more guests than booked. Add the extra charge below if any." : N(d.actual.guests) < N(ev.guests) ? "⬇️ " + (N(ev.guests) - N(d.actual.guests)) + " fewer guests than booked." : "✓ Same as booked."}</p>` : ""}
        <h4 style="margin-top:14px">Extra charges after booking <small style="font-weight:400;color:#777">(overtime, added guests, add-ons)</small></h4>
        ${d.extras.map((x, i) => row("rp-rx", `<input data-a="desc" value="${E(x.desc)}" placeholder="e.g. 1 hr overtime"><input data-a="amount" inputmode="decimal" value="${x.amount || ""}" placeholder="₱">${d.settle && d.settle.on ? "<span></span>" : `<label class="rp-ck"><input type="checkbox" data-a="collected" ${x.collected ? "checked" : ""}> Collected</label>`}`, i, "extras")).join("")}
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="rp-add" data-rp-add="extras">+ Add extra charge</button>
        ${CUR.chargeOpts && CUR.chargeOpts.length ? `<select data-rp-charge style="width:auto;margin:0"><option value="">+ Quick add (agreement rates)…</option>${CUR.chargeOpts.map((o, i) => `<option value="${i}">${E(o.desc)} · ${P(o.amount)}</option>`).join("")}</select>` : ""}</div>
        ${d.settle && d.settle.on ? `<p class="rp-msg" style="margin:6px 0 0">Record what the client paid for these under <b>Payments</b> in the settlement.</p>` : ""}</div>

      ${d.settle ? settleHTML(d, c) : ""}

      ${d.costing ? costingHTML(d) : CUR.copts && CUR.copts.length ? `<div class="rp-s rp-cost"><h4>🧾 From the costing sheet</h4><p class="rp-msg" style="margin:0 0 8px">This booking's package isn't in the costing sheet. Choose the package it was costed as:</p>${pickHTML(d)}</div>` : ""}
      <div class="rp-s"><h4>💰 ${d.costing && d.costing.on ? "Other expenses <small style=\"font-weight:400;color:#777\">(only costs NOT in the costing sheet: extra transport, extra staff, extra ice…)</small>" : "Expenses"}</h4>
        ${d.expenses.map((x, i) => row("rp-r3", `<select data-a="cat">${["", ...cats].map(k => `<option ${k === x.cat ? "selected" : ""} value="${E(k)}">${k || "Category"}</option>`).join("")}</select><input data-a="desc" value="${E(x.desc)}" placeholder="Details"><input data-a="amount" inputmode="decimal" value="${x.amount || ""}" placeholder="₱">`, i, "expenses")).join("")}
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="rp-add" data-rp-add="expenses">+ Add expense</button>
        <label class="rp-add" style="border-style:solid;border-color:var(--rp-dark,#1f2a24);color:var(--rp-dark,#1f2a24);font-weight:700">✨ Read receipts with AI<input type="file" multiple accept="image/*,application/pdf,.pdf" data-rp-receipt hidden></label><span class="rp-msg" data-rp-rcmsg></span></div>
        <h4 style="margin-top:16px">Financial summary</h4><div class="rp-fin" data-rp-fin>${finHTML(c)}</div></div>

      <div class="rp-s"><h4>⚠️ Issues &amp; damages</h4>
        ${d.issues.map((x, i) => row("rp-ri", `<input data-a="desc" value="${E(x.desc)}" placeholder="What happened"><input data-a="cost" inputmode="decimal" value="${x.cost || ""}" placeholder="Cost ₱"><label class="rp-ck"><input type="checkbox" data-a="deducted" ${x.deducted ? "checked" : ""}> From deposit</label><input data-a="followUp" value="${E(x.followUp)}" placeholder="Follow-up / who"><label class="rp-ck"><input type="checkbox" data-a="done" ${x.done ? "checked" : ""}> Done</label>`, i, "issues")).join("")}
        <button class="rp-add" data-rp-add="issues">+ Add issue or damage</button></div>

      <div class="rp-s"><h4>📷 Photos</h4><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="rp-btn" style="display:inline-block">+ Event photos<input type="file" accept="image/*" multiple data-rp-photo="event" hidden></label><label class="rp-btn" style="display:inline-block">+ Damage photos<input type="file" accept="image/*" multiple data-rp-photo="damage" hidden></label><span class="rp-msg" data-rp-phmsg></span></div>
        <div class="rp-ph">${d.photos.map(x => `<figure><a href="${view(x.id)}" target="_blank" rel="noopener"><img src="${thumb(x.id)}" alt="" loading="lazy"></a><figcaption>${x.kind === "damage" ? "⚠️ Damage" : ""} ${E(x.name)}</figcaption><button data-rp-phdel="${E(x.id)}" title="Remove">×</button></figure>`).join("")}</div></div>

      <div class="rp-s"><h4>📄 Scans &amp; documents <small style="font-weight:400;color:#777">(daily sales, receipts, signed forms… PDF, scans, Excel/Word · up to 25 MB each)</small></h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select data-rp-doccat style="width:auto;margin:0">${DOC_CATS.map(k => `<option>${k}</option>`).join("")}</select>
        <label class="rp-btn" style="display:inline-block">+ Upload files<input type="file" multiple accept="application/pdf,image/*,.pdf,.xlsx,.xls,.docx,.doc,.csv" data-rp-doc hidden></label><span class="rp-msg" data-rp-docmsg></span></div>
        ${d.docs.length ? `<div class="rp-docs">${d.docs.map(x => `<div class="rp-doc"><span class="ic">${/pdf/.test(x.mime) ? "📕" : /image/.test(x.mime) ? "🖼️" : /sheet|excel|csv/.test(x.mime) ? "📊" : "📝"}</span><a href="${view(x.id)}" target="_blank" rel="noopener"><b>${E(x.cat)}</b> · ${E(x.name)}</a><small>${sz(x.size)}${x.at ? " · " + E(x.at) : ""}</small><button class="del" data-rp-phdel="${E(x.id)}" title="Remove">×</button></div>`).join("")}</div>` : ""}</div>

      <div class="rp-s"><h4>⭐ Client feedback</h4>${fb ? `<div class="rp-fb"><div><b>Overall</b> <span class="st">${stars(fb.rating)}</span> ${fb.rating}/5 · <span style="color:#777">${E(fb.at)}</span></div>
          <div class="rp-dt" style="margin-top:6px"><div><span>Service:</span> ${stars(fb.service)}</div><div><span>Food &amp; drinks:</span> ${stars(fb.food)}</div><div><span>Venue / setup:</span> ${stars(fb.venue)}</div><div><span>Value:</span> ${stars(fb.value)}</div><div><span>Would recommend:</span> ${E(fb.recommend)}</div><div><span>Testimonial OK:</span> ${fb.testimonial ? "Yes ✓" : "No"}</div></div>
          ${fb.liked ? `<p><b>Liked:</b> ${E(fb.liked)}</p>` : ""}${fb.improve ? `<p><b>Improve:</b> ${E(fb.improve)}</p>` : ""}</div>`
        : `<p class="rp-msg" style="margin:0 0 10px">${rep.feedbackSent ? "Feedback form emailed " + E(rep.feedbackSent) + ". No answer yet." : "Not sent yet."}</p>${CUR.canEmail ? `<button class="rp-btn" data-rp-fbsend>${rep.feedbackSent ? "Send the form again" : "Email the feedback form"}</button>` : `<p class="rp-msg">This booking has no client email, so the form can't be sent.</p>`}`}</div>

      <div class="rp-s"><h4>📝 Notes</h4><div class="rp-g" style="grid-template-columns:1fr">
        <label>Staff on duty<input data-f="staff" value="${E(d.staff)}" placeholder="Names"></label>
        <label>Highlights / what went well<textarea data-f="highlights">${E(d.highlights)}</textarea></label>
        <label>What went wrong / other notes<textarea data-f="notes">${E(d.notes)}</textarea></label>
        <label>Lessons for next time<textarea data-f="lessons">${E(d.lessons)}</textarea></label>
        <label>Prepared by<input data-f="preparedBy" value="${E(d.preparedBy)}"></label></div></div>
    </div>
    <div class="rp-ft"><span class="rp-msg" data-rp-msg>${rep.updated ? "Last saved " + E(rep.updated) + (rep.by ? " by " + E(rep.by) : "") : ""}</span>
      ${rep.pdf ? `<a class="rp-btn" href="${E(rep.pdf)}" target="_blank" rel="noopener" style="text-decoration:none">📄 Open PDF</a>` : ""}
      <button class="rp-btn" data-rp-save>Save draft</button><button class="rp-btn dk" data-rp-final>${rep.status === "Final" ? "Update final + new PDF" : "Finalize &amp; make PDF"}</button></div>`;
  }
  const SG = ["Rentals", "Venue extension", "LED", "Corkages", "Lights & sound", "Tables", "Chairs", "Carpet", "Other", "Adjustment"];
  function settleHTML(d, c) {
    const S = d.settle, st = c.settle || {}, groups = SG.filter(g => S.lines.some(x => (x.group || "Other") === g)).concat([...new Set(S.lines.map(x => x.group || "Other"))].filter(g => SG.indexOf(g) < 0));
    return `<div class="rp-s rp-cost rp-set ${S.on ? "" : "off"}"><h4>🏛️ Venue settlement <small style="font-weight:400;color:#777">replaces the paper hall sheet</small></h4>
      <label class="rp-ck" style="margin-bottom:8px"><input type="checkbox" data-rp-seton ${S.on ? "checked" : ""}> Use this settlement for the totals</label>
      <div class="rp-lock">🔒 Filled in from the booking. Tap ✏️ only if the final amount was different, and write why in Notes. Add anything not on the booking with "+ Add line".</div>
      ${groups.map(g => `<div class="rp-sg">${E(g)}</div>` + S.lines.map((x, i) => (x.group || "Other") !== g ? "" : /^x/.test(x.k)
        ? `<div class="rp-cl rp-sx" data-si="${i}"><span><select data-rp-sl="group">${SG.map(k => `<option ${k === x.group ? "selected" : ""}>${k}</option>`).join("")}</select><input data-rp-sl="desc" value="${E(x.desc)}" placeholder="e.g. Olivia chairs (32 × 150)"></span><input data-rp-sl="amount" inputmode="decimal" value="${x.amount || ""}" placeholder="₱"><button type="button" class="rp-mini" data-rp-sdel="${i}" title="Remove">×</button></div>`
        : `<div class="rp-cl ${x.edited ? "ed" : ""}" data-si="${i}"><span>${E(x.desc)}${x.edited ? `<small>edited · booking ${P(x.base)} <button type="button" class="rp-mini" data-rp-sreset="${i}">↺ use booking</button></small>` : ""}</span>
          ${x.open ? `<input data-rp-sl="amount" inputmode="decimal" value="${x.amount}">` : `<b>${P(x.amount)}</b>`}<button type="button" class="rp-mini" data-rp-sedit="${i}" title="${x.open ? "Done" : "Edit this amount"}">${x.open ? "✓" : "✏️"}</button></div>`).join("")).join("")}
      <button class="rp-add" data-rp-sadd style="margin-top:8px">+ Add line</button>
      <div class="rp-sg">Payments received</div>
      ${(S.payments || []).map((x, i) => `<div class="rp-cl rp-sp" data-pi="${i}"><span><input type="date" data-rp-sp="date" value="${E(x.date)}"><input data-rp-sp="label" value="${E(x.label)}" placeholder="Reservation fee / deposit / full payment"></span><input data-rp-sp="amount" inputmode="decimal" value="${x.amount || ""}" placeholder="₱"><button type="button" class="rp-mini" data-rp-pdel="${i}" title="Remove">×</button></div>`).join("")}
      <button class="rp-add" data-rp-padd style="margin-top:8px">+ Add payment</button>
      <div class="rp-sg">Remittance</div>
      <div class="rp-g"><label>Date remitted<input type="date" data-rp-rm="date" value="${E(S.remit.date)}"></label><label>Amount remitted<input inputmode="decimal" data-rp-rm="amount" value="${S.remit.amount === "" || S.remit.amount == null ? "" : S.remit.amount}" placeholder="₱"></label><label>Remitted to<input data-rp-rm="to" value="${E(S.remit.to)}" placeholder="e.g. Ma'am / office"></label></div>
      <div class="rp-fin" data-rp-stot style="margin-top:12px">${settleTotHTML(c)}</div></div>`;
  }
  function settleTotHTML(c) {
    const t = c.settle; if (!t) return `<span>Settlement not counted</span><span></span>`;
    const w = [];
    if (Math.abs(t.contract - t.bookingTotal) >= 1) w.push(`Contract lines add up to ${P(t.contract)}, but the booking total is ${P(t.bookingTotal)}.`);
    if (Math.abs(t.payments - t.bookingPaid) >= 1) w.push(`Payments listed (${P(t.payments)}) don't match what the booking shows as paid (${P(t.bookingPaid)}).`);
    if (t.remitted != null && Math.abs(t.remitted - t.payments) >= 1) w.push(`Amount remitted is ${P(Math.abs(t.remitted - t.payments))} ${t.remitted > t.payments ? "more" : "less"} than the payments received.`);
    return `<span>Total contract amount</span><span>${P(t.contract)}</span>${c.extras ? `<span>Add: extra charges on the day</span><span>${P(c.extras)}</span>` : ""}<span>Less: payments received</span><span class="neg">−${P(t.payments)}</span>
      <span class="t">${t.balance < -0.004 ? "Overpaid" : "Outstanding balance"}</span><span class="t ${Math.abs(t.balance) < 0.005 ? "pos" : "neg"}">${P(Math.abs(t.balance))}</span>
      <span>Amount remitted</span><span>${t.remitted == null ? "—" : P(t.remitted)}</span>
      ${w.length ? `<span style="grid-column:1/-1;color:#a33;font-size:13px">⚠️ ${w.join("<br>⚠️ ")}</span>` : `<span style="grid-column:1/-1;color:#2e7d32;font-size:13px">✓ Everything adds up.</span>`}`;
  }
  function refreshSettle() { refreshFin(); }
  function pickHTML(d) {
    const O2 = CUR.copts || []; if (!O2.length) return "";
    const pk = d.costing && d.costing.pick, cur = CUR.cpick != null ? CUR.cpick : O2.findIndex(o => pk && (o.key ? o.key === pk.key : !pk.key && o.pkg === pk.pkg));
    const o = O2[cur], g = (pk && !pk.key && pk.guests) || N(d.actual && d.actual.guests) || N(CUR.ev.guests) || "";
    return `<div class="rp-pick"><label>Costing based on</label><select data-rp-cpick>
        ${pk && pk.chosen ? `<option value="-1">↺ Back to the booked package</option>` : ""}${cur < 0 ? `<option value="" selected>Choose a package…</option>` : ""}
        ${O2.map((x, i) => `<option value="${i}" ${i === cur ? "selected" : ""}>${E(x.label)}</option>`).join("")}</select>
      ${o && !o.sheet ? `<input data-rp-cguests type="number" min="1" inputmode="numeric" placeholder="Guests" value="${E(g)}"><button type="button" class="rp-btn" data-rp-cgo>Use</button>` : ""}
      <small>Changing this refills every line below from the costing sheet. You can still edit before finalizing.</small></div>`;
  }
  async function applyPick(i, guests) {
    const o = i >= 0 ? CUR.copts[i] : null, C = CUR.d.costing;
    if (C && C.lines.some(x => x.edited) && !confirm("This replaces the costing lines, including the ones you edited. Continue?")) { CUR.cpick = null; drawEditor(); return; }
    const pick = o ? {key: o.key, pkg: o.pkg, premium: o.premium, guests: o.sheet ? o.guests : N(guests), label: o.label, chosen: true} : null;
    if (o && !o.sheet && !(N(guests) > 0)) return alert("Type the number of guests first.");
    const j = await O.api("rptCosting", {id: CUR.ev.ref, pick});
    if (!j || !j.ok) { alert((j && j.error) || "Couldn't load the costing."); return; }
    CUR.d.costing = {on: C ? C.on !== false : !CUR.d.expenses.length, source: j.costing.source, pick: j.costing.pick,
      lines: j.costing.lines.map(x => ({k: x.k, cat: x.cat, desc: x.desc, amount: x.amount, base: x.amount, edited: false}))};
    CUR.cpick = null; CUR.dirty = true; drawEditor(); msg("✓ Costing filled in from " + (j.costing.pick ? j.costing.pick.label : "the booked package") + ". Save to keep it.");
  }
  function costingHTML(d) {
    const C = d.costing, tot = C.lines.reduce((t, x) => t + N(x.amount), 0), su = (d.stockUsed || []).reduce((t, x) => t + N(x.amount), 0);
    const bev = C.lines.filter(x => x.cat === "Cocktails & shots").reduce((t, x) => t + N(x.amount), 0);
    return `<div class="rp-s rp-cost ${C.on ? "" : "off"}"><h4>🧾 From the costing sheet <small style="font-weight:400;color:#777">${E(C.source || "")}</small></h4>
      ${pickHTML(d)}
      <label class="rp-ck" style="margin-bottom:8px"><input type="checkbox" data-rp-coston ${C.on ? "checked" : ""}> Count these costs in this report</label>
      <div class="rp-lock">🔒 Filled in automatically from <b>THE CRAFT CENTRAL. COSTING</b>. Don't edit unless the actual cost was different (tap ✏️, then write why in Notes).</div>
      ${C.lines.map((x, i) => `<div class="rp-cl ${x.edited ? "ed" : ""}" data-ci="${i}"><span>${E(x.desc)}${x.edited ? `<small>edited · costing ${P(x.base)} <button type="button" class="rp-mini" data-rp-creset="${i}">↺ use costing</button></small>` : ""}</span>
        ${x.open ? `<input data-rp-camt inputmode="decimal" value="${x.amount}">` : `<b>${P(x.amount)}</b>`}<button type="button" class="rp-mini" data-rp-cedit="${i}" title="${x.open ? "Done" : "Edit this amount"}">${x.open ? "✓" : "✏️"}</button></div>`).join("")}
      <div class="rp-cl tot"><span>Costing total</span><b>${P(tot)}</b><span></span></div>
      ${!C.on && d.expenses.length ? `<p class="rp-msg" style="margin:8px 0 0">This report already has expenses typed in. If they're ingredients, labor or transport, remove them below before counting the costing lines, or they'll be counted twice.</p>` : ""}
      ${su ? `<div class="rp-cl" style="margin-top:10px;background:#F6F3EC"><span>Stock used, recorded in inventory <small>for comparison only, not added again</small></span><b>${P(su)}</b><span></span></div>
        <p class="rp-msg" style="margin:6px 0 0">${bev ? (su > bev ? `⚠️ Drinks used cost ${P(su - bev)} more than the costing sheet's ${P(bev)} for cocktails and shots.` : `✓ Drinks used are within the costing sheet's ${P(bev)} for cocktails and shots.`) : ""}</p>` : ""}
    </div>`;
  }
  function finHTML(c) {
    return `<span>${c.settle ? "Contract total (settlement)" : "Booking total"}</span><span>${P(c.pkg)}</span><span>Extra charges</span><span>${P(c.extras)}</span>${c.recovered ? `<span>Damages recovered (deposit)</span><span>${P(c.recovered)}</span>` : ""}
      <span class="t">Total revenue</span><span class="t">${P(c.revenue)}</span><span>Collected</span><span>${P(c.collected)}</span><span>Not yet collected</span><span class="${c.uncollected ? "neg" : ""}">${P(c.uncollected)}</span>
      ${c.costing ? `<span>Costing sheet costs</span><span class="neg">−${P(c.costing)}</span><span>Other expenses</span><span class="neg">−${P(c.otherExpenses)}</span>` : `<span>Expenses</span><span class="neg">−${P(c.expenses)}</span>`}${c.damages - c.recovered > 0 ? `<span>Damages not recovered (FYI)</span><span class="neg">${P(c.damages - c.recovered)}</span>` : ""}
      <span class="t">Net profit</span><span class="t ${c.net >= 0 ? "pos" : "neg"}">${P(c.net)}</span>`;
  }
  const BLANK = {extras: {desc: "", amount: "", collected: false}, expenses: {cat: "", desc: "", amount: ""}, issues: {desc: "", cost: "", deducted: false, followUp: "", done: false}};
  function setF(path, v) { const [a, b] = path.split("."); if (b) CUR.d[a][b] = v; else CUR.d[a] = v; }
  function refreshFin() { const c = calc(CUR.ev, CUR.d), el = CUR.ov.querySelector("[data-rp-fin]"); if (el) el.innerHTML = finHTML(c); const st = CUR.ov.querySelector("[data-rp-stot]"); if (st) st.innerHTML = settleTotHTML(c); }
  const msg = t => { const m = CUR && CUR.ov.querySelector("[data-rp-msg]"); if (m) m.textContent = t; };

  async function save(final) {
    const btns = CUR.ov.querySelectorAll("[data-rp-save],[data-rp-final]"); btns.forEach(b => b.disabled = true);
    if (final && !confirm("Finalize this report and create the PDF? You can still edit it later.")) { btns.forEach(b => b.disabled = false); return; }
    msg(final ? "Saving and making the PDF… (up to a minute)" : "Saving…");
    if (CUR.d.costing) CUR.d.costing.lines.forEach(x => delete x.open);
    if (CUR.d.settle) CUR.d.settle.lines.forEach(x => delete x.open);
    const j = await O.api("rptSave", {id: CUR.ev.ref, data: CUR.d, final: !!final, as: CUR.d.preparedBy || (O.who && O.who()) || ""});
    btns.forEach(b => b.disabled = false);
    if (!j || !j.ok) { msg("⚠️ " + ((j && j.error) || "Couldn't save.")); return; }
    CUR.dirty = false; CUR.rep.status = j.status; CUR.rep.pdf = j.pdf || CUR.rep.pdf; CUR.rep.updated = "just now"; drawEditor();
    msg(final ? "✓ Finalized. PDF saved to Google Drive." : "✓ Draft saved.");
    if (final && j.pdf) window.open(j.pdf, "_blank");
  }
  const shrink = (file, max) => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const M = max || 1600, s = Math.min(1, M / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); res({name: file.name.replace(/\.\w+$/, "") + ".jpg", mime: "image/jpeg", data: cv.toDataURL("image/jpeg", 0.82)}); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Couldn't read " + file.name)); }; img.src = url; });

  document.addEventListener("click", async e => {
    const t = e.target;
    if (root && root.contains(t)) {
      const o = t.closest("[data-rp-open]"); if (o) return openReport(o.dataset.rpOpen);
      if (t.closest("[data-rp-reload]")) return loadList();
    }
    if (!CUR || !CUR.ov.contains(t)) return;
    if (t === CUR.ov || t.closest("[data-rp-close]")) return closeReport();
    const add = t.closest("[data-rp-add]"); if (add) { CUR.d[add.dataset.rpAdd].push(Object.assign({}, BLANK[add.dataset.rpAdd])); CUR.dirty = true; drawEditor(); const rs = CUR.ov.querySelectorAll(`[data-k="${add.dataset.rpAdd}"]`); const last = rs[rs.length - 1]; last && last.querySelector("input,select").focus(); return; }
    const del = t.closest("[data-rp-del]"); if (del) { const r = del.closest(".rp-row"); CUR.d[r.dataset.k].splice(Number(r.dataset.i), 1); CUR.dirty = true; drawEditor(); return; }
    const ce = t.closest("[data-rp-cedit]"); if (ce) { const x = CUR.d.costing.lines[+ce.dataset.rpCedit]; x.open = !x.open; drawEditor(); if (x.open) { const inp = CUR.ov.querySelector(`[data-ci="${ce.dataset.rpCedit}"] input`); inp && inp.focus(); } return; }
    const cr = t.closest("[data-rp-creset]"); if (cr) { const x = CUR.d.costing.lines[+cr.dataset.rpCreset]; x.amount = x.base; x.edited = false; x.open = false; CUR.dirty = true; drawEditor(); return; }
    const se = t.closest("[data-rp-sedit]"); if (se) { const x = CUR.d.settle.lines[+se.dataset.rpSedit]; x.open = !x.open; drawEditor(); if (x.open) { const inp = CUR.ov.querySelector(`[data-si="${se.dataset.rpSedit}"] input`); inp && inp.focus(); } return; }
    const sr = t.closest("[data-rp-sreset]"); if (sr) { const x = CUR.d.settle.lines[+sr.dataset.rpSreset]; x.amount = x.base; x.edited = false; x.open = false; CUR.dirty = true; drawEditor(); return; }
    if (t.closest("[data-rp-sadd]")) { CUR.d.settle.lines.push({k: "x" + Date.now().toString(36), group: "Other", desc: "", amount: "", base: null, edited: false}); CUR.dirty = true; drawEditor(); const r = [...CUR.ov.querySelectorAll(".rp-sx")].pop(); r && r.querySelector("input").focus(); return; }
    const sd = t.closest("[data-rp-sdel]"); if (sd) { CUR.d.settle.lines.splice(+sd.dataset.rpSdel, 1); CUR.dirty = true; drawEditor(); return; }
    if (t.closest("[data-rp-padd]")) { CUR.d.settle.payments.push({date: "", label: "", amount: ""}); CUR.dirty = true; drawEditor(); const r = [...CUR.ov.querySelectorAll(".rp-sp")].pop(); r && r.querySelector("input").focus(); return; }
    const pdl = t.closest("[data-rp-pdel]"); if (pdl) { CUR.d.settle.payments.splice(+pdl.dataset.rpPdel, 1); CUR.dirty = true; drawEditor(); return; }
    if (t.closest("[data-rp-cgo]")) { const g = CUR.ov.querySelector("[data-rp-cguests]"); return applyPick(CUR.cpick, g ? g.value : 0); }
    if (t.closest("[data-rp-save]")) return save(false);
    if (t.closest("[data-rp-final]")) return save(true);
    const pd = t.closest("[data-rp-phdel]"); if (pd) { if (!confirm("Remove this file? It will be moved to the Drive trash.")) return; pd.disabled = true; const j = await O.api("rptPhotoRemove", {id: CUR.ev.ref, photo: pd.dataset.rpPhdel}); if (j && j.ok) { if (j.photos) CUR.d.photos = j.photos; if (j.docs) CUR.d.docs = j.docs; drawEditor(); } else alert((j && j.error) || "Couldn't remove it."); return; }
    const fs = t.closest("[data-rp-fbsend]"); if (fs) { if (!confirm("Email the feedback form to " + CUR.ev.email + "?")) return; fs.disabled = true; fs.textContent = "Sending…";
      const j = await O.api("rptFeedback", {id: CUR.ev.ref}); if (j && j.ok) { CUR.rep.feedbackSent = "today"; drawEditor(); msg("✓ Feedback form emailed to " + j.sent); } else { fs.disabled = false; fs.textContent = "Email the feedback form"; alert((j && j.error) || "Couldn't send it."); } }
  });
  document.addEventListener("input", e => {
    const t = e.target;
    if (root && root.contains(t) && t.matches("[data-rp-q]")) { q = t.value; const pos = t.selectionStart; drawList(); const n = root.querySelector("[data-rp-q]"); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (!CUR || !CUR.ov.contains(t)) return;
    if (t.dataset.f) { setF(t.dataset.f, t.value); CUR.dirty = true; return; }
    if (t.dataset.rpSl) { const x = CUR.d.settle.lines[+t.closest("[data-si]").dataset.si]; x[t.dataset.rpSl] = t.dataset.rpSl === "amount" ? N(t.value) : t.value;
      if (t.dataset.rpSl === "amount" && x.base != null) x.edited = Math.abs(x.amount - x.base) > 0.004; CUR.dirty = true; refreshSettle(); return; }
    if (t.dataset.rpSp) { const x = CUR.d.settle.payments[+t.closest("[data-pi]").dataset.pi]; x[t.dataset.rpSp] = t.dataset.rpSp === "amount" ? N(t.value) : t.value; CUR.dirty = true; refreshSettle(); return; }
    if (t.dataset.rpRm) { CUR.d.settle.remit[t.dataset.rpRm] = t.dataset.rpRm === "amount" ? (t.value.trim() === "" ? "" : N(t.value)) : t.value; CUR.dirty = true; refreshSettle(); return; }
    if (t.matches("[data-rp-camt]")) { const x = CUR.d.costing.lines[+t.closest("[data-ci]").dataset.ci]; x.amount = N(t.value); x.edited = Math.abs(x.amount - x.base) > 0.004; CUR.dirty = true; refreshFin(); return; }
    const r = t.closest(".rp-row"); if (r && t.dataset.a) { CUR.d[r.dataset.k][Number(r.dataset.i)][t.dataset.a] = t.type === "checkbox" ? t.checked : t.value; CUR.dirty = true; refreshFin(); }
  });
  document.addEventListener("change", async e => {
    const t = e.target;
    if (root && root.contains(t) && t.matches("[data-rp-month]")) { month = t.value; drawList(); return; }
    if (!CUR || !CUR.ov.contains(t)) return;
    if (t.dataset.f === "actual.guests") drawEditor();
    if (t.matches("[data-rp-cpick]")) { if (t.value === "") return; const i = +t.value; if (i < 0) return applyPick(-1);
      if (CUR.copts[i].sheet) return applyPick(i); CUR.cpick = i; drawEditor(); const g = CUR.ov.querySelector("[data-rp-cguests]"); g && g.focus(); return; }
    if (t.matches("[data-rp-seton]")) { CUR.d.settle.on = t.checked; CUR.dirty = true; drawEditor(); return; }
    if (t.matches("[data-rp-sl=group]")) { drawEditor(); return; }
    if (t.matches("[data-rp-charge]") && t.value !== "") { const o = CUR.chargeOpts[+t.value]; let q = 1;
      if (o.perHour || o.qty) { const a = prompt(o.perHour ? "How many hours?" : "How many?", "1"); if (a == null) { t.value = ""; return; } q = N(a) || 1; }
      CUR.d.extras.push({desc: o.desc.replace(/\s*\((per hour|each)\)/, "") + (q !== 1 || o.perHour ? ` (${q}${o.perHour ? " hr" : " ×"} ${P(o.amount)})` : ""), amount: Math.round(o.amount * q * 100) / 100, collected: false});
      CUR.dirty = true; drawEditor(); msg("✓ Added " + o.desc); return; }
    if (t.matches("[data-rp-coston]")) { CUR.d.costing.on = t.checked; CUR.dirty = true; drawEditor(); return; }
    if (t.matches("[data-rp-receipt]") && t.files.length) {
      const m = CUR.ov.querySelector("[data-rp-rcmsg]"), files = [...t.files].slice(0, 10); let added = 0, sum = 0, errs = [];
      for (const [i, f] of files.entries()) {
        m.textContent = `AI is reading receipt ${i + 1} of ${files.length}…`;
        try {
          let file;
          if (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name)) { if (f.size > 18 * 1024 * 1024) throw new Error(f.name + " is over 18 MB"); file = {name: f.name, mime: "application/pdf", data: await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); })}; }
          else file = await shrink(f, 2000);
          const j = await O.api("rptReceipt", {id: CUR.ev.ref, cats: O.expenseCats || [], file});
          if (j && j.docs) CUR.d.docs = j.docs;
          if (!j || !j.ok) throw new Error((j && j.error) || "couldn't read " + f.name);
          if (!j.items.length) { errs.push(f.name + ": no amounts found (saved under Scans)"); continue; }
          j.items.forEach(x => { CUR.d.expenses.push({cat: x.cat, desc: x.desc, amount: x.amount}); added++; sum += Number(x.amount) || 0; });
        } catch (err) { errs.push(err.message || String(err)); }
      }
      t.value = ""; if (added) CUR.dirty = true; drawEditor();
      msg(added ? `✨ AI added ${added} expense line${added > 1 ? "s" : ""} (${P(sum)}). Check them, then Save.` : "");
      const m2 = CUR.ov.querySelector("[data-rp-rcmsg]"); if (m2) m2.textContent = errs.length ? "⚠️ " + errs.join(" · ") : added ? "✓ Receipts saved under Scans & documents" : "";
      return;
    }
    if (t.matches("[data-rp-doc]") && t.files.length) {
      const m = CUR.ov.querySelector("[data-rp-docmsg]"), cat = CUR.ov.querySelector("[data-rp-doccat]").value, files = [...t.files].slice(0, 20);
      const big = files.filter(f => f.size > MAXB); if (big.length) { m.textContent = "⚠️ " + big.map(f => f.name).join(", ") + " is over 25 MB. Compress it or split it."; t.value = ""; return; }
      let done = 0;
      try {
        for (const f of files) {
          m.textContent = `Uploading ${done + 1} of ${files.length} · ${f.name} (${sz(f.size)})…`;
          const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error("Couldn't read " + f.name)); r.readAsDataURL(f); });
          const mime = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : /\.csv$/i.test(f.name) ? "text/csv" : /\.xlsx$/i.test(f.name) ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : /\.docx$/i.test(f.name) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : /\.xls$/i.test(f.name) ? "application/vnd.ms-excel" : /\.doc$/i.test(f.name) ? "application/msword" : "");
          const j = await O.api("rptFile", {id: CUR.ev.ref, cat, file: {name: f.name, mime, data}});
          if (!j || !j.ok) throw new Error(f.name + ": " + ((j && j.error) || "upload failed"));
          CUR.d.docs = j.docs; done++;
        }
        drawEditor(); msg(`✓ ${done} file${done > 1 ? "s" : ""} uploaded to Google Drive`);
      } catch (err) { if (done) drawEditor(); const m2 = CUR.ov.querySelector("[data-rp-docmsg]"); if (m2) m2.textContent = "⚠️ " + err.message; }
      return;
    }
    if (t.matches("[data-rp-photo]") && t.files.length) {
      const m = CUR.ov.querySelector("[data-rp-phmsg]"), files = [...t.files].slice(0, 20); let done = 0;
      try {
        for (let i = 0; i < files.length; i += 3) {
          m.textContent = `Uploading ${Math.min(i + 3, files.length)} of ${files.length}…`;
          const batch = await Promise.all(files.slice(i, i + 3).map(f => shrink(f)));
          const j = await O.api("rptPhoto", {id: CUR.ev.ref, kind: t.dataset.rpPhoto, files: batch});
          if (!j || !j.ok) throw new Error((j && j.error) || "Upload failed");
          CUR.d.photos = j.photos; done += batch.length;
        }
        drawEditor(); msg(`✓ ${done} photo${done > 1 ? "s" : ""} added`);
      } catch (err) { m.textContent = "⚠️ " + err.message; }
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && CUR) closeReport(); });
  window.addEventListener("beforeunload", e => { if (CUR && CUR.dirty) { e.preventDefault(); e.returnValue = ""; } });

  window.RPT_UI = {
    mount(el, opts) {
      O = opts; root = el;
      if (!document.getElementById("rp-css")) { const s = document.createElement("style"); s.id = "rp-css"; s.textContent = css; document.head.appendChild(s); }
      if (opts.dark) document.documentElement.style.setProperty("--rp-dark", opts.dark);
      if (LIST) drawList(); else loadList();
    },
    reload() { LIST = null; if (root) loadList(); }
  };
})();
