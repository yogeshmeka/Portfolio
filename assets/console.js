(function () {
  "use strict";
  var root = document.getElementById("console");
  if (!root || !window.Retriever) return;

  var qEl = document.getElementById("q"),
      form = document.getElementById("askform"),
      idxEl = document.getElementById("idxstat"),
      out = document.getElementById("hits"),
      ro = document.getElementById("readout");
  var ix = null, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) { return s.replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function highlight(text, stems) {
    if (!stems.length) return esc(text);
    return esc(text).replace(/[A-Za-z0-9][A-Za-z0-9'+#-]*/g, function (w) {
      return stems.indexOf(window.Retriever.stem(w.toLowerCase())) > -1 ? "<mark>" + w + "</mark>" : w;
    });
  }

  function render(q) {
    var t0 = performance.now();
    var r = ix.search(q);
    var ms = performance.now() - t0;
    var top = r.results.filter(function (x) { return x.score > 0; }).slice(0, 5);

    var kept = r.queryTerms.map(function (t) { return '<span class="tk">' + esc(t) + "</span>"; }).join("");
    var drop = r.dropped.map(function (t) { return '<span class="tk off">' + esc(t) + "</span>"; }).join("");
    ro.innerHTML =
      '<div><dt>Query terms, after stopwords and stemming</dt><dd>' + (kept || "&mdash;") + " " + drop + "</dd></div>" +
      "<div><dt>Passages scored</dt><dd>" + ix.N + " in " + ms.toFixed(1) + " ms</dd></div>" +
      "<div><dt>Top BM25 score</dt><dd>" + (top.length ? top[0].score.toFixed(2) : "0.00") + "</dd></div>";
    ro.hidden = false;

    if (!top.length) {
      out.innerHTML = '<li class="none">Nothing matched. BM25 ranks on the words that are actually there, ' +
        'so a question using none of my vocabulary scores zero across all ' + ix.N + ' passages. ' +
        '<b>That is the honest limitation of lexical search</b>, and it is why the production system pairs it ' +
        "with vector embeddings that catch paraphrases. This page runs the lexical half only.</li>";
      return;
    }

    out.innerHTML = top.map(function (x) {
      var d = x.doc, pct = Math.max(4, (x.score / r.max) * 100);
      return '<li class="hit">' +
        '<span class="sc">' + x.score.toFixed(2) + "</span>" +
        '<span class="bd"><span class="src">' +
          (d.href ? '<a href="' + d.href + '">' + esc(d.src) + "</a>" : esc(d.src)) +
          ' <span class="sect">&rsaquo; ' + esc(d.head) + "</span></span>" +
        '<span class="txt">' + highlight(d.text.slice(0, 230) + (d.text.length > 230 ? "…" : ""), x.hits) + "</span></span>" +
        '<span class="bar"><i data-w="' + pct.toFixed(1) + '"></i></span></li>';
    }).join("");

    var bars = out.querySelectorAll(".bar i");
    bars.forEach(function (b, i) {
      if (reduce) { b.style.width = b.dataset.w + "%"; return; }
      setTimeout(function () { b.style.width = b.dataset.w + "%"; }, 60 + i * 80);
    });
  }

  function boot(docs) {
    var t0 = performance.now();
    ix = new window.Retriever.Index(docs);
    var ms = performance.now() - t0;
    idxEl.innerHTML = '<span class="dot"></span>' + ix.N + " passages, " + ix.vocab +
      " terms, indexed in " + ms.toFixed(0) + " ms";
    form.addEventListener("submit", function (e) { e.preventDefault(); if (qEl.value.trim()) render(qEl.value.trim()); });
    root.querySelectorAll(".try").forEach(function (b) {
      b.addEventListener("click", function () { qEl.value = b.textContent; render(b.textContent); });
    });
    render("hybrid retrieval and target leakage");
  }

  fetch("assets/corpus.json").then(function (r) { return r.json(); }).then(boot).catch(function () {
    idxEl.textContent = "index unavailable";
    out.innerHTML = '<li class="none">The index could not load, so the console is offline. The written case studies below are unaffected.</li>';
  });
})();
