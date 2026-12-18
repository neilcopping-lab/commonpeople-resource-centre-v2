/* The Com'mon People app (Dec 2026): switches on offline reading and the install button. */
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); });
  }
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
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
})();
