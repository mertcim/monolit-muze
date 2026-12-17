# Görsel Kaynakları

Sitedeki tüm tablo görselleri **Wikimedia Commons**'tan alınmıştır (Wikipedia'nın resmi medya arşivi).
Eserlerin hepsi telif süresi dolmuş, **kamu malı (public domain)** eserlerdir; Commons'ta lisansları
"Public domain" olarak işaretlidir. İki boyutlu kamu malı eserlerin birebir fotoğrafları da kamu malı sayılır.

İndirme ve güvenlik süreci:
1. Dosya bilgileri Commons API'sinden sorgulandı. Yalnızca `image/jpeg` türündeki dosyalar ve
   yalnızca `upload.wikimedia.org` / `thumb.wikimedia.org` adreslerinden gelenler kabul edildi.
2. Dosyalar önce ayrı bir karantina klasörüne indirildi ve her birinin JPEG imzası (`FF D8 FF`) doğrulandı.
3. Karantina klasörü Windows Defender ile tarandı: tehdit bulunmadı.
4. Görseller yeniden kodlanıp (en uzun kenar 1400 px, JPEG kalite 82) siteye alındı. Bu işlem,
   piksel dışındaki tüm meta verileri temizler.

| Site dosyası | Eser | Sanatçı | Commons dosya adı | Lisans |
|---|---|---|---|---|
| `assets/art/venus.jpg` | Venüs'ün Doğuşu | Sandro Botticelli | Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg | Public domain |
| `assets/art/mona-lisa.jpg` | Mona Lisa | Leonardo da Vinci | Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg | Public domain |
| `assets/art/adem.jpg` | Âdem'in Yaratılışı | Michelangelo | Michelangelo_-_Creation_of_Adam_(cropped).jpg | Public domain |
| `assets/art/gece-devriyesi.jpg` | Gece Devriyesi | Rembrandt van Rijn | La_ronda_de_noche,_por_Rembrandt_van_Rijn.jpg | Public domain |
| `assets/art/inci-kupeli-kiz.jpg` | İnci Küpeli Kız | Johannes Vermeer | 1665_Girl_with_a_Pearl_Earring.jpg | Public domain |
| `assets/art/buyuk-dalga.jpg` | Kanagawa Açıklarında Büyük Dalga | Katsushika Hokusai | Tsunami_by_hokusai_19th_century.jpg | Public domain |
| `assets/art/yildizli-gece.jpg` | Yıldızlı Gece | Vincent van Gogh | Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg | Public domain |
| `assets/art/ciglik.jpg` | Çığlık | Edvard Munch | Edvard_Munch,_1893,_The_Scream,_oil,_tempera_and_pastel_on_cardboard,_91_x_73_cm,_National_Gallery_of_Norway.jpg | Public domain |
| `assets/art/kaplumbaga-terbiyecisi.jpg` | Kaplumbağa Terbiyecisi | Osman Hamdi Bey | Osman_Hamdi_Bey_-_The_Tortoise_Trainer_-_Google_Art_Project.jpg | Public domain |
| `assets/art/opucuk.jpg` | Öpücük | Gustav Klimt | The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg | Public domain |
| `assets/art/arnolfini.jpg` | Arnolfini Portresi | Jan van Eyck | Van_Eyck_-_Arnolfini_Portrait.jpg | Public domain |
| `assets/art/son-aksam-yemegi.jpg` | Son Akşam Yemeği | Leonardo da Vinci | Leonardo_da_Vinci_(1452-1519)_-_The_Last_Supper_(1495-1498).jpg | Public domain |
| `assets/art/zevkler-bahcesi.jpg` | Dünyevi Zevkler Bahçesi | Hieronymus Bosch | The_Garden_of_earthly_delights.jpg | Public domain |
| `assets/art/atina-okulu.jpg` | Atina Okulu | Raffaello Sanzio | "The_School_of_Athens"_by_Raffaello_Sanzio_da_Urbino.jpg | Public domain |
| `assets/art/babil-kulesi.jpg` | Babil Kulesi | Pieter Bruegel (Yaşlı) | Pieter_Bruegel_the_Elder_-_The_Tower_of_Babel_(Vienna)_-_Google_Art_Project_-_edited.jpg | Public domain |
| `assets/art/las-meninas.jpg` | Las Meninas | Diego Velázquez | Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg | Public domain |
| `assets/art/sisli-deniz.jpg` | Sisli Deniz Üzerindeki Gezgin | Caspar David Friedrich | Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg | Public domain |
| `assets/art/medusa.jpg` | Medusa'nın Salı | Théodore Géricault | JEAN_LOUIS_THÉODORE_GÉRICAULT_-_La_Balsa_de_la_Medusa_(Museo_del_Louvre,_1818-19).jpg | Public domain |
| `assets/art/ozgurluk.jpg` | Halka Yol Gösteren Özgürlük | Eugène Delacroix | Eugène_Delacroix_-_La_liberté_guidant_le_peuple.jpg | Public domain |
| `assets/art/izlenim.jpg` | İzlenim, Gün Doğumu | Claude Monet | Monet_-_Impression,_Sunrise.jpg | Public domain |
| `assets/art/grande-jatte.jpg` | Grande Jatte Adasında Bir Pazar Öğleden Sonrası | Georges Seurat | A_Sunday_on_La_Grande_Jatte,_Georges_Seurat,_1884.jpg | Public domain |
| `assets/art/aycicekleri.jpg` | Ayçiçekleri | Vincent van Gogh | Vincent_Willem_van_Gogh_127.jpg | Public domain |

| `assets/art/gece-kuslari.jpg` | Gece Kuşları | Edward Hopper | Nighthawks_by_Edward_Hopper_1942.jpg | Public domain (ABD) |

> **Yayın öncesi telif notu — Gece Kuşları:** Edward Hopper 1967'de öldü. Commons bu eseri ABD'de
> kamu malı sayar (telif süresi yenilenmemiş). Ancak "ölüm + 70 yıl" kuralını uygulayan ülkelerde
> (Türkiye ve AB dahil) eser **2037 sonuna kadar telif koruması altında** olabilir. Siteyi Türkiye'den
> yayınlamadan önce bu eseri çıkarmak ya da bir hukukçuya danışmak en güvenli yoldur. Eseri çıkarmak için:
> `scripts/data.js` içindeki "gece-kuslari" kaydını silin, `index.html` açılışındaki görseli başka bir eserle
> değiştirin. Diğer 22 eserin sanatçıları 70 yıldan uzun süre önce öldüğü için her yerde kamu malıdır.

Son 12 eser (Aralık 2026) aynı süreçle eklendi: hepsi `image/jpeg`, kamu malı lisanslı, JPEG imzası
doğrulandı ve Windows Defender taramasında tehdit bulunmadı.

Commons'ta bir dosyayı bulmak için: `commons.wikimedia.org/wiki/File:` + yukarıdaki dosya adı.

## Anatomi bölümü: Raffaello çizimi

`raffaello-mona-lisa-cizimi.jpg` — Raffaello Sanzio, *Balkondaki Genç Kadın* (Mona Lisa'nın ilk halinden
çizim), yaklaşık 1504, kâğıt üzerine kalem ve mürekkep, Musée du Louvre (Arts graphiques, INV 3882).
Kamu malı. Commons: `Sketch of the Mona Lisa by Raphael.jpg`. JPEG imzası doğrulandı, Windows Defender
taramasında tehdit bulunmadı, 713×1000 olarak yeniden kodlandı.

## Arka plan müziği

Tüm kayıtlar Wikimedia Commons'tan alındı (Commons'un MP3 dönüşümü). Besteler kamu malıdır;
kayıtların lisansları aşağıdadır. Dosyalar MP3 imzası doğrulanıp Windows Defender ile tarandıktan
sonra `assets/audio/` klasörüne kondu.

| Dosya | Eser | Yorumcu | Lisans | Commons dosyası |
|---|---|---|---|---|
| goldberg-aria.mp3 | J. S. Bach — Goldberg Çeşitlemeleri, BWV 988: Aria | Kimiko Ishizaka (Open Goldberg) | CC0 | Kimiko Ishizaka - 01 - Aria.ogg |
| preludium-c.mp3 | J. S. Bach — Prelüd No. 1, Do majör, BWV 846 | Kimiko Ishizaka (Open Well-Tempered Clavier) | CC0 | Kimiko Ishizaka - Bach - Well-Tempered Clavier, Book 1 - 01 Prelude No. 1 in C major, BWV 846.ogg |
| ay-isigi.mp3 | L. van Beethoven — Piyano Sonatı No. 14 "Ay Işığı", I. Adagio sostenuto | (Commons'ta belirtilmemiş) | Kamu malı | Ludwig van Beethoven - sonata no. 14 in c sharp minor 'moonlight', op. 27 no. 2 - i. adagio sostenuto.ogg |
