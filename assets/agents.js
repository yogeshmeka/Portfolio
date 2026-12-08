/* Scout. One robot that walks the full length of the page.
   Its horizontal position maps to scroll progress, so it doubles as a
   progress read-out: hero at the far left, contact at the far right. It
   flips on crossing into a new section and names the section it reached.
   Clicking it jumps to the next section. */
(function () {
  "use strict";

  var SECTIONS = [
    ["top",        "Yogesh Meka"],
    ["ask",        "a retriever you can run"],
    ["approach",   "how I work"],
    ["work",       "selected work"],
    ["more",       "five more, in brief"],
    ["experience", "three roles"],
    ["certs",      "two proctored exams"],
    ["about",      "skills and education"],
    ["contact",    "open to roles"]
  ].filter(function (s) { return document.getElementById(s[0]); });
  if (SECTIONS.length < 2) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var layer = document.createElement("div");
  layer.className = "scout";
  layer.innerHTML =
    '<div class="scout-rail">' +
      '<div class="scout-tag" id="scoutTag"></div>' +
      '<div class="bot idle" id="bot" role="button" tabindex="0" aria-label="Scroll to the next section">' +
        '<span class="shadow"></span>' +
        '<span class="bulb"></span><span class="ant"></span>' +
        '<span class="arm l"></span><span class="arm r"></span>' +
        '<span class="leg l"></span><span class="leg r"></span>' +
        '<span class="shell"></span>' +
        '<span class="face"><span class="eye l"></span><span class="eye r"></span>' +
        '<span class="blink"></span></span>' +
      '</div>' +
    '</div>';
  document.body.appendChild(layer);

  var rail = layer.querySelector(".scout-rail");
  var bot  = layer.querySelector("#bot");
  var tag  = layer.querySelector("#scoutTag");

  /* ---- which section is in view ---- */
  function currentIndex() {
    var mark = window.scrollY + window.innerHeight * 0.45, found = 0;
    for (var i = 0; i < SECTIONS.length; i++) {
      var el = document.getElementById(SECTIONS[i][0]);
      if (el && el.getBoundingClientRect().top + window.scrollY <= mark) found = i;
    }
    return found;
  }

  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / h));
  }

  /* ---- walk ---- */
  var x = 0, idx = -1, stopTimer = 0, flipping = false;

  function place() {
    var w = rail.clientWidth;
    var pad = 36;                                   // keep the robot fully on screen
    x = pad + progress() * Math.max(0, w - pad * 2);
    if (!flipping) bot.style.transform = "translateX(-50%)";
    bot.style.left = x.toFixed(1) + "px";
    // the tag is wider than the robot, so clamp it to the rail independently
    var half = tag.offsetWidth / 2 || 60;
    tag.style.left = Math.min(Math.max(x, half + 4), w - half - 4).toFixed(1) + "px";
  }

  function announce(i) {
    tag.innerHTML = "<b>scout</b> " + SECTIONS[i][1];
    tag.classList.add("show");
    place();
    clearTimeout(announce.t);
    announce.t = setTimeout(function () { tag.classList.remove("show"); }, 2600);
  }

  function flip() {
    if (reduce || flipping) return;
    flipping = true;
    bot.classList.add("flip");
    setTimeout(function () {
      bot.classList.remove("flip");
      bot.style.transform = "translateX(-50%)";
      flipping = false;
    }, 720);
  }

  function onScroll() {
    bot.classList.remove("idle");
    place();
    var i = currentIndex();
    if (i !== idx) { idx = i; announce(i); flip(); }
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { bot.classList.add("idle"); }, 220);
  }

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", place, { passive: true });

  /* ---- clicking it moves you on ---- */
  function next() {
    var i = Math.min(SECTIONS.length - 1, currentIndex() + 1);
    var el = document.getElementById(SECTIONS[i][0]);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  bot.addEventListener("click", next);
  bot.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); }
  });

  place();
  idx = currentIndex();
  setTimeout(function () { announce(idx); }, 1200);
})();
