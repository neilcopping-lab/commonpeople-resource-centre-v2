/* The moving pictures at the top of the home page (24 Dec 2026). Six short scenes, one at a time.
   There's always a pause button, it stops while you're pointing at it, reading it with a keyboard, or
   not looking at it. If a phone or computer asks for less motion, the pictures only fade from one to the
   next, and pressing pause then play turns the full movement on. */
(function () {
  "use strict";
  var h = document.querySelector(".hh"); if (!h) return;
  var s = Array.prototype.slice.call(h.querySelectorAll(".hh-s")), bar = h.querySelector(".hh-bar"), dots = h.querySelector(".hh-dots"), play = h.querySelector(".hh-play"), say = h.querySelector(".hh-say");
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, at = 0, on = true, hold = false, seen = true, gone = 0, T = 6500, last = 0;
  h.classList.add("js"); bar.hidden = false;
  function load(i) { s[i].querySelectorAll("[data-src]").forEach(function (m) { m.src = m.getAttribute("data-src"); m.removeAttribute("data-src"); }); }
  var btn = s.map(function (x, i) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", x.getAttribute("data-name") + ", picture " + (i + 1) + " of " + s.length); b.innerHTML = "<i></i>"; b.addEventListener("click", function () { go(i, true); }); dots.appendChild(b); return b; });
  function go(i, asked) {
    at = (i + s.length) % s.length; gone = 0; load(at); load((at + 1) % s.length);
    s.forEach(function (x, k) { x.classList.toggle("on", k === at); x.setAttribute("aria-hidden", String(k !== at)); x.tabIndex = k === at ? 0 : -1; });
    btn.forEach(function (b, k) { if (k === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); b.firstChild.style.transform = "scaleX(" + (k < at ? 1 : 0) + ")"; });
    if (asked) say.textContent = s[at].getAttribute("data-name");
  }
  function label() { play.setAttribute("aria-label", on ? "Pause the moving pictures" : "Play the moving pictures"); play.classList.toggle("off", !on); h.classList.toggle("paused", !on); if (on) requestAnimationFrame(function (t) { last = t; }); }
  play.addEventListener("click", function () { on = !on; if (on) h.classList.remove("still"); label(); });
  h.querySelector(".hh-b").addEventListener("click", function () { go(at - 1, true); }); h.querySelector(".hh-n").addEventListener("click", function () { go(at + 1, true); });
  var st = h.querySelector(".hh-stage");
  st.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hold = true; }); st.addEventListener("pointerleave", function () { hold = false; });
  h.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) hold = true; }); h.addEventListener("focusout", function () { hold = false; });
  var x0 = null; st.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true }); st.addEventListener("touchend", function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 45) go(at + (d < 0 ? 1 : -1), true); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; h.classList.toggle("away", !seen); }).observe(h);
  function tick(t) { var d = Math.min(100, t - last); last = t; if (on && !hold && seen && !document.hidden) { gone += d; btn[at].firstChild.style.transform = "scaleX(" + Math.min(1, gone / T) + ")"; if (gone >= T) go(at + 1); } requestAnimationFrame(tick); }
  if (still) h.classList.add("still"); label(); go(0); requestAnimationFrame(tick);
})();
