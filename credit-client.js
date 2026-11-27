/* "My booking": request a payment plan (on credit) and see the installment schedule. Shared by both sites.
   Page sets window.CREDIT_CLIENT_CFG = {api: url, who: () => ({id, contact}), reload: () => {...}} */
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m]));
  const P = n => "₱" + Math.round(Number(n) || 0).toLocaleString("en-PH");
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const pretty = ymd => { if (!ymd) return ""; const [y, m, d] = String(ymd).split("-").map(Number); return MON[m - 1] + " " + d + ", " + y; };
  const box = (inner, bg) => `<div style="border:1px solid rgba(0,0,0,.1);border-radius:14px;padding:14px 16px;margin-top:12px;background:${bg || "#fff"};font-size:14px;line-height:1.5;color:#222">${inner}</div>`;
  function html(d, active) {
    const c = d.credit;
    if (c && c.status === "Approved" && c.items) {
      const nx = c.next;
      return box(`<b>💳 Your payment plan</b> · ${c.items.length} payment${c.items.length > 1 ? "s" : ""}${c.fee ? ` · includes ${P(c.fee)} installment fee` : ""}
        ${nx ? `<p style="margin:6px 0 8px">Next: <b>${P(nx.amount)}</b> due <b>${pretty(nx.due)}</b>${nx.status === "Overdue" ? ` <span style="color:#B3402F;font-weight:700">· overdue</span>` : ""}</p>` : `<p style="margin:6px 0 8px;color:#1E7A4C;font-weight:700">✅ All installments paid</p>`}
        <table style="width:100%;border-collapse:collapse;font-size:13.5px">${c.items.map(x => `<tr style="border-top:1px solid #eee"><td style="padding:6px 4px">${E(x.label)}</td><td style="padding:6px 4px">${pretty(x.due)}</td><td style="padding:6px 4px;text-align:right">${P(x.amount)}</td><td style="padding:6px 4px;text-align:right;font-weight:700;color:${x.status === "Paid" ? "#1E7A4C" : x.status === "Overdue" ? "#B3402F" : "#888"}">${x.status === "Paid" ? "✓ Paid" : E(x.status)}</td></tr>`).join("")}</table>
        <p style="margin:8px 0 0;font-size:12.5px;color:#666">Plan total ${P(c.planTotal)}. Pay each one below or at our office; it updates once we confirm your payment.</p>`, "#F7FBF8");
    }
    if (c && c.status === "Requested") return box(`<b>💳 Payment plan requested</b><p style="margin:6px 0 0">You asked to pay over ${E(c.months)} month${c.months > 1 ? "s" : ""}${c.requested ? " on " + E(c.requested) : ""}. Our team will review it and email you the schedule. Until then, the regular schedule applies.</p>`, "#FFF8E6");
    if (c && c.status === "Declined") return box(`<b>💳 Payment plan</b><p style="margin:6px 0 0">We weren't able to offer a payment plan for this booking. Please message us if you'd like to talk about options.</p>`);
    if (!active || !(d.creditMonths > 0) || !(d.balance > 0)) return "";
    const opts = []; for (let i = 1; i <= d.creditMonths; i++) opts.push(i);
    return `<details class="cr-cl" style="margin-top:12px;border:1px solid rgba(0,0,0,.1);border-radius:14px;padding:12px 16px;background:#fff;font-size:14px;color:#222"><summary style="cursor:pointer"><b>💳 Need to pay in monthly installments?</b></summary>
      <p style="margin:8px 0;line-height:1.5">For special cases, we can split your balance into monthly payments, all finished 2 weeks before your event. Our team reviews each request and may set a first payment or a small fee. Nothing changes until we approve it.</p>
      <label style="display:block;font-size:12.5px;color:#555" for="crMonths">How many months?</label><select id="crMonths" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;font:inherit;margin:3px 0 8px">${opts.map(m => `<option value="${m}" ${m === d.creditMonths ? "selected" : ""}>${m} month${m > 1 ? "s" : ""}</option>`).join("")}</select>
      <label style="display:block;font-size:12.5px;color:#555" for="crNote">Anything we should know? (optional)</label><textarea id="crNote" rows="2" maxlength="500" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #ccc;font:inherit;margin-top:3px"></textarea>
      <div id="crMsg" style="font-size:13px;margin-top:6px;min-height:1em"></div><button type="button" id="crSend" style="margin-top:6px;border:0;border-radius:999px;padding:11px 18px;font:inherit;font-weight:700;background:#222;color:#fff;cursor:pointer">Request a payment plan</button></details>`;
  }
  document.addEventListener("click", async e => {
    if (!e.target.closest("#crSend")) return;
    const C = window.CREDIT_CLIENT_CFG || {}, w = C.who ? C.who() : {}, b = document.getElementById("crSend"), m = document.getElementById("crMsg");
    b.disabled = true; b.textContent = "Sending…"; m.textContent = "";
    let j; try { j = await (await fetch(C.api, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({action: "creditRequest", id: w.id, contact: w.contact, months: document.getElementById("crMonths").value, note: document.getElementById("crNote").value})})).json(); }
    catch (err) { j = {ok: false, error: "We couldn't connect. Please try again."}; }
    if (j && j.ok) { if (C.reload) C.reload(); else { m.style.color = "#1E7A4C"; m.textContent = "✓ Sent! Our team will email you."; b.remove(); } }
    else { b.disabled = false; b.textContent = "Request a payment plan"; m.style.color = "#B3402F"; m.textContent = (j && j.error) || "Something went wrong."; }
  });
  window.CREDIT_CLIENT = {html};
})();
