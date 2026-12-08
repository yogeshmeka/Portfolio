/* The compact menu, for widths where the inline nav does not fit. */
(function () {
  "use strict";
  var btn = document.getElementById("menubtn");
  var panel = document.getElementById("menupanel");
  if (!btn || !panel) return;

  function setOpen(open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
    panel.hidden = !open;
  }

  btn.addEventListener("click", function () {
    setOpen(panel.hidden);
  });

  /* a link closes it, so the page is not left covered */
  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); }
  });

  /* tapping the page behind it closes it */
  document.addEventListener("click", function (e) {
    if (panel.hidden) return;
    if (!panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });

  /* widening past the breakpoint hands navigation back to the inline nav */
  addEventListener("resize", function () {
    if (innerWidth > 860 && !panel.hidden) setOpen(false);
  }, { passive: true });
})();
