/* Kastelo Verde + The Craft Central dashboard for the L Cuzins portal.
   Add to any portal page:
     <div id="lc-ventures"></div>
     <script src="lcuzins-ventures.js"></script>
   It reads both businesses live (read-only) and shows bookings, collections, expenses and profit. */
(function () {
  const DEFAULT_SOURCES = [
    {name: "Kastelo Verde", short: "KV", color: "#1F6B5C",
     url: "https://script.google.com/macros/s/AKfycbwZQC2iK6IPBZ-jKmE42GIYOwwulOH3OL_jkw_aZzVX4l5xuXmJJg4wbGW0KEp52P833w/exec", key: "LCP-KV-73BEDCD2C18C", admin: "https://kasteloverde.netlify.app/admin.html"},
    {name: "The Craft Central", short: "TCC", color: "#7A6A2E",
     url: "https://script.google.com/macros/s/AKfycbz4nCKEfQ-rsyuloQdA1vQwrV2HC1deD5uDK5U9BPqI8gZyEM1l6QIEiSPf5VxkFIb0/exec", key: "LCP-TCC-383FF80D99C9", admin: "https://thecraftcentralph.netlify.app/admin.html"}
  ];
  const CFG = window.LCV_CONFIG || {}, SOURCES = CFG.sources || DEFAULT_SOURCES, TITLE = CFG.title || "Kastelo Verde &amp; The Craft Central", ONE = SOURCES.length === 1;
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m]));
  const P = n => "₱" + Math.round(Number(n) || 0).toLocaleString("en-PH");
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const mlabel = m => MON[Number(m.slice(5)) - 1] + " " + m.slice(2, 4);
  const dlabel = d => { const [y, m, dd] = d.split("-").map(Number); return MON[m - 1] + " " + dd + ", " + y; };
  const css = `
  .lcv{--ink:#1d2421;--muted:#66706b;--line:#e3e7e4;--card:#fff;--bg:#f5f7f6;--good:#1E7A4C;--bad:#B3402F;--warn:#B07A10;font:14.5px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink)}
  .lcv *{box-sizing:border-box}.lcv .ctl{align-items:center}.lcv .ctl select,.lcv .ctl button{width:auto!important;margin:0!important;min-height:0;height:auto}.lcv h2{font-size:22px;margin:0}.lcv .sub{color:var(--muted);font-size:13px}
  .lcv .hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  .lcv .ctl{display:flex;gap:8px;flex-wrap:wrap}.lcv select,.lcv button{font:inherit;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 14px;cursor:pointer}
  .lcv .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}
  .lcv .k{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.lcv .k small{color:var(--muted);font-size:12px;display:block}.lcv .k b{font-size:21px;font-variant-numeric:tabular-nums}
  .lcv .k.hi{border-color:#bcd9c9;background:#f2faf5}.lcv .k em{font-style:normal;font-size:12px;color:var(--muted);display:block}
  .lcv .biz{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:14px}
  .lcv .bz{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;border-top:4px solid var(--c)}
  .lcv .bz h3{margin:0 0 8px;font-size:16px;display:flex;justify-content:space-between}.lcv .bz h3 a{font-size:12.5px;color:var(--muted)}
  .lcv .rows{display:grid;grid-template-columns:1fr auto;gap:3px 12px;font-variant-numeric:tabular-nums}.lcv .rows span:nth-child(odd){color:var(--muted)}
  .lcv .two{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;margin-bottom:14px}.lcv .box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
  .lcv .box h4{margin:0 0 10px;font-size:14.5px}.lcv .leg{display:flex;gap:14px;font-size:12px;color:var(--muted);margin-bottom:6px}.lcv .leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
  .lcv .cat{display:grid;grid-template-columns:140px 1fr 90px;gap:8px;align-items:center;font-size:13px;margin-bottom:6px}.lcv .cat .bar{height:10px;background:#e9eeeb;border-radius:6px;overflow:hidden}.lcv .cat .bar i{display:block;height:100%;background:#7a8b83}
  .lcv .cat b{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
  .lcv table{width:100%;border-collapse:collapse;font-size:13.5px}.lcv th{text-align:left;color:var(--muted);font-weight:600;font-size:12px;padding:6px 8px;border-bottom:1px solid var(--line)}
  .lcv td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}.lcv td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  .lcv .tag{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;margin-right:4px}.lcv .t-kv{background:#e3f1ec;color:#1F6B5C}.lcv .t-tcc{background:#f3eedc;color:#6b5c22}
  .lcv .t-ok{background:#e3f1e8;color:var(--good)}.lcv .t-bad{background:#fce8e6;color:var(--bad)}.lcv .t-warn{background:#fff4d6;color:var(--warn)}.lcv .t-mute{background:#eef1ef;color:var(--muted)}
  .lcv .err{background:#fce8e6;color:var(--bad);border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:13px}
  .lcv .tbl{overflow-x:auto}.lcv .note{color:var(--muted);font-size:12px;margin-top:8px}
  @media(max-width:760px){.lcv .two{grid-template-columns:1fr}.lcv .cat{grid-template-columns:110px 1fr 80px}}`;
  let DATA = [], VIEW = {month: "all", biz: "all", filter: "all"};
  async function load(root) {
    root.innerHTML = `<div class="lcv"><p class="sub">Loading the numbers…</p></div>`;
    DATA = await Promise.all(SOURCES.map(async s => {
      try { const j = s.load ? await s.load() : await (await fetch(s.url, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({action: "portal", key: s.key})})).json();
        return j && j.ok ? Object.assign({src: s}, j) : {src: s, error: (j && j.error) || "No data"}; }
      catch (e) { return {src: s, error: "Couldn't connect"}; }
    }));
    draw(root);
  }
  function inMonth(e) { return VIEW.month === "all" || e.date.slice(0, 7) === VIEW.month; }
  function draw(root) {
    const ok = DATA.filter(d => !d.error), all = [];
    ok.forEach(d => d.events.forEach(e => all.push(Object.assign({biz: d.src}, e)))); all.sort((a, b) => a.date < b.date ? 1 : -1);
    const months = [...new Set(all.map(e => e.date.slice(0, 7)))].sort().reverse();
    const sel = all.filter(e => e.active && inMonth(e) && (VIEW.biz === "all" || e.biz.short === VIEW.biz));
    const rep = sel.filter(e => e.report), sum = (a, f) => a.reduce((s, x) => s + (f(x) || 0), 0);
    const rev = sum(rep, e => e.report.revenue), exp = sum(rep, e => e.report.expenses), net = sum(rep, e => e.report.net);
    const cats = {}; ok.filter(d => VIEW.biz === "all" || d.src.short === VIEW.biz).forEach(d => Object.entries(d.expensesByCategory || {}).forEach(([k, v]) => cats[(ONE ? "" : d.src.short + " · ") + k] = v));
    const catList = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 10), catMax = Math.max(1, ...catList.map(c => c[1]));
    const list = sel.filter(e => VIEW.filter === "all" || (VIEW.filter === "unpaid" && e.balance > 0) || (VIEW.filter === "noreport" && e.past && (!e.report || e.report.status !== "Final")) || (VIEW.filter === "upcoming" && !e.past));
    root.innerHTML = `<div class="lcv">
      <div class="hd"><div><h2>${TITLE}</h2><div class="sub">Live from ${ONE ? "the booking system" : "both booking systems"} · updated ${new Date().toLocaleTimeString("en-PH", {hour: "numeric", minute: "2-digit"})}</div></div>
        <div class="ctl">${ONE ? "" : `<select data-v="biz"><option value="all">Both businesses</option>${SOURCES.map(s => `<option value="${s.short}" ${VIEW.biz === s.short ? "selected" : ""}>${E(s.name)}</option>`).join("")}</select>`}
        <select data-v="month"><option value="all">All months</option>${months.map(m => `<option value="${m}" ${VIEW.month === m ? "selected" : ""}>${mlabel(m)}</option>`).join("")}</select><button type="button" data-reload>Refresh</button></div></div>
      ${DATA.filter(d => d.error).map(d => `<div class="err">${E(d.src.name)}: ${E(d.error)}. Check that its latest Code.gs is deployed.</div>`).join("")}
      <div class="kpis">
        <div class="k"><small>Booked value</small><b>${P(sum(sel, e => e.total))}</b><em>${sel.length} active booking${sel.length === 1 ? "" : "s"}</em></div>
        <div class="k"><small>Collected</small><b>${P(sum(sel, e => e.paid))}</b></div>
        <div class="k"><small>Still to collect</small><b style="color:${sum(sel, e => e.balance) ? "var(--bad)" : "inherit"}">${P(sum(sel, e => e.balance))}</b></div>
        <div class="k hi"><small>Net profit (reported events)</small><b style="color:${net >= 0 ? "var(--good)" : "var(--bad)"}">${P(net)}</b><em>${rep.length} report${rep.length === 1 ? "" : "s"} · margin ${rev ? Math.round(net / rev * 100) + "%" : "—"}</em></div>
        <div class="k"><small>Expenses (reported)</small><b>${P(exp)}</b></div>
      </div>
      ${ONE ? "" : `<div class="biz">${DATA.map(d => d.error ? "" : (() => { const ev = d.events.filter(e => e.active && inMonth(e)), r = ev.filter(e => e.report), n = sum(r, e => e.report.net), rv = sum(r, e => e.report.revenue);
        return `<div class="bz" style="--c:${d.src.color}"><h3>${E(d.src.name)} <a href="${d.src.admin}" target="_blank" rel="noopener">Open admin ↗</a></h3><div class="rows">
          <span>Bookings</span><span>${ev.length} (${ev.filter(e => !e.past).length} upcoming)</span><span>Booked value</span><span>${P(sum(ev, e => e.total))}</span>
          <span>Collected</span><span>${P(sum(ev, e => e.paid))}</span><span>Still to collect</span><span>${P(sum(ev, e => e.balance))}</span>
          <span>Reported revenue</span><span>${P(rv)}</span><span>Expenses</span><span>${P(sum(r, e => e.report.expenses))}</span>
          <span><b>Net profit</b></span><span><b style="color:${n >= 0 ? "var(--good)" : "var(--bad)"}">${P(n)}</b></span>
          <span>Payment plans</span><span>${d.summary.plans}</span></div></div>`; })()).join("")}</div>`}
      <div class="two"><div class="box"><h4>Month by month</h4><div class="leg"><span><i style="background:#9fb7ad"></i>Revenue</span><span><i style="background:#d9a39a"></i>Expenses</span><span><i style="background:#1E7A4C"></i>Net profit</span></div>${chart(ok)}<div class="note">Expenses and profit count only events with a post-event report.</div></div>
        <div class="box"><h4>Where the money goes</h4>${catList.length ? catList.map(([k, v]) => `<div class="cat"><span>${E(k)}</span><span class="bar"><i style="width:${v / catMax * 100}%"></i></span><b>${P(v)}</b></div>`).join("") : `<p class="sub">No expenses reported yet.</p>`}</div></div>
      <div class="box"><div class="hd" style="margin-bottom:8px"><h4 style="margin:0">Events</h4><div class="ctl">${[["all", "All"], ["upcoming", "Upcoming"], ["unpaid", "Unpaid"], ["noreport", "Report missing"]].map(([v, l]) => `<button type="button" data-f="${v}" style="${VIEW.filter === v ? "background:#1d2421;color:#fff;border-color:#1d2421" : ""}">${l}</button>`).join("")}</div></div>
        <div class="tbl"><table><tr><th>Date</th><th>Event</th><th>Status</th><th class="n">Total</th><th class="n">Balance</th><th class="n">Expenses</th><th class="n">Net profit</th></tr>
        ${list.slice(0, 80).map(e => `<tr><td>${dlabel(e.date)}</td><td>${ONE ? "" : `<span class="tag t-${e.biz.short.toLowerCase()}">${e.biz.short}</span>`}${E(e.client)}<div class="sub">${E([e.type, e.venue, e.guests ? e.guests + " pax" : ""].filter(Boolean).join(" · "))}</div></td>
          <td>${e.balance > 0 ? `<span class="tag ${e.past ? "t-bad" : "t-warn"}">${e.past ? "Unpaid" : "Balance due"}</span>` : `<span class="tag t-ok">Paid</span>`}${e.plan ? `<span class="tag t-mute">Plan: ${E(e.plan)}</span>` : ""}${e.past ? (e.report ? `<span class="tag ${e.report.status === "Final" ? "t-ok" : "t-warn"}">Report ${E(e.report.status)}</span>` : `<span class="tag t-bad">No report</span>`) : ""}</td>
          <td class="n">${P(e.total)}</td><td class="n">${e.balance ? P(e.balance) : "—"}</td><td class="n">${e.report ? P(e.report.expenses) : "—"}</td><td class="n">${e.report ? `<b style="color:${e.report.net >= 0 ? "var(--good)" : "var(--bad)"}">${P(e.report.net)}</b>` : "—"}</td></tr>`).join("") || `<tr><td colspan="7" class="sub">Nothing here.</td></tr>`}</table></div></div>
    </div>`;
  }
  function chart(ok) {
    const m = {}; ok.filter(d => VIEW.biz === "all" || d.src.short === VIEW.biz).forEach(d => (d.months || []).forEach(x => { const t = m[x.month] || (m[x.month] = {rev: 0, exp: 0, net: 0}); t.rev += x.revenue; t.exp += x.expenses; t.net += x.net; }));
    const keys = Object.keys(m).sort().slice(-8); if (!keys.length) return `<p class="sub">No data yet.</p>`;
    const max = Math.max(1, ...keys.map(k => m[k].rev)), W = 560, H = 190, bw = Math.min(22, (W - 40) / keys.length / 4), gap = (W - 40) / keys.length;
    const y = v => H - 24 - Math.max(0, v) / max * (H - 40);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Revenue, expenses and net profit by month">
      <line x1="30" x2="${W}" y1="${H - 24}" y2="${H - 24}" stroke="#e3e7e4"/>
      ${keys.map((k, i) => { const x = 36 + i * gap, d = m[k]; return `<rect x="${x}" y="${y(d.rev)}" width="${bw}" height="${H - 24 - y(d.rev)}" fill="#9fb7ad" rx="2"><title>Revenue ${P(d.rev)}</title></rect>
        <rect x="${x + bw + 2}" y="${y(d.exp)}" width="${bw}" height="${H - 24 - y(d.exp)}" fill="#d9a39a" rx="2"><title>Expenses ${P(d.exp)}</title></rect>
        <rect x="${x + 2 * bw + 4}" y="${y(d.net)}" width="${bw}" height="${H - 24 - y(d.net)}" fill="#1E7A4C" rx="2"><title>Net profit ${P(d.net)}</title></rect>
        <text x="${x + bw * 1.5}" y="${H - 8}" font-size="11" text-anchor="middle" fill="#66706b">${mlabel(k)}</text>`; }).join("")}
      <text x="30" y="14" font-size="11" fill="#66706b">${P(max)}</text></svg>`;
  }
  const bound = new WeakSet();
  function mount(el) {
    const root = el || document.getElementById("lc-ventures"); if (!root) return;
    if (!document.getElementById("lcv-css")) { const st = document.createElement("style"); st.id = "lcv-css"; st.textContent = css; document.head.appendChild(st); }
    if (bound.has(root)) return load(root); bound.add(root);
    root.addEventListener("change", e => { const v = e.target.dataset.v; if (v) { VIEW[v] = e.target.value; draw(root); } });
    root.addEventListener("click", e => { if (e.target.closest("[data-reload]")) return load(root); const f = e.target.closest("[data-f]"); if (f) { VIEW.filter = f.dataset.f; draw(root); } });
    load(root);
  }
  if (!CFG.manual) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mount()); else mount(); }
  window.LC_VENTURES = {mount: el => mount(el), reload: () => { const r = document.getElementById("lc-ventures"); if (r) load(r); }};
})();
