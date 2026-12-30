/* Photo cards for Wanted Nice People. Made in the person's own browser: the photo is never uploaded.
   NiceCard.mount(element, {base, badges:[[id,name],...], text, done(blob,name)}) */
var NiceCard = (function () {
  "use strict";
  function img(s) { return new Promise(function (r, j) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = j; i.src = s; }); }
  function lines(x, t, w) { var a = t.split(/\s+/), o = [], l = ""; a.forEach(function (k) { var n = l ? l + " " + k : k; if (x.measureText(n).width > w && l) { o.push(l); l = k; } else l = n; }); if (l) o.push(l); return o; }
  function draw(c, o) {
    var W = 1080, H = o.tall ? 1920 : 1350, P = o.tall ? 1290 : 900, x = c.getContext("2d"); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    x.fillStyle = "#FF6A00"; x.fillRect(0, 0, W, H);
    if (o.photo) { var s = Math.max(W / o.photo.width, P / o.photo.height) * o.zoom, w = o.photo.width * s, h = o.photo.height * s, mx = (w - W) / 2, my = (h - P) / 2; o.x = Math.max(-mx, Math.min(mx, o.x)); o.y = Math.max(-my, Math.min(my, o.y));
      x.save(); x.beginPath(); x.rect(0, 0, W, P); x.clip(); x.drawImage(o.photo, (W - w) / 2 + o.x, (P - h) / 2 + o.y, w, h); x.restore(); }
    else { x.fillStyle = "#17191C"; x.fillRect(0, 0, W, P); x.fillStyle = "#FFF3E2"; x.textAlign = "center"; x.font = "800 64px Brico, 'Bricolage Grotesque', sans-serif"; x.fillText("Your photo goes here", W / 2, P / 2 + (o.tall ? 0 : 10)); }
    /* torn orange edge, the same every time */
    x.fillStyle = "#FF6A00"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, P - 14); for (var i = 0; i <= 54; i++) x.lineTo(i * 20, P - 14 + 11 * Math.sin(i * 1.7) + 8 * Math.sin(i * 4.3 + 1)); x.lineTo(W, H); x.fill();
    if (o.badge) { x.save(); x.translate(866, P - 6); x.rotate(.1); x.shadowColor = "rgba(23,25,28,.5)"; x.shadowBlur = 28; x.shadowOffsetY = 12; x.drawImage(o.badge, -158, -158, 316, 316); x.restore(); }
    x.fillStyle = "#17191C"; x.textAlign = "left"; var t = o.text || "", f = 82, L; do { x.font = "800 " + f + "px Brico, 'Bricolage Grotesque', sans-serif"; L = lines(x, t, 610); f -= 4; } while ((L.length > 3 || L.some(function (l) { return x.measureText(l).width > 640; })) && f > 34);
    var y = P + 96; L.forEach(function (l) { x.fillText(l, 64, y); y += (f + 4) * 1.06; });
    x.font = "600 36px DMS, 'DM Sans', sans-serif"; x.fillText("#WantedNicePeople", 64, H - 70 - (o.tall ? 90 : 0));
    if (o.logo) x.drawImage(o.logo, W - 64 - 248, H - 134 - (o.tall ? 90 : 0), 248, 93);
  }
  function mount(el, opt) {
    var o = { zoom: 1, x: 0, y: 0, text: opt.text || "", photo: null, tall: false }, b = opt.base || "", id = "nc" + Math.random().toString(36).slice(2, 6);
    el.innerHTML = '<div class="nc"><canvas class="nc-c" role="img" aria-label="Your photo card"></canvas><div class="nc-f">' +
      '<label class="nc-pick" for="' + id + 'p">Choose a photo</label><input class="nc-v" type="file" accept="image/*" id="' + id + 'p">' +
      '<label class="nc-l" for="' + id + 't">What happened?</label><input type="text" id="' + id + 't" maxlength="60" placeholder="Took a brew next door">' +
      '<label class="nc-l" for="' + id + 'b">Your badge</label><select id="' + id + 'b">' + opt.badges.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + "</option>"; }).join("") + "</select>" +
      '<label class="nc-l" for="' + id + 'z">Zoom</label><input type="range" id="' + id + 'z" min="1" max="3" step=".02" value="1" disabled>' +
      '<label class="nc-k"><input type="checkbox" id="' + id + 's"> Make it tall, for stories and TikTok</label>' +
      '<label class="nc-k"><input type="checkbox" id="' + id + 'o"> Everyone you can recognise in it has said yes</label>' +
      '<button type="button" class="nc-go" disabled>Get my card</button><p class="nc-m" role="status">Your photo stays on your phone or computer. We never see it.</p></div></div>';
    var q = function (s) { return el.querySelector("#" + id + s); }, c = el.querySelector("canvas"), go = el.querySelector(".nc-go"), m = el.querySelector(".nc-m");
    q("t").value = o.text; if (opt.badge) q("b").value = opt.badge;
    function d() { draw(c, o); go.disabled = !(o.photo && q("o").checked); }
    function bd() { return img(b + "img/" + q("b").value + ".webp").then(function (i) { o.badge = i; d(); }); }
    var ready = Promise.all([img(b + "img/logo-on-orange.svg").then(function (i) { o.logo = i; }), bd(), document.fonts ? Promise.all([document.fonts.load("800 40px Brico"), document.fonts.load("800 40px 'Bricolage Grotesque'")]).catch(function () {}) : 0]).then(d, d);
    q("p").onchange = function () { var f = this.files[0]; if (!f) return; var u = URL.createObjectURL(f); img(u).then(function (i) { o.photo = i; o.zoom = 1; o.x = o.y = 0; q("z").value = 1; q("z").disabled = false; m.textContent = q("o").checked ? "Drag the photo to move it." : "Looking good. Tick the box to say everyone in it is happy, then get your card."; d(); }, function () { m.textContent = "We couldn\u2019t open that one. Try a JPG or PNG."; }); };
    q("t").oninput = function () { o.text = this.value; d(); }; q("b").onchange = bd; q("z").oninput = function () { o.zoom = +this.value; d(); }; q("s").onchange = function () { o.tall = this.checked; d(); };
    q("o").onchange = function () { d(); if (o.photo && this.checked) m.textContent = "All set."; };
    var g = null; c.onpointerdown = function (e) { if (!o.photo) { q("p").click(); return; } g = [e.clientX, e.clientY, o.x, o.y]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = function (e) { if (!g) return; var k = 1080 / c.getBoundingClientRect().width; o.x = g[2] + (e.clientX - g[0]) * k; o.y = g[3] + (e.clientY - g[1]) * k; d(); }; c.onpointerup = c.onpointercancel = function () { g = null; };
    go.onclick = function () { ready.then(function () { c.toBlob(function (p) { opt.done(p, "wanted-nice-people-card.jpg"); m.textContent = "There you go. Post it with #WantedNicePeople and tag us."; }, "image/jpeg", .92); }); };
    d();
  }
  return { mount: mount };
})();
