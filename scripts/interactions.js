/**
 * MONOLİT // DİJİTAL MÜZE — Etkileşimler
 * Açılış perdesi, ilerleme çizgisi ve bölüm şeridi, imleç, salon menüsü,
 * eser arama, eser detay penceresi, kişisel tur ve saat.
 * innerHTML / eval kullanılmaz; tüm metinler textContent ile yazılır.
 */
(function (global) {
  "use strict";

  const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DATA = global.MonolitData || { ARTWORKS: [], ERA_LABELS: {} };

  function getArtwork(id) {
    for (let i = 0; i < DATA.ARTWORKS.length; i++) {
      if (DATA.ARTWORKS[i].id === id) return DATA.ARTWORKS[i];
    }
    return null;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // Açık bir pencere varken arkadaki her şey odaklanamaz / ekran okuyucudan gizlenir
  function setBackgroundInert(on) {
    const parts = document.querySelectorAll("body > header, body > main, body > footer, body > nav, .skip-link");
    for (let i = 0; i < parts.length; i++) {
      if (on) parts[i].setAttribute("inert", "");
      else parts[i].removeAttribute("inert");
    }
  }

  function setDialogState(el, open) {
    if (!el) return;
    el.setAttribute("aria-hidden", String(!open));
    if (open) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }

  /* ---------- Açılış perdesi ---------- */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const fill = document.getElementById("preloader-bar-fill");
    const counterEl = document.getElementById("preloader-fps");
    if (!preloader) {
      document.body.classList.add("is-ready");
      return;
    }
    if (reducedMotion) {
      preloader.classList.add("is-done");
      document.body.classList.add("is-ready");
      return;
    }

    let frame = 0;
    const total = 24;
    const timer = global.setInterval(function () {
      frame += 2;
      if (frame > total) frame = total;
      if (fill) fill.style.width = Math.round((frame / total) * 100) + "%";
      if (counterEl) counterEl.textContent = (frame < 10 ? "00" : "0") + frame + " / 024";
      if (frame >= total) {
        global.clearInterval(timer);
        global.setTimeout(function () {
          preloader.classList.add("is-done");
          document.body.classList.add("is-ready");
        }, 160);
      }
    }, 36);
  }

  /* ---------- İlerleme çizgisi + kaydırınca beliren bölüm şeridi ---------- */
  function initChrome() {
    const progressFill = document.getElementById("dock-progress-fill");
    const hero = document.getElementById("hero");
    const chapterBtns = Array.prototype.slice.call(document.querySelectorAll(".chapter-bar .dock-btn"));
    const sections = chapterBtns.map(function (b) {
      return document.querySelector(b.getAttribute("data-target"));
    });
    let lastIdx = -2;

    function updateChrome(scrollData) {
      const p = scrollData ? scrollData.progress : 0;
      if (progressFill) progressFill.style.width = (p * 100).toFixed(2) + "%";

      // Açılış sahnesi bitince bölüm şeridi aşağıdan belirir
      if (hero) {
        const pastHero = hero.getBoundingClientRect().bottom < global.innerHeight * 0.6;
        document.body.classList.toggle("is-past-hero", pastHero);
      }

      // Ekranın üst üçte birini geçen son bölüm aktif sayılır
      let currentIdx = -1;
      const lineY = global.innerHeight * 0.35;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i] && sections[i].getBoundingClientRect().top <= lineY) currentIdx = i;
      }
      if (currentIdx !== lastIdx) {
        lastIdx = currentIdx;
        for (let i = 0; i < chapterBtns.length; i++) {
          chapterBtns[i].classList.toggle("is-active", i === currentIdx);
          if (i === currentIdx) chapterBtns[i].setAttribute("aria-current", "true");
          else chapterBtns[i].removeAttribute("aria-current");
        }
        // Aktif sekme dar ekranlarda şerit içinde görünür kalsın
        const active = chapterBtns[currentIdx];
        if (active && active.parentElement) {
          const bar = active.parentElement;
          bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
        }
      }
    }

    // data-target taşıyan her bağlantı/düğme (indeks satırları, "İndekse dön", şerit) yumuşak kaydırır
    document.addEventListener("click", function (e) {
      const link = e.target.closest("[data-target]");
      if (!link || link.classList.contains("menu-overlay__link")) return;
      const target = link.getAttribute("data-target");
      if (!target || !global.MonolitScroll) return;
      e.preventDefault();
      global.MonolitScroll.scrollTo(target);
    });

    if (global.MonolitScroll) global.MonolitScroll.subscribe(updateChrome);
    updateChrome({ progress: 0 });
  }

  /* ---------- "Hakkında" bölümünde satır satır aydınlanma ---------- */
  function initManifestoReveal() {
    const lines = Array.prototype.slice.call(document.querySelectorAll(".reveal-line"));
    if (lines.length === 0) return;

    function updateLines() {
      const triggerY = global.innerHeight * 0.78;
      for (let i = 0; i < lines.length; i++) {
        lines[i].classList.toggle("is-lit", lines[i].getBoundingClientRect().top < triggerY);
      }
    }

    if (global.MonolitScroll) global.MonolitScroll.subscribe(updateLines);
    updateLines();
  }

  /* ---------- Özel imleç ---------- */
  function initCursor() {
    if (reducedMotion || global.matchMedia("(pointer: coarse)").matches) return;

    const reticle = document.getElementById("cursor-reticle");
    const labelEl = document.getElementById("cursor-label");
    if (reticle) {
      let cx = -100;
      let cy = -100;
      let tx = -100;
      let ty = -100;

      global.addEventListener("pointermove", function (e) {
        tx = e.clientX;
        ty = e.clientY;
        reticle.classList.add("is-visible");
      }, { passive: true });

      document.addEventListener("mouseleave", function () {
        reticle.classList.remove("is-visible");
      });

      // Sonradan eklenen öğeler de (tur listesi vb.) çalışsın diye olay yetkilendirme
      document.addEventListener("mouseover", function (e) {
        const target = e.target.closest("[data-cursor], [data-artwork]");
        if (!target) {
          reticle.classList.remove("is-hover");
          return;
        }
        const mode = target.getAttribute("data-cursor") || "open";
        let txt = "İNCELE";
        if (mode === "open") txt = "AÇ";
        else if (mode === "select") txt = "SEÇ";
        if (labelEl) labelEl.textContent = txt;
        reticle.classList.add("is-hover");
      });

      function animateCursor() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        reticle.style.transform = "translate3d(" + cx.toFixed(1) + "px, " + cy.toFixed(1) + "px, 0)";
        global.requestAnimationFrame(animateCursor);
      }
      global.requestAnimationFrame(animateCursor);
    }
  }

  /* ---------- Menü ve eser detay penceresi ---------- */
  function initMenuAndModal() {
    const menuOverlay = document.getElementById("menu-overlay");
    const menuOpenBtn = document.getElementById("dock-menu-btn");
    const menuCloseBtn = document.getElementById("menu-close-btn");
    const menuLinks = document.querySelectorAll(".menu-overlay__link");

    function setMenuOpen(open) {
      if (!menuOverlay) return;
      menuOverlay.classList.toggle("is-open", open);
      setDialogState(menuOverlay, open);
      setBackgroundInert(open);
      if (global.MonolitScroll) global.MonolitScroll.setLocked(open);
      if (open && menuCloseBtn) menuCloseBtn.focus();
      else if (!open && menuOpenBtn) menuOpenBtn.focus();
    }

    if (menuOpenBtn) menuOpenBtn.addEventListener("click", function () { setMenuOpen(true); });
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", function () { setMenuOpen(false); });
    for (let i = 0; i < menuLinks.length; i++) {
      menuLinks[i].addEventListener("click", function (e) {
        e.preventDefault();
        const target = this.getAttribute("data-target");
        setMenuOpen(false);
        if (target && global.MonolitScroll) {
          global.setTimeout(function () {
            global.MonolitScroll.scrollTo(target);
          }, 180);
        }
      });
    }

    const modal = document.getElementById("case-modal");
    const modalClose = document.getElementById("case-modal-close");
    const fields = {
      cat: document.getElementById("case-modal-cat"),
      title: document.getElementById("case-modal-title"),
      artist: document.getElementById("case-modal-artist"),
      img: document.getElementById("case-modal-img"),
      technique: document.getElementById("case-modal-client"),
      size: document.getElementById("case-modal-role"),
      location: document.getElementById("case-modal-result"),
      story: document.getElementById("case-modal-summary"),
      fact: document.getElementById("case-modal-fact")
    };
    let lastTrigger = null;

    function setText(el, value) {
      if (el) el.textContent = value;
    }

    function openArtwork(id, triggerEl) {
      const a = getArtwork(id);
      if (!a || !modal) return;
      lastTrigger = triggerEl || null;

      setText(fields.cat, (DATA.ERA_LABELS[a.era] || "") + " · " + a.year);
      setText(fields.title, a.title);
      setText(fields.artist, a.artist);
      if (fields.img) {
        fields.img.setAttribute("src", a.img);
        fields.img.setAttribute("alt", a.title + " — " + a.artist);
      }
      setText(fields.technique, a.technique);
      setText(fields.size, a.size);
      setText(fields.location, a.location);
      setText(fields.story, a.story);
      setText(fields.fact, a.fact);

      modal.classList.add("is-open");
      setDialogState(modal, true);
      setBackgroundInert(true);
      if (global.MonolitScroll) global.MonolitScroll.setLocked(true);
      const dialog = modal.querySelector(".case-modal__dialog");
      if (dialog) dialog.scrollTop = 0;
      if (modalClose) modalClose.focus();
    }

    function closeArtwork() {
      if (!modal || !modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      setDialogState(modal, false);
      setBackgroundInert(false);
      if (global.MonolitScroll) global.MonolitScroll.setLocked(false);
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    }

    // data-artwork taşıyan her düğme (koridor, koleksiyon, tur listesi) pencereyi açar
    document.addEventListener("click", function (e) {
      const trigger = e.target.closest("[data-artwork]");
      if (trigger) openArtwork(trigger.getAttribute("data-artwork"), trigger);
    });

    if (modalClose) modalClose.addEventListener("click", closeArtwork);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closeArtwork();
      });
    }

    /* ---------- Arama penceresi ---------- */
    const search = document.getElementById("search-overlay");
    const searchOpenBtn = document.getElementById("search-open-btn");
    const searchCloseBtn = document.getElementById("search-close-btn");
    const searchInput = document.getElementById("search-input");
    const searchResults = document.getElementById("search-results");
    const searchStatus = document.getElementById("search-status");

    // Türkçe karakterleri sadeleştirerek karşılaştır ("cig" → "Çığlık" bulunur)
    function normalize(s) {
      return String(s)
        .toLocaleLowerCase("tr-TR")
        .replace(/[çğıöşüâî]/g, function (ch) {
          return { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i" }[ch];
        });
    }

    function renderSearch() {
      if (!searchResults) return;
      const q = normalize(searchInput ? searchInput.value.trim() : "");
      const hits = DATA.ARTWORKS.filter(function (a) {
        if (!q) return true;
        return normalize(a.title + " " + a.artist + " " + a.location + " " + a.year + " " + (DATA.ERA_LABELS[a.era] || "")).indexOf(q) !== -1;
      });
      while (searchResults.firstChild) searchResults.removeChild(searchResults.firstChild);
      hits.forEach(function (a) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-hit";
        btn.setAttribute("data-artwork", a.id);
        const img = document.createElement("img");
        img.src = a.img;
        img.alt = "";
        img.loading = "lazy";
        btn.appendChild(img);
        const text = document.createElement("span");
        text.className = "search-hit__text";
        const t = document.createElement("span");
        t.className = "search-hit__title";
        t.textContent = a.title;
        const m = document.createElement("span");
        m.className = "search-hit__meta";
        m.textContent = a.artist + " · " + a.year + " · " + a.location;
        text.appendChild(t);
        text.appendChild(m);
        btn.appendChild(text);
        li.appendChild(btn);
        searchResults.appendChild(li);
      });
      if (searchStatus) searchStatus.textContent = hits.length ? hits.length + " eser" : "Sonuç bulunamadı";
    }

    function setSearchOpen(open) {
      if (!search) return;
      search.classList.toggle("is-open", open);
      setDialogState(search, open);
      setBackgroundInert(open);
      if (global.MonolitScroll) global.MonolitScroll.setLocked(open);
      if (open) {
        renderSearch();
        if (searchInput) searchInput.focus();
      } else if (searchOpenBtn) {
        searchOpenBtn.focus();
      }
    }

    if (searchOpenBtn) searchOpenBtn.addEventListener("click", function () { setSearchOpen(true); });
    if (searchCloseBtn) searchCloseBtn.addEventListener("click", function () { setSearchOpen(false); });
    if (searchInput) searchInput.addEventListener("input", renderSearch);
    if (search) {
      search.addEventListener("click", function (e) {
        if (e.target === search) setSearchOpen(false);
      });
    }
    // Sonuca tıklanınca arama kapanır, eser penceresi açılır
    if (searchResults) {
      searchResults.addEventListener("click", function (e) {
        const hit = e.target.closest("[data-artwork]");
        if (!hit) return;
        search.classList.remove("is-open");
        setDialogState(search, false);
      });
    }

    global.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (modal && modal.classList.contains("is-open")) {
          closeArtwork();
          return;
        }
        if (search && search.classList.contains("is-open")) setSearchOpen(false);
        if (menuOverlay && menuOverlay.classList.contains("is-open")) setMenuOpen(false);
      }
      // "/" tuşu aramayı açar (bir alana yazılmıyorsa)
      if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    });
  }

  /* ---------- Kişisel tur ---------- */
  function initTour() {
    const selection = { era: "all", mood: "dingin", length: 3 };
    const listEl = document.getElementById("tour-list");
    const countEl = document.getElementById("tour-out-count");
    const timeEl = document.getElementById("tour-out-time");
    const startBtn = document.getElementById("tour-start");
    let route = [];

    // Puanlama: dönem eşleşmesi +2, ruh hâli eşleşmesi +1; eşitlikte kronolojik sıra
    function buildRoute() {
      const scored = DATA.ARTWORKS.map(function (a, idx) {
        let score = 0;
        if (selection.era === "all" || a.era === selection.era) score += 2;
        if (a.moods.indexOf(selection.mood) !== -1) score += 1;
        return { art: a, idx: idx, score: score };
      });
      scored.sort(function (x, y) {
        return y.score - x.score || x.idx - y.idx;
      });
      const picked = scored.slice(0, Math.min(selection.length, scored.length));
      picked.sort(function (x, y) { return x.idx - y.idx; });
      return picked;
    }

    function render() {
      route = buildRoute();
      if (countEl) countEl.textContent = route.length + " Eser";
      if (timeEl) timeEl.textContent = "≈ " + route.length * 2 + " dk";
      if (!listEl) return;

      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      route.forEach(function (item, i) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tour-item";
        btn.setAttribute("data-artwork", item.art.id);

        const img = document.createElement("img");
        img.src = item.art.img;
        img.alt = "";
        img.loading = "lazy";
        btn.appendChild(img);

        const num = document.createElement("span");
        num.className = "tour-item__num";
        num.textContent = pad2(i + 1);
        btn.appendChild(num);

        const text = document.createElement("span");
        text.className = "tour-item__text";
        const title = document.createElement("span");
        title.className = "tour-item__title";
        title.textContent = item.art.title;
        const meta = document.createElement("span");
        meta.className = "tour-item__meta";
        meta.textContent = item.art.artist + " · " + item.art.year;
        text.appendChild(title);
        text.appendChild(meta);
        btn.appendChild(text);

        li.appendChild(btn);
        listEl.appendChild(li);
      });
    }

    const tiles = document.querySelectorAll(".config-tile[data-group]");
    for (let i = 0; i < tiles.length; i++) {
      tiles[i].addEventListener("click", function () {
        const grp = this.getAttribute("data-group");
        const val = this.getAttribute("data-val");
        if (!grp || !val || !Object.prototype.hasOwnProperty.call(selection, grp)) return;
        selection[grp] = grp === "length" ? parseInt(val, 10) : val;
        const peers = document.querySelectorAll('.config-tile[data-group="' + grp + '"]');
        for (let j = 0; j < peers.length; j++) {
          const isMatch = peers[j] === this;
          peers[j].classList.toggle("is-selected", isMatch);
          peers[j].setAttribute("aria-pressed", String(isMatch));
        }
        render();
      });
    }

    // Turu başlat: rotadaki ilk esere koridorda git
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (!route.length || !global.MonolitFilmstrip) return;
        global.MonolitFilmstrip.goTo(route[0].idx);
      });
    }

    render();
  }

  /* ---------- Düğmeler ve İstanbul saati ---------- */
  function initControlsAndClock() {
    const ctaFilm = document.getElementById("hero-cta-film");
    if (ctaFilm) {
      ctaFilm.addEventListener("click", function () {
        if (global.MonolitScroll) global.MonolitScroll.scrollTo("#filmstrip");
      });
    }
    const backTop = document.getElementById("footer-back-top");
    if (backTop) {
      backTop.addEventListener("click", function () {
        if (global.MonolitScroll) global.MonolitScroll.scrollTo(0);
      });
    }

    const clockEl = document.getElementById("istanbul-clock");
    function updateClock() {
      if (!clockEl) return;
      try {
        const formatted = new Intl.DateTimeFormat("tr-TR", {
          timeZone: "Europe/Istanbul",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(new Date());
        clockEl.textContent = "IST // " + formatted;
      } catch (_err) {
        clockEl.textContent = "IST // YEREL";
      }
    }
    updateClock();
    global.setInterval(updateClock, 1000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    setDialogState(document.getElementById("menu-overlay"), false);
    setDialogState(document.getElementById("case-modal"), false);
    setDialogState(document.getElementById("search-overlay"), false);
    initPreloader();
    if (global.MonolitScroll) global.MonolitScroll.init();
    if (global.MonolitCanvas) global.MonolitCanvas.init();
    if (global.MonolitFilmstrip) global.MonolitFilmstrip.init();
    if (global.MonolitReveals) global.MonolitReveals.init();
    if (global.MonolitAudio) global.MonolitAudio.init();
    initChrome();
    initManifestoReveal();
    initCursor();
    initMenuAndModal();
    initTour();
    initControlsAndClock();
    if (global.MonolitScroll) global.MonolitScroll.updateBounds();
  });
})(window);
