/**
 * MONOLİT // DİJİTAL MÜZE — Ara Duraklar
 * Bölümlerin arasındaki .reveal alanlarında, kaydırdıkça tek bir eser açılır.
 * Her durak farklı açılır (data-reveal):
 *   full   → eser ekranın ortasından daire biçiminde büyüyüp tüm ekranı kaplar,
 *            bilgiler sol alt köşede eserin üzerine yerleşir
 *   left   → eser soldan sağa perde gibi açılır, bilgiler sağda
 *   bottom → eser aşağıdan yukarı yükselir, bilgiler yukarıda
 *   right  → eser sağdan sola açılır, bilgiler solda
 * Sadece transform / clip-path / opacity değişir; innerHTML kullanılmaz.
 */
(function (global) {
  "use strict";

  const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function ease(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function initReveal(section) {
    const mode = section.getAttribute("data-reveal") || "full";
    const media = section.querySelector(".reveal__media");
    const img = section.querySelector(".reveal__img");
    const info = section.querySelector(".reveal__info");
    if (!media || !info) return null;
    const infoItems = Array.prototype.slice.call(info.children);

    function update() {
      const rect = section.getBoundingClientRect();
      // Alan ekranın çok uzağındaysa hesap yapma
      if (rect.bottom < -50 || rect.top > global.innerHeight + 50) return;

      const scrollable = Math.max(1, section.offsetHeight - global.innerHeight);
      // Bölüm ekrana girmeye başladığı andan itibaren say: açılma sticky kısımdan önce başlar
      const p = reducedMotion ? 1 : clamp((global.innerHeight - rect.top) / (scrollable + global.innerHeight), 0, 1);
      const open = ease(clamp((p - 0.18) / 0.42, 0, 1));
      const infoP = clamp((p - 0.45) / 0.25, 0, 1);

      let clip = "none";
      let scale = 1.18 - open * 0.18;
      if (mode === "full") {
        // Daire yarıçapı: %4 → %75 (köşeleri de kapsayacak kadar)
        clip = "circle(" + (4 + open * 71).toFixed(2) + "% at 50% 50%)";
      } else if (mode === "left") {
        clip = "inset(0 " + ((1 - open) * 100).toFixed(2) + "% 0 0)";
      } else if (mode === "right") {
        clip = "inset(0 0 0 " + ((1 - open) * 100).toFixed(2) + "%)";
      } else if (mode === "bottom") {
        clip = "inset(" + ((1 - open) * 100).toFixed(2) + "% 0 0 0)";
        scale = 1.1 - open * 0.1;
      }
      media.style.clipPath = clip;
      if (img) {
        const drift = mode === "bottom" ? "translateY(" + ((1 - open) * 8).toFixed(2) + "%) " : "";
        img.style.transform = drift + "scale(" + scale.toFixed(3) + ")";
      }

      // Bilgiler sırayla belirir; yön, eserin geldiği yönün tersinden
      let dx = 0;
      let dy = 0;
      if (mode === "left") dx = 40;
      else if (mode === "right") dx = -40;
      else if (mode === "bottom") dy = -30;
      else dy = 30;
      for (let i = 0; i < infoItems.length; i++) {
        const t = ease(clamp(infoP * 1.6 - i * 0.12, 0, 1));
        infoItems[i].style.opacity = t.toFixed(3);
        infoItems[i].style.transform =
          "translate(" + (dx * (1 - t)).toFixed(1) + "px," + (dy * (1 - t)).toFixed(1) + "px)";
      }
      section.classList.toggle("is-revealed", infoP > 0.6);
    }

    return update;
  }

  function init() {
    const updaters = [];
    const sections = document.querySelectorAll(".reveal");
    for (let i = 0; i < sections.length; i++) {
      const fn = initReveal(sections[i]);
      if (fn) updaters.push(fn);
    }
    if (!updaters.length) return;

    function updateAll() {
      for (let i = 0; i < updaters.length; i++) updaters[i]();
    }
    if (global.MonolitScroll) global.MonolitScroll.subscribe(updateAll);
    global.addEventListener("resize", updateAll, { passive: true });
    updateAll();
  }

  global.MonolitReveals = { init: init };
})(window);
