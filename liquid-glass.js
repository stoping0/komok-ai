/* ============================================================
   komok.ai — Liquid Glass (iOS 26) + выбор платформы.
   Рефракция: SVG feDisplacementMap по SDF-карте скруглённого
   прямоугольника (128 = «не сдвигать», изгиб только у кромки,
   безель 30px, scale 72). Карты смещений кэшируются по размеру,
   поэтому повторное применение почти бесплатно.
   Работает только в Chromium: backdrop-filter с url()
   игнорируется в WebKit (bug 245510), а все браузеры на
   iOS — WebKit. Там остаются слои 1–3 (блюр 18px, тинт, блик,
   кромка) — они и несут эффект на iOS.
   Блик следует за указателем на всех платформах, включая iOS:
   liquid-glass.js ставит --lg-x/--lg-y на элемент под пальцем.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Платформа ---------- */
  var PLATFORM_KEY = "komok_platform";
  // Базовый путь задаёт inline-скрипт в index.html: "/" на Netlify,
  // "/komok-ai/" на GitHub Pages.
  function basePath() { return window.__KOMOK_BASE__ || "/"; }
  function getPlatform() {
    try { return localStorage.getItem(PLATFORM_KEY) || "web"; } catch (e) { return "web"; }
  }
  function isIosPath() {
    var base = basePath();
    return location.pathname === base + "ios" || location.pathname === base + "ios/";
  }
  function applyIosClass() {
    if (isIosPath()) {
      document.documentElement.classList.add("ios");
      document.body.classList.add("ios");
    }
  }
  window.komokPlatform = {
    get: getPlatform,
    isIos: function () { return getPlatform() === "ios" || isIosPath(); },
    set: function (platform) {
      try { localStorage.setItem(PLATFORM_KEY, platform); } catch (e) {}
      // Выбранная платформа запоминается: iOS всегда живёт на <base>ios.
      if (platform === "ios" && !isIosPath()) location.assign(basePath() + "ios");
      else if (platform !== "ios" && isIosPath()) location.assign(basePath());
      else applyIosClass();
    },
  };
  applyIosClass();

  /* ---------- Блик следует за указателем (все браузеры, включая iOS) ---------- */
  var reducedMotion = false;
  try { reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var rafPending = false;
  var lastEvent = null;
  function applySpecular(event) {
    rafPending = false;
    if (!event) return;
    var el = event.target && event.target.closest
      ? event.target.closest("[data-lg], .popover, .agent-modal")
      : null;
    if (!el) return;
    var rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    var y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty("--lg-x", x.toFixed(1) + "%");
    el.style.setProperty("--lg-y", y.toFixed(1) + "%");
  }
  if (!reducedMotion) {
    document.addEventListener("pointermove", function (event) {
      lastEvent = event;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(function () { applySpecular(lastEvent); });
    }, { passive: true });
  }

  /* ---------- Рефракция (только Chromium) ---------- */
  var isChromium = false;
  try {
    isChromium = (navigator.userAgentData && navigator.userAgentData.brands || [])
      .some(function (b) { return b.brand === "Chromium"; });
  } catch (e) { isChromium = false; }
  if (!isChromium) return; // Safari / iOS: слои 1–3 без рефракции.

  var svgNS = "http://www.w3.org/2000/svg";
  var defsSvg = document.querySelector("svg.filters");
  var filterCounter = 0;
  var mapCache = {};

  // SDF-карта смещений для скруглённого прямоугольника w×h, радиус r, безель в px.
  function makeDisplacementMap(w, h, r, bezel) {
    var key = w + "x" + h + "r" + r + "b" + bezel;
    if (mapCache[key]) return mapCache[key];
    var canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext("2d");
    var img = ctx.createImageData(w, h);
    function sdf(x, y) {
      var qx = Math.abs(x - w / 2) - (w / 2 - r);
      var qy = Math.abs(y - h / 2) - (h / 2 - r);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var inset = -sdf(x, y);
        var dx = 0, dy = 0;
        if (inset > 0 && inset < bezel) {
          var nx = sdf(x + 1, y) - sdf(x - 1, y);
          var ny = sdf(x, y + 1) - sdf(x, y - 1);
          var len = Math.hypot(nx, ny) || 1;
          var t = 1 - inset / bezel, strength = t * t; // квадратичный спад к центру
          dx = (-nx / len) * strength;
          dy = (-ny / len) * strength;
        }
        var i = (y * w + x) * 4;
        img.data[i] = 128 + dx * 127;
        img.data[i + 1] = 128 + dy * 127;
        img.data[i + 2] = 128;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    var url = canvas.toDataURL();
    if (Object.keys(mapCache).length > 24) mapCache = {};
    mapCache[key] = url;
    return url;
  }

  function refractElement(el) {
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;
    var scale = Math.min(1, 480 / Math.max(rect.width, rect.height));
    var w = Math.max(8, Math.round(rect.width * scale));
    var h = Math.max(8, Math.round(rect.height * scale));
    var radius = Math.min(h / 2, 36);
    var id = "lg-refract-" + (++filterCounter);

    var filter = document.createElementNS(svgNS, "filter");
    filter.setAttribute("id", id);
    filter.setAttribute("x", "0%"); filter.setAttribute("y", "0%");
    filter.setAttribute("width", "100%"); filter.setAttribute("height", "100%");
    filter.setAttribute("color-interpolation-filters", "sRGB");

    var feImage = document.createElementNS(svgNS, "feImage");
    feImage.setAttribute("x", "0"); feImage.setAttribute("y", "0");
    feImage.setAttribute("width", w); feImage.setAttribute("height", h);
    feImage.setAttribute("preserveAspectRatio", "none");
    feImage.setAttribute("result", "map");
    feImage.setAttribute("href", makeDisplacementMap(w, h, radius, 30));

    var feDisp = document.createElementNS(svgNS, "feDisplacementMap");
    feDisp.setAttribute("in", "SourceGraphic");
    feDisp.setAttribute("in2", "map");
    feDisp.setAttribute("scale", "72");
    feDisp.setAttribute("xChannelSelector", "R");
    feDisp.setAttribute("yChannelSelector", "G");

    filter.appendChild(feImage);
    filter.appendChild(feDisp);
    if (defsSvg) defsSvg.appendChild(filter);

    // Рефракции нужна чёткость: блюр падает до 1px, saturate остаётся 180%.
    var value = "url(#" + id + ") blur(1px) saturate(180%) brightness(1.04)";
    el.style.backdropFilter = value;
    el.style.webkitBackdropFilter = value;
    el.classList.add("is-refracting");
  }

  // Стекло — не только [data-lg]: поповеры и модалка тоже стеклянные.
  var GLASS_SELECTOR = "[data-lg]:not(.is-refracting), .popover:not(.is-refracting), .agent-modal:not(.is-refracting)";
  var timer = null;
  function applyRefraction() {
    if (!document.body.classList.contains("ios") && !document.documentElement.classList.contains("ios")) return;
    document.querySelectorAll(GLASS_SELECTOR).forEach(refractElement);
  }
  function scheduleRefraction() {
    clearTimeout(timer);
    timer = setTimeout(applyRefraction, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyRefraction);
  } else {
    applyRefraction();
  }
  window.addEventListener("load", applyRefraction);
  window.addEventListener("resize", scheduleRefraction);
  // Поповеры и модалка открываются динамически — рефракция нужна и им.
  if ("MutationObserver" in window) {
    var observer = new MutationObserver(function () { scheduleRefraction(); });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true, childList: true });
  }
  if ("ResizeObserver" in window) {
    var resizeObserver = new ResizeObserver(function () { scheduleRefraction(); });
    document.querySelectorAll("[data-lg], .popover, .agent-modal").forEach(function (el) { resizeObserver.observe(el); });
  }
})();
