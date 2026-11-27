/* Installable app: registers the offline helper and shows a small "Get the app" bar on phones. */
(function () {
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  const A = window.PWA_BAR || {}, KEY = "pwa-dismiss:" + (A.id || location.pathname);
  let dismissed = 0; try { dismissed = Number(localStorage.getItem(KEY) || 0); } catch (e) {}
  if (Date.now() - dismissed < 14 * 864e5) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream, mobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
  let deferred = null;
  const css = `.pwa-bar{position:fixed;left:12px;right:12px;top:12px;z-index:2147483001;display:flex;gap:10px;align-items:center;background:${A.bg || "#0E4A3A"};color:${A.fg || "#fff"};border-radius:16px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.28);font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:520px;margin:0 auto}
  .pwa-bar img{width:40px;height:40px;border-radius:10px;flex:none}.pwa-bar b{display:block;font-size:14.5px}.pwa-bar span{opacity:.85;font-size:12.5px}
  .pwa-bar .go{margin-left:auto;border:0;border-radius:999px;padding:9px 14px;font:700 13.5px system-ui;background:${A.fg || "#fff"};color:${A.bg || "#0E4A3A"};cursor:pointer;white-space:nowrap}
  .pwa-bar .x{background:none;border:0;color:inherit;font-size:22px;line-height:1;cursor:pointer;opacity:.8;padding:0 2px}
  .pwa-ios{position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}
  .pwa-ios div{background:#fff;color:#222;border-radius:20px 20px 0 0;padding:22px 22px 30px;max-width:520px;width:100%;font:15px/1.5 system-ui,-apple-system,sans-serif}
  .pwa-ios ol{padding-left:20px;margin:10px 0 16px}.pwa-ios button{width:100%;border:0;border-radius:999px;padding:13px;font:700 15px system-ui;background:${A.bg || "#0E4A3A"};color:${A.fg || "#fff"}}`;
  function show() {
    if (document.querySelector(".pwa-bar") || (!deferred && !ios)) return;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const bar = document.createElement("div"); bar.className = "pwa-bar"; bar.setAttribute("role", "dialog"); bar.setAttribute("aria-label", "Install the app");
    bar.innerHTML = `<img src="${A.icon || "assets/app/icon-192.png"}" alt=""><div><b>${A.title || "Get the app"}</b><span>${A.text || "Add it to your home screen. Opens full screen, no app store needed."}</span></div><button class="go" type="button">Install</button><button class="x" type="button" aria-label="Not now">×</button>`;
    document.body.appendChild(bar);
    bar.querySelector(".x").onclick = () => { bar.remove(); try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
    bar.querySelector(".go").onclick = async () => {
      if (deferred) { deferred.prompt(); const c = await deferred.userChoice.catch(() => ({})); deferred = null; bar.remove(); if (c.outcome !== "accepted") try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} return; }
      const s = document.createElement("div"); s.className = "pwa-ios";
      s.innerHTML = `<div><b style="font-size:17px">Add ${A.name || "this app"} to your Home Screen</b><ol><li>Tap the <b>Share</b> button <span aria-hidden="true">⬆︎</span> at the bottom of Safari.</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. The icon appears on your Home Screen.</li></ol><button type="button">Got it</button></div>`;
      document.body.appendChild(s); s.onclick = e => { if (e.target === s || e.target.tagName === "BUTTON") { s.remove(); bar.remove(); } };
    };
  }
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; if (mobile || A.desktop) setTimeout(show, A.delay || 4000); });
  if (ios) setTimeout(show, A.delay || 4000);
  window.pwaInstall = () => { if (deferred || ios) show(); };
})();
