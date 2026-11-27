/* Agreement tools in admin: print/download the agreement, and finish a signed one (PDF + emails) right now.
   Page sets window.CT_API = (action, data) => Promise<json>; optional CT_DONE() to refresh. */
(function () {
  document.addEventListener("click", async e => {
    const pr = e.target.closest("[data-ctprint]"), fi = e.target.closest("[data-ctfinish]");
    if (!pr && !fi) return; e.preventDefault();
    const el = pr || fi, old = el.innerHTML; if (el.dataset.busy) return; el.dataset.busy = 1;
    if (pr) {
      const w = window.open("", "_blank"); if (w) w.document.write('<p style="font:16px system-ui;padding:30px">Preparing the agreement…</p>');
      el.textContent = "Preparing PDF…";
      const j = await window.CT_API("ctPrint", {c: pr.dataset.ctprint}).catch(err => ({ok: false, error: err.message}));
      el.innerHTML = old; delete el.dataset.busy;
      if (!j || !j.ok) { if (w) w.close(); alert((j && j.error) || "Couldn't make the PDF."); return; }
      const bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u8], {type: "application/pdf"}));
      if (w) { const n = (j.name || "agreement.pdf").replace(/[<>"]/g, ""); w.document.open(); w.document.write(`<!DOCTYPE html><title>${n}</title><style>body{margin:0;font:14px system-ui}a{position:fixed;right:14px;top:10px;background:#222;color:#fff;padding:8px 14px;border-radius:999px;text-decoration:none}</style><iframe src="${url}" style="border:0;width:100vw;height:100vh"></iframe><a href="${url}" download="${n}">Download PDF</a>`); w.document.close(); } else { const a = document.createElement("a"); a.href = url; a.download = j.name || "agreement.pdf"; document.body.appendChild(a); a.click(); a.remove(); }
      return;
    }
    el.textContent = "Making the signed PDF… (up to a minute)";
    const j = await window.CT_API("ctFinish", {c: fi.dataset.ctfinish}).catch(err => ({ok: false, error: err.message}));
    delete el.dataset.busy;
    if (j && j.ok) { el.outerHTML = j.pdf ? `<a href="${j.pdf}" target="_blank" rel="noopener"><b>✓ Signed PDF made and emailed</b></a>` : "✓ Done"; if (window.CT_DONE) setTimeout(window.CT_DONE, 800); }
    else { el.innerHTML = old; alert((j && j.error) || "Couldn't make the PDF."); }
  });
})();
