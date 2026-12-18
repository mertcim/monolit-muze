/**
 * MONOLİT // Dijital Müze — Galeri Kurucu
 * data.js içindeki eser ve salon verilerinden şunları üretir:
 *   1) Zaman Koridoru kareleri + alt sayaç düğmeleri
 *   2) Salon indeksi (içindekiler)
 *   3) Her dönem için kart ızgaralı salon bölümleri
 *   4) Portre yelpazesi
 * Sadece createElement + textContent (innerHTML yok).
 * defer ile yüklenir ve diğer modüller init olmadan önce çalışır.
 */
(function (global) {
  "use strict";

  const data = global.MonolitData;
  if (!data) return;
  const ARTWORKS = data.ARTWORKS;
  const SALONS = data.SALONS;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function makeImg(src, alt, id) {
    const img = el("img");
    img.src = src;
    img.alt = alt;
    img.decoding = "async";
    // Gerçek ölçüler: tarayıcı, resim yüklenmeden önce doğru oranda yer ayırır
    const dims = id && data.IMAGE_SIZES ? data.IMAGE_SIZES[id] : null;
    if (dims) {
      img.width = dims[0];
      img.height = dims[1];
    }
    return img;
  }

  function findArtwork(id) {
    return ARTWORKS.filter(function (x) { return x.id === id; })[0] || null;
  }

  function worksOf(salonId) {
    return ARTWORKS.filter(function (a) { return a.era === salonId; });
  }

  // 1) ZAMAN KORİDORU
  const track = document.getElementById("filmstrip-track");
  const steps = document.getElementById("scrubber-chapters");
  if (track) {
    ARTWORKS.forEach(function (a, i) {
      const frame = el("article", "film-frame" + (i === 0 ? " is-active" : ""));

      const media = el("div", "film-frame__media");
      const dims = data.IMAGE_SIZES ? data.IMAGE_SIZES[a.id] : null;
      // --ar (en / boy): CSS bu oranla karenin genişliğini hesaplar; dikey tablolar küçük kalmaz
      if (dims) frame.style.setProperty("--ar", (dims[0] / dims[1]).toFixed(4));
      const img = makeImg(a.img, a.title + " — " + a.artist, a.id);
      img.className = "film-frame__img";
      media.appendChild(img);
      media.appendChild(el("span", "film-frame__code", pad2(i + 1) + " / " + pad2(ARTWORKS.length)));

      const spot = el("button", "hotspot-btn");
      spot.type = "button";
      spot.setAttribute("aria-expanded", "false");
      spot.setAttribute("data-cursor", "open");
      spot.appendChild(el("span", "hotspot-dot"));
      spot.appendChild(el("span", null, "Biliyor muydunuz?"));
      media.appendChild(spot);

      const pop = el("div", "hotspot-popover", a.fact);
      pop.setAttribute("role", "note");
      media.appendChild(pop);

      const body = el("div", "film-frame__body");
      const top = el("div");
      // Duvar künyesi düzeni: dönem, ressam, eser adı ve yılı, kısa açıklama
      top.appendChild(el("span", "film-frame__tag", data.ERA_LABELS[a.era]));
      top.appendChild(el("p", "film-frame__artist", a.artist));
      top.appendChild(el("h3", "film-frame__title", a.title));
      top.appendChild(el("p", "art-year", a.year));
      top.appendChild(el("p", "film-frame__desc", a.short));
      body.appendChild(top);

      const more = el("button", "link-arrow", "Hikâyesini oku");
      more.type = "button";
      more.setAttribute("data-artwork", a.id);
      more.setAttribute("data-cursor", "open");
      body.appendChild(more);

      frame.appendChild(media);
      frame.appendChild(body);
      track.appendChild(frame);

      if (steps) {
        const step = el("button", "scrubber-step" + (i === 0 ? " is-active" : ""));
        step.type = "button";
        step.setAttribute("aria-label", (i + 1) + ". esere git: " + a.title);
        step.title = a.title;
        steps.appendChild(step);
      }
    });
  }

  // 2) SALON İNDEKSİ
  const index = document.getElementById("salon-index-list");
  if (index) {
    SALONS.forEach(function (s) {
      const li = el("li");
      const link = el("a", "index-row");
      link.href = "#salon-" + s.id;
      link.setAttribute("data-target", "#salon-" + s.id);
      link.setAttribute("data-cursor", "open");
      link.appendChild(el("span", "index-row__no", s.no));
      link.appendChild(el("span", "index-row__title", s.title));
      link.appendChild(el("span", "index-row__years", s.years));
      link.appendChild(el("span", "index-row__count", worksOf(s.id).length + " eser"));
      li.appendChild(link);
      index.appendChild(li);
    });
  }

  // 3) SALON BÖLÜMLERİ (kart ızgaraları)
  const salonsHost = document.getElementById("salons");
  if (salonsHost) {
    SALONS.forEach(function (s) {
      const works = worksOf(s.id);
      const section = el("section", "salon");
      section.id = "salon-" + s.id;
      section.setAttribute("aria-labelledby", "salon-title-" + s.id);

      const head = el("header", "salon__head");
      head.appendChild(el("span", "salon__no", s.no));
      const titleWrap = el("div", "salon__titles");
      const h2 = el("h2", "salon__title", s.title);
      h2.id = "salon-title-" + s.id;
      titleWrap.appendChild(h2);
      titleWrap.appendChild(el("p", "salon__tagline", s.tagline));
      head.appendChild(titleWrap);
      const meta = el("div", "salon__meta");
      meta.appendChild(el("span", null, s.years));
      meta.appendChild(el("span", null, works.length + " eser"));
      head.appendChild(meta);
      section.appendChild(head);

      const grid = el("div", "salon__grid");
      works.forEach(function (a) {
        const card = el("button", "art-card");
        card.type = "button";
        card.setAttribute("data-artwork", a.id);
        card.setAttribute("data-cursor", "open");

        const media = el("div", "art-card__media");
        media.appendChild(makeImg(a.img, a.title + " — " + a.artist, a.id));
        card.appendChild(media);

        const body = el("div", "art-card__body");
        body.appendChild(el("span", "art-card__meta", a.artist));
        body.appendChild(el("h3", "art-card__title", a.title));
        body.appendChild(el("p", "art-year", a.year));
        body.appendChild(el("p", "art-card__desc", a.short));
        body.appendChild(el("span", "art-card__cta", "Hikâyesini oku"));
        card.appendChild(body);

        grid.appendChild(card);
      });
      section.appendChild(grid);

      const back = el("a", "back-to-index", "↑ İndekse dön");
      back.href = "#salon-index";
      back.setAttribute("data-target", "#salon-index");
      section.appendChild(back);

      salonsHost.appendChild(section);
    });
  }

  // 4) PORTRE YELPAZESİ
  const arc = document.getElementById("arc-gallery-stage");
  if (arc) {
    ["arnolfini", "mona-lisa", "las-meninas", "inci-kupeli-kiz", "kaplumbaga-terbiyecisi", "ciglik", "opucuk"].forEach(function (id, i) {
      const a = findArtwork(id);
      if (!a) return;
      const fig = el("figure", "arc-card");
      fig.appendChild(makeImg(a.img, a.title));
      fig.appendChild(el("figcaption", "arc-card__caption", a.title));
      arc.appendChild(fig);
    });
  }

  // 5) ARA DURAKLAR: bölümler arasında kaydırdıkça açılan tek bir eser.
  //    data-reveal: full (tam ekran) · left (eser solda) · bottom (eser aşağıda) · right (eser sağda)
  const reveals = document.querySelectorAll(".reveal[data-art]");
  for (let r = 0; r < reveals.length; r++) {
    const section = reveals[r];
    const a = findArtwork(section.getAttribute("data-art"));
    if (!a) continue;
    section.setAttribute("aria-label", "Ara durak: " + a.title);

    const sticky = el("div", "reveal__sticky");

    const media = el("figure", "reveal__media");
    const img = makeImg(a.img, a.title + " — " + a.artist, a.id);
    img.className = "reveal__img";
    media.appendChild(img);
    sticky.appendChild(media);

    const info = el("div", "reveal__info");
    // Duvar künyesi: ressam, eser adı ve yılı, açıklama; teknik ve müze ayrı satırlarda
    info.appendChild(el("p", "reveal__artist", a.artist));
    info.appendChild(el("h2", "reveal__title", a.title));
    info.appendChild(el("p", "art-year reveal__year", a.year));
    info.appendChild(el("p", "reveal__text", a.short));
    const meta = el("p", "reveal__meta", a.technique);
    meta.appendChild(document.createElement("br"));
    meta.appendChild(document.createTextNode(a.location));
    info.appendChild(meta);
    const more = el("button", "link-arrow", "Hikâyesini oku");
    more.type = "button";
    more.setAttribute("data-artwork", a.id);
    more.setAttribute("data-cursor", "open");
    info.appendChild(more);
    sticky.appendChild(info);

    section.appendChild(sticky);
  }
})(window);
