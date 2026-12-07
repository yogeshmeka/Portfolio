/* BM25 over my own writing. Runs entirely in the browser, no API, no server.
   Same ranking function as the lexical half of the hybrid retriever I run in production. */
(function () {
  "use strict";

  var K1 = 1.5, B = 0.75;
  var STOP = new Set(("a an and are as at be but by for from had has have how i if in into is it its of on or " +
    "that the their then there these they this to was were what when where which who why will with you your do does " +
    "did can could should would about my me his her over under more most some such no not only own same so than too very")
    .split(" "));

  /* Porter-lite: strip the common suffixes, longest first, so that automate,
     automated and automation all collapse to one stem, in queries and documents alike. */
  var SUF = ["ational","izations","ization","iveness","fulness","ousness","ability","ibility",
             "ements","ement","ments","ment","ations","ation","tions","tion","sions","sion",
             "ances","ance","ences","ence","ables","able","ibles","ible","ings","ing","ies","ied",
             "ers","er","ors","or","ives","ive","ities","ity","ous","ful","ness","ly","al","ed","es","s","e"];
  function stem(w) {
    if (w.length < 4) return w;
    for (var i = 0; i < SUF.length; i++) {
      var suf = SUF[i];
      if (w.length - suf.length >= 3 && w.slice(-suf.length) === suf) {
        var base = w.slice(0, -suf.length);
        if (/[aeiou]/.test(base)) return base.replace(/([^aeiou])\1$/, "$1");
      }
    }
    return w;
  }
  function tokens(s) {
    return (s.toLowerCase().match(/[a-z0-9][a-z0-9.+#-]*/g) || [])
      .map(function (t) { return t.replace(/^[.+#-]+|[.+#-]+$/g, ""); })
      .filter(Boolean);
  }
  function terms(s) {
    return tokens(s).filter(function (t) { return !STOP.has(t) && t.length > 1; }).map(stem);
  }

  function Index(docs) {
    this.docs = docs;
    this.N = docs.length;
    this.len = new Array(this.N);
    this.tf = new Array(this.N);
    this.df = Object.create(null);
    var total = 0;
    for (var i = 0; i < this.N; i++) {
      var ts = terms((docs[i].head || "") + " " + docs[i].text + " " + (docs[i].src || "") + " " + (docs[i].stack || "") + " " + (docs[i].tags || ""));
      var f = Object.create(null);
      for (var j = 0; j < ts.length; j++) f[ts[j]] = (f[ts[j]] || 0) + 1;
      this.tf[i] = f;
      this.len[i] = ts.length;
      total += ts.length;
      for (var t in f) this.df[t] = (this.df[t] || 0) + 1;
    }
    this.avgdl = total / this.N;
    this.vocab = Object.keys(this.df).length;
  }

  Index.prototype.idf = function (t) {
    var n = this.df[t] || 0;
    return Math.log(1 + (this.N - n + 0.5) / (n + 0.5));
  };

  Index.prototype.search = function (q) {
    var qt = terms(q), self = this;
    var seen = Object.create(null), uniq = [];
    qt.forEach(function (t) { if (!seen[t]) { seen[t] = 1; uniq.push(t); } });

    var scored = this.docs.map(function (d, i) {
      var s = 0, hits = [];
      for (var k = 0; k < uniq.length; k++) {
        var t = uniq[k], f = self.tf[i][t] || 0;
        if (!f) continue;
        var idf = self.idf(t);
        var num = f * (K1 + 1);
        var den = f + K1 * (1 - B + B * (self.len[i] / self.avgdl));
        s += idf * (num / den);
        hits.push(t);
      }
      return { doc: d, score: s, hits: hits };
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    return {
      queryTerms: uniq,
      dropped: tokens(q).filter(function (t) { return STOP.has(t) || t.length < 2; }),
      results: scored,
      max: scored.length ? scored[0].score : 0
    };
  };

  window.Retriever = { Index: Index, terms: terms, tokens: tokens, stem: stem, STOP: STOP, K1: K1, B: B };
})();
