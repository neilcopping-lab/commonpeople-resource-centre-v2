/* The Com'mon People: Loudspeaker sign-up boxes (Dec 2026).
   Works for any form with class "cp-sub". Same sign-up service as the home page,
   then the thank-you page, so Savri counts it as a Loudspeaker sign-up. */
(function () {
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    Array.prototype.forEach.call(document.querySelectorAll("form.cp-sub"), function (f) {
      var m = f.querySelector(".cp-sub-msg");
      f.addEventListener("submit", async function (e) {
        e.preventDefault();
        m.className = "cp-sub-msg"; m.textContent = "One moment...";
        try {
          var r = await fetch("https://cv.the-common-people.com/api/subscribe", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: f.email.value.trim(), company: f.company.value })
          });
          var d = await r.json().catch(function () { return {}; });
          if (r.ok) {
            f.reset(); m.className = "cp-sub-msg ok"; m.textContent = d.message || "You're on the list.";
            try { if (d.message) sessionStorage.setItem("cpSubMsg", d.message); } catch (_) {}
            setTimeout(function () { location.href = "/loudspeaker-thanks"; }, 600);
          } else { m.className = "cp-sub-msg err"; m.textContent = d.error || "Something went wrong. Please try again."; }
        } catch (err) { m.className = "cp-sub-msg err"; m.textContent = "Something went wrong. Please try again."; }
      });
    });
  });
})();
