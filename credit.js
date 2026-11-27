/* On-credit payment plans: admin dialog shared by Kastelo Verde and The Craft Central.
   Needs window.CREDIT_API = (action, data) => Promise<json>; optional CREDIT_DONE() to refresh the list, CREDIT_DARK color. */
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m]));
  const P = n => "₱" + Math.round(Number(n) || 0).toLocaleString("en-PH");
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const pretty = ymd => { if (!ymd) return ""; const [y, m, d] = ymd.split("-").map(Number); return MON[m - 1] + " " + d + ", " + y; };
  const pad = n => String(n).padStart(2, "0"), ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => ymd(new Date());
  const addM = (s, n) => { const [y, m, d] = s.split("-").map(Number), t = new Date(y, m - 1, 1, 12); t.setMonth(t.getMonth() + n); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return ymd(t); };
  // same math as crCompute_ on the server
  const addD = (s, n) => { const [y, m, d] = s.split("-").map(Number); return ymd(new Date(y, m - 1, d + n, 12)); };
  function deadlineOf(bk, t) {
    const d = t.deadline || {};
    if (d.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) return d.date;
    if (!bk.date) return bk.dueDate || "";
    return addD(bk.date, d.type === "event" ? 0 : d.type === "after" ? Math.max(0, Math.min(365, Number(d.days) || 0)) : -14);
  }
  function compute(bk, t) {
    const months = Math.max(1, Math.min(12, Math.round(Number(t.months) || 1))), every = ["month", "2w", "w"].includes(t.every) ? t.every : "month";
    const start = /^\d{4}-\d{2}-\d{2}$/.test(t.start || "") ? t.start : today();
    const ft = t.first.type, fv = Number(t.first.value) || 0, total = bk.total;
    let first = ft === "none" ? 0 : ft === "paid" ? bk.paid : ft === "pct" ? Math.round(total * fv / 100) : ft === "amount" ? Math.round(fv) : Math.max(bk.deposit, 0);
    first = Math.max(0, Math.min(first, total));
    const span = every === "month" ? months : every === "2w" ? months / 2 : months / 4;
    const fe = t.fee.type, fval = Number(t.fee.value) || 0, fee = fe === "flat" ? Math.round(fval) : fe === "pctMonth" ? Math.round((total - first) * fval / 100 * Math.max(1, Math.ceil(span))) : 0;
    const planTotal = total + fee, rest = planTotal - first, items = [], deadline = deadlineOf(bk, t);
    if (ft !== "paid" && first > 0) items.push({label: "First payment", due: start, amount: first});
    const each = Math.floor(rest / months / 10) * 10;
    const lead = items.length ? 0 : 1, k = i => i - lead;
    for (let i = 1; i <= months; i++) items.push({label: (every === "month" ? "Month " : "Payment ") + i, due: every === "w" ? addD(start, 7 * k(i)) : every === "2w" ? addD(start, 14 * k(i)) : addM(start, k(i)), amount: i === months ? rest - each * (months - 1) : each});
    let cum = ft === "paid" ? first : 0; const td = today();
    items.forEach(x => { cum += x.amount; x.status = bk.paid + 0.5 >= cum ? "Paid" : x.due < td ? "Overdue" : "Upcoming"; });
    return {planTotal, fee, first, items, deadline, valid: !deadline || !items.length || items[items.length - 1].due <= deadline};
  }
  const css = `.cr-ov{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.45);overflow:auto;padding:24px 12px;border:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box}.cr-ov::backdrop{background:transparent}
  .cr-pn{max-width:640px;margin:0 auto;background:#FBF9F4;color:#222;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.3);font:14.5px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
  .cr-hd{background:var(--cr-dark,#1f2a24);color:#fff;border-radius:18px 18px 0 0;padding:16px 20px;display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
  .cr-hd h3{margin:0;font-size:18px}.cr-hd small{opacity:.8}.cr-x{background:none;border:0;color:#fff;font-size:28px;line-height:1;cursor:pointer}
  .cr-bd{padding:14px 20px}.cr-facts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}.cr-facts div{background:#fff;border:1px solid #e6e1d6;border-radius:12px;padding:8px 10px}
  .cr-facts small{display:block;color:#777;font-size:11.5px}.cr-facts b{font-size:15px}
  .cr-req{background:#FFF4D6;border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:13.5px}
  .cr-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cr-g label{font-size:12.5px;color:#555;display:block}
  .cr-g select,.cr-g input,.cr-bd textarea{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #d9d3c5;border-radius:9px;font:inherit;background:#fff;margin-top:3px}
  .cr-in{display:flex;gap:6px}.cr-in select{flex:1.4}.cr-in input{flex:1}
  .cr-sch{margin-top:14px;background:#fff;border:1px solid #e6e1d6;border-radius:12px;overflow:hidden}.cr-sch table{width:100%;border-collapse:collapse;font-size:13.5px}
  .cr-sch th{background:#f2efe7;text-align:left;padding:7px 10px;font-size:12px;color:#666}.cr-sch td{padding:7px 10px;border-top:1px solid #eee}.cr-sch td.r,.cr-sch th.r{text-align:right;font-variant-numeric:tabular-nums}
  .cr-tot{display:flex;justify-content:space-between;padding:9px 10px;border-top:1px solid #ddd;font-weight:700}
  .cr-warn{color:#B3402F;font-size:13px;margin-top:8px}.cr-st{font-size:11.5px;font-weight:800;border-radius:999px;padding:2px 9px}
  .cr-st.Paid{background:#E3F1E8;color:#1E7A4C}.cr-st.Overdue{background:#FCE8E6;color:#B3402F}.cr-st.Upcoming{background:#eee;color:#666}
  .cr-ft{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:12px 20px 18px;border-top:1px solid #e6e1d6;align-items:center}
  .cr-btn{border:0;border-radius:999px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;background:#eee;color:#222}.cr-btn.dk{background:var(--cr-dark,#1f2a24);color:#fff}.cr-btn.no{background:#fff;color:#8A2C2C;border:1px solid #D9B3B3}
  .cr-btn:disabled{opacity:.55}.cr-msg{margin-right:auto;font-size:13px;color:#555}.cr-pill{font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 10px;background:#fff;color:#222}
  @media(max-width:560px){.cr-facts{grid-template-columns:1fr 1fr}.cr-g{grid-template-columns:1fr}}`;
  let S = null;
  async function open(ref) {
    if (!document.getElementById("cr-css")) { const st = document.createElement("style"); st.id = "cr-css"; st.textContent = css; document.head.appendChild(st); }
    if (window.CREDIT_DARK) document.documentElement.style.setProperty("--cr-dark", window.CREDIT_DARK);
    const ov = document.createElement("dialog"); ov.className = "cr-ov"; ov.innerHTML = `<div class="cr-pn"><div class="cr-hd"><h3>Loading ${E(ref)}…</h3><button class="cr-x" data-crx>×</button></div></div>`;
    document.body.appendChild(ov); try { ov.showModal(); } catch (e) { ov.setAttribute("open", ""); }
    ov.addEventListener("cancel", ev => { ev.preventDefault(); close(false); });
    const j = await window.CREDIT_API("crGet", {id: ref}).catch(e => ({ok: false, error: e.message}));
    if (!j || !j.ok) { ov.querySelector(".cr-pn").insertAdjacentHTML("beforeend", `<div class="cr-bd">${E((j && j.error) || "Couldn't open the plan.")}</div>`); S = {ov}; return; }
    S = {ov, bk: j.booking, plan: j.plan, t: JSON.parse(JSON.stringify(j.terms)), declining: false};
    draw();
  }
  function close(changed) { if (!S) return; try { S.ov.close(); } catch (e) {} S.ov.remove(); S = null; if (changed && window.CREDIT_DONE) window.CREDIT_DONE(); }
  function draw() {
    const {bk, plan, t} = S, c = compute(bk, t), st = plan ? plan.status : "No plan";
    const firstOpts = [...(bk.paid > 0 ? [["paid", "Already paid: " + P(bk.paid)]] : []), ["deposit", "Reservation / downpayment: " + P(bk.deposit)], ["pct", "Percent of total"], ["amount", "Custom amount"], ["none", "No first payment"]];
    const months = []; for (let i = 1; i <= 12; i++) months.push(i);
    if (!t.deadline) t.deadline = {type: "before14"}; if (!t.every) t.every = "month";
    const dl = deadlineOf(bk, t), dk = t.deadline.type === "after" ? "after" + (t.deadline.days || 60) : t.deadline.type;
    S.ov.querySelector(".cr-pn").innerHTML = `
      <div class="cr-hd"><div><small>💳 Payment plan · on credit · ${E(bk.ref)}</small><h3>${E(bk.client)} · ${E(bk.dateLabel || pretty(bk.date))}</h3></div><div style="display:flex;gap:8px;align-items:center"><span class="cr-pill">${E(st)}</span><button class="cr-x" data-crx aria-label="Close">×</button></div></div>
      <div class="cr-bd">
        <div class="cr-facts"><div><small>Booking total</small><b>${P(bk.total)}</b></div><div><small>Paid so far</small><b>${P(bk.paid)}</b></div><div><small>Balance</small><b>${P(Math.max(0, bk.total - bk.paid))}</b></div><div><small>Fully paid by</small><b>${E(pretty(dl))}</b></div></div>
        ${plan && plan.status === "Requested" ? `<div class="cr-req">📩 <b>Client request</b> (${E(plan.requested)}): ${E(bk.maxMonths ? (S.t.months + " month" + (S.t.months > 1 ? "s" : "")) : "")}${plan.note ? ` · “${E(plan.note)}”` : ""}</div>` : ""}
        <div class="cr-g">
          <label>First payment<div class="cr-in"><select data-k="first.type">${firstOpts.map(([v, l]) => `<option value="${v}" ${t.first.type === v ? "selected" : ""}>${E(l)}</option>`).join("")}</select>${t.first.type === "pct" ? `<select data-k="first.value">${[10, 15, 20, 25, 30, 40, 50].map(v => `<option ${Number(t.first.value) === v ? "selected" : ""} value="${v}">${v}%</option>`).join("")}</select>` : t.first.type === "amount" ? `<input data-k="first.value" inputmode="numeric" placeholder="₱" value="${E(t.first.value || "")}">` : ""}</div></label>
          <label>Number of payments<div class="cr-in"><select data-k="months">${months.map(m => `<option ${Number(t.months) === m ? "selected" : ""} value="${m}">${m}</option>`).join("")}</select><select data-k="every"><option value="month" ${t.every === "month" ? "selected" : ""}>monthly</option><option value="2w" ${t.every === "2w" ? "selected" : ""}>every 2 weeks</option><option value="w" ${t.every === "w" ? "selected" : ""}>weekly</option></select></div></label>
          <label>Installment fee<div class="cr-in"><select data-k="fee.type"><option value="none" ${t.fee.type === "none" ? "selected" : ""}>No fee</option><option value="pctMonth" ${t.fee.type === "pctMonth" ? "selected" : ""}>% per month on the balance</option><option value="flat" ${t.fee.type === "flat" ? "selected" : ""}>Flat fee</option></select>${t.fee.type === "pctMonth" ? `<select data-k="fee.value">${[0.5, 1, 1.5, 2, 2.5, 3].map(v => `<option ${Number(t.fee.value) === v ? "selected" : ""} value="${v}">${v}%</option>`).join("")}</select>` : t.fee.type === "flat" ? `<input data-k="fee.value" inputmode="numeric" placeholder="₱" value="${E(t.fee.value || "")}">` : ""}</div></label>
          <label>First due date<input type="date" data-k="start" value="${E(t.start)}"></label>
          <label style="grid-column:1/-1">Fully paid by<div class="cr-in"><select data-k="deadline.pick">${[["before14", "2 weeks before the event (standard)"], ["event", "On the event day"], ["after30", "Up to 30 days after the event"], ["after60", "Up to 60 days after the event"], ["after90", "Up to 90 days after the event"], ["date", "Pick a date…"]].map(([v, l]) => `<option value="${v}" ${dk === v ? "selected" : ""}>${l}</option>`).join("")}</select>${t.deadline.type === "date" ? `<input type="date" data-k="deadline.date" value="${E(t.deadline.date || dl)}">` : `<input value="${E(pretty(dl))}" disabled aria-label="Fully paid by date">`}</div>${dl && bk.date && dl > bk.date ? `<small style="color:#9C5B3B">Payments continue after the event. Make sure management agreed and the client signed a promissory note.</small>` : ""}</label>
        </div>
        <div class="cr-sch" data-sch>${schHTML(c)}</div>
        ${S.declining ? `<label style="display:block;margin-top:12px;font-size:12.5px;color:#555">Reason for the client (optional)<textarea data-reason rows="2" placeholder="e.g. We can offer a lower downpayment instead"></textarea></label>` : ""}
      </div>
      <div class="cr-ft"><span class="cr-msg" data-msg>${plan && plan.updated ? "Last changed " + E(plan.updated) + (plan.by ? " by " + E(plan.by) : "") : "Clients see the plan in My booking once it's approved."}</span>
        ${S.declining ? `<button class="cr-btn" data-op="back">Back</button><button class="cr-btn no" data-op="decline">Decline &amp; email client</button>` :
          `${plan && plan.status === "Approved" ? `<button class="cr-btn no" data-op="cancel">Cancel plan</button>` : plan && plan.status === "Requested" ? `<button class="cr-btn no" data-op="askdecline">Decline…</button>` : ""}
           <button class="cr-btn" data-op="save">Save draft</button><button class="cr-btn dk" data-op="approve">${plan && plan.status === "Approved" ? "Update &amp; email client" : "Approve &amp; email client"}</button>`}</div>`;
  }
  function schHTML(c) {
    return `<table><tr><th>Payment</th><th>Due</th><th class="r">Amount</th><th></th></tr>${c.items.map(x => `<tr><td>${E(x.label)}</td><td>${E(pretty(x.due))}</td><td class="r">${P(x.amount)}</td><td><span class="cr-st ${x.status}">${x.status}</span></td></tr>`).join("")}</table>
      <div class="cr-tot"><span>Plan total${c.fee ? ` (incl. ${P(c.fee)} fee)` : ""}</span><span>${P(c.planTotal)}</span></div>${c.valid ? "" : `<div class="cr-warn" style="padding:0 10px 10px">⚠️ The last payment (${E(pretty(c.items[c.items.length - 1].due))}) falls after the fully-paid-by date, ${E(pretty(c.deadline))}. Choose fewer payments, pay more often, an earlier first due date, or a later fully-paid-by date.</div>`}`;
  }
  async function save(op) {
    const msg = S.ov.querySelector("[data-msg]"), btns = S.ov.querySelectorAll("[data-op]");
    if (op === "approve" && !compute(S.bk, S.t).valid) { msg.textContent = "⚠️ Fix the dates first."; return; }
    if (op === "cancel" && !confirm("Cancel this payment plan? The client goes back to the regular schedule.")) return;
    btns.forEach(b => b.disabled = true); msg.textContent = "Saving…";
    let as = ""; try { as = localStorage.getItem("lcAs") || ""; } catch (e) {}
    const reason = (S.ov.querySelector("[data-reason]") || {}).value || "";
    const j = await window.CREDIT_API("crSave", {id: S.bk.ref, op, terms: S.t, reason, as}).catch(e => ({ok: false, error: e.message}));
    btns.forEach(b => b.disabled = false);
    if (!j || !j.ok) { msg.textContent = "⚠️ " + ((j && j.error) || "Couldn't save."); return; }
    if (op === "save") { S.plan = Object.assign(S.plan || {}, {status: j.status, updated: "just now"}); draw(); S.ov.querySelector("[data-msg]").textContent = "✓ Saved as a draft. The client doesn't see it yet."; if (window.CREDIT_DONE) window.CREDIT_DONE(); return; }
    close(true);
    if (window.toast) try { window.toast(op === "approve" ? "Payment plan approved and emailed" : op === "decline" ? "Request declined" : "Plan cancelled"); } catch (e) {}
  }
  document.addEventListener("click", e => {
    const o = e.target.closest("[data-credit]"); if (o) { e.preventDefault(); open(o.dataset.credit); return; }
    if (!S || !S.ov.contains(e.target)) return;
    if (e.target === S.ov || e.target.closest("[data-crx]")) return close(false);
    const b = e.target.closest("[data-op]"); if (!b) return;
    if (b.dataset.op === "askdecline") { S.declining = true; draw(); return; }
    if (b.dataset.op === "back") { S.declining = false; draw(); return; }
    save(b.dataset.op);
  });
  const set = (k, v) => { const [a, b] = k.split("."); if (b) S.t[a][b] = v; else S.t[a] = v; };
  document.addEventListener("change", e => {
    if (!S || !S.ov.contains(e.target) || !e.target.dataset.k) return; const k = e.target.dataset.k;
    if (k === "deadline.pick") { const v = e.target.value; S.t.deadline = v.startsWith("after") ? {type: "after", days: Number(v.slice(5))} : v === "date" ? {type: "date", date: S.t.deadline && S.t.deadline.date || deadlineOf(S.bk, S.t)} : {type: v}; draw(); return; }
    if (k === "deadline.date") { S.t.deadline = {type: "date", date: e.target.value}; draw(); return; }
    set(k, e.target.value);
    if (k === "first.type") S.t.first.value = e.target.value === "pct" ? 30 : e.target.value === "amount" ? "" : 0;
    if (k === "fee.type") S.t.fee.value = e.target.value === "pctMonth" ? 1 : e.target.value === "flat" ? "" : 0;
    if (k === "months") S.t.months = Number(e.target.value);
    draw();
  });
  document.addEventListener("input", e => {
    if (!S || !S.ov.contains(e.target) || !e.target.dataset.k || e.target.tagName !== "INPUT" || e.target.type === "date") return;
    set(e.target.dataset.k, e.target.value); S.ov.querySelector("[data-sch]").innerHTML = schHTML(compute(S.bk, S.t));
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && S) close(false); });
  window.CREDIT_UI = {open, compute};
})();
