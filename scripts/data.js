/**
 * MONOLİT // Dijital Müze — Eser ve Salon Verileri
 * Tüm görseller Wikimedia Commons'tan alınmış kamu malı (public domain) eserlerdir.
 * Kaynak listesi: CREDITS.md
 * Saf veri modülü; DOM'a her zaman textContent ile yazılır (innerHTML yok).
 * Eserler kronolojik sıradadır; "era" alanı eserin hangi salonda sergilendiğini belirler.
 */
(function (global) {
  "use strict";

  const SALONS = [
    { id: "ronesans", no: "01", title: "Rönesans", years: "1434 — 1563", tagline: "İnsanın, perspektifin ve antik dünyanın yeniden doğuşu." },
    { id: "barok", no: "02", title: "Barok ve Altın Çağ", years: "1642 — 1665", tagline: "Işık ile karanlığın sahnelendiği yüzyıl." },
    { id: "romantik", no: "03", title: "Romantizm ve Ötesi", years: "1818 — 1831", tagline: "Doğanın gücü, tarihin fırtınası, bireyin duyguları." },
    { id: "isik", no: "04", title: "Işığın Peşinde", years: "1872 — 1889", tagline: "Atölyeden çıkıp anı ve rengi yakalayan ressamlar." },
    { id: "modern", no: "05", title: "Moderne Açılan Kapı", years: "1893 — 1942", tagline: "Kaygı, sabır, altın ve gece: yeni yüzyılın sesleri." }
  ];

  // Görsellerin piksel ölçüleri: koridorda her kare, tablonun kendi oranına göre genişler
  const IMAGE_SIZES = {
    "adem": [1400, 635],
    "arnolfini": [1023, 1400],
    "atina-okulu": [1400, 1086],
    "aycicekleri": [1109, 1400],
    "babil-kulesi": [1400, 1024],
    "buyuk-dalga": [1400, 941],
    "ciglik": [1128, 1400],
    "gece-devriyesi": [1400, 1139],
    "gece-kuslari": [1400, 764],
    "grande-jatte": [1400, 932],
    "inci-kupeli-kiz": [1182, 1400],
    "izlenim": [1400, 1086],
    "kaplumbaga-terbiyecisi": [748, 1400],
    "las-meninas": [1216, 1400],
    "medusa": [1400, 956],
    "mona-lisa": [940, 1400],
    "opucuk": [1395, 1400],
    "ozgurluk": [1400, 1108],
    "sisli-deniz": [1093, 1400],
    "son-aksam-yemegi": [1400, 729],
    "venus": [1400, 879],
    "yildizli-gece": [1400, 1108],
    "zevkler-bahcesi": [1400, 797]
  };

  const ARTWORKS = [
    /* ---------------- 01 · RÖNESANS ---------------- */
    {
      id: "arnolfini",
      img: "assets/art/arnolfini.jpg",
      title: "Arnolfini Portresi",
      artist: "Jan van Eyck",
      year: "1434",
      technique: "Meşe panel üzerine yağlı boya",
      size: "82,2 × 60 cm",
      location: "National Gallery, Londra",
      era: "ronesans",
      moods: ["gizemli", "dingin"],
      short: "Bir çift, bir oda ve arka duvardaki küçük dışbükey aynada saklanan iki gizemli ziyaretçi.",
      story: "Van Eyck, yağlı boyayı ince ve saydam katmanlar hâlinde kullanmanın ilk büyük ustalarındandır; kumaşların dokusu, pirinç avizenin parıltısı ve köpeğin tüyleri bu sayede neredeyse dokunulabilir görünür. Odanın arkasındaki dışbükey ayna, sahneyi tersinden gösterir ve kapıda duran iki kişiyi yansıtır; bunlardan birinin ressamın kendisi olduğu düşünülür.",
      fact: "Aynanın üzerindeki duvarda Latince 'Jan van Eyck buradaydı, 1434' yazar: ressam imzasını bir tanıklık notu gibi atmıştır."
    },
    {
      id: "venus",
      img: "assets/art/venus.jpg",
      title: "Venüs'ün Doğuşu",
      artist: "Sandro Botticelli",
      year: "y. 1484–1486",
      technique: "Tuval üzerine tempera",
      size: "172,5 × 278,9 cm",
      location: "Uffizi Galerisi, Floransa",
      era: "ronesans",
      moods: ["dingin"],
      short: "Aşk tanrıçası Venüs, denizden doğmuş olarak bir deniz kabuğu üzerinde kıyıya sürükleniyor.",
      story: "Rönesans Floransa'sında antik mitolojinin yeniden keşfinin simgesi olan bu eserde, rüzgâr tanrısı Zefir ile eşlikçisi Venüs'ü kıyıya doğru üflerken, mevsimlerin perisi onu çiçekli bir pelerinle karşılıyor. Botticelli, anatomik doğruluktan çok zarafeti ve çizginin ritmini önemser: Venüs'ün uzun boynu ve dengesiz duruşu gerçekçi değildir, ama figüre rüya gibi bir hafiflik verir.",
      fact: "Dini olmayan bir konunun bu kadar büyük boyutta resmedilmesi, dönemi için oldukça cesur bir adımdı."
    },
    {
      id: "zevkler-bahcesi",
      img: "assets/art/zevkler-bahcesi.jpg",
      title: "Dünyevi Zevkler Bahçesi",
      artist: "Hieronymus Bosch",
      year: "y. 1490–1510",
      technique: "Meşe panel üzerine yağlı boya (üç parçalı)",
      size: "205,5 × 384,9 cm",
      location: "Prado Müzesi, Madrid",
      era: "ronesans",
      moods: ["gizemli"],
      short: "Cennetten cehenneme uzanan, yüzlerce tuhaf yaratıkla dolu üç parçalı bir rüya.",
      story: "Eser, üç panelden oluşan bir triptiktir: solda Cennet Bahçesi, ortada çıplak insanların dev meyveler ve hayvanlarla dolu bir bahçede eğlendiği sahne, sağda ise karanlık ve ürkütücü bir cehennem. Bosch'un hayal gücünden çıkan melez yaratıklar, beş yüz yıldır farklı biçimlerde yorumlanıyor; eserin tam anlamı hâlâ tartışmalıdır.",
      fact: "Kanatlar kapatıldığında dış yüzde, gri tonlarla resmedilmiş, cam bir küre içindeki dünyanın yaratılışı görünür."
    },
    {
      id: "son-aksam-yemegi",
      img: "assets/art/son-aksam-yemegi.jpg",
      title: "Son Akşam Yemeği",
      artist: "Leonardo da Vinci",
      year: "y. 1495–1498",
      technique: "Sıva üzerine tempera ve yağlı boya",
      size: "460 × 880 cm",
      location: "Santa Maria delle Grazie, Milano",
      era: "ronesans",
      moods: ["dramatik"],
      short: "İsa'nın 'Biriniz bana ihanet edecek' dediği an ve on iki havarinin şaşkın tepkileri.",
      story: "Leonardo, bir manastırın yemekhane duvarına yaptığı bu eserde havarileri üçerli gruplar hâlinde, her biri farklı bir duyguyla resmetti. Perspektif çizgilerinin hepsi İsa'nın başında birleşir; bu yüzden göz, ne kadar kalabalık olursa olsun sahnenin merkezine çekilir.",
      fact: "Leonardo klasik fresk yerine kuru duvara deneysel bir teknik uyguladı; boya daha kendi yaşamı sırasında dökülmeye başladı ve eser 1978–1999 arasında uzun bir restorasyon geçirdi."
    },
    {
      id: "mona-lisa",
      img: "assets/art/mona-lisa.jpg",
      title: "Mona Lisa",
      artist: "Leonardo da Vinci",
      year: "y. 1503–1519",
      technique: "Kavak ağacı panel üzerine yağlı boya",
      size: "77 × 53 cm",
      location: "Louvre Müzesi, Paris",
      era: "ronesans",
      moods: ["dingin", "gizemli"],
      short: "Dünyanın en çok ziyaret edilen tablosu; meşhur gülümsemesi beş yüz yıldır tartışılıyor.",
      story: "Leonardo, ışık ile gölge arasındaki geçişleri duman gibi yumuşatan 'sfumato' tekniğini bu portrede ustalıkla kullanır. Dudak ve göz kenarlarındaki keskin çizgilerin olmaması, gülümsemenin baktığınız noktaya göre değişiyormuş gibi görünmesine yol açar. Arka plandaki manzara, figürün iki yanında farklı yüksekliklerde akan bir ufuk çizgisiyle tabloya hafif bir huzursuzluk katar.",
      fact: "1911'de Louvre'dan çalındı ve iki yıl sonra Floransa'da bulundu; tablonun dünya çapındaki şöhreti en çok bu hırsızlıkla büyüdü."
    },
    {
      id: "adem",
      img: "assets/art/adem.jpg",
      title: "Âdem'in Yaratılışı",
      artist: "Michelangelo",
      year: "y. 1508–1512",
      technique: "Fresk",
      size: "yaklaşık 280 × 570 cm",
      location: "Sistina Şapeli, Vatikan",
      era: "ronesans",
      moods: ["dramatik"],
      short: "Sistina Şapeli'nin tavanında, birbirine uzanan ama hiç dokunmayan iki parmak.",
      story: "Michelangelo, Sistina Şapeli'nin tavanını dört yılda, iskele üzerinde çalışarak boyadı. Bu sahnede Tanrı, melekler arasında Âdem'e doğru uzanır; iki parmak arasındaki küçük boşluk, yaratılışın gerçekleşmek üzere olduğu anı dondurur. Fresk tekniğinde boya, henüz kurumamış yaş sıvaya uygulanır; bu yüzden ressam her gün yalnızca kurumadan bitirebileceği kadar alanı sıvatırdı.",
      fact: "Bazı araştırmacılara göre Tanrı'yı ve melekleri çevreleyen kırmızı örtünün biçimi bir insan beynine benziyor."
    },
    {
      id: "atina-okulu",
      img: "assets/art/atina-okulu.jpg",
      title: "Atina Okulu",
      artist: "Raffaello Sanzio",
      year: "1509–1511",
      technique: "Fresk",
      size: "yaklaşık 500 × 770 cm",
      location: "Vatikan Sarayı (Stanza della Segnatura), Vatikan",
      era: "ronesans",
      moods: ["dingin"],
      short: "Antik çağın büyük düşünürleri, görkemli bir kemerin altında tek bir sahnede buluşuyor.",
      story: "Raffaello, felsefeyi simgeleyen bu fresk için antik dünyanın düşünürlerini bir araya getirdi. Merkezde, parmağıyla gökyüzünü gösteren Platon ve elini yere doğru tutan Aristoteles yürür: biri idealar dünyasını, diğeri gözlemlenebilir dünyayı temsil eder. Derinlik hissi veren mimari, Rönesans perspektifinin en etkileyici örneklerinden biridir.",
      fact: "Platon figürünün Leonardo da Vinci'ye benzetilerek yapıldığı düşünülür; Raffaello sağ kenarda kendi portresini de izleyiciye bakarken resmetmiştir."
    },
    {
      id: "babil-kulesi",
      img: "assets/art/babil-kulesi.jpg",
      title: "Babil Kulesi",
      artist: "Pieter Bruegel (Yaşlı)",
      year: "1563",
      technique: "Meşe panel üzerine yağlı boya",
      size: "114 × 155 cm",
      location: "Kunsthistorisches Museum, Viyana",
      era: "ronesans",
      moods: ["gizemli", "dramatik"],
      short: "Bulutlara uzanan dev bir kule ve onu inşa eden binlerce minicik insan.",
      story: "Bruegel, Tevrat'taki Babil Kulesi hikâyesini kendi döneminin bir liman kentine taşıdı. Kulenin kemerli katları Roma'daki Kolezyum'u hatırlatır. Yakından bakıldığında vinçler, iskeleler, taş ustaları ve limandaki gemiler gibi sayısız küçük ayrıntı görülür; ama kule eğiktir ve katlar tam oturmaz, yani yapı daha bitmeden çökmeye mahkûmdur.",
      fact: "Bruegel'in aynı konuyu işleyen, daha küçük ve daha karanlık ikinci bir versiyonu Rotterdam'daki Boijmans Van Beuningen Müzesi'ndedir."
    },

    /* ---------------- 02 · BAROK VE ALTIN ÇAĞ ---------------- */
    {
      id: "gece-devriyesi",
      img: "assets/art/gece-devriyesi.jpg",
      title: "Gece Devriyesi",
      artist: "Rembrandt van Rijn",
      year: "1642",
      technique: "Tuval üzerine yağlı boya",
      size: "379,5 × 453,5 cm",
      location: "Rijksmuseum, Amsterdam",
      era: "barok",
      moods: ["dramatik"],
      short: "Bir sivil muhafız birliğinin harekete geçtiği an, sahne ışığı gibi bir aydınlatmayla.",
      story: "O dönemde grup portreleri genellikle sıra sıra dizilmiş durağan figürlerden oluşurdu. Rembrandt ise yüzbaşı Frans Banninck Cocq ve birliğini yürüyüşe geçerken, hareket hâlinde resmetti. Işık ile karanlık arasındaki sert karşıtlık (chiaroscuro), izleyicinin gözünü sahnenin merkezine, yüzbaşıya ve sarılar içindeki teğmene yönlendirir.",
      fact: "Aslında bir gündüz sahnesidir; 'Gece Devriyesi' adını, zamanla kararan vernik katmanı yüzünden almıştır."
    },
    {
      id: "las-meninas",
      img: "assets/art/las-meninas.jpg",
      title: "Las Meninas (Nedimeler)",
      artist: "Diego Velázquez",
      year: "1656",
      technique: "Tuval üzerine yağlı boya",
      size: "318 × 276 cm",
      location: "Prado Müzesi, Madrid",
      era: "barok",
      moods: ["gizemli"],
      short: "Küçük prenses, nedimeleri ve tuvalinin başında bize bakan ressamın kendisi.",
      story: "İspanyol sarayında geçen bu sahnenin merkezinde küçük Prenses Margarita ve onu çevreleyen nedimeler vardır. Solda, dev bir tuvalin arkasında Velázquez kendisini resmetmiştir. Arka duvardaki aynada Kral IV. Felipe ile Kraliçe Mariana görünür: yani ressam aslında onları resmediyordur ve biz, izleyiciler olarak, kral ile kraliçenin durduğu yerdeyizdir.",
      fact: "Picasso, 1957'de bu tek eseri yeniden yorumlayan 58 parçalık bir seri yaptı; seri bugün Barselona'daki Picasso Müzesi'ndedir."
    },
    {
      id: "inci-kupeli-kiz",
      img: "assets/art/inci-kupeli-kiz.jpg",
      title: "İnci Küpeli Kız",
      artist: "Johannes Vermeer",
      year: "y. 1665",
      technique: "Tuval üzerine yağlı boya",
      size: "44,5 × 39 cm",
      location: "Mauritshuis, Lahey",
      era: "barok",
      moods: ["dingin", "gizemli"],
      short: "Karanlık bir fondan omzunun üzerinden bize dönen bir kız ve ışıkta parlayan büyük bir inci.",
      story: "Bu eser bir portre değil, Hollandaca 'tronie' denen bir tür: belirli bir kişiyi değil, bir ifadeyi ya da tipi resmeden çalışma. Kızın kimliği bilinmiyor. Vermeer, türbandaki yoğun maviyi Afganistan'dan gelen ve altından değerli sayılan lapis lazuli taşından elde edilen ultramarin pigmentiyle yaptı. İncinin kendisi ise yalnızca birkaç fırça darbesinden oluşan bir ışık yansımasıdır.",
      fact: "Sıklıkla 'Kuzeyin Mona Lisa'sı' olarak anılır."
    },

    /* ---------------- 03 · ROMANTİZM VE ÖTESİ ---------------- */
    {
      id: "sisli-deniz",
      img: "assets/art/sisli-deniz.jpg",
      title: "Sisli Deniz Üzerindeki Gezgin",
      artist: "Caspar David Friedrich",
      year: "y. 1818",
      technique: "Tuval üzerine yağlı boya",
      size: "94,8 × 74,8 cm",
      location: "Hamburger Kunsthalle, Hamburg",
      era: "romantik",
      moods: ["dingin", "gizemli"],
      short: "Kayalık bir zirvede, sırtı bize dönük bir adam, sislerle kaplı uçsuz bucaksız bir manzaraya bakıyor.",
      story: "Alman Romantizminin simgesi olan bu eserde figür, sırtı izleyiciye dönük biçimde resmedilmiştir; böylece biz de onun gözünden manzaraya bakarız. Sis denizinin içinden yükselen kayalar ve uzak dağlar, doğanın insanı aşan büyüklüğünü ve bireyin iç dünyasını aynı anda anlatır.",
      fact: "Friedrich'in sık kullandığı bu sırtı dönük figür tekniğine Almanca 'Rückenfigur' denir."
    },
    {
      id: "medusa",
      img: "assets/art/medusa.jpg",
      title: "Medusa'nın Salı",
      artist: "Théodore Géricault",
      year: "1818–1819",
      technique: "Tuval üzerine yağlı boya",
      size: "491 × 716 cm",
      location: "Louvre Müzesi, Paris",
      era: "romantik",
      moods: ["dramatik"],
      short: "Batan bir gemiden kurtulanlar, ufukta beliren bir yelkene umutsuzca el sallıyor.",
      story: "1816'da Fransız fırkateyni Méduse, Batı Afrika açıklarında karaya oturdu. Yaklaşık 150 kişi derme çatma bir sala bırakıldı ve günler süren açlık ve çaresizliğin sonunda yalnızca birkaç kişi kurtulabildi. Géricault bu güncel ve skandal olayı, genellikle tarihî ya da mitolojik konulara ayrılan devasa bir tuvale taşıyarak dönemin yönetimine karşı sert bir eleştiri yaptı.",
      fact: "Géricault, hayatta kalanlarla görüştü ve sahneyi doğru kurabilmek için atölyesinde salın bir maketini yaptırdı."
    },
    {
      id: "ozgurluk",
      img: "assets/art/ozgurluk.jpg",
      title: "Halka Yol Gösteren Özgürlük",
      artist: "Eugène Delacroix",
      year: "1830",
      technique: "Tuval üzerine yağlı boya",
      size: "260 × 325 cm",
      location: "Louvre Müzesi, Paris",
      era: "romantik",
      moods: ["dramatik"],
      short: "Elinde üç renkli bayrakla barikatların üzerinden halkı ileri çağıran bir kadın: Özgürlük.",
      story: "Delacroix bu eseri, 1830 Temmuz Devrimi'nin hemen ardından yaptı. Ortadaki kadın gerçek bir kişi değil, özgürlüğün kişileştirilmiş hâlidir; yanında farklı toplumsal sınıflardan insanlar yürür. Duman, toz ve hareketle dolu sahne, Romantizmin duygusal yoğunluğunu siyasi bir mesajla birleştirir.",
      fact: "Bayrağın ardındaki kadın figürü, Fransa'nın simgesi 'Marianne' imgesinin en tanınan örneklerinden biri hâline geldi."
    },
    {
      id: "buyuk-dalga",
      img: "assets/art/buyuk-dalga.jpg",
      title: "Kanagawa Açıklarında Büyük Dalga",
      artist: "Katsushika Hokusai",
      year: "y. 1831",
      technique: "Ahşap baskı (nishiki-e)",
      size: "yaklaşık 25,7 × 37,9 cm",
      location: "Birçok müzede baskısı bulunur (Met, British Museum vb.)",
      era: "romantik",
      moods: ["dramatik"],
      short: "Kayıkları yutmak üzere olan dev bir dalga ve uzakta küçücük kalan Fuji Dağı.",
      story: "Hokusai'nin 'Fuji Dağı'nın Otuz Altı Manzarası' serisinin en ünlü baskısıdır. Pençe gibi kıvrılan köpüklü dalga ön planı doldururken, Japonya'nın kutsal dağı Fuji arka planda dalganın bir parçası kadar küçük görünür. Bu eser tek bir tablo değil, ahşap kalıplarla binlerce kez basılmış bir baskıdır; bugün dünyanın pek çok müzesinde kopyaları bulunur.",
      fact: "Baskıdaki canlı mavi, Avrupa'dan ithal edilen ve o yıllarda Japonya'da yeni yaygınlaşan Prusya mavisidir."
    },

    /* ---------------- 04 · IŞIĞIN PEŞİNDE ---------------- */
    {
      id: "izlenim",
      img: "assets/art/izlenim.jpg",
      title: "İzlenim, Gün Doğumu",
      artist: "Claude Monet",
      year: "1872",
      technique: "Tuval üzerine yağlı boya",
      size: "48 × 63 cm",
      location: "Musée Marmottan Monet, Paris",
      era: "isik",
      moods: ["dingin"],
      short: "Sisli bir limanda, suya turuncu bir iz bırakarak doğan güneş.",
      story: "Monet, memleketi Le Havre'nin limanını sabahın erken saatlerinde, hızlı ve gevşek fırça darbeleriyle resmetti. Ayrıntılar yerine anlık ışık ve atmosfer öne çıkar: gemiler, vinçler ve kayıklar sisin içinde birer gölgeye dönüşür, turuncu güneş ise gri-mavi tonların arasında parlar.",
      fact: "Bir eleştirmen 1874'teki sergide bu tablonun adıyla alay ederek ressamlara 'izlenimciler' dedi; isim tuttu ve bütün bir sanat akımının adı oldu."
    },
    {
      id: "grande-jatte",
      img: "assets/art/grande-jatte.jpg",
      title: "Grande Jatte Adasında Bir Pazar Öğleden Sonrası",
      artist: "Georges Seurat",
      year: "1884–1886",
      technique: "Tuval üzerine yağlı boya",
      size: "207,5 × 308,1 cm",
      location: "Art Institute of Chicago, Chicago",
      era: "isik",
      moods: ["dingin"],
      short: "Seine Nehri kıyısında güneşli bir pazar günü: şemsiyeler, şapkalar, köpekler ve sessiz bir kalabalık.",
      story: "Seurat, renkleri paletinde karıştırmak yerine tuvale yan yana küçük saf renk noktaları koydu; renkler ancak uzaktan bakıldığında gözde birleşir. 'Noktacılık' (puantilizm) denen bu bilimsel yaklaşım, eserin yaklaşık iki yıl süren titiz bir çalışmayla tamamlanmasını gerektirdi.",
      fact: "Seurat bu büyük tablo için onlarca hazırlık çizimi ve küçük yağlı boya eskiz yaptı."
    },
    {
      id: "aycicekleri",
      img: "assets/art/aycicekleri.jpg",
      title: "Ayçiçekleri",
      artist: "Vincent van Gogh",
      year: "1888",
      technique: "Tuval üzerine yağlı boya",
      size: "92,1 × 73 cm",
      location: "National Gallery, Londra",
      era: "isik",
      moods: ["dingin"],
      short: "Bir vazoda, sarının neredeyse her tonunda açan ve solan ayçiçekleri.",
      story: "Van Gogh bu tabloyu, Arles'daki 'Sarı Ev'de arkadaşı Paul Gauguin'in kalacağı odayı süslemek için yaptı. Arka plandan vazoya, çiçeklere kadar neredeyse her şey sarıdır; o dönemde yeni üretilen parlak sarı pigmentler, bu cesur denemeyi mümkün kıldı. Çiçeklerin bir kısmı taze, bir kısmı ise solmaya yüz tutmuştur.",
      fact: "Van Gogh ayçiçeği konusunu birkaç kez tekrar resmetti; bu versiyonların bugün farklı ülkelerdeki müzelerde sergilenen birkaç örneği vardır."
    },
    {
      id: "yildizli-gece",
      img: "assets/art/yildizli-gece.jpg",
      title: "Yıldızlı Gece",
      artist: "Vincent van Gogh",
      year: "1889",
      technique: "Tuval üzerine yağlı boya",
      size: "73,7 × 92,1 cm",
      location: "Modern Sanat Müzesi (MoMA), New York",
      era: "isik",
      moods: ["gizemli", "dramatik"],
      short: "Girdap gibi dönen bir gökyüzü, alevi andıran bir selvi ağacı ve uyuyan bir köy.",
      story: "Van Gogh bu tabloyu, Fransa'nın güneyindeki Saint-Rémy-de-Provence'ta kaldığı akıl hastanesinde, odasının penceresinden gördüğü manzaraya dayanarak yaptı. Gece sahnesini gündüz, hafızasından resmetti; köy ise büyük ölçüde hayal ürünüdür. Kalın ve kıvrımlı fırça darbeleri, gökyüzüne neredeyse fiziksel bir hareket kazandırır.",
      fact: "Van Gogh kendisi bu tabloyu pek başarılı bulmamıştı; bugün ise dünyanın en tanınan eserlerinden biri."
    },

    /* ---------------- 05 · MODERNE AÇILAN KAPI ---------------- */
    {
      id: "ciglik",
      img: "assets/art/ciglik.jpg",
      title: "Çığlık",
      artist: "Edvard Munch",
      year: "1893",
      technique: "Karton üzerine yağlı boya, tempera ve pastel",
      size: "91 × 73,5 cm",
      location: "Norveç Ulusal Müzesi, Oslo",
      era: "modern",
      moods: ["dramatik", "gizemli"],
      short: "Kan kırmızısı bir gökyüzünün altında, kulaklarını kapatan bir figür: modern kaygının simgesi.",
      story: "Munch, bu eserin bir akşam yürüyüşünde gün batımının gökyüzünü kana bulanmış gibi gösterdiği bir andan doğduğunu anlatır: 'Doğayı delip geçen sonsuz bir çığlık hissettim.' Figür çığlık atan kişi değil, o çığlığı duyan kişidir. Munch bu konuyu boya, pastel ve taşbaskı olmak üzere birçok farklı versiyonla tekrar ele almıştır.",
      fact: "Tablonun köşesindeki 'Ancak bir deli tarafından yapılmış olabilir' notunun, 2021'deki incelemede Munch'un kendi el yazısı olduğu anlaşıldı."
    },
    {
      id: "kaplumbaga-terbiyecisi",
      img: "assets/art/kaplumbaga-terbiyecisi.jpg",
      title: "Kaplumbağa Terbiyecisi",
      artist: "Osman Hamdi Bey",
      year: "1906",
      technique: "Tuval üzerine yağlı boya",
      size: "221,5 × 120 cm",
      location: "Pera Müzesi, İstanbul",
      era: "modern",
      moods: ["dingin", "gizemli"],
      short: "Elinde ney, sırtında nakkare taşıyan yaşlı bir adam, kaplumbağaları eğitmeye çalışıyor.",
      story: "Osman Hamdi Bey, Türk resminin öncülerinden olmasının yanı sıra İstanbul Arkeoloji Müzeleri'nin ve bugünkü Mimar Sinan Güzel Sanatlar Üniversitesi'nin temelini oluşturan Sanayi-i Nefise Mektebi'nin kurucusudur. Tablodaki figürün ressamın kendisi olduğu düşünülür. Eser çoğu zaman, yavaş ilerleyen yenilikleri ve sabırla yürütülen eğitimi anlatan ince bir eleştiri olarak yorumlanır.",
      fact: "Tablonun 1907 tarihli ikinci bir versiyonu da vardır. Pera Müzesi'ndeki ilk versiyon 2004'te satın alındığında, Türkiye'de o güne dek en yüksek fiyata satılan tablo olmuştu."
    },
    {
      id: "opucuk",
      img: "assets/art/opucuk.jpg",
      title: "Öpücük",
      artist: "Gustav Klimt",
      year: "1907–1908",
      technique: "Tuval üzerine yağlı boya ve altın varak",
      size: "180 × 180 cm",
      location: "Belvedere Sarayı, Viyana",
      era: "modern",
      moods: ["dingin"],
      short: "Altın bir pelerine sarılmış iki âşık, çiçeklerle dolu bir uçurumun kenarında.",
      story: "Klimt'in 'Altın Dönemi'nin doruk noktası olan bu eserde gerçek altın varak kullanılmıştır. Erkeğin pelerinindeki keskin dikdörtgen desenler ile kadının elbisesindeki yuvarlak, çiçekli motifler birbirine karışarak iki figürü tek bir altın biçimde birleştirir. Bizans mozaiklerinden etkilenen bu yüzey, tabloya hem çağdaş hem de kutsal bir hava verir.",
      fact: "Avusturya devleti eseri, Klimt daha tamamlamadan 1908'de satın aldı."
    },
    {
      id: "gece-kuslari",
      img: "assets/art/gece-kuslari.jpg",
      title: "Gece Kuşları",
      artist: "Edward Hopper",
      year: "1942",
      technique: "Tuval üzerine yağlı boya",
      size: "84,1 × 152,4 cm",
      location: "Art Institute of Chicago, Chicago",
      era: "modern",
      moods: ["gizemli", "dingin"],
      short: "Gece yarısı ıssız bir caddede, floresan ışığıyla parlayan bir lokantada oturan dört yabancı.",
      story: "Hopper, sahnenin New York'ta Greenwich Village'daki bir lokantadan esinlendiğini, ama mekânı sadeleştirip büyüttüğünü anlatmıştır. Büyük cam vitrin, içerideki insanları bir akvaryumdaki gibi sergiler; yine de kimse birbirine bakmaz. Dışarıdaki karanlık cadde boştur ve lokantanın dışarı açılan bir kapısı görünmez: izleyici içeriyi görür ama içeri giremez. Eser, büyük kentteki yalnızlığın en tanınan imgelerinden biri hâline gelmiştir.",
      fact: "Art Institute of Chicago tabloyu, tamamlanmasından yalnızca birkaç ay sonra, 1942'de 3.000 dolara satın aldı; eser o günden beri aynı müzededir."
    }
  ];

  const ERA_LABELS = {};
  SALONS.forEach(function (s) { ERA_LABELS[s.id] = s.title; });

  global.MonolitData = { ARTWORKS: ARTWORKS, SALONS: SALONS, ERA_LABELS: ERA_LABELS, IMAGE_SIZES: IMAGE_SIZES };
})(window);
