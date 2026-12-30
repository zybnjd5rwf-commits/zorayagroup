/* ZORAYA GROUP — small, dependency-free site enhancements. */
(function () {
  "use strict";

  var header = document.querySelector(".site-header") || document.querySelector("body > header");
  var nav = header && header.querySelector("nav");
  if (!header || !nav) return;

  if (!nav.id) nav.id = "primary-nav";
  header.classList.add("nav-ready");

  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.setAttribute("aria-controls", nav.id);
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open navigation menu");
  toggle.innerHTML = '<span class="nav-toggle-label">Menu</span><span class="nav-toggle-bars" aria-hidden="true"><i></i><i></i></span>';
  header.insertBefore(toggle, nav);

  function setOpen(open) {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    toggle.querySelector(".nav-toggle-label").textContent = open ? "Close" : "Menu";
  }

  toggle.addEventListener("click", function () {
    setOpen(!header.classList.contains("nav-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("nav-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  var desktop = window.matchMedia("(min-width: 1021px)");
  function handleBreakpoint(event) {
    if (event.matches) setOpen(false);
  }
  if (desktop.addEventListener) desktop.addEventListener("change", handleBreakpoint);
  else if (desktop.addListener) desktop.addListener(handleBreakpoint);
})();

/* Metricool web analytics */
(function () {
  var script = document.createElement("script");
  script.src = "https://tracker.metricool.com/resources/be.js";
  script.onload = function () {
    if (window.beTracker) window.beTracker.t({ hash: "a482221d24828aa47d3b994bd7c215af" });
  };
  document.head.appendChild(script);
})();
