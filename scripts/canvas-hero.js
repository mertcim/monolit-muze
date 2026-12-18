/**
 * MONOLİT // DİJİTAL MÜZE — Açılış sahnesi
 * Siyah zemin üzerinde kendini çizen altın oran geometrisi (Rönesans ressamlarının
 * kompozisyon kurgusuna bir selam) ve ortada bir çerçeve. Kaydırdıkça geometri
 * büyüyüp söner, çerçeve ekranı kaplayarak arkasındaki tabloyu açar.
 * Sürekli animasyon yoktur: sadece açılışta ve kaydırma/yeniden boyutlandırmada çizilir.
 */
(function (global) {
  "use strict";

  const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHI = 1.618033988749895;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // Yumuşak giriş-çıkış eğrisi
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    const heroSection = document.getElementById("hero");
    const heroPhoto = document.getElementById("hero-backdrop-photo");
    const frameEl = document.querySelector(".hero__frame");
    const titleEl = document.querySelector(".hero__title");
    const captionEl = document.querySelector(".hero__caption");
    const revealInfo = document.getElementById("hero-reveal-info");
    const revealItems = revealInfo ? Array.prototype.slice.call(revealInfo.children) : [];
    const shadeEl = document.querySelector(".hero__shade");
    if (!canvas || !heroSection) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    let w = 0;
    let h = 0;
    let dpr = 1;
    let intro = reducedMotion ? 1 : 0; // 0 → 1: çizgilerin çizilme ilerlemesi
    let introStart = 0;
    let scrollP = 0;
    let frameRect = { x: 0, y: 0, w: 0, h: 0 };
    let pending = false;

    function resize() {
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || global.innerWidth;
      h = canvas.clientHeight || global.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureFrame();
    }

    // Çerçevenin kaydırmadan bağımsız (dönüşümsüz) ölçüsü
    function measureFrame() {
      if (!frameEl) {
        const fw = Math.min(w * 0.3, h * 0.42);
        frameRect = { x: (w - fw) / 2, y: (h - fw * 1.36) / 2, w: fw, h: fw * 1.36 };
        return;
      }
      frameRect = {
        x: frameEl.offsetLeft,
        y: frameEl.offsetTop,
        w: frameEl.offsetWidth,
        h: frameEl.offsetHeight
      };
    }

    // k (0–1) oranında çizilmiş bir doğru parçası
    function seg(x1, y1, x2, y2, k) {
      if (k <= 0) return;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k);
      ctx.stroke();
    }

    function rect(x, y, rw, rh, k) {
      // Dört kenar sırayla çizilir
      const parts = [[x, y, x + rw, y], [x + rw, y, x + rw, y + rh], [x + rw, y + rh, x, y + rh], [x, y + rh, x, y]];
      for (let i = 0; i < 4; i++) {
        seg(parts[i][0], parts[i][1], parts[i][2], parts[i][3], clamp(k * 4 - i, 0, 1));
      }
    }

    function arc(cx, cy, r, k) {
      if (k <= 0) return;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
      ctx.stroke();
    }

    // Altın dikdörtgeni kare + küçük altın dikdörtgen olarak tekrar tekrar böler
    function goldenSubdivide(x, y, rw, rh, dir, depth, k) {
      if (depth <= 0 || rw < 4 || rh < 4) return;
      rect(x, y, rw, rh, k);
      const kNext = clamp(k * 1.15 - 0.08, 0, 1);
      if (rw >= rh) {
        const sq = rh;
        if (dir === 0) goldenSubdivide(x + sq, y, rw - sq, rh, 1, depth - 1, kNext);
        else goldenSubdivide(x, y, rw - sq, rh, 3, depth - 1, kNext);
      } else {
        const sq = rw;
        if (dir === 1) goldenSubdivide(x, y + sq, rw, rh - sq, 2, depth - 1, kNext);
        else goldenSubdivide(x, y, rw, rh - sq, 0, depth - 1, kNext);
      }
    }

    function render() {
      pending = false;
      ctx.fillStyle = "#17201b"; // galeri duvarı (tokens.css --bg)
      ctx.fillRect(0, 0, w, h);

      const f = frameRect;
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;

      // Kaydırdıkça geometri merkeze doğru büyür ve söner
      const zoom = 1 + ease(clamp(scrollP / 0.8, 0, 1)) * 1.4;
      const fade = clamp(1 - scrollP * 1.6, 0, 1);
      if (fade <= 0) return;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);
      ctx.translate(-cx, -cy);
      ctx.lineWidth = 1 / zoom;

      const k1 = ease(clamp(intro / 0.55, 0, 1));
      const k2 = ease(clamp((intro - 0.2) / 0.55, 0, 1));
      const k3 = ease(clamp((intro - 0.4) / 0.6, 0, 1));

      // 1) Dikey ve yatay ana eksenler
      // Çizgiler duvara pirinçle çizilmiş gibi (194,163,107 = --gold)
      ctx.strokeStyle = "rgba(194,163,107," + (0.16 * fade).toFixed(3) + ")";
      seg(cx, 0, cx, h, k1);
      seg(f.x, 0, f.x, h, k1);
      seg(f.x + f.w, h, f.x + f.w, 0, k1);
      seg(0, f.y + f.h * 0.28, f.x, f.y + f.h * 0.28, k1);
      seg(w, f.y + f.h * 0.75, f.x + f.w, f.y + f.h * 0.75, k1);

      // 2) Köşegenler: ekranın köşelerinden çerçevenin merkezine
      ctx.strokeStyle = "rgba(194,163,107," + (0.13 * fade).toFixed(3) + ")";
      seg(0, 0, cx, cy, k2);
      seg(w, 0, cx, cy, k2);
      seg(0, h, cx, cy, k2);
      seg(w, h, cx, cy, k2);

      // 3) Çerçevenin üst ve alt kenarına oturan iki büyük daire
      const r = f.w * PHI * 0.78;
      arc(cx, cy - r * 0.62, r, k2);
      arc(cx, cy + r * 0.62, r, k2);

      // 4) Sol üstte ve sağ altta altın oran bölmeleri
      ctx.strokeStyle = "rgba(194,163,107," + (0.22 * fade).toFixed(3) + ")";
      const gh = f.h * 0.42;
      const gw = gh * PHI;
      goldenSubdivide(f.x - gw, f.y + f.h * 0.28 - gh, gw, gh, 0, 6, k3);
      goldenSubdivide(f.x + f.w, f.y + f.h * 0.75, gw, gh, 2, 6, k3);

      ctx.restore();
    }

    function requestRender() {
      if (pending) return;
      pending = true;
      global.requestAnimationFrame(render);
    }

    // Açılışta çizgiler ~2,4 sn içinde kendini çizer, sonra animasyon durur
    function introLoop(ts) {
      if (!introStart) introStart = ts;
      intro = clamp((ts - introStart) / 2400, 0, 1);
      render();
      if (intro < 1) global.requestAnimationFrame(introLoop);
    }

    function onScrollUpdate() {
      const rect = heroSection.getBoundingClientRect();
      const scrollable = Math.max(1, heroSection.offsetHeight - global.innerHeight);
      const p = clamp(-rect.top / scrollable, 0, 1);
      scrollP = p;

      // Çerçeve açılıyor: 0,10 → 0,75 arası
      const open = ease(clamp((p - 0.1) / 0.65, 0, 1));
      const f = frameRect;
      const top = f.y * (1 - open);
      const left = f.x * (1 - open);
      const right = (w - f.x - f.w) * (1 - open);
      const bottom = (h - f.y - f.h) * (1 - open);

      if (heroPhoto) {
        heroPhoto.style.opacity = clamp(p * 6, 0, 1).toFixed(3);
        heroPhoto.style.clipPath =
          "inset(" + top.toFixed(1) + "px " + right.toFixed(1) + "px " + bottom.toFixed(1) + "px " + left.toFixed(1) + "px)";
        const img = heroPhoto.firstElementChild;
        if (img) img.style.transform = "scale(" + (1.18 - open * 0.18).toFixed(3) + ")";
      }

      if (frameEl) {
        const sx = 1 + open * (w / Math.max(1, f.w) - 1);
        const sy = 1 + open * (h / Math.max(1, f.h) - 1);
        const dx = (w / 2 - (f.x + f.w / 2)) * open;
        const dy = (h / 2 - (f.y + f.h / 2)) * open;
        frameEl.style.transform =
          "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")";
        frameEl.style.opacity = clamp(1 - open * 1.4, 0, 1).toFixed(3);
      }

      const textFade = clamp(1 - p * 5, 0, 1);
      if (titleEl) titleEl.style.opacity = textFade.toFixed(3);
      if (captionEl) captionEl.style.opacity = textFade.toFixed(3);
      // Tablo tamamen açıldıktan sonra bilgiler sırayla tablonun içinden yükselir (0,66 → 0,92)
      const infoP = clamp((p - 0.66) / 0.26, 0, 1);
      if (shadeEl) shadeEl.style.opacity = ease(infoP).toFixed(3);
      for (let i = 0; i < revealItems.length; i++) {
        const local = ease(clamp(infoP * 1.6 - i * 0.12, 0, 1));
        revealItems[i].style.opacity = local.toFixed(3);
        revealItems[i].style.transform = "translate3d(0," + ((1 - local) * 28).toFixed(1) + "px,0)";
      }
      if (revealInfo) revealInfo.classList.toggle("is-visible", infoP > 0.5);

      requestRender();
    }

    global.addEventListener("resize", function () {
      resize();
      onScrollUpdate();
    }, { passive: true });
    if (global.MonolitScroll) {
      global.MonolitScroll.subscribe(onScrollUpdate);
    }

    resize();
    onScrollUpdate();
    if (reducedMotion) render();
    else global.requestAnimationFrame(introLoop);
  }

  global.MonolitCanvas = {
    init: function () {
      initHeroCanvas();
    }
  };
})(window);
