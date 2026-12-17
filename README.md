# MONOLİT // Dijital Müze

**Beş Yüzyıl Müzesi** — 1434'ten 1942'ye uzanan 23 başyapıtı kaydırdıkça gezdiren, Türkçe anlatımlı,
interaktif bir dijital müze. Harici kütüphane, çerez, izleyici ya da reklam yok; site yalnızca kendi
dosyalarından oluşur.

## Salonlar

1. **Açılış** — Siyah zeminde kendini çizen altın oran geometrisi; kaydırdıkça çerçeve büyür, Edward Hopper'ın
   *Gece Kuşları* tam ekrana açılır ve bilgileri tablonun içinden yükselir.
2. **Bu müze neden var?** — Kaydırdıkça satır satır aydınlanan giriş metni.
3. **Salon İndeksi** — Rönesans, Barok, Romantizm, Işık ve Modern Çağ salonlarına hızlı geçiş.
4. **Ara duraklar** — Bölümler arasında dört farklı biçimde açılan eserler: tam ekran (*Atina Okulu*),
   soldan (*Las Meninas*), aşağıdan (*Medusa'nın Salı*) ve sağdan (*Sisli Deniz Üzerindeki Gezgin*).
5. **Zaman Koridoru** — Dikey kaydırma, 23 eserlik yatay bir zaman şeridine dönüşür; "Koridoru atla" düğmesiyle geçilebilir.
6. **Dönem Salonları** — Her dönemin eserleri kart ızgarasında; her eserin hikâyesi ve "Biliyor muydunuz?" notu.
7. **Bir Tablonun Anatomisi** — Mona Lisa'yı katman katman açın: kavak paneli, Raffaello'nun 1504 civarında
   yaptığı ilk hal çizimi, sfumato ve vernik.
8. **Portreler** ve **Kişisel Tur** — Dönem, ruh hâli ve süre seçerek size özel bir rota oluşturun.

Ayrıca: eser arama (`/` tuşu), kısık sesli klasik müzik (Bach ve Beethoven), telefon uyumlu tasarım.

## Yerelde açmak

```powershell
python serve.py
```

Ardından tarayıcıda `http://127.0.0.1:8088/` adresini açın. Sunucu yalnızca bu bilgisayardan erişilebilir.

## Testler

```powershell
python tests/run_tests.py
```

Görsel ve müzik dosyalarının imzalarını, eser verisinin bütünlüğünü, dış bağlantı olmadığını,
güvenlik politikasını (CSP) ve yerel sunucunun güvenlik başlıklarını denetler.

## Klasör yapısı

- `index.html` — Sayfa iskeleti ve katı Content-Security-Policy
- `styles/` — `tokens.css` (renk ve yazı), `layout.css` (üst bar, menüler, pencereler), `sections.css` (salonlar)
- `scripts/data.js` — 23 eserin Türkçe bilgileri; **eser eklemek için burayı düzenleyin**
- `scripts/gallery-build.js` — Kartları, koridoru ve ara durakları veriden üretir
- `scripts/smooth-scroll.js`, `canvas-hero.js`, `filmstrip.js`, `reveals.js` — Kaydırma efektleri
- `scripts/audio.js` — Arka plan müziği · `scripts/interactions.js` — Menü, arama, eser penceresi, tur
- `assets/art/`, `assets/audio/` — Görseller ve müzikler
- `serve.py` — Yerel önizleme sunucusu · `tests/run_tests.py` — Testler

## Kaynaklar ve telif

Tablo görselleri ve müzik kayıtları Wikimedia Commons'tan alınmıştır; lisansları ve kaynakları
[`CREDITS.md`](CREDITS.md) dosyasındadır. *Gece Kuşları* (Edward Hopper, 1942) ABD'de kamu malıdır;
diğer ülkelerdeki durumu için `CREDITS.md`'deki nota bakın.
