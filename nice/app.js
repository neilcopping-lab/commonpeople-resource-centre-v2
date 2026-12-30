/* Wanted Nice People, the app (Dec 2026).
   Everything a person writes is kept in this browser only (localStorage). Nothing is sent anywhere. */
(function () {
"use strict";
var KEY = "wnp1", $ = function (i) { return document.getElementById(i); };
var view = $("view"), sheet = $("sheet"), toastEl = $("toast");
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

/* kinds of thing you can record. k = counts as an act of kindness for the Friday pledge */
var T = {
  act: ["A random act of kindness", 1], hello: ["Said good morning", 0], brew: ["Made someone a brew", 1],
  compliment: ["Said something nice", 1], listen: ["Properly listened", 1], share: ["Gave something away", 1],
  help: ["Helped someone out", 1], hug: ["Gave a hug (asked first)", 1], love: ["Rang someone I love", 0],
  friend: ["Rang a friend", 0], late: ["Replied or rang, at last", 0], self: ["Was nice to myself", 0], own: ["Kept my own promise", 0]
};
/* the promises */
var P = [
  ["friday", "One random act of kindness, every Friday", "Missed Friday? Any day that week counts.", 1],
  ["hello", "Say good morning to people in the street", "On three different days a week.", 3],
  ["love", "Ring someone I love", "Once a week. Ring, not text.", 1],
  ["friend", "Ring a friend", "Once a week.", 1],
  ["late", "Make the call I\u2019ve been putting off", "You know the one.", 1],
  ["self", "Be nice to myself", "Once a week, at least.", 1]
];
/* the badges: id, name, what the share picture says, how to earn it, how many, what counts */
function of() { var a = arguments; return function (s) { return s.log.filter(function (l) { return [].indexOf.call(a, l.type) > -1; }).length; }; }
var B = [
  ["wanted-nice-people", "Wanted nice people", "I\u2019m in.", "Take the pledge", 1, function (s) { return s.pledged ? 1 : 0; }],
  ["hello-hooligan", "Hello hooligan", "I\u2019m a Hello hooligan.", "Say 10 good mornings", 10, of("hello")],
  ["bringer-of-brews", "Bringer of brews", "I\u2019m a Bringer of brews.", "Make 5 brews for other people", 5, of("brew")],
  ["actually-rings-people", "Actually rings people", "I actually ring people.", "Make 8 calls to people you love or like", 8, of("love", "friend")],
  ["compliment-slinger", "Compliment slinger", "I\u2019m a Compliment slinger.", "Say 10 nice things to people", 10, of("compliment")],
  ["all-ears", "All ears", "I\u2019m All ears.", "Properly listen 5 times", 5, of("listen")],
  ["sharer-of-the-last-biscuit", "Sharer of the last biscuit", "I share the last biscuit.", "Give something away 5 times", 5, of("share")],
  ["undercover-nice-person", "Undercover nice person", "I\u2019m an Undercover nice person.", "Do 5 kind things in secret", 5, function (s) { return s.log.filter(function (l) { return l.secret; }).length; }],
  ["captain-bin-day", "Captain bin day", "I\u2019m Captain bin day.", "Help someone out 5 times", 5, of("help")],
  ["licensed-hugger", "Licensed hugger", "I\u2019m a Licensed hugger. I ask first.", "Give 5 hugs. Always ask", 5, of("hug")],
  ["recovering-ghoster", "Recovering ghoster", "I\u2019m a Recovering ghoster.", "Get back to 3 people you\u2019d left hanging", 3, of("late")],
  ["nap-activist", "Nap activist", "I\u2019m a Nap activist.", "Be nice to yourself 7 times", 7, of("self")],
  ["part-time-world-saver", "Part-time world saver", "I\u2019m a Part-time world saver.", "Keep the Friday pledge in 10 different weeks", 10, function (s) {
    var w = {}; s.log.forEach(function (l) { if (T[l.type] && T[l.type][1]) w[week(l.d)] = 1; }); return Object.keys(w).length; }]
];

var blank = { v: 1, name: "", pledged: "", on: { friday: 1 }, own: "", log: [], plan: [], won: {} }, S, saved = true;
function fresh() { return JSON.parse(JSON.stringify(blank)); }
function clean(o) {
  var s = fresh(); if (!o || typeof o !== "object") return s;
  s.name = String(o.name || "").slice(0, 40); s.pledged = String(o.pledged || "").slice(0, 10); s.own = String(o.own || "").slice(0, 90);
  if (o.on && typeof o.on === "object") { s.on = {}; P.concat([["own"]]).forEach(function (p) { if (o.on[p[0]]) s.on[p[0]] = 1; }); }
  if (Array.isArray(o.log)) s.log = o.log.filter(function (l) { return l && T[l.type] && /^\d{4}-\d\d-\d\d$/.test(l.d); }).map(function (l) { return { id: String(l.id), d: l.d, type: l.type, note: String(l.note || "").slice(0, 400), secret: l.secret ? 1 : 0 }; });
  if (Array.isArray(o.plan)) s.plan = o.plan.map(String).slice(0, 40);
  if (o.won && typeof o.won === "object") B.forEach(function (b) { if (o.won[b[0]]) s.won[b[0]] = String(o.won[b[0]]).slice(0, 10); });
  return s;
}
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saved = true; } catch (e) { saved = false; } }

/* dates, always in the person's own time */
function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function day(s) { var a = s.split("-"); return new Date(+a[0], a[1] - 1, +a[2], 12); }
function today() { return iso(new Date()); }
function week(s) { var d = day(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
function nice(s) { var t = today(), y = day(t); y.setDate(y.getDate() - 1); return s === t ? "Today" : s === iso(y) ? "Yesterday" : day(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function doneThisWeek(id) {
  var w = week(today()), l = S.log.filter(function (x) { return week(x.d) === w; });
  if (id === "friday") return l.filter(function (x) { return T[x.type][1]; }).length;
  if (id === "hello") { var d = {}; l.forEach(function (x) { if (x.type === "hello") d[x.d] = 1; }); return Object.keys(d).length; }
  return l.filter(function (x) { return x.type === id; }).length;
}
function promises() { var p = P.filter(function (p) { return S.on[p[0]]; }); if (S.on.own && S.own) p.push(["own", S.own, "Your own promise, once a week.", 1]); return p; }
function nextBadge() {
  return B.filter(function (b) { return !S.won[b[0]]; }).map(function (b) { return [b, b[5](S) / b[4]]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
}
function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>';

function inapp() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone; }

/* screens */
var tab = "today", filter = "all", pickI = -1, step = 0;
var V = {
  start: function () {
    if (step === 0) return '<div class="start"><img class="hero" src="img/wanted-nice-people.webp" alt="Wanted nice people badge" width="600" height="600"><h1>Wanted. Could be you.</h1>' +
      '<p>Make a few small promises. Get ideas when you\u2019re stuck. Keep a record, and earn your badges as you go.</p><p>It\u2019s free, there\u2019s no sign-up, and what you write stays on your phone.</p>' +
      (inapp() || !/iPhone|iPad|Android/i.test(navigator.userAgent) ? "" : '<details style="margin:18px 0 4px"><summary>Put it on your phone first</summary><div><p>Then it opens like any other app, and your record stays in one place.</p>' + (/Android/i.test(navigator.userAgent) ? '<p>Tap the three dots in Chrome, then <b>Install app</b> or <b>Add to Home screen</b>.</p>' : '<p>In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>. Open it from there and carry on.</p>') + "</div></details>") +
      '<label class="f" for="nm">What should we call you? <span class="soft">(You can skip this)</span></label><input type="text" id="nm" maxlength="40" autocomplete="given-name" value="' + esc(S.name) + '"><p style="margin-top:20px"><button class="btn o wide" data-a="s1">Let\u2019s go</button></p><p class="small soft" style="margin-top:16px">Used it before on another phone? <button class="btn g s" data-a="restore" style="margin-top:8px">Bring back my record</button></p></div>';
    if (step === 1) return '<div class="start"><h1>What can you promise?</h1><p>Pick what you\u2019ll honestly do. One is plenty. You can change these any time.</p>' + promiseForm() + '<p style="margin-top:22px"><button class="btn o wide" data-a="s2">Next</button></p></div>';
    return '<div class="start"><h1>Now say it like you mean it.</h1><div class="pledge"><p>I can\u2019t fix the world. I can be nice to somebody in it. So every Friday, I\u2019ll do one random act of kindness.</p></div><button class="btn wide" data-a="pledge">I\u2019m in. Give me my badge</button></div>';
  },
  today: function () {
    var h = new Date().getHours(), fri = new Date().getDay() === 5, dark = h >= 18 || h < 5, n = S.name ? ", " + esc(S.name) : "";
    var ps = promises(), left = ps.filter(function (p) { return doneThisWeek(p[0]) < p[3]; }).length, f = doneThisWeek("friday");
    var line = fri && !f && S.on.friday ? "It\u2019s Friday. You know what that means." : !ps.length ? "No promises yet. Pick one below." : !left ? "That\u2019s the lot for this week. Good on you." : left === ps.length ? "New week. Start wherever you like." : plural(left, "promise", "promises") + " to go this week.";
    var nb = nextBadge(), plan = S.plan.map(function (t) { return IDEAS.filter(function (i) { return i[2] === t; })[0]; }).filter(Boolean);
    return '<div class="top" style="background-image:url(img/' + (dark ? "night" : "morning") + '.webp)"><div><h1>' + (h < 5 ? "Still up" : h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening") + n + '.</h1><p>' + line + '</p></div></div>' +
      (saved ? "" : '<p style="margin-bottom:20px"><b>This browser isn\u2019t letting us save.</b> Private browsing is the usual reason. Open the app in a normal window to keep your record.</p>') +
      '<p style="margin-bottom:30px"><button class="btn o wide" data-a="log" data-t="act">I did something nice</button></p>' +
      '<section><h2>Your promises</h2>' + (ps.length ? ps.map(function (p) {
        var d = Math.min(doneThisWeek(p[0]), p[3]), ok = d >= p[3];
        return '<div class="p"><div class="ring' + (ok ? " done" : "") + '" style="--v:' + (100 * d / p[3]) + '" role="img" aria-label="' + (ok ? "Done this week" : d + " of " + p[3] + " this week") + '">' + (ok ? TICK : "<span>" + d + "/" + p[3] + "</span>") + '</div><div><h3>' + esc(p[1]) + '</h3><p class="small soft">' + (ok ? "Done this week." : esc(p[2])) + '</p></div><button class="btn s' + (ok ? " g" : "") + '" data-a="log" data-t="' + (p[0] === "friday" ? "act" : p[0]) + '" aria-label="' + (ok ? "Record another: " : "Did it: ") + esc(p[1]) + '">' + (ok ? "Again" : "Did it") + "</button></div>";
      }).join("") : "") + '<p style="margin-top:14px"><button class="btn g s" data-a="edit">Change my promises</button></p></section>' +
      (plan.length ? '<section><h2>On your list</h2>' + plan.map(function (i) { return idea(i, 1); }).join("") + "</section>" : "") +
      (nb ? '<section><h2>Your next badge</h2><button class="next" data-a="badge" data-b="' + nb[0][0] + '"><img src="img/' + nb[0][0] + '.webp" alt="" width="600" height="600"><span><h3>' + nb[0][1] + '</h3><span class="small">' + nb[0][3] + ". " + nb[0][5](S) + " of " + nb[0][4] + ' so far.</span><span class="bar" style="display:block"><i style="width:' + Math.min(100, 100 * nb[1]) + '%"></i></span></span></button></section>' : '<section><h2>You\u2019ve got every badge.</h2><p>All 13. We\u2019re a bit in awe. Keep going anyway.</p></section>') +
      '<section class="show"><h2>Got a photo?</h2><p>Turn it into a card with your badge on, and show people what a bit of kindness looks like.</p><p><button class="btn" data-a="photo">Make a photo card</button></p></section>';
  },
  ideas: function () {
    if (pickI < 0) pickI = Math.floor(Math.random() * IDEAS.length);
    var i = IDEAS[pickI], F = [["all", "All"], ["street", "Strangers"], ["neighbour", "Neighbours"], ["friend", "Friends"], ["family", "Family"], ["you", "You"]];
    return '<div class="plain"><h1>Stuck for something nice to do?</h1></div><div class="pick"><b>How about this. ' + i[3] + '.</b><h2 id="pick">' + i[2] + '</h2><div class="row"><button class="btn" data-a="plan" data-i="' + pickI + '">' + (S.plan.indexOf(i[2]) > -1 ? "On your list" : "I\u2019ll do that") + '</button><button class="btn g" data-a="spin">Another one</button></div></div>' +
      '<div class="chips" role="group" aria-label="Who is it for?">' + F.map(function (f) { return '<button class="chip" data-a="filter" data-f="' + f[0] + '" aria-pressed="' + (filter === f[0]) + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      IDEAS.filter(function (x) { return filter === "all" || x[0] === filter; }).map(function (x) { return idea(x, 0); }).join("") +
      '<p class="small soft" style="margin-top:22px">Be sensible with strangers. Stay in public places, keep it light, and if somebody wants to be left alone, that\u2019s fine. Leaving them alone is kind too.</p>';
  },
  badges: function () {
    var n = Object.keys(S.won).length;
    return '<div class="plain"><h1>' + (n ? plural(n, "badge", "badges") + " earned." : "Badges are earned, not given.") + '</h1><p>' + (n ? "Tap one to share it." : "Tap one to see how to get it.") + '</p></div><div class="wall">' + B.map(function (b) {
      var w = S.won[b[0]], c = Math.min(b[5](S), b[4]);
      return '<button class="bd' + (w ? "" : " no") + '" data-a="badge" data-b="' + b[0] + '"><img src="img/' + b[0] + '.webp" alt="" width="600" height="600" loading="lazy">' + b[1] + "<small>" + (w ? "Earned" : c + " of " + b[4]) + "</small></button>"; }).join("") + "</div>";
  },
  record: function () {
    var L = S.log.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : a.id < b.id ? 1 : -1; });
    if (!L.length) return '<div class="plain"><h1>Nothing here yet.</h1><p>The first one\u2019s the hardest, and it\u2019s only saying good morning.</p></div><button class="btn o wide" data-a="log" data-t="hello">Record my first one</button>';
    var W = [], d = day(week(today())), i, m = 1; for (i = 7; i >= 0; i--) { var x = new Date(d); x.setDate(x.getDate() - 7 * i); W.push([iso(x), 0]); }
    L.forEach(function (l) { W.forEach(function (w) { if (w[0] === week(l.d)) w[1]++; }); }); W.forEach(function (w) { m = Math.max(m, w[1]); });
    var out = '<div class="plain"><div class="big">' + L.length + '</div><h1 style="margin-top:10px">nice ' + (L.length === 1 ? "thing" : "things") + ' done.</h1><p class="soft">Since ' + day(L[L.length - 1].d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + '.</p><div class="weeks" role="img" aria-label="Nice things each week for the last eight weeks: ' + W.map(function (w) { return w[1]; }).join(", ") + '">' + W.map(function (w) { return "<div>" + (w[1] || "") + '<i style="height:' + (w[1] ? 78 * w[1] / m : 0) + '%"></i></div>'; }).join("") + '</div><div class="lab small soft"><span>8 weeks ago</span><span>This week</span></div></div>', last = "";
    L.forEach(function (l) { if (l.d !== last) { out += '<p class="day">' + nice(l.d) + "</p>"; last = l.d; }
      out += '<div class="log"><div><b>' + (l.type === "own" && S.own ? esc(S.own) : T[l.type][0]) + (l.secret ? ' <span class="soft">In secret</span>' : "") + "</b>" + (l.note ? "<p>" + esc(l.note) + "</p>" : "") + '</div><button class="x" data-a="del" data-id="' + esc(l.id) + '" aria-label="Delete this">\u00d7</button></div>'; });
    return out;
  },
  more: function () {
    var app = inapp();
    return '<div class="plain"><h1>The other bits.</h1></div>' +
      (app ? "" : '<details open><summary>Put it on your phone</summary><div><p>It works like any other app once it\u2019s on your home screen, even with no signal. No app store needed.</p><button class="btn o" data-a="install"' + (deferred ? "" : " hidden") + '>Install the app</button><p><b>iPhone or iPad:</b> open this page in Safari, tap Share, then Add to Home Screen.</p><p><b>Android:</b> open it in Chrome, tap the three dots, then Install app or Add to Home screen.</p><p class="small soft">Do this first, then start your record. On an iPhone the home screen app keeps its own record, separate from Safari.</p></div></details>') +
      '<details><summary>Change my promises</summary><div><p><button class="btn g s" data-a="edit">Open my promises</button></p></div></details>' +
      '<details><summary>Remind me on Fridays</summary><div><p>Adds a reminder to your phone\u2019s calendar, every Friday at 9am.</p><p><a class="btn g s" href="friday-reminder.ics" download="friday-reminder.ics">Add the Friday reminder</a></p></div></details>' +
      '<details><summary>Keep a copy of my record</summary><div><p>Your record lives on this phone only. If you clear your browser or lose the phone, it goes. So save a copy now and again.</p><div class="row"><button class="btn g s" data-a="backup">Save a copy</button><button class="btn g s" data-a="restore">Bring back a copy</button></div></div></details>' +
      '<details><summary>Your privacy</summary><div><p>What you write here is stored on this phone and nowhere else. We can\u2019t see it. There\u2019s no account, no tracking in the app, and no list.</p><p>If you share a badge or save a copy, that\u2019s your choice, and it goes where you send it.</p><p><button class="btn g s" data-a="wipe">Delete everything</button></p></div></details>' +
      '<details><summary>If you need someone</summary><div><p>Being nice to everyone else is harder when you\u2019re struggling yourself. Please talk to somebody.</p><p><b>Samaritans:</b> <a href="tel:116123">116 123</a>, any time.<br><b>NHS 111:</b> <a href="tel:111">111</a>, then choose the mental health option.<br><b>In an emergency:</b> <a href="tel:999">999</a>.</p></div></details>' +
      '<details><summary>About this</summary><div><p>Wanted Nice People is a campaign by The Com\u2019mon People. <a href="https://the-common-people.com/wanted-nice-people">See the campaign</a> and download the badges.</p></div></details>' +
      '<p style="margin-top:26px"><a href="https://the-common-people.com/" aria-label="The Com\u2019mon People"><img src="img/logo.svg" alt="The Com\u2019mon People" width="150" height="56"></a></p>';
  }
};
function idea(i, onlist) {
  var k = IDEAS.indexOf(i), on = S.plan.indexOf(i[2]) > -1;
  return '<div class="idea"><div><b>' + i[2] + '</b><span class="small soft">' + i[3] + '</span></div>' + (onlist ? '<button class="btn s" data-a="logidea" data-i="' + k + '">Did it</button>' : '<button class="btn s' + (on ? "" : " g") + '" data-a="plan" data-i="' + k + '" aria-pressed="' + on + '">' + (on ? "On list" : "Add") + "</button>") + (onlist ? '<button class="small soft" style="background:none;border:0;padding:8px 0;text-align:left;text-decoration:underline;justify-self:start" data-a="plan" data-i="' + k + '">Take it off the list</button>' : "") + "</div>";
}
function promiseForm() {
  return '<form id="pf">' + P.map(function (p) { return '<label class="ck"><input type="checkbox" name="' + p[0] + '"' + (S.on[p[0]] ? " checked" : "") + '><span><b>' + p[1] + '</b><span class="small soft">' + p[2] + "</span></span></label>"; }).join("") +
    '<label class="f" for="ownp">Or write your own</label><input type="text" id="ownp" maxlength="90" placeholder="Visit Grandad every Sunday" value="' + esc(S.own) + '"></form>';
}
function readPromises() {
  var f = $("pf"); S.on = {}; P.forEach(function (p) { if (f.elements[p[0]].checked) S.on[p[0]] = 1; });
  S.own = $("ownp").value.trim(); if (S.own) S.on.own = 1; save();
}
function draw(keep) {
  var y = scrollY, started = !!S.pledged; $("tabs").hidden = !started;
  view.innerHTML = V[started ? tab : "start"]();
  [].forEach.call($("tabs").children, function (b) { if (b.dataset.go === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  scrollTo(0, keep ? y : 0);
}
function go(t) { toastEl.className = ""; tab = V[t] && t !== "start" ? t : "today"; try { history.replaceState(null, "", "#" + tab); } catch (e) {} draw(); view.focus({ preventScroll: true }); }

/* pop-ups */
function open(h, c) { sheet.className = c || ""; sheet.innerHTML = "<div>" + h + "</div>"; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function shut() { if (sheet.open) sheet.close(); }
var form = {};
function logSheet(type, note) {
  form = { type: type, from: note || "" };
  var opts = Object.keys(T).filter(function (t) { return t !== "own" || S.own; });
  open('<div class="hd"><h2 id="sheet-h">Go on then, what did you do?</h2><button class="x" data-a="shut" aria-label="Close">\u00d7</button></div><div class="types" role="group" aria-label="What kind of thing">' + opts.map(function (t) { return '<button type="button" class="chip" data-a="type" data-t="' + t + '" aria-pressed="' + (t === type) + '">' + (t === "own" ? esc(S.own) : T[t][0]) + "</button>"; }).join("") + '</div><label class="f" for="nt">Anything you want to remember? <span class="soft">(You can skip this)</span></label><textarea id="nt" maxlength="400" placeholder="She laughed, and told me about her dog.">' + esc(note || "") + '</textarea><label class="f" for="dt">When?</label><input type="date" id="dt" max="' + today() + '" value="' + today() + '"><label class="ck" id="sec" style="margin-top:14px"' + (T[type][1] ? "" : " hidden") + '><input type="checkbox" id="sc"><span><b>I did it in secret</b><span class="small soft">Counts towards Undercover nice person.</span></span></label><p style="margin-top:18px"><button class="btn o wide" data-a="savelog">Save it</button></p>');
}
function saveLog() {
  var d = $("dt").value || today(); if (d > today()) d = today();
  S.log.push({ id: uid(), d: d, type: form.type, note: $("nt").value.trim(), secret: $("sc").checked && T[form.type][1] ? 1 : 0 });
  if (form.from) S.plan = S.plan.filter(function (t) { return t !== form.from; });
  shut(); award(["Nice one.", "Good on you.", "That\u2019s made somebody\u2019s day.", "Lovely stuff.", "Another one in the bank."][S.log.length % 5]);
}
function award(msg) {
  var w = B.filter(function (b) { return !S.won[b[0]] && b[5](S) >= b[4]; }); w.forEach(function (b) { S.won[b[0]] = today(); });
  save(); draw(true); if (w.length) win(w); else if (msg) toast(msg);
}
function win(w) {
  var b = w[0]; open('<img src="img/' + b[0] + '.webp" alt="" width="600" height="600"><h2 id="sheet-h">' + (b[0] === "wanted-nice-people" ? "You\u2019re in." : "You\u2019ve earned it.") + '</h2><p>' + (b[0] === "wanted-nice-people" ? "That\u2019s your first badge. Twelve more to go." : "<b>" + b[1] + ".</b> " + b[3] + ". Done.") + '</p><div class="row"><button class="btn" data-a="share" data-b="' + b[0] + '">Share it</button><button class="btn g" data-a="shut">' + (w.length > 1 ? "And there\u2019s another" : "Carry on") + "</button></div>", "win");
  queue = w.slice(1);
}
var queue = [];
sheet.addEventListener("close", function () { if (queue.length) { var q = queue; queue = []; setTimeout(function () { win(q); }, 150); } });
sheet.addEventListener("click", function (e) { if (e.target === sheet) shut(); });
var tt; function toast(h, undo) { toastEl.innerHTML = h; toastEl.className = "on"; clearTimeout(tt); tt = setTimeout(function () { toastEl.className = ""; }, undo ? 6000 : 2600); }

/* the picture people share: made on the phone, 1080 square */
function pic(b) {
  var c = document.createElement("canvas"); c.width = c.height = 1080; var x = c.getContext("2d");
  function img(s) { return new Promise(function (r, j) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = j; i.src = s; }); }
  return Promise.all([img("img/" + b[0] + ".webp"), img("img/logo-on-orange.svg"), document.fonts ? document.fonts.load("800 60px Brico") : 0]).then(function (a) {
    x.fillStyle = "#FF6A00"; x.fillRect(0, 0, 1080, 1080); x.shadowColor = "rgba(23,25,28,.45)"; x.shadowBlur = 40; x.shadowOffsetY = 18; x.drawImage(a[0], 220, 56, 640, 640); x.shadowColor = "transparent";
    x.fillStyle = "#17191C"; x.textAlign = "center"; var s = 84; do { x.font = "800 " + s + "px Brico, sans-serif"; s -= 2; } while (x.measureText(b[2]).width > 980);
    x.fillText(b[2], 540, 820); x.font = "600 36px DMS, sans-serif"; x.fillText("#WantedNicePeople", 540, 882); x.drawImage(a[1], 416, 930, 248, 93);
    return new Promise(function (r) { c.toBlob(r, "image/png"); });
  });
}
function give(blob, name, text) {
  if (window.niceSave) return window.niceSave(blob, name);
  var f; try { f = new File([blob], name, { type: blob.type }); } catch (e) {}
  if (text && f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], text: text }).catch(function () {});
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000); toast("Saved. Now go and show someone.");
}
function find(id) { return B.filter(function (b) { return b[0] === id; })[0]; }

var A = {
  s1: function () { S.name = $("nm").value.trim(); step = 1; save(); draw(); },
  s2: function () { readPromises(); step = 2; draw(); },
  pledge: function () { S.pledged = today(); S.on.friday = 1; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} tab = "today"; draw(); award(); },
  log: function (b) { logSheet(b.dataset.t); },
  logidea: function (b) { var i = IDEAS[b.dataset.i]; logSheet(i[1], i[2]); },
  type: function (b) { form.type = b.dataset.t; [].forEach.call(b.parentNode.children, function (c) { c.setAttribute("aria-pressed", c === b); }); $("sec").hidden = !T[form.type][1]; },
  savelog: saveLog, shut: shut,
  plan: function (b) { var t = IDEAS[b.dataset.i][2], k = S.plan.indexOf(t); if (k > -1) S.plan.splice(k, 1); else S.plan.unshift(t); save(); draw(true); toast(k > -1 ? "Taken off your list." : "On your list. It\u2019s under This week."); },
  spin: function () { var o = pickI; while (o === pickI) pickI = Math.floor(Math.random() * IDEAS.length); draw(true); },
  filter: function (b) { filter = b.dataset.f; draw(true); },
  badge: function (e) { var b = find(e.dataset.b), w = S.won[b[0]]; open('<div class="hd"><span></span><button class="x" data-a="shut" aria-label="Close">\u00d7</button></div><img src="img/' + b[0] + '.webp" alt="" width="600" height="600"' + (w ? "" : ' style="filter:grayscale(1);opacity:.6"') + '><h2 id="sheet-h">' + b[1] + '</h2><p>' + (w ? "Earned " + day(w).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + "." : b[3] + ". You\u2019ve done " + b[5](S) + " of " + b[4] + ".") + "</p>" + (w ? '<div class="row"><button class="btn" data-a="share" data-b="' + b[0] + '">Share it</button></div>' : ""), "win"); },
  share: function (e) { var b = find(e.dataset.b); e.disabled = true; pic(b).then(function (p) { e.disabled = false; return give(p, b[0] + ".png", b[2] + " #WantedNicePeople https://the-common-people.com/wanted-nice-people"); }, function () { e.disabled = false; toast("That didn\u2019t work. Try again when you\u2019ve got signal."); }); },
  del: function (b) { var k = S.log.map(function (l) { return l.id; }).indexOf(b.dataset.id); if (k < 0) return; undo = S.log.splice(k, 1)[0]; save(); draw(true); toast('Deleted.<button data-a="undo">Undo</button>', 1); },
  undo: function () { if (undo) { S.log.push(undo); undo = null; save(); draw(true); toast("It\u2019s back."); } },
  edit: function () { open('<div class="hd"><h2 id="sheet-h">Your promises</h2><button class="x" data-a="shut" aria-label="Close">\u00d7</button></div>' + promiseForm() + '<p style="margin-top:18px"><button class="btn o wide" data-a="saveedit">Save</button></p>'); },
  saveedit: function () { readPromises(); shut(); draw(true); toast("Saved."); },
  photo: function () { open('<div class="hd"><h2 id="sheet-h">Make a photo card</h2><button class="x" data-a="shut" aria-label="Close">\u00d7</button></div><div id="nc"></div>'); var l = S.log[S.log.length - 1], won = B.filter(function (b) { return S.won[b[0]]; });
    NiceCard.mount($("nc"), { badges: won.map(function (b) { return [b[0], b[1]]; }), badge: won.length ? won[won.length - 1][0] : "", text: l && l.type !== "act" && l.type !== "own" ? T[l.type][0].replace(" (asked first)", "") : "", done: function (p, n) { give(p, n, "#WantedNicePeople https://the-common-people.com/wanted-nice-people"); } }); },
  backup: function () { give(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }), "my-nice-people-record.json"); },
  restore: function () { var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = function () { var f = i.files[0]; if (!f) return; f.text().then(function (t) { var o = JSON.parse(t); if (!o || o.v !== 1 || !Array.isArray(o.log)) throw 0; S = clean(o); if (!S.pledged) S.pledged = today(); save(); go("record"); toast("Your record\u2019s back."); }).catch(function () { toast("That file isn\u2019t one of ours. Look for my-nice-people-record.json."); }); }; i.click(); },
  wipe: function () { open('<h2 id="sheet-h">Delete everything?</h2><p style="margin-top:10px">Your promises, your record and your badges will go from this phone. There\u2019s no getting them back unless you\u2019ve saved a copy.</p><div class="row" style="margin-top:20px"><button class="btn" data-a="wipeyes">Delete it all</button><button class="btn g" data-a="shut">Keep it</button></div>'); },
  wipeyes: function () { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); step = 0; tab = "today"; shut(); draw(); },
  install: function (b) { if (deferred) { deferred.prompt(); deferred = null; b.hidden = true; } }
}, undo, deferred = null;

document.addEventListener("click", function (e) { var b = e.target.closest("[data-a],[data-go]"); if (!b) return; if (b.dataset.go) go(b.dataset.go); else if (A[b.dataset.a]) A[b.dataset.a](b); });
document.addEventListener("submit", function (e) { e.preventDefault(); });
addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; if (tab === "more" && S.pledged) draw(true); });
document.addEventListener("visibilitychange", function () { if (!document.hidden && S.pledged && !sheet.open && tab === "today") draw(true); });
if ("serviceWorker" in navigator && location.hostname.indexOf("the-common-people.com") > -1) navigator.serviceWorker.register("sw.js").catch(function () {});
var h = location.hash.slice(1); if (V[h] && h !== "start") tab = h;
draw();
})();
