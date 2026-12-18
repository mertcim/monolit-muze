/**
 * MONOLİT // DİJİTAL MÜZE — Arka plan müziği
 * Kamu malı / CC0 klasik müzik kayıtları. Kaynaklar: CREDITS.md
 *  - Üst bardaki "Müzik" düğmesi küçük bir panel açar: çal/durdur, ses ayarı, parça seçimi.
 *  - Her ziyarette rastgele bir parçadan başlar (bir önceki ziyarettekiyle aynı olmaz),
 *    parça bitince sıradakine geçer.
 *  - Tarayıcılar sesin kendiliğinden başlamasına izin vermez; müzik açık bırakıldıysa
 *    bir sonraki ziyarette sayfaya ilk dokunuşta / tuşa basışta kendiliğinden devam eder.
 *  - Ses ayarı ve açık/kapalı tercihi tarayıcıda hatırlanır. Sekme arka plana geçince durur.
 */
(function (global) {
  "use strict";

  const TRACKS = [
    { src: "assets/audio/goldberg-aria.mp3", composer: "J. S. Bach", piece: "Goldberg Çeşitlemeleri: Aria", performer: "Kimiko Ishizaka, piyano" },
    { src: "assets/audio/preludium-c.mp3", composer: "J. S. Bach", piece: "Prelüd No. 1, Do majör", performer: "Kimiko Ishizaka, piyano" },
    { src: "assets/audio/ay-isigi.mp3", composer: "L. van Beethoven", piece: "Ay Işığı Sonatı, I. bölüm", performer: "Piyano" }
  ];
  const DEFAULT_VOLUME = 12; // yüzde: kulağı yormayacak kısık ses
  const FADE_MS = 1200;
  const KEY_ON = "monolit-music";
  const KEY_VOLUME = "monolit-music-volume";
  const KEY_LAST = "monolit-music-last";

  function readStore(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (_e) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      global.localStorage.setItem(key, String(value));
    } catch (_e) {
      /* gizli sekme vb.: tercih saklanamaz, sorun değil */
    }
  }

  // Rastgele parça seç; bir önceki ziyarette çalanı tekrar seçme
  function pickStartIndex() {
    const last = parseInt(readStore(KEY_LAST), 10);
    const choices = [];
    for (let i = 0; i < TRACKS.length; i++) {
      if (i !== last) choices.push(i);
    }
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function init() {
    const btn = document.getElementById("music-btn");
    const label = document.getElementById("music-label");
    const panel = document.getElementById("music-panel");
    const toggle = document.getElementById("music-toggle");
    const now = document.getElementById("music-now");
    const volume = document.getElementById("music-volume");
    const volumeValue = document.getElementById("music-volume-value");
    const list = document.getElementById("music-list");
    if (!btn || !panel || typeof global.Audio !== "function") {
      if (btn) btn.hidden = true;
      return;
    }

    const audio = new global.Audio();
    audio.preload = "none";
    audio.volume = 0;
    let index = pickStartIndex();
    let wantPlaying = false;
    let fadeTimer = 0;

    const savedVol = parseInt(readStore(KEY_VOLUME), 10);
    volume.value = String(isNaN(savedVol) ? DEFAULT_VOLUME : Math.max(0, Math.min(100, savedVol)));

    function targetVolume() {
      return Number(volume.value) / 100;
    }

    // ---- Parça listesi ----
    const items = TRACKS.map(function (t, i) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "music-track";
      const name = document.createElement("span");
      name.className = "music-track__name";
      name.textContent = t.composer + ", " + t.piece;
      const who = document.createElement("span");
      who.className = "music-track__who";
      who.textContent = t.performer;
      b.appendChild(name);
      b.appendChild(who);
      b.addEventListener("click", function () {
        selectTrack(i);
      });
      li.appendChild(b);
      list.appendChild(li);
      return b;
    });

    function setUi() {
      const on = wantPlaying;
      const t = TRACKS[index];
      btn.classList.toggle("is-playing", on);
      if (label) label.textContent = on ? "Müzik açık" : "Müzik";
      toggle.textContent = on ? "Durdur" : "Çal";
      toggle.setAttribute("aria-pressed", String(on));
      now.textContent = on ? t.composer + ", " + t.piece : "Müzik kapalı";
      volumeValue.textContent = "%" + volume.value;
      items.forEach(function (b, i) {
        b.classList.toggle("is-current", i === index);
        b.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }

    function fadeTo(target, done) {
      global.clearInterval(fadeTimer);
      const start = audio.volume;
      const t0 = Date.now();
      fadeTimer = global.setInterval(function () {
        const k = Math.min(1, (Date.now() - t0) / FADE_MS);
        audio.volume = Math.max(0, Math.min(1, start + (target - start) * k));
        if (k >= 1) {
          global.clearInterval(fadeTimer);
          if (done) done();
        }
      }, 50);
    }

    function load(i) {
      index = (i + TRACKS.length) % TRACKS.length;
      audio.src = TRACKS[index].src;
      writeStore(KEY_LAST, index);
      setUi();
    }

    function play() {
      wantPlaying = true;
      if (!audio.src) load(index);
      const p = audio.play();
      setUi();
      if (p && typeof p.then === "function") {
        p.then(function () {
          fadeTo(targetVolume());
        }).catch(function () {
          // Tarayıcı izin vermedi (henüz kullanıcı etkileşimi yok)
          wantPlaying = false;
          setUi();
        });
      } else {
        fadeTo(targetVolume());
      }
    }

    function pause() {
      wantPlaying = false;
      setUi();
      fadeTo(0, function () {
        audio.pause();
      });
    }

    function selectTrack(i) {
      audio.volume = 0;
      load(i);
      play();
      writeStore(KEY_ON, "on");
    }

    // ---- Panel aç / kapat ----
    function openPanel(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    }

    btn.addEventListener("click", function () {
      openPanel(panel.hidden);
    });

    toggle.addEventListener("click", function () {
      if (wantPlaying) {
        pause();
        writeStore(KEY_ON, "off");
      } else {
        play();
        writeStore(KEY_ON, "on");
      }
    });

    volume.addEventListener("input", function () {
      global.clearInterval(fadeTimer);
      if (wantPlaying) audio.volume = targetVolume();
      writeStore(KEY_VOLUME, volume.value);
      setUi();
    });

    // Panel dışına tıklayınca ya da Escape ile kapanır
    document.addEventListener("pointerdown", function (e) {
      if (panel.hidden) return;
      if (e.target.closest && e.target.closest(".music")) return;
      openPanel(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) {
        openPanel(false);
        btn.focus();
      }
    });

    // Parça bitince sıradakine geç
    audio.addEventListener("ended", function () {
      load(index + 1);
      if (wantPlaying) {
        audio.volume = 0;
        play();
      }
    });

    // Bir dosya açılamazsa sıradakini dene (sonsuz döngüye girmeden)
    let errorCount = 0;
    audio.addEventListener("error", function () {
      errorCount++;
      if (errorCount >= TRACKS.length) {
        pause();
        btn.hidden = true;
        openPanel(false);
        return;
      }
      load(index + 1);
      if (wantPlaying) play();
    });
    audio.addEventListener("playing", function () {
      errorCount = 0;
    });

    // Sekme gizlenince sustur, geri gelince devam et
    document.addEventListener("visibilitychange", function () {
      if (!wantPlaying) return;
      if (document.hidden) audio.pause();
      else audio.play().catch(function () {});
    });

    // Daha önce müziği açık bırakan ziyaretçi: ilk etkileşimde kendiliğinden devam et
    if (readStore(KEY_ON) === "on") {
      const resume = function (e) {
        if (e && e.target && e.target.closest && e.target.closest(".music")) return;
        document.removeEventListener("pointerdown", resume, true);
        document.removeEventListener("keydown", resume, true);
        if (!wantPlaying) play();
      };
      document.addEventListener("pointerdown", resume, true);
      document.addEventListener("keydown", resume, true);
    }

    setUi();
  }

  global.MonolitAudio = { init: init };
})(window);
