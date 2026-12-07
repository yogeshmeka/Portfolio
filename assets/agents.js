(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Eleven stops, each pointing at something really on the page. */
  var STOPS = [
    ["#top",        "Yogesh Meka",                  "Data analyst in the Dallas-Fort Worth metroplex. Three years in industry, and an M.S. in Data Science at a 4.0."],
    ["#ask",        "A retriever you can run",      "Real BM25 over 58 passages of my own writing, scored in your browser. Type anything into it."],
    ["#approach",   "How I work",                   "Most analysis fails quietly, so I spend the effort on the parts where it does."],
    ["#case-rag",       "A retrieval assistant",        "I proposed and built it. About 30 people at my company now use it every day."],
    ["#case-multimodal",       "Multimodal retrieval",         "Text, tables and images all retrievable, merged with reciprocal rank fusion."],
    ["#case-mental",       "Mental health classifier",     "0.90 ROC-AUC against a 54.7% baseline, and a clean dose-response gradient from 11.8% to 74.1%."],
    ["#case-alz",       "The model that failed",        "89.8% accuracy collapsed to 58.4% once I removed a feature that was leaking the answer. It is on the site because it is true."],
    ["#more",       "Five more projects",           "World happiness, cycling crashes, three supervised problems, a hospital schema and a fully offline agent."],
    ["#experience", "Three roles",                  "Analytics co-lead now, Google Ads policy analytics before that, and a Citibank retail banking platform before that."],
    ["#certs",      "Two proctored exams",          "AWS Solutions Architect Associate and Oracle Java SE 8, both with credential IDs you can check."],
    ["#contact",    "Open to roles",                "Data analyst, data science and data engineering. The resume is one click away."]
  ];

  var AMBIENT = ["indexing case studies", "reading the corpus", "scoring passages",
                 "checking the limits section", "walking the timeline", "verifying credentials"];

  var layer = document.createElement("div");
  layer.className = "agents";
  layer.innerHTML = '<div class="lane" id="lane"></div>';
  document.body.appendChild(layer);
  var lane = layer.querySelector("#lane");

  var dock = document.createElement("div");
  dock.className = "dock";
  dock.innerHTML = '<button class="ambient-only" id="botToggle" type="button">Hide bots</button>' +
                   '<button class="primary" id="tourBtn" type="button">Run the tour</button>';
  document.body.appendChild(dock);

  /* ---- ambient walkers ---- */
  var bots = [];
  function makeBot(delay, speed, label) {
    var el = document.createElement("div");
    el.className = "bot";
    el.innerHTML = '<span class="body"><span class="eye"></span><span class="scan"></span>' +
                   '<span class="leg l"></span><span class="leg r"></span></span>' +
                   '<span class="tag"></span>';
    lane.appendChild(el);
    var b = { el: el, tag: el.querySelector(".tag"), x: -220 - delay, speed: speed, label: label };
    bots.push(b);
    return b;
  }

  function laneWidth() { return lane.clientWidth + 260; }

  function tick() {
    if (!running) return;
    var w = laneWidth();
    bots.forEach(function (b) {
      b.x += b.speed;
      if (b.x > w) {
        b.x = -240;
        b.label = AMBIENT[Math.floor(Math.random() * AMBIENT.length)];
        b.tag.innerHTML = "<b>agent</b> &middot; " + b.label;
      }
      b.el.style.transform = "translateX(" + b.x + "px)";
    });
    requestAnimationFrame(tick);
  }

  var running = false;
  function startAmbient() {
    if (bots.length === 0) {
      makeBot(0, 0.55, AMBIENT[0]);
      makeBot(420, 0.38, AMBIENT[2]);
      makeBot(820, 0.7, AMBIENT[4]);
      bots.forEach(function (b) { b.tag.innerHTML = "<b>agent</b> &middot; " + b.label; });
    }
    layer.hidden = false;
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function stopAmbient() { running = false; layer.hidden = true; }

  /* ---- the tour ---- */
  var card = null, idx = 0, touring = false;

  function clearCard() { if (card) { card.remove(); card = null; } }

  function showStop(i) {
    idx = i;
    var s = STOPS[i];
    var target = document.querySelector(s[0]) || document.body;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });

    clearCard();
    card = document.createElement("div");
    card.className = "tourcard";
    card.innerHTML =
      '<div class="step">Stop ' + (i + 1) + " of " + STOPS.length + "</div>" +
      "<h4>" + s[1] + "</h4><p>" + s[2] + "</p>" +
      '<div class="row">' +
        (i > 0 ? '<button type="button" data-a="prev">Back</button>' : "") +
        (i < STOPS.length - 1
          ? '<button class="go" type="button" data-a="next">Next</button>'
          : '<button class="go" type="button" data-a="end">Finish</button>') +
        '<button type="button" data-a="end">Stop tour</button>' +
      "</div>";
    document.body.appendChild(card);
    place();
    requestAnimationFrame(function () { card.classList.add("in"); });

    card.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "next") showStop(idx + 1);
      else if (a === "prev") showStop(idx - 1);
      else if (a === "end") endTour();
    });
  }

  function place() {
    if (!card) return;
    var w = card.offsetWidth || 340;
    card.style.left = Math.max(16, window.innerWidth - w - 24) + "px";
    card.style.bottom = "92px";
  }
  window.addEventListener("resize", place);

  function startTour() {
    touring = true;
    stopAmbient();
    layer.hidden = false;
    // one lead bot walks the lane during the tour
    bots.forEach(function (b, i) { b.el.style.display = i === 0 ? "" : "none"; });
    if (bots[0]) { bots[0].x = 40; bots[0].el.style.transform = "translateX(40px)"; }
    document.getElementById("tourBtn").textContent = "Stop tour";
    showStop(0);
  }
  function endTour() {
    touring = false;
    clearCard();
    bots.forEach(function (b) { b.el.style.display = ""; });
    document.getElementById("tourBtn").textContent = "Run the tour";
    startAmbient();
  }

  document.getElementById("tourBtn").addEventListener("click", function () {
    touring ? endTour() : startTour();
  });
  var hidden = false;
  document.getElementById("botToggle").addEventListener("click", function () {
    hidden = !hidden;
    this.textContent = hidden ? "Show bots" : "Hide bots";
    hidden ? stopAmbient() : startAmbient();
  });
  document.addEventListener("keydown", function (e) {
    if (!touring) return;
    if (e.key === "Escape") endTour();
    if (e.key === "ArrowRight" && idx < STOPS.length - 1) showStop(idx + 1);
    if (e.key === "ArrowLeft" && idx > 0) showStop(idx - 1);
  });

  // during the tour the lead bot paces slowly; ambient otherwise
  function tourPace() {
    if (touring && bots[0]) {
      var b = bots[0], w = laneWidth();
      b.x += 0.3; if (b.x > w) b.x = -240;
      b.tag.innerHTML = "<b>agent</b> &middot; stop " + (idx + 1) + " of " + STOPS.length;
      b.el.style.transform = "translateX(" + b.x + "px)";
    }
    requestAnimationFrame(tourPace);
  }
  requestAnimationFrame(tourPace);

  startAmbient();
})();
