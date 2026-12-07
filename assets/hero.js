(function () {
  "use strict";
  /* rotating greeting */
  var WORDS = ["Hello", "नमस्ते", "你好", "Hola", "Ciao"];
  var host = document.getElementById("greet");
  if (host) {
    WORDS.forEach(function (w) {
      var s = document.createElement("span");
      s.className = "sizer"; s.textContent = w; host.appendChild(s);
    });
    var live = document.createElement("span");
    live.className = "live"; live.textContent = WORDS[0];
    host.appendChild(live);

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && WORDS.length > 1) {
      var i = 0;
      setInterval(function () {
        live.classList.add("out");
        setTimeout(function () {
          i = (i + 1) % WORDS.length;
          live.textContent = WORDS[i];
          live.classList.remove("out");
          live.classList.add("in");
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { live.classList.remove("in"); });
          });
        }, 500);
      }, 2600);
    }
  }

  /* the badge is desktop only, so three.js is fetched only when it will be seen */
  var mount = document.getElementById("lanyard");
  if (!mount) return;
  var loaded = false;
  function maybeLoad() {
    if (loaded || innerWidth <= 1100) return;
    loaded = true;
    var s = document.createElement("script");
    s.type = "module"; s.src = "assets/lanyard.js";
    document.body.appendChild(s);
    var hint = document.createElement("div");
    hint.className = "lanyard-hint"; hint.textContent = "drag the badge";
    mount.appendChild(hint);
  }
  if ("requestIdleCallback" in window) requestIdleCallback(maybeLoad, { timeout: 1800 });
  else setTimeout(maybeLoad, 700);
  addEventListener("resize", maybeLoad);
})();
