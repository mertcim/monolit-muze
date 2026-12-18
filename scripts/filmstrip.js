/**
 * MONOLİT // DİJİTAL MÜZE — Zaman Koridoru (dikey kaydırma → yatay eser şeridi),
 * Mona Lisa katman anatomisi ve kaydırdıkça açılan portre yelpazesi.
 */
(function (global) {
  "use strict";

  const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // Yumuşak başlayıp yumuşak biten geçiş (0 → 1)
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // Dışarıdan erişim için: o an aktif eser ve "şu esere git" fonksiyonu
  let currentActive = 0;
  let goToFrame = function () {};

  function initFilmstrip() {
    const section = document.getElementById("filmstrip");
    const track = document.getElementById("filmstrip-track");
    const frames = Array.prototype.slice.call(document.querySelectorAll(".film-frame"));
    const sprockets = Array.prototype.slice.call(document.querySelectorAll(".sprocket-rail"));
    const fill = document.getElementById("scrubber-fill");
    const counter = document.getElementById("filmstrip-counter");
    const stepBtns = Array.prototype.slice.call(document.querySelectorAll(".scrubber-step"));
    const scrubberTrack = document.getElementById("scrubber-track");

    if (!section || !track || frames.length === 0) return;

    function update(scrollData) {
      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(1, section.offsetHeight - global.innerHeight);
      const progress = clamp(-rect.top / totalScrollable, 0, 1);

      const maxTranslate = Math.max(0, track.scrollWidth - global.innerWidth + 48);
      const tx = -progress * maxTranslate;

      // Subtle kinetic velocity skew on fast scroll
      const vel = scrollData ? clamp(scrollData.velocity * -0.055, -2.8, 2.8) : 0;
      const skewStr = reducedMotion ? "" : " skewX(" + vel.toFixed(2) + "deg)";
      track.style.transform = "translate3d(" + tx.toFixed(1) + "px, 0, 0)" + skewStr;

      // Move 35mm sprocket rails smoothly
      const sprocketOffset = -((progress * 900) % 48);
      for (let i = 0; i < sprockets.length; i++) {
        sprockets[i].style.transform = "translate3d(" + sprocketOffset.toFixed(1) + "px, 0, 0)";
      }

      if (fill) {
        fill.style.width = (progress * 100).toFixed(2) + "%";
      }

      // Aktif eser: merkezi ekranın ortasına en yakın olan kare
      const screenMid = global.innerWidth / 2;
      let activeIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < frames.length; i++) {
        const center = frames[i].offsetLeft + tx + frames[i].offsetWidth / 2;
        const dist = Math.abs(center - screenMid);
        if (dist < bestDist) {
          bestDist = dist;
          activeIdx = i;
        }
      }
      for (let i = 0; i < frames.length; i++) {
        frames[i].classList.toggle("is-active", i === activeIdx);
      }
      for (let i = 0; i < stepBtns.length; i++) {
        stepBtns[i].classList.toggle("is-active", i === activeIdx);
      }
      if (counter) {
        counter.textContent = (activeIdx + 1) + " / " + frames.length;
      }
      currentActive = activeIdx;
    }

    function jumpToRatio(ratio) {
      const top = (global.scrollY || 0) + section.getBoundingClientRect().top;
      const totalScrollable = Math.max(1, section.offsetHeight - global.innerHeight);
      const targetY = top + clamp(ratio, 0, 1) * totalScrollable;
      if (global.MonolitScroll) {
        global.MonolitScroll.scrollTo(targetY);
      } else {
        global.scrollTo({ top: targetY, behavior: "smooth" });
      }
    }

    // idx. esere git: o kareyi tam ekranın ortasına getirecek kaydırma oranını hesapla
    goToFrame = function (idx) {
      const frame = frames[clamp(idx, 0, frames.length - 1)];
      const maxTranslate = Math.max(1, track.scrollWidth - global.innerWidth + 48);
      const wantedTx = global.innerWidth / 2 - (frame.offsetLeft + frame.offsetWidth / 2);
      jumpToRatio(clamp(-wantedTx / maxTranslate, 0, 1));
    };

    for (let i = 0; i < stepBtns.length; i++) {
      (function (idx) {
        stepBtns[idx].addEventListener("click", function () {
          goToFrame(idx);
        });
      })(i);
    }

    if (scrubberTrack) {
      scrubberTrack.addEventListener("click", function (e) {
        const rect = scrubberTrack.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / Math.max(1, rect.width);
        jumpToRatio(ratio);
      });
    }

    // SmartMove-style hotspot popovers inside each filmstrip frame
    const hotspots = document.querySelectorAll(".hotspot-btn");
    for (let i = 0; i < hotspots.length; i++) {
      hotspots[i].addEventListener("click", function (e) {
        e.stopPropagation();
        const frame = this.closest(".film-frame");
        if (!frame) return;
        const pop = frame.querySelector(".hotspot-popover");
        if (!pop) return;
        const nextOpen = !pop.classList.contains("is-open");
        // Close other popovers
        const allPops = document.querySelectorAll(".hotspot-popover.is-open");
        for (let j = 0; j < allPops.length; j++) {
          allPops[j].classList.remove("is-open");
        }
        const allBtns = document.querySelectorAll(".hotspot-btn[aria-expanded='true']");
        for (let j = 0; j < allBtns.length; j++) {
          allBtns[j].setAttribute("aria-expanded", "false");
        }
        if (nextOpen) {
          pop.classList.add("is-open");
          this.setAttribute("aria-expanded", "true");
        }
      });
    }

    // Close open hotspot popovers on outside click or Escape
    function closeAllHotspots() {
      const open = document.querySelectorAll(".hotspot-popover.is-open");
      for (let j = 0; j < open.length; j++) open[j].classList.remove("is-open");
      const btns = document.querySelectorAll(".hotspot-btn[aria-expanded='true']");
      for (let j = 0; j < btns.length; j++) btns[j].setAttribute("aria-expanded", "false");
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".hotspot-popover")) closeAllHotspots();
    });
    global.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllHotspots();
    });

    if (global.MonolitScroll) {
      global.MonolitScroll.subscribe(update);
    }
    update();
  }

  function initAnatomyStage() {
    const section = document.getElementById("anatomy");
    const layers = Array.prototype.slice.call(document.querySelectorAll(".anatomy__layer"));
    const stack = document.querySelector(".anatomy__card-stack");
    const rings = Array.prototype.slice.call(document.querySelectorAll(".anatomy__ring"));
    const steps = Array.prototype.slice.call(document.querySelectorAll(".anatomy-step"));
    const hudDeg = document.getElementById("anatomy-hud-deg");
    if (!section || layers.length === 0) return;

    function update() {
      const rect = section.getBoundingClientRect();
      const span = Math.max(1, section.offsetHeight - global.innerHeight * 0.55);
      const p = clamp((-rect.top + global.innerHeight * 0.35) / span, 0, 1);

      // Katmanlar artık birbirinden kaymaz: hepsi aynı yerde durur, her yeni katman
      // kendi adımı başladığında yukarıdan aşağıya doğru bir öncekinin üstüne "sürülür".
      const stepPos = p * layers.length; // 0 → 4
      for (let i = 1; i < layers.length; i++) {
        const cover = clamp((stepPos - i + 0.25) / 0.6, 0, 1); // 0 = görünmez, 1 = tam kaplı
        layers[i].style.clipPath = "inset(0 0 " + ((1 - cover) * 100).toFixed(2) + "% 0)";
      }

      // Bütün yığın tek parça olarak hafifçe döner (3B duruş korunur)
      if (stack) {
        const rotY = -14 + p * 26;
        const rotX = 8 - p * 12;
        stack.style.transform = "rotateY(" + rotY.toFixed(1) + "deg) rotateX(" + rotX.toFixed(1) + "deg)";
      }

      if (rings[0]) rings[0].style.transform = "rotate(" + (p * 120).toFixed(1) + "deg)";
      if (rings[1]) rings[1].style.transform = "rotate(" + (-p * 180).toFixed(1) + "deg)";
      if (hudDeg) {
        hudDeg.textContent = "Katman " + Math.min(4, Math.floor(p * 4) + 1) + " / 4";
      }

      const activeIdx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      for (let i = 0; i < steps.length; i++) {
        steps[i].classList.toggle("is-active", i === activeIdx);
      }
    }

    if (global.MonolitScroll) {
      global.MonolitScroll.subscribe(update);
    }
    update();
  }

  function initRadialArc() {
    const arcStage = document.getElementById("arc-gallery-stage");
    const cards = Array.prototype.slice.call(document.querySelectorAll(".arc-card"));
    if (!arcStage || cards.length === 0) return;

    function update() {
      const rect = arcStage.getBoundingClientRect();
      // Yelpaze, sahne ekranın altından girerken açılmaya başlar ve sahnenin üstü
      // ekranın %45'ine geldiğinde tamamen açıktır; bölüme tam denk gelindiğinde hepsi açık görünür.
      const openP = (global.innerHeight * 1.0 - rect.top) / Math.max(1, global.innerHeight * 0.55);
      const fan = ease(clamp(openP, 0, 1));

      const mid = (cards.length - 1) / 2;
      const spreadX = global.innerWidth < 720 ? 58 : 138;

      for (let i = 0; i < cards.length; i++) {
        const offset = i - mid;
        const tx = offset * spreadX * fan;
        const ty = Math.pow(Math.abs(offset), 1.75) * 18 * fan;
        const rot = offset * 10.5 * fan;
        const sc = 1 - Math.abs(offset) * 0.04 * fan;
        cards[i].style.transform =
          "translate3d(" + tx.toFixed(1) + "px, " + ty.toFixed(1) + "px, 0) rotate(" + rot.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
        cards[i].style.zIndex = String(cards.length - Math.abs(Math.round(offset)));
      }
    }

    if (global.MonolitScroll) {
      global.MonolitScroll.subscribe(update);
    }
    update();
  }

  global.MonolitFilmstrip = {
    init: function () {
      initFilmstrip();
      initAnatomyStage();
      initRadialArc();
    },
    goTo: function (idx) {
      goToFrame(idx);
    },
    getActive: function () {
      return currentActive;
    }
  };
})(window);
