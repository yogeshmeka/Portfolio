(function () {
  "use strict";
  var root = document.getElementById("console");
  if (!root || !window.Retriever) return;

  var qEl = document.getElementById("q"), form = document.getElementById("askform"),
      idxEl = document.getElementById("idxstat"), out = document.getElementById("hits"),
      ro = document.getElementById("readout"), verd = document.getElementById("verdict");
  var S = {}; ["tok","ret","rank","crit"].forEach(function (k) { S[k] = document.getElementById("s-" + k); });
  var ix = null, busy = false;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GAP = reduce ? 0 : 260;

  function esc(s){return s.replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function set(el, cls){ el.className = "stage" + (cls ? " " + cls : ""); }
  function say(el, main, sub){
    el.querySelector(".st").innerHTML = main;
    var s = el.querySelector(".sub"); if (s) s.innerHTML = sub || "";
  }
  function reset(){
    ["tok","ret","rank","crit"].forEach(function(k){ set(S[k]); say(S[k], "waiting", ""); });
    verd.hidden = true; out.innerHTML = ""; ro.hidden = true;
  }

  function highlight(text, stems){
    if (!stems.length) return esc(text);
    return esc(text).replace(/[A-Za-z0-9][A-Za-z0-9'+#-]*/g, function(w){
      return stems.indexOf(window.Retriever.stem(w.toLowerCase())) > -1 ? "<mark>" + w + "</mark>" : w;
    });
  }

  /* Stage 3 is a real rerank: featured case studies and lived experience are
     promoted over incidental passages, and we report how far things moved. */
  function rerank(scored){
    var out = scored.map(function (x, i) {
      var boost = 1;
      if (x.doc.featured) boost *= 1.18;
      if (x.doc.kind === "experience") boost *= 1.12;
      if (/limit|what this is not|context/i.test(x.doc.head)) boost *= 1.06;
      return { ref: x, was: i, score: x.score * boost };
    });
    out.sort(function (a, b) { return b.score - a.score; });
    var moved = 0;
    out.forEach(function (x, i) { if (x.was !== i) moved++; });
    return { list: out, moved: moved };
  }

  async function run(q){
    if (busy) return; busy = true; reset();

    // 1. Tokenizer
    set(S.tok, "run"); await sleep(GAP);
    var r = ix.search(q);
    say(S.tok, r.queryTerms.length + (r.queryTerms.length === 1 ? " term kept" : " terms kept"),
        r.dropped.length + (r.dropped.length === 1 ? " stopword dropped" : " stopwords dropped"));
    var kept = r.queryTerms.map(function(t){return '<span class="tk">'+esc(t)+"</span>";}).join("");
    var drop = r.dropped.map(function(t){return '<span class="tk off">'+esc(t)+"</span>";}).join("");
    set(S.tok, "done");

    // 2. Retriever
    set(S.ret, "run"); await sleep(GAP);
    var t0 = performance.now();
    var nonzero = r.results.filter(function(x){ return x.score > 0; });
    var ms = performance.now() - t0;
    var spark = r.results.slice(0, 22).map(function(x){
      var h = r.max ? Math.round((x.score / r.max) * 100) : 0;
      return '<i class="'+(h?"on":"")+'" style="height:'+Math.max(h?2:1,h*0.16)+'px"></i>';
    }).join("");
    say(S.ret, ix.N + " passages scored", nonzero.length + (nonzero.length === 1 ? " with a non-zero score" : " with a non-zero score") +
        '<span class="spark">' + spark + "</span>");
    set(S.ret, "done");

    // 3. Reranker
    set(S.rank, "run"); await sleep(GAP);
    var rr = rerank(nonzero);
    say(S.rank, rr.moved + (rr.moved === 1 ? " position changed" : " positions changed"),
        "featured work and real roles promoted");
    set(S.rank, "done");

    // 4. Critic
    set(S.crit, "run"); await sleep(GAP);
    var top = rr.list.slice(0, 5);
    var best = top.length ? top[0].score : 0;
    var ok = best >= 3;
    say(S.crit, ok ? "confident" : (best > 0 ? "weak match" : "no match"),
        "top score " + best.toFixed(2) + (ok ? ", above threshold 3.00" : ", below threshold 3.00"));
    set(S.crit, "done");

    ro.innerHTML =
      '<div><dt>Query terms, after stopwords and stemming</dt><dd>' + (kept || "&mdash;") + " " + drop + "</dd></div>" +
      "<div><dt>Passages scored</dt><dd>" + ix.N + " in " + ms.toFixed(1) + " ms</dd></div>" +
      "<div><dt>Top score after rerank</dt><dd>" + best.toFixed(2) + "</dd></div>";
    ro.hidden = false;

    verd.hidden = false;
    if (!top.length) {
      verd.className = "verdict weak";
      verd.innerHTML = "<b>The critic stopped this one.</b> Nothing scored above zero, so there is nothing " +
        "worth showing you. BM25 ranks on words that are actually present, which is the honest limit of lexical " +
        "search, and why the production system pairs it with vector embeddings. This page runs the lexical half only.";
      return;
    }
    verd.className = "verdict " + (ok ? "good" : "weak");
    verd.innerHTML = ok
      ? "<b>Passed.</b> Top passage scored " + best.toFixed(2) + ", so the pipeline is returning it as a real answer."
      : "<b>Returned with a caveat.</b> Top score is only " + best.toFixed(2) +
        ", so these are the closest passages rather than a confident answer. A vector retriever would do better on this phrasing.";

    out.innerHTML = top.map(function(x){
      var d = x.ref.doc, pct = Math.max(4, (x.score / top[0].score) * 100);
      return '<li class="hit"><span class="sc">' + x.score.toFixed(2) + "</span>" +
        '<span class="bd"><span class="src">' +
          (d.href ? '<a href="'+d.href+'">'+esc(d.src)+"</a>" : esc(d.src)) +
          ' <span class="sect">&rsaquo; '+esc(d.head)+"</span></span>" +
        '<span class="txt">' + highlight(d.text.slice(0,230) + (d.text.length>230?"…":""), x.ref.hits) + "</span></span>" +
        '<span class="bar"><i data-w="'+pct.toFixed(1)+'"></i></span></li>';
    }).join("");
    out.querySelectorAll(".bar i").forEach(function(b,i){
      if (reduce) { b.style.width = b.dataset.w + "%"; return; }
      setTimeout(function(){ b.style.width = b.dataset.w + "%"; }, 60 + i*80);
    });
    busy = false;
  }

  function boot(docs){
    var t0 = performance.now();
    ix = new window.Retriever.Index(docs);
    var ms = performance.now() - t0;
    idxEl.innerHTML = '<span class="dot"></span>' + ix.N + " passages, " + ix.vocab + " terms, indexed in " + ms.toFixed(0) + " ms";
    form.addEventListener("submit", function(e){ e.preventDefault(); if (qEl.value.trim()) run(qEl.value.trim()); });
    root.querySelectorAll(".try").forEach(function(b){
      b.addEventListener("click", function(){ qEl.value = b.textContent; run(b.textContent); });
    });
    run("hybrid retrieval and target leakage");
  }

  fetch("assets/corpus.json").then(function(r){return r.json();}).then(boot).catch(function(){
    idxEl.textContent = "index unavailable";
    out.innerHTML = '<li class="none">The index could not load, so the console is offline. The written case studies below are unaffected.</li>';
  });
})();
