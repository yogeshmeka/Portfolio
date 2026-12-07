/* Project deck. Scroll-dealt stack of case studies.
   Ported from the React + motion component by Aakash Mehra; the easing,
   the arrival curve and the transform maths are his, rewritten in plain JS. */
(function () {
  "use strict";
  var deck = document.getElementById("deck");
  if (!deck) return;
  var stage = deck.querySelector(".deck-stage");
  var cards = [].slice.call(deck.querySelectorAll(".deck-card"));
  var count = cards.length;
  if (!count) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  deck.style.height = Math.max(1, count) * 100 + "svh";

  var ENTER = 0.72;                       // share of a card's screen spent arriving
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* how far card j has arrived: 0 below the window, 1 landed */
  function arrived(j, v) {
    if (j <= 0) return 1;
    var span = Math.max(1, count - 1);
    return easeOut(clamp01((v * span - (j - 1)) / ENTER));
  }
  /* cards now lying on top of card i, counted smoothly and capped at 3 */
  function above(i, v) {
    var n = 0;
    for (var j = i + 1; j < count; j++) n += arrived(j, v);
    return Math.min(3, n);
  }

  function rawProgress() {
    var top = deck.offsetTop, h = deck.offsetHeight - window.innerHeight;
    if (h <= 0) return 0;
    return clamp01((window.scrollY - top) / h);
  }

  /* a light, critically damped spring: follows the wheel closely, never overshoots */
  var K = 380, C = 48, M = 0.35;
  var x = rawProgress(), vel = 0, last = 0, pending = false;

  function paint(v) {
    for (var i = 0; i < count; i++) {
      var a = arrived(i, v), ab = above(i, v), el = cards[i];
      if (reduce) {
        el.style.transform = "translateY(" + (a >= 0.5 ? 0 : 110) + "svh)";
        el.style.filter = "none";
        el.querySelector(".deck-dim").style.opacity = 0;
        continue;
      }
      var y = (1 - a) * 108 - ab * 5;                 // covered cards lift so their edges show
      var rot = -(1 - a) * 30 + ab * 5;
      var sc = 0.9 + 0.1 * a - ab * 0.05;
      var bl = Math.pow(1 - a, 2) * 12 + ab * 1.1;
      el.style.transform = "translateY(" + y.toFixed(2) + "svh) rotateX(" + rot.toFixed(2) +
                           "deg) scale(" + sc.toFixed(4) + ")";
      el.style.filter = bl > 0.05 ? "blur(" + bl.toFixed(2) + "px)" : "none";
      el.querySelector(".deck-dim").style.opacity = (ab * 0.15).toFixed(3);
    }
  }

  function frame(t) {
    var dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    var target = rawProgress();
    if (reduce) { x = target; paint(x); pending = false; return; }
    var acc = (-K * (x - target) - C * vel) / M;
    vel += acc * dt;
    x += vel * dt;
    paint(x);
    if (Math.abs(x - target) > 0.00015 || Math.abs(vel) > 0.00015) {
      requestAnimationFrame(frame);
    } else { x = target; paint(x); pending = false; last = 0; }
  }
  function kick() {
    if (pending) return;
    pending = true; last = 0;
    requestAnimationFrame(frame);
  }

  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", function () { x = rawProgress(); vel = 0; paint(x); }, { passive: true });
  paint(x);
})();
