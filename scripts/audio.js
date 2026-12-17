/**
 * MONOLİT // DİJİTAL MÜZE — Arka plan müziği
 * Kamu malı (public domain) klasik müzik kayıtları, kısık seste ve sırayla çalar.
 * Kaynaklar: CREDITS.md
 *  - Tarayıcılar sesin kendiliğinden başlamasına izin vermez; müzik üst bardaki
 *    "Müzik" düğmesiyle başlar. Tercih hatırlanır: bir sonraki ziyarette sayfaya
 *    ilk dokunuşta / tıklamada müzik kendiliğinden devam eder.
 *  - Ses yumuşak geçişle açılır/kapanır, sekme arka plana geçince durur.
 */
(function (global) {
  "use strict";

  const TRACKS = [
    { src: "assets/audio/goldberg-aria.mp3", title: "J. S. Bach — Goldberg Çeşitlemeleri: Aria (Kimiko Ishizaka)" },
    { src: "assets/audio/preludium-c.mp3", title: "J. S. Bach — Prelüd No. 1, Do majör, BWV 846 (Kimiko Ishizaka)" },
    { src: "assets/audio/ay-isigi.mp3", title: "L. van Beethoven — Ay Işığı Sonatı, I. Adagio sostenuto" }
  ];
  const TARGET_VOLUME = 0.12; // kulağı yormayacak kısık ses
  const FADE_MS = 1400;
  const STORAGE_KEY = "monolit-music";

  function readPref() {
    try {
      return global.localStorage.getItem(STORAGE_KEY) === "on";
    } catch (_e) {
      return false;
    }
  }

  function writePref(on) {
    try {
      global.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch (_e) {
      /* gizli sekme vb.: tercih saklanamaz, sorun değil */
    }
  }

  function init() {
    const btn = document.getElementById("music-btn");
    const label = document.getElementById("music-label");
    if (!btn || typeof global.Audio !== "function") {
      if (btn) btn.hidden = true;
      return;
    }

    const audio = new global.Audio();
    audio.preload = "none";
    audio.volume = 0;
    let index = 0;
    let wantPlaying = false;
    let fadeTimer = 0;

    function setUi(on) {
      btn.classList.toggle("is-playing", on);
      btn.setAttribute("aria-pressed", String(on));
      const title = TRACKS[index].title;
      btn.title = on ? "Çalıyor: " + title + " (durdurmak için tıklayın)" : "Arka plan müziğini aç";
      if (label) label.textContent = on ? "Müzik açık" : "Müzik";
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
    }

    function play() {
      wantPlaying = true;
      if (!audio.src) load(index);
      const p = audio.play();
      setUi(true);
      if (p && typeof p.then === "function") {
        p.then(function () {
          fadeTo(TARGET_VOLUME);
        }).catch(function () {
          // Tarayıcı izin vermedi (henüz kullanıcı etkileşimi yok): düğme kapalı görünsün
          wantPlaying = false;
          setUi(false);
        });
      } else {
        fadeTo(TARGET_VOLUME);
      }
    }

    function pause() {
      wantPlaying = false;
      setUi(false);
      fadeTo(0, function () {
        audio.pause();
      });
    }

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
        return;
      }
      load(index + 1);
      if (wantPlaying) play();
    });
    audio.addEventListener("playing", function () {
      errorCount = 0;
    });

    btn.addEventListener("click", function () {
      if (wantPlaying) {
        pause();
        writePref(false);
      } else {
        play();
        writePref(true);
      }
    });

    // Sekme gizlenince sustur, geri gelince devam et
    document.addEventListener("visibilitychange", function () {
      if (!wantPlaying) return;
      if (document.hidden) audio.pause();
      else audio.play().catch(function () {});
    });

    // Daha önce müziği açmış ziyaretçi: ilk etkileşimde kendiliğinden devam et
    if (readPref()) {
      const resume = function (e) {
        if (e && e.target && e.target.closest && e.target.closest("#music-btn")) return;
        document.removeEventListener("pointerdown", resume, true);
        document.removeEventListener("keydown", resume, true);
        if (!wantPlaying) play();
      };
      document.addEventListener("pointerdown", resume, true);
      document.addEventListener("keydown", resume, true);
    }

    setUi(false);
  }

  global.MonolitAudio = { init: init };
})(window);
