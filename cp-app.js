/* The Com'mon People app (Dec 2026): offline reading, the install button,
   and the bottom tab bar, which only shows when the site is opened as the installed app.
   Add ?appview=1 to any page to preview the app look in a normal browser (?appview=0 to switch it off). */
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); });
  }
  var q = location.search, forced = null;
  try {
    if (/[?&]appview=1/.test(q)) sessionStorage.setItem("cpAppView", "1");
    if (/[?&]appview=0/.test(q)) sessionStorage.removeItem("cpAppView");
    forced = sessionStorage.getItem("cpAppView") === "1";
  } catch (_) {}
  var standalone = forced || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  if (standalone) document.documentElement.classList.add("cp-in-app");

  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    Array.prototype.forEach.call(document.querySelectorAll("[data-cp-install]"), function (b) { b.hidden = false; });
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cp-install]");
    if (!b || !deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; b.hidden = true; });
  });
  window.addEventListener("appinstalled", function () {
    try { if (window.va) window.va("event", "App installed"); } catch (_) {}
  });

  if (!standalone) return;

  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    guides: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v17H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 4.5A1.5 1.5 0 0 0 18.5 3H13v17h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    dispatches: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    loud: '<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
  };
  var p = location.pathname.replace(/\.html$/, "");
  var tab = p === "/" || p === "/index" ? "home"
    : /^\/(guides|guide-|evp-survey|toolkit)/.test(p) ? "guides"
    : /^\/(dispatches|dispatch-)/.test(p) ? "dispatches"
    : /^\/loudspeaker/.test(p) ? "loud" : "more";
  var tabs = [["home", "/", "Home"], ["guides", "/guides", "Guides"], ["dispatches", "/dispatches", "Dispatches"], ["loud", "/loudspeaker", "Loudspeaker"]];

  var css = document.createElement("style");
  css.textContent =
    ".cp-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:1000;display:flex;background:rgba(255,255,255,.97);-webkit-backdrop-filter:saturate(1.6) blur(14px);backdrop-filter:saturate(1.6) blur(14px);border-top:1px solid #E4DED0;box-shadow:0 -6px 24px rgba(22,31,41,.08);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}" +
    ".cp-tabbar a,.cp-tabbar button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0 4px;background:none;border:0;color:#5B6672;text-decoration:none;font:600 10.5px/1 'Oswald','Arial Narrow',sans-serif;letter-spacing:.03em;text-transform:uppercase;cursor:pointer;min-width:0;white-space:nowrap;-webkit-tap-highlight-color:transparent}" +
    ".cp-tabbar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}" +
    ".cp-tabbar .more svg{fill:currentColor;stroke:none}" +
    ".cp-tabbar [aria-current=page]{color:#D2691E}" +
    ".cp-tabbar [aria-current=page] svg{stroke-width:2.3}" +
    ".cp-tabbar a:active,.cp-tabbar button:active{transform:scale(.92)}" +
    "html.cp-in-app body{padding-bottom:calc(74px + env(safe-area-inset-bottom))}" +
    "html.cp-in-app a[href='/get-the-app']{display:none}" +
    "html.cp-in-app .burger{display:none!important}" +
    ".cp-sheet-bg{position:fixed;inset:0;z-index:1001;background:rgba(22,31,41,.45);opacity:0;pointer-events:none;transition:opacity .2s}" +
    ".cp-sheet{position:fixed;left:0;right:0;bottom:0;z-index:1002;background:#ECE6D8;border-radius:20px 20px 0 0;padding:10px 20px calc(24px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .25s ease}" +
    ".cp-sheet.open{transform:none}.cp-sheet-bg.open{opacity:1;pointer-events:auto}" +
    ".cp-sheet .grab{width:44px;height:5px;border-radius:3px;background:#C9C1AE;margin:0 auto 14px}" +
    ".cp-sheet a{display:flex;justify-content:space-between;align-items:center;padding:15px 4px;border-bottom:1px solid #DCD4C2;color:#161F29;text-decoration:none;font:700 19px/1.2 'Anton','Arial Narrow',sans-serif;letter-spacing:.02em;text-transform:uppercase}" +
    ".cp-sheet a:last-child{border-bottom:0}.cp-sheet a span{color:#2E798C;font:600 12px/1 'Oswald','Arial Narrow',sans-serif;letter-spacing:.08em}" +
    ".cp-sheet a.cq{color:#D2691E}";
  document.head.appendChild(css);

  function build() {
    if (document.querySelector(".cp-tabbar")) return;
    var nav = document.createElement("nav");
    nav.className = "cp-tabbar"; nav.setAttribute("aria-label", "App menu");
    var h = "";
    tabs.forEach(function (t) {
      h += '<a href="' + t[1] + '"' + (tab === t[0] ? ' aria-current="page"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + I[t[0]] + "</svg>" + t[2] + "</a>";
    });
    h += '<button type="button" class="more"' + (tab === "more" ? ' aria-current="page"' : "") + ' aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true">' + I.more + "</svg>More</button>";
    nav.innerHTML = h;
    var bg = document.createElement("div"); bg.className = "cp-sheet-bg";
    var sheet = document.createElement("div");
    sheet.className = "cp-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "More");
    sheet.innerHTML = '<div class="grab"></div>' +
      '<a href="/campaigns">Campaigns <span>Our fights</span></a>' +
      '<a href="/apprenticeships">Apprenticeships <span>For employers</span></a>' +
      '<a href="/commons-family">The Commons <span>Fridays</span></a>' +
      '<a href="/about">About <span>Who we are</span></a>' +
      '<a href="/contact">Contact <span>Say hello</span></a>' +
      '<a class="cq" href="/#comquat-engines">Comquat Tools <span>Free for job seekers</span></a>';
    document.body.appendChild(bg); document.body.appendChild(sheet); document.body.appendChild(nav);
    var btn = nav.querySelector(".more");
    function open(o) { sheet.classList.toggle("open", o); bg.classList.toggle("open", o); btn.setAttribute("aria-expanded", o ? "true" : "false"); }
    btn.addEventListener("click", function () { open(!sheet.classList.contains("open")); });
    bg.addEventListener("click", function () { open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
