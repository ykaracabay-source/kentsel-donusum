let lastReadingId = null;
let lastSplitTriggerEl = null;
let previousLawKey = null;
let selectedQuoteBuffer = '';
let activeQuizData = [];
let quizAnswers = {};
const NOTES_STORAGE_KEY = 'kentsel_donusum_notlar_v1';

// 1. TÜRKÇE KARAKTER DUYARLI NORMALİZASYON
function trNorm(str) {
  if (!str) return '';
  return str.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
    .replace(/i̇/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').trim();
}

// 2. OTOMATİK LATEX ($ ve \text) TEMİZLEYİCİ
function cleanLatexString(str) {
  if (!str) return '';
  return str
    .replace(/\$H_N\s*\\le\s*25\\text\{\s*m\}\$/g, 'Hn ≤ 25 m')
    .replace(/\$Ek-7\/B\^\{\\prime\}\$/g, 'Ek-7/B')
    .replace(/\$\\frac\{2\/7\}\{1964\}\$/g, '2/7/1964')
    .replace(/\$\\frac\{1\}\{7\}\/1964\$/g, '1/7/1964')
    .replace(/\$4\^\{\\prime\}\\dot\{u\}\$/g, "4'ü")
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\pm/g, '±')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\$([^$]+)\$/g, '$1');
}

function cleanPageMathArtifacts(rootEl) {
  const target = rootEl || document.body;
  if (!target) return;
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, null, false);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    if (node.nodeValue && (node.nodeValue.includes('$') || node.nodeValue.includes('\\'))) {
      node.nodeValue = cleanLatexString(node.nodeValue);
    }
  });
}

// 3. 6306 UYGULAMA YÖNETMELİĞİ RESMİ EKLERİ (EK-1 .. EK-13) TAM ŞABLON VERİTABANI
const YON_EK_DB = {
  'Ek-1': {
    title: 'EK-1: 6306 Sayılı Kanun Kapsamında Riskli Yapı Tespiti Lisans Belgesi',
    ref: '6306 Uygulama Yönetmeliği • Madde 6/4 (B-4 Formatlı Resmi Lisans Belgesi)',
    formText: `T.C.
ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI
Kentsel Dönüşüm Başkanlığı

RİSKLİ YAPI TESPİTİ LİSANS BELGESİ (EK-1)

Belge No          : [LİSANS BELGE NO]
Veriliş Tarihi    : [GÜN / AY / YIL]
Kuruluş Unvanı    : [LİSANSLI KURUM VEYA KURULUŞUN TAM UNVANI]
Vergi Dairesi/No  : [VERGİ DAİRESİ VE NUMARASI]
UETS Adresi       : [ULUSAL ELEKTRONİK TEBLİGAT ADRESİ]

Yukarıda unvanı yazılı kurum/kuruluş, 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun ve Uygulama Yönetmeliğinin 6 ncı maddesi uyarınca herhangi bir alan ile sınırlı olmaksızın Ülke genelinde RİSKLİ YAPI TESPİTİ yapmaya yetkilendirilmiştir.

KENTSEL DÖNÜŞÜM BAŞKANI`
  },
  'Ek-2': {
    title: 'EK-2: Riskli Yapıların Tespit Edilmesine İlişkin Esaslar (Teknik Kurallar Özeti)',
    ref: '6306 Uygulama Yönetmeliği • Madde 7/1 ve Madde 10/7',
    formText: `6306 SAYILI KANUN UYGULAMA YÖNETMELİĞİ EK-2 ESASLARI ÖZETİ

1. KAPSAM SINIRI (Hn ≤ 25 m veya 8 Kat):
Ek-2 Esasları, yalnızca yüksekliği Hn ≤ 25 m veya zemin döşemesi üstü 8 katı geçmeyen betonarme ve yığma binaların riskli yapı tespiti için kullanılır. Daha yüksek binalar ile çelik ve prefabrike binalarda Deprem Yönetmeliği (TBDY) kullanılır.

2. RÖLEVE VE SAHA İNCELEMESİ:
- Mevcut mimari ve statik projeler belediyeden temin edilir; yoksa taşıyıcı sistem rölevesi çıkarılır.
- Kritik katta kolon ve perde boyutları, donatı adetleri (röntgen ve sıyırma ile) ve karot numuneleri (basınç dayanımı) tespit edilir.

3. DEĞERLENDİRME VE KARAR:
- Bina deprem performans değerlendirmesi veya güçlendirme projesi için Ek-2 kullanılamaz.
- Elektronik yazılım sistemi (ARAAD) üzerinden 3 boyutlu modelleme yapılarak binanın "Riskli Yapı" olup olmadığı karara bağlanır.`
  },
  'Ek-3': {
    title: 'EK-3: Riskli Yapı Tespiti Lisans Başvurusu Taahhütnamesi',
    ref: '6306 Uygulama Yönetmeliği • Madde 6/4-e',
    formText: `TAAHHÜTNAME (EK-3)
KENTSEL DÖNÜŞÜM BAŞKANLIĞINA

6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun ve Uygulama Yönetmeliği kapsamında yürüteceğimiz riskli yapı tespiti faaliyetlerinde;
1- Ek-2'de yer alan Riskli Yapıların Tespit Edilmesine İlişkin Esaslara, mesleki ve teknik kurallara tam olarak uyacağımızı,
2- Mevcut olmayan, inşaat halinde olup ikamet edilmeyen veya statik bütünlüğü bozulmuş metruk yapılar hakkında rapor düzenlemeyeceğimizi,
3- Görev alacak mühendislerimizin başka bir lisanslı kuruluşta görev almadığını ve ortak olmadığını,
4- Gerçeğe aykırı bilgi ve belge sunulması halinde 6306 sayılı Kanun m.3/8 idari yaptırımlarını ve 5237 sayılı TCK hükümlerini kabul ettiğimizi beyan ve taahhüt ederiz. [TARİH]

Yetkili İmza / Kaşe`
  },
  'Ek-4': {
    title: 'EK-4: Riskli Alan Teklifi Yapı Değerlendirme Formu (%65 Aykırılık Tespiti)',
    ref: '6306 Uygulama Yönetmeliği • Madde 5/2-b',
    formText: `RİSKLİ ALAN TEKLİFİ YAPI DEĞERLENDİRME FORMU (EK-4)
(Üzerindeki toplam yapı sayısının en az %65'i imar mevzuatına aykırı olan alanlar için)

İl / İlçe / Mahalle : [İL / İLÇE / MAHALLE]
Teklif Alan Büyüklüğü: [ ... m² / Hektar ]
Alandaki Toplam Yapı Sayısı: [ ... Adet ]

Sıra | Ada/Parsel | UAVT Bina Kodu | Yapı Ruhsatı (Var/Yok) | İskân (Var/Yok) | İmar Mevzuatına Uygunluk Durumu
1    | [ ... ]    | [ ... ]        | [Yok / Sonradan]       | [Yok]           | [İmar Mevzuatına Aykırı]
2    | [ ... ]    | [ ... ]        | [Yok / Sonradan]       | [Yok]           | [İmar Mevzuatına Aykırı]

İmar Mevzuatına Aykırı Yapı Oranı: % [En Az %65 Olmalıdır]`
  },
  'Ek-5': {
    title: 'EK-5: Uygulama Alanında Anlaşma İle Satın Alma / Trampa Tutanağı',
    ref: '6306 Uygulama Yönetmeliği • Madde 13/7 (Ferağ Beyanı Hükmündedir)',
    formText: `6306 SAYILI KANUN KAPSAMINDA ANLAŞMA İLE SATIN ALMA / TRAMPA TUTANAĞI (EK-5)

Taşınmazın İli / İlçesi / Mahallesi : [İL / İLÇE / MAHALLE]
Ada / Parsel / Bağımsız Bölüm No    : [ADA / PARSEL / BB NO]
Malikin Adı Soyadı ve T.C. Kimlik No: [AD SOYAD - T.C. NO]
Malikin Arsa Payı / Hissesi         : [ ... / ... ]
Tespit Edilen Satın Alma / Rayiç Bedeli: [ .................... TL ]

Yukarıda bilgileri yazılı taşınmazın 6306 sayılı Kanunun 6 ncı maddesinin beşinci fıkrasının (b) bendi ve Uygulama Yönetmeliğinin 13 üncü maddesinin yedinci fıkrası uyarınca yukarıda belirtilen bedel üzerinden Kentsel Dönüşüm Başkanlığınca satın alınmasını / trampasını; işbu tutanağın tapuda ferağ beyanı ve Başkanlık adına yapılacak resen tescilin hukuki sebebi sayılacağını, mevcut takyidatların satış bedeli üzerinde devam edeceğini kabul ve beyan ederim. [TARİH]

MALİK / YETKİLİ TEMSİLCİSİ                         BAŞKANLIK YETKİLİ PERSONELİ
(Ad Soyad - İmza)                                  (Ad Soyad - Unvan - İmza)`
  },
  'Ek-6': {
    title: 'EK-6: Riskli Yapı Tespiti Bina Askı ve Muhtarlık İlan Tutanağı (15 Gün İtiraz)',
    ref: '6306 Uygulama Yönetmeliği • Madde 7/4 (Eski Ek-5 Askı Tutanağı)',
    formText: `T.C.
[İL VALİLİĞİ / KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ / BELEDİYE BAŞKANLIĞI]
RİSKLİ YAPI TESPİTİ BİNA ASKI VE MUHTARLIK İLAN TUTANAĞI (EK-6)

YAPI KİMLİK NUMARASI (YKN) : [YKN NUMARASI]
İLİ / İLÇESİ / MAHALLESİ   : [İL / İLÇE / MAHALLE]
ADA / PARSEL NO            : [ADA] Ada, [PARSEL] Parsel
AÇIK ADRESİ (UAVT)         : [CADDE / SOKAK / DIŞ KAPI NO]
BİNA ASKI / İLAN TARİHİ    : [GÜN / AY / YIL] — İLAN BİTİŞ (TEBLİĞ) TARİHİ: [GÜN / AY / YIL]

BİLDİRİM VE İTİRAZ UYARISI:
Yukarıda kimlik bilgileri yazılı yapı, 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun kapsamında "RİSKLİ YAPI" olarak tespit edilmiştir.
1- İşbu tutanak, ayni ve şahsi hak sahiplerine tebliğ yerine kaim olmak üzere riskli yapıya asılmış, maliklere e-Devlet Kapısı üzerinden bildirilmiş ve ilgili muhtarlıkta ON BEŞ (15) GÜN süre ile ilan edilmiştir.
2- Riskli yapı tespit işlemi, muhtarlıkta yapılan 15 günlük ilanın SON GÜNÜ tüm ayni ve şahsi hak sahiplerine tebliğ edilmiş sayılır.
3- Yapı malikleri veya kanuni temsilcilerince, muhtarlık ilanının son gününden itibaren ON BEŞ (15) GÜN içinde yapının bulunduğu yerdeki Kentsel Dönüşüm Müdürlüğüne / yetki devri yapılmış İdareye verilecek bir dilekçe ile riskli yapı tespitine itiraz edilebilir.

DÜZENLEYEN GÖREVLİLER / MUHTARLIK ONAYI (İmza - Mühür)`
  },
  'Ek-7': {
    title: 'EK-7/A: Riskli Yapı Tahliye ve Yıktırma Askı ve İlan Tutanağı (En Çok 90 Gün Süre)',
    ref: '6306 Uygulama Yönetmeliği • Madde 8/2 ve 8/3',
    formText: `T.C.
[BELEDİYE BAŞKANLIĞI / KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ]
RİSKLİ YAPI TAHLİYE VE YIKTIRMA BİNA ASKI VE İLAN TUTANAĞI (EK-7/A)

YAPI KİMLİK NUMARASI (YKN) : [YKN NUMARASI]
İLİ / İLÇESİ / MAHALLESİ   : [İL / İLÇE / MAHALLE]
ADA / PARSEL NO            : [ADA] Ada, [PARSEL] Parsel
AÇIK ADRESİ                : [AÇIK ADRES]
MUHTARLIK İLAN SÜRESİ      : [BAŞLANGIÇ TARİHİ] – [BİTİŞ / TEBLİĞ TARİHİ] (15 Gün)
VERİLEN TAHLİYE VE YIKIM SÜRESİ: Tebliğ tarihinden itibaren [EN ÇOK 90] GÜNDÜR.

İHTAR VE BİLDİRİM:
1- Yukarıda bilgileri yazılı binanın "Riskli Yapı" tespiti kesinleşmiştir.
2- İşbu tutanak; yapıya asılmış, maliklere e-Devlet Kapısı üzerinden bildirilmiş ve ilgili muhtarlıkta 15 gün süre ile ilan edilmiştir. Muhtarlık ilanının son günü tüm ayni ve şahsi hak sahiplerine tebliğ edilmiş sayılır.
3- Tebliğ tarihinden itibaren verilen [90] günlük süre içerisinde yapının tahliye edilerek maliklerce yıktırılması (veya aynı süre içinde KMK m.19/2 uyarınca güçlendirme kararı ve ruhsatının alınması) gerekmektedir.
4- Verilen süre içinde yapı tahliye edilmediği ve yıktırılmadığı takdirde; mülki amir izni ve kolluk kuvveti desteği ile idari makamlarca resen tahliye edileceği ve yıktırılacağı (yıkım masraflarının 6183 sayılı Kanun uyarınca maliklerden hisseleri oranında tahsil edileceği) ihtaren tebliğ olunur.

İDARE YETKİLİSİ / MUHTARLIK ASKI ONAYI`
  },
  'Ek-7/A': {
    title: 'EK-7/A: Riskli Yapı Tahliye ve Yıktırma Askı ve İlan Tutanağı (En Çok 90 Gün Süre)',
    ref: '6306 Uygulama Yönetmeliği • Madde 8/2 ve 8/3 (Parsel Bazında Riskli Yapılar İçin)',
    formText: `T.C.
[BELEDİYE BAŞKANLIĞI / KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ]
RİSKLİ YAPI TAHLİYE VE YIKTIRMA BİNA ASKI VE İLAN TUTANAĞI (EK-7/A)

YAPI KİMLİK NUMARASI (YKN) : [YKN NUMARASI]
İLİ / İLÇESİ / MAHALLESİ   : [İL / İLÇE / MAHALLE]
ADA / PARSEL NO            : [ADA] Ada, [PARSEL] Parsel
AÇIK ADRESİ                : [AÇIK ADRES]
MUHTARLIK İLAN SÜRESİ      : [BAŞLANGIÇ TARİHİ] – [BİTİŞ / TEBLİĞ TARİHİ] (15 Gün)
VERİLEN TAHLİYE VE YIKIM SÜRESİ: Tebliğ tarihinden itibaren [EN ÇOK 90] GÜNDÜR.

İHTAR VE BİLDİRİM:
1- Yukarıda bilgileri yazılı binanın "Riskli Yapı" tespiti kesinleşmiştir.
2- İşbu tutanak; yapıya asılmış, maliklere e-Devlet Kapısı üzerinden bildirilmiş ve ilgili muhtarlıkta 15 gün süre ile ilan edilmiştir. Muhtarlık ilanının son günü tüm ayni ve şahsi hak sahiplerine tebliğ edilmiş sayılır.
3- Tebliğ tarihinden itibaren verilen [90] günlük süre içerisinde yapının tahliye edilerek maliklerce yıktırılması (veya aynı süre içinde KMK m.19/2 uyarınca güçlendirme kararı ve ruhsatının alınması) gerekmektedir.
4- Verilen süre içinde yapı tahliye edilmediği ve yıktırılmadığı takdirde; mülki amir izni ve kolluk kuvveti desteği ile idari makamlarca resen tahliye edileceği ve yıktırılacağı (yıkım masraflarının 6183 sayılı Kanun uyarınca maliklerden hisseleri oranında tahsil edileceği) ihtaren tebliğ olunur.

İDARE YETKİLİSİ / MUHTARLIK ASKI ONAYI`
  },
  'Ek-7/B': {
    title: 'EK-7/B: Riskli Alan ve Rezerv Yapı Alanlarında Tahliye ve Yıktırma Askı Tutanağı',
    ref: '6306 Uygulama Yönetmeliği • Madde 8/2 ve Madde 17/1 (Alan Uygulamaları İçin)',
    formText: `T.C.
[KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ / BELEDİYE BAŞKANLIĞI / TOKİ]
RİSKLİ ALAN VE REZERV YAPI ALANLARINDA TAHLİYE VE YIKTIRMA TUTANAĞI (EK-7/B)

UYGULAMA ALANI / ETAP ADI  : [RİSKLİ ALAN / REZERV YAPI ALANI ADI]
ADA / PARSEL / ADRES       : [ADA / PARSEL / AÇIK ADRES]
MUHTARLIK İLAN SÜRESİ      : [BAŞLANGIÇ TARİHİ] – [BİTİŞ / TEBLİĞ TARİHİ] (15 Gün)
VERİLEN SON TAHLİYE SÜRESİ : Tebliğ tarihinden itibaren [EN AZ 30] GÜNDÜR.

İHTAR:
6306 sayılı Kanun kapsamında yürütülen alan uygulaması çerçevesinde verilen ilk sürede tahliyesi gerçekleştirilmeyen yukarıdaki yapının; işbu tutanağın muhtarlıkta 15 günlük ilanının son gününden itibaren [30] gün içinde su, elektrik, telefon ve doğalgaz borçları ile vergileri ödenerek boş olarak teslim edilmesi; aksi takdirde hizmetlerin durdurularak mülki amir ve kolluk kuvveti desteğiyle idari makamlarca zorla tahliye ve yıkım işleminin gerçekleştirileceği ihtaren bildirilir.`
  },
  'Ek-8': {
    title: 'EK-8: Riskli Yapılarda Salt Çoğunlukla Alınan Karar ve Anlaşma Teklifinin Katılmayan Maliklere Bildirim Formu',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (15 Günlük Teklif İnceleme ve Kabul Bildirimi)',
    formText: `6306 SAYILI KANUN KAPSAMINDA RİSKLİ YAPILARDA ALINAN KARARIN VE ANLAŞMA ŞARTLARINI İHTİVA EDEN TEKLİFİN KARARA KATILMAYAN MALİKLERE BİLDİRİLMESİNE İLİŞKİN FORM (EK-8)

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
ADA / PARSEL NO ve YAPI KİMLİK NO   : [ADA] Ada, [PARSEL] Parsel — YKN: [YKN]
AÇIK ADRESİ                         : [AÇIK ADRES]
SALT ÇOĞUNLUK KARAR TARİHİ VE ORANI : [GÜN/AY/YIL] — Kabul Oranı: % [ > 50,00 ]
TEKLİFİN VE SÖZLEŞMENİN İNCELENECEĞİ YER/ADRES: [MUHTARLIK VEYA İL SINIRLARI İÇİNDEKİ AÇIK ADRES]
MUHTARLIK İLAN TARİHLERİ (15 GÜN)   : Askı Tarihi: [../../20..] — İndirme (Tebliğ) Tarihi: [../../20..]

KARARA KATILMAYAN MALİKLERE YASAL İHTAR VE BİLDİRİM:
1- Yukarıda bilgileri yazılı taşınmazda 6306 sayılı Kanunun 6 ncı maddesinin birinci fıkrası ve Uygulama Yönetmeliğinin 15 inci maddesinin ikinci fıkrası uyarınca hisseleri oranında paydaşların salt çoğunluğu (>%50) ile yeniden bina yaptırılması / kat karşılığı inşaat sözleşmesi / tevhit kararı alınmıştır.
2- Alınan karar tutanağı ve anlaşma şartlarını içeren teklif/sözleşme örnekleri ilgili muhtarlığa teslim edilmiş / yukarıda yazılı adreste incelemenize hazır hale getirilmiştir.
3- İşbu bildirimin elektronik tebligat adresinize ulaştığı tarihi izleyen 5 inci günün sonunda / noter tebliğ tarihinde / muhtarlıkta yapılan 15 günlük ilanın son günü itibarıyla yapılmış sayıldığı tarihten itibaren ON BEŞ (15) GÜN içinde teklifin incelenmemesi veya salt çoğunlukla alınan kararın ve yapılan teklifin kabul edilmemesi halinde;
"Arsa paylarınızın, Başkanlıkça/İdarece tespit edilecek veya ettirilecek rayiç değerden az olmamak üzere anlaşma sağlayan diğer paydaşlara açık artırma usulü ile satılacağı, paydaşlara satış gerçekleştirilemediği takdirde, yapılan anlaşmaya uyularak işlem yapılmasını kabul etmek şartıyla üçüncü şahıslara satılacağı" hususu 6306 sayılı Kanun Uygulama Yönetmeliği m.15/2 uyarınca ihtaren bildirilir.

BİLDİRİMDE BULUNAN SALT ÇOĞUNLUK MALİKLERİ / TEMSİLCİSİ     MUHTARLIK ASKI ONAYI`
  },
  'Ek-9': {
    title: 'EK-9: Riskli Yapılarda Arsa Paylarının Açık Artırma Usulü İle Satış Yeri ve Zamanı Bildirim Tutanağı',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/A-4 (Paydaşlara Yapılacak İlk Satış İlanı)',
    formText: `T.C.
[İL] KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ / [BELEDİYE BAŞKANLIĞI]
RİSKLİ YAPILARDA ARSA PAYLARININ AÇIK ARTIRMA USULÜ İLE SATIŞ YERİ VE ZAMANININ BİLDİRİLMESİNE İLİŞKİN TUTANAK (EK-9)

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
ADA / PARSEL NO ve YAPI KİMLİK NO   : [ADA] Ada, [PARSEL] Parsel — YKN: [YKN]
SATIŞA KONU PAYDAŞ(LAR) VE HİSSESİ  : [AD SOYAD - ARSA PAYI ORANI]
TESPİT EDİLEN RAYİÇ DEĞER (TL)      : [ ........................ TL ]
SATIŞIN YAPILACAĞI TARİH VE SAAT    : [GÜN / AY / YIL] — Saat: [SAAT]
SATIŞIN YAPILACAĞI YER / SALON      : [MÜDÜRLÜK / İDARE SATIŞ SALONU AÇIK ADRESİ]

BİLDİRİM:
Yukarıda bilgileri yazılı taşınmazda hisseleri oranında paydaşların salt çoğunluğu ile alınan karara katılmayan maliklerin arsa payları, 6306 sayılı Kanunun 6 ncı maddesinin birinci fıkrası ve Uygulama Yönetmeliğinin 15/A maddesi uyarınca, tespit edilen rayiç değerden az olmamak üzere anlaşma sağlayan diğer paydaşlara açık artırma usulü ile satılacaktır.
İlk satışa yalnızca salt çoğunlukla anlaşan paydaşlar katılabilir; arsa payı satılacak malikler satışa izleyici olarak katılabilir (katılmamaları satışın geçerliliğine etki etmez). İşbu tutanak e-Devlet üzerinden bildirilmiş ve ilgili muhtarlıkta 15 gün süre ile ilan edilmiştir.

SATIŞ KOMİSYONU BAŞKANLIĞI / MUHTARLIK İLAN ONAYI`
  },
  'Ek-10': {
    title: 'EK-10: Riskli Alanlar ve Rezerv Yapı Alanlarında Karar ve Teklifin Katılmayanlara Bildirim Formu',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/2',
    formText: `6306 SAYILI KANUN KAPSAMINDA RİSKLİ ALANLAR VE REZERV YAPI ALANLARINDA ALINAN KARARIN VE TEKLİFİN KATILMAYAN MALİKLERE BİLDİRİM FORMU (EK-10)

UYGULAMA ALANI / ETAP / ADA / PARSEL: [ALAN ADI - ADA/PARSEL]
SALT ÇOĞUNLUK KARAR TARİHİ VE ORANI : [TARİH] — % [ > 50,00 ]
TEKLİFİN İNCELENECEĞİ YER           : [MUHTARLIK / İLGİLİ KURUM ADRESİ]

İHTAR: Bildirimin yapıldığı/sayıldığı tarihten itibaren 15 gün içinde teklifin incelenmemesi veya kabul edilmemesi halinde arsa paylarınızın; rayiç değerden az olmamak üzere anlaşma sağlayan diğer paydaşlara açık artırma usulü ile satılacağı, paydaşlara satış gerçekleştirilemediği takdirde rayiç bedeli dönüşüm projesini gerçekleştirecek olan Başkanlık, İdare veya TOKİ tarafından ödenmek suretiyle satın alınacağı ihtaren bildirilir.`
  },
  'Ek-11': {
    title: 'EK-11: Riskli Alanlar ve Rezerv Yapı Alanlarında Açık Artırma Satış Yeri ve Zamanı Bildirim Tutanağı',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/A-4',
    formText: `RİSKLİ ALANLAR VE REZERV YAPI ALANLARINDA ARSA PAYLARININ AÇIK ARTIRMA İLE SATIŞ YERİ VE ZAMANI BİLDİRİM TUTANAĞI (EK-11)

UYGULAMA ALANI / ADA / PARSEL : [ALAN ADI - ADA/PARSEL]
SATIŞA KONU HİSSE VE RAYİÇ BEDEL: [AD SOYAD - HİSSE - RAYİÇ BEDEL TL]
SATIŞ TARİHİ, SAATİ VE YERİ   : [GÜN/AY/YIL - SAAT - SALON ADRESİ]

Hisseleri oranında salt çoğunlukla alınan karara katılmayan maliklerin payları Yönetmelik m.15/A uyarınca yukarıda belirtilen yer ve saatte açık artırma usulü ile satışa çıkarılacaktır.`
  },
  'Ek-12': {
    title: 'EK-12: 6306 Sayılı Kanun Kapsamında Malikler Toplantı Çağrısı İlan / Bildirim Formu (15 Gün İlan)',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (04.02.2026 RG-33158 Değişikliği)',
    formText: `6306 SAYILI KANUN KAPSAMINDA RİSKLİ YAPILARIN BULUNDUĞU PARSELLERDE YAPILACAK YENİ UYGULAMALAR HAKKINDA KARAR ALINMAK ÜZERE MALİKLERİN TOPLANTIYA ÇAĞRILMASINA İLİŞKİN FORM (EK-12)

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
ADA / PARSEL NUMARASI               : [ADA] Ada, [PARSEL] Parsel
YAPI KİMLİK NUMARASI (YKN)          : [YKN NUMARASI]
TAŞINMAZIN AÇIK ADRESİ              : [MAHALLE / CADDE / SOKAK / BİNA NO]

TOPLANTI YERİ VE ZAMANI BİLGİLERİ:
• TOPLANTI TARİHİ : [GÜN / AY / YIL]
• TOPLANTI SAATİ  : [SAAT]
• TOPLANTI YERİ   : [TOPLANTININ YAPILACAĞI AÇIK ADRES]

TOPLANTI GÜNDEMİ:
6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanunun 6 ncı maddesinin birinci fıkrası ve Uygulama Yönetmeliğinin 15 inci maddesinin ikinci fıkrası uyarınca;
1- Parsellerin tevhit edilmesi, münferit veya birleştirilerek veya imar adası bazında uygulama yapılması, ifraz, taksim, terk, ihdas ve tapuya tescil işlemleri,
2- Yeniden bina yaptırılması, payların satışı, kat karşılığı veya hasılat paylaşımı ve diğer usuller ile yeniden değerlendirilmesi,
3- Yüklenici (müteahhit) seçimi, avan proje, bağımsız bölüm paylaşım cetveli, teknik şartname ve sözleşme koşullarının görüşülerek hisseleri oranında paydaşların en az SALT ÇOĞUNLUĞU (>%50) ile karara bağlanması.

İLAN VE TEBLİĞ KAYDI (Yönetmelik m.15/2):
İşbu toplantı çağrı formu; ilgili muhtarlıkta / riskli yapının henüz yıktırılmadığı durumda bina kapısında (duyuru panosunda) ON BEŞ (15) GÜN süre ile ilan edilmiş olup, ilanın son günü ([../../20..]) tüm paydaşlara usulüne uygun olarak tebliğ edilmiş sayılır.

ASKIYA ÇIKARMA TARİHİ : [GÜN / AY / YIL]
ASKIDAN İNDİRME TARİHİ: [GÜN / AY / YIL] (15. Günün Sonu)

ÇAĞRIYI YAPAN MALİK(LER)                          MUHTARLIK / BİNA PANOSU İLAN TUTANAĞI ONAYI
Ad Soyad : [AD SOYAD]                             (Muhtar veya İlgililer İmza / Mühür)
İmza     :`
  },
  'Ek-13': {
    title: 'EK-13: İlk Satışta Paydaşlara Satılamayan Hisselerin Üçüncü Şahıslara Yeniden Satış İlan Formu',
    ref: '6306 Uygulama Yönetmeliği • Madde 15/A-12 (04.02.2026 RG-33158 Değişikliği - %10 Nakit Teminatlı)',
    formText: `T.C.
ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI
Kentsel Dönüşüm Başkanlığı ([ANTALYA] Kentsel Dönüşüm Müdürlüğü)

6306 SAYILI KANUN KAPSAMINDA İLK SATIŞTA PAYDAŞLARA SATILAMAYAN HİSSELERİN YENİDEN SATIŞINA YÖNELİK İŞLEMİN YERİ VE ZAMANININ İLAN EDİLMESİNE İLİŞKİN FORM (EK-13)

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [MURATPAŞA] İlçesi, [SİNAN] Mahallesi
ADA / PARSEL NO ve YAPI KİMLİK NO   : [539] Ada, [90] Parsel — YKN: [268560]
TAŞINMAZIN AÇIK ADRESİ              : [AÇIK ADRES]
SATIŞA KONU ARSA PAYI VE RAYİÇ DEĞER: [HİSSE ORANI] — Rayiç Değer: [ .................. TL ]
%10 NAKİT TEMİNAT TUTARI (3. Şahıs) : [ .................. TL ]
SATIŞIN YAPILACAĞI TARİH, SAAT VE YER: [GÜN/AY/YIL] — Saat: [SAAT] — Yer: [MÜDÜRLÜK SATIŞ SALONU]

İLAN METNİ (Yönetmelik m.15/A-12 ve 13):
Yukarıda bilgileri yazılı "Riskli Yapı"da 6306 sayılı Kanun kapsamında yapılacak yeni uygulamalar için hisseleri oranında paydaşların salt çoğunluğu ile anlaşma sağlanmıştır.
Karara katılmayan maliklerin arsa paylarının yapılan ilk satışta anlaşma sağlayan paydaşlarca satın alınmaması sebebiyle; Müdürlük/İdare tarafından tespit edilen rayiç değerden az olmamak üzere, anlaşma sağlayan diğer paydaşlara ve yapılan anlaşmaya uyularak işlem yapılmasını kabul etmek şartıyla ÜÇÜNCÜ ŞAHISLARA açık artırma usulü ile satışı yapılacaktır.
Satışa katılacak üçüncü şahısların; satıştan önce salt çoğunluk ile alınan kararı kabul edeceklerini ve sözleşmeyi imzalayacaklarını yazılı olarak beyan etmeleri ve satışı yapılacak arsa payının rayiç değerinin %10'u oranında nakit teminatı ilgili muhasebe birimine yatırmaları şarttır. İşbu form 15 gün süreyle ilan edilmiş ve tüm maliklere e-Devlet üzerinden bildirilmiştir.

KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜ / İDARE ONAYI`
  }
};

// 4. 4 CİLDİN ORTAK ARAMA VERİTABANI (GLOBAL_INDEX)
const GLOBAL_INDEX = [
  { cilt: 'Cilt 1', title: 'Belediye E-İmar Yazı, Sembol ve Daire İçi Değerler (5 / A-4 / 3)', url: 'cilt1.html#bolum-1', keys: 'e-imar parsel sorgu ada mahalle yüzölçümü lejant pafta daire içi değerler taks kaks' },
  { cilt: 'Cilt 1', title: 'EK-1d Uygulama İmar Planı Gösterimleri ve RGB Renk Kodları', url: 'cilt1.html#bolum-2', keys: 'ek-1d sembol tarama çizgi rgb tick bha ksa' },
  { cilt: 'Cilt 1', title: 'Toplam İnşaat Alanı, 1,70 Çıkma Katsayısı ve +2,50 m Subasman Hesabı', url: 'cilt1.html#bolum-3', keys: '1.70 çıkma katsayısı subasman bodrum kat 1700 m2 fizibilite hesaplayıcı muratpaşa' },
  { cilt: 'Cilt 1', title: 'Muratpaşa 1291 Ada 8 Parsel (435 m²) & Kepez Güneş Mah. 27594 Ada 1 Parsel (16.250 m² İBT & 157 m Mânia)', url: 'cilt1.html#bolum-4', keys: '1291 ada 8 parsel 27594 ada 1 parsel kepez güneş mahallesi 16250 m2 ibt isteğe bağlı ticaret 157 m mania sınırı 1200 m2 ifraz ek-1f malik isimleri krokisi' },
  { cilt: 'Cilt 2', title: '6306 Temel Tanımlar, 16 Ana Konu, 10 Aşamada Parsel Dönüşümü ve 7269 Hasar Farkı', url: 'cilt2.html#bolum-1', keys: 'riskli yapı riskli alan rezerv yapı alanı 7269 az orta ağır hasar 16 ana konu 10 aşama' },
  { cilt: 'Cilt 2', title: 'Riskli Yapı Süreci: ARAAD Başvuru, Muhtarlık İlanı (15 Gün), İtiraz ve Yıkım (m.8 ve m.17)', url: 'cilt2.html#bolum-2', keys: 'araad başvuru 10 iş günü tapu şerhi e-devlet muhtarlık askı 15 gün itiraz 90 gün tahliye yıkım 6 iş günü yıkım ruhsatı' },
  { cilt: 'Cilt 2', title: '6306 Uygulama Yönetmeliği Hükümleri: Riskli Yapılarda Dönüşüm ve Parsel Tevhidi Rehberi (4 Şubat 2026)', url: 'cilt2.html#bolum-3', keys: '6306 uygulama yönetmeliği sunumu riskli yapılarda dönüşüm ve parsel tevhidi 4 şubat 2026 madde 6 7 8 9 10 12 13 15 15/a 15/b 16 17 18 19' },
  { cilt: 'Cilt 2', title: 'İki Riskli Yapı Parselinin Tevhidi (%60-%55, %80-%45, %50-%70 Tablosu - Madde 15/8) & İmar Hakkı Aktarımı (m.15/10)', url: 'cilt2.html#bolum-3-tevhit', keys: 'iki riskli parselin tevhidi madde 15/8 her parselde ayrı ayrı salt çoğunluk boş parsel oybirliği imar hakkı aktarımı 15/10' },
  { cilt: 'Cilt 2', title: '2023-2026 Mevzuat Değişiklikleri (%6 Teminat, %10 Kademeli Satış) ve KMK m.19/2 Güçlendirme', url: 'cilt2.html#bolum-4', keys: '4 şubat 2026 yönetmelik %6 teminat %10 kademeli satış güçlendirme 4/5 kmk 19/2 danışmanlık kuruluşları' },
  { cilt: 'Cilt 2', title: 'Harç/Vergi Muafiyetleri (1,5 Kat Sınırı), 5 Yıllık İade Davaları, KDV (%1) ve Kira Yardımı', url: 'cilt2.html#bolum-5', keys: 'tapu harcı noter harcı belediye 1.5 kat muafiyet 5 yıl iade vergi mahkemesi kdv %1 18 ay 48 ay kira yardımı' },
  { cilt: 'Cilt 2', title: 'Sözleşmelerin Bakanlık Eliyle Feshi (m.13/11), 8 Temel Dava Türü ve İmar Kanunu Değişiklikleri', url: 'cilt2.html#bolum-6', keys: 'idari fesih 1 yıl 6 ay 30 gün ihtar arsa payı düzeltme davası nama ifaya izin tescile zorlama ferağa icbar tapu iptal' },
  { cilt: 'Cilt 2', title: 'Bir Parselde Çoklu Ruhsatsız ve Riskli Yapılar (m.15/6-7) & 91 Hissedarlı Parsel Modeli', url: 'cilt2.html#bolum-7', keys: 'çoklu ruhsatsız kaçak yapı gecekondu karar ağacı m.15/6 m.15/7 resen ifraz 91 hissedar 539 ada 90 parsel sinan mahallesi' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-6: Riskli Yapı Tespiti Bina Askı ve Muhtarlık İlan Tutanağı (15 Gün İtiraz)', url: 'javascript:openYonEk("Ek-6")', keys: 'ek-6 ek 6 riskli yapı askı tutanağı muhtarlık ilanı' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-7/A & Ek-7/B: Tahliye ve Yıktırma Bina Askı Tutanağı (En Çok 90 Gün Süre)', url: 'javascript:openYonEk("Ek-7/A")', keys: 'ek-7 ek-7/a ek-7/b tahliye yıkım askı tutanağı 90 gün' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-8: Karara Katılmayan Maliklere 15 Günlük Karar ve Teklif Bildirim Formu (m.15/2)', url: 'javascript:openYonEk("Ek-8")', keys: 'ek-8 ek 8 karara katılmayan maliklere teklif bildirim formu 15 gün' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-9: Açık Artırma Satış Yeri ve Zamanı Bildirim Tutanağı (m.15/A-4)', url: 'javascript:openYonEk("Ek-9")', keys: 'ek-9 ek 9 açık artırma satış yeri zamanı tutanağı' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-12: Malikler Toplantı Çağrısı İlan / Bildirim Formu (m.15/2 - 15 Gün İlan)', url: 'javascript:openYonEk("Ek-12")', keys: 'ek-12 ek 12 malikler toplantı çağrısı formu 15 gün ilan' },
  { cilt: 'Yönetmelik Eki', title: '📋 Ek-13: İlk Satışta Satılamayan Hisselerin 3. Şahıslara Satış İlan Formu (m.15/A-12)', url: 'javascript:openYonEk("Ek-13")', keys: 'ek-13 ek 13 üçüncü şahıslara satış ilan formu %10 teminat' },
  { cilt: 'Cilt 3', title: 'Kentsel Dönüşüm Dosyası 9 Aşamalı Sistem ve A1–H5 Evrak Kontrol Tablosu', url: 'cilt3.html#bolum-1', keys: 'dosyalama sistemi a1 h5 evrak kontrol listesi lisanslı kuruluş karot röleve' },
  { cilt: 'Cilt 3', title: 'Yapı Müteahhitliği Sınıfları (Geçici ve H–A Grupları) & Yıkım Müteahhitliği (Y1, Y2, Y3)', url: 'cilt3.html#bolum-5', keys: 'müteahhit sınıfları yambis geçici grup h g1 g f1 f e1 e d c b a y1 y2 y3 21.50m statik fenni mesul' },
  { cilt: 'Cilt 3', title: 'Sınırlı Vekaletname Matrisi vs. Noter Düzenleme Şeklinde Geniş Vekaletname (Ek-3L)', url: 'cilt3.html#bolum-6', keys: 'sınırlı vekaletname düzenleme şeklinde vekaletname ek-3l ferağ ahzu kabz tevkil' },
  { cilt: 'Cilt 3', title: 'Kat Karşılığı Yer Gösterme Belgesi (%4 + KDV) ve 12 Dilekçe/Tutanak Şablonu (Ek-3A..3L)', url: 'cilt3.html#bolum-7', keys: 'kat karşılığı yer gösterme belgesi %4 kdv dilekçe tutanak ek-3a ek-3k ek-3l' },
  { cilt: 'Cilt 4', title: 'Canlı Mevzuat Takip Portalı (39787 Antalya İmar, 31301 Müteahhit, 24408 Otopark, 4883 Sığınak)', url: 'cilt4.html#bolum-1', keys: 'mevzuat.gov.tr 3194 imar kanunu 634 kmk tbk tmk otopark sığınak' },
  { cilt: 'Cilt 4', title: '6306 Sayılı Kanun Uygulama Yönetmeliği (Madde 1–22 Tam Rehber & 2026 Danıştay Kararları)', url: 'cilt4.html#bolum-2', keys: '6306 uygulama yönetmeliği danıştay yürütmeyi durdurma %6 teminat %10 kademeli satış' },
  { cilt: 'Cilt 4', title: 'Antalya Büyükşehir Belediyesi İmar Yönetmeliği (RG: 31996 – Madde 1–59 Saha Rehberi)', url: 'cilt4.html#bolum-3', keys: 'antalya imar yönetmeliği yol genişliği kat adedi cephe derinlik emsal harici %20 balkon %30 panoramik asansör 30 m2 1 ağaç' },
  { cilt: 'Cilt 4', title: 'Bakanlık İmar Mevzuatı Açıklamalı Soru-Cevap Rehberi (34 Resmi Görüş Yazısı 2024–2026)', url: 'cilt4.html#bolum-4', keys: 'balkon emsal zemin terası gezilemeyen teras müteahhit imzadan imtina sgk vergi borcu kısmi iskân tiny house karavan pergola sundurma ges elektrikli şarj sığınak kişi hesabı bağ evi 75 m2 150 m2 250 m2' }
];

// 5. İKİZ EKRANDA AÇILAN RESMİ MEVZUAT MADDELERİ VERİTABANI (LAW_DB - 28 KATEGORİK KART)
const LAW_DB = {
  'paiy-m4': {
    title: 'Planlı Alanlar İmar Yönetmeliği m.4, m.5/6, m.20/3 ve m.21/4 (TAKS, KAKS ve Yapı Zarfı)',
    ref: 'Cilt 1 & Cilt 4 • Planlı Alanlar İmar Yönetmeliği & Bakanlık Görüşü (12770358)',
    body: `<p><strong>Madde 5/6 (TAKS %40 ve %60 Kuralı):</strong> Ayrık veya blok nizam olan yerlerde, uygulama imar planında açıkça belirlenmemiş ise <strong>TAKS %40'ı geçemez</strong>. Ancak, çekme mesafeleri ile KAKS verilip TAKS verilmeyen parsellerde, <strong>TAKS %60'ı geçmemek şartıyla</strong>, çekme mesafelerine göre uygulama yapılır.</p>
    <p><strong>Madde 20/3 ve 21/4 (Yapı Zarfı Kuralı):</strong> Uygulama imar planında belirlenmemişse bu Yönetmelikle tanımlanan TAKS'a ve bahçe mesafelerine göre belirlenen taban alanının <strong>küçük olanı (yapı zarfı)</strong> uygulanır (Örn: TAKS 250 m² izin verse bile çekmelerden sonra kalan yapı zarfı 220 m² ise 220 m² esas alınır).</p>`
  },
  'kepez-27594': {
    title: 'Antalya Kepez Güneş Mah. 27594 Ada 1 Parsel İmar Plan Notları (İBT, 157 m Mânia) ve Halihazır Pafta Okuma',
    ref: 'Cilt 1 • Bölüm 1.4 ve Bölüm 4.2 (Antalya Kepez Belediyesi E-İmar Belgesi – Pafta: O25-A-10-C-1-B)',
    body: `<p><strong>1) İBT (İsteğe Bağlı Ticaret) Kullanımı:</strong> Konut alanında kalan ancak uygulama imar planı notlarındaki koşullara göre zemin/ilgili katlarda ticaret yapılabilen karma nitelikli kullanım kararıdır.</p>
    <p><strong>2) Havaalanı Mânia Sınırı (157 Metre):</strong> Sivil Havacılık / Havaalanı Mânia Planı uyarınca; parselin deniz seviyesinden yüksekliği (arazi kotu) + yapılacak binanın yüksekliği + <strong>çatı, baca, asansör kulesi ve anten dâhil en üst noktasının</strong> deniz seviyesine göre aşamayacağı mutlak irtifa sınırı <strong>157 metredir!</strong></p>
    <p><strong>3) E-İmar Haritasındaki Gri Renkli Bina Şekilleri:</strong> E-imar sorgu haritasında parsel içinde görünen gri çokgenler <strong>halihazır harita altlığındaki mevcut yapıları (gecekonduları/binaları)</strong> gösterir; yeni yapılacak kentsel dönüşüm projesinin onaylı vaziyet/yerleşim planı değildir!</p>
    <p><strong>4) 27594 Ada 1 Parsel Ölçüleri:</strong> Gösterilen alan: <strong>16.250,65 m²</strong> | Nizam: <strong>Ayrık, MAX=7 Kat</strong> | TAKS (0,30): <strong>4.875,20 m²</strong> | EMSAL (0,60): <strong>9.750,39 m²</strong> | Subasman: <strong>+2,50 m</strong> | Çıkma Katsayısı: <strong>1,70</strong> | Minimum İfraz: <strong>1.200 m²</strong>.</p>`
  },
  'ant-m6': {
    title: 'Antalya Büyükşehir Belediyesi İmar Yönetmeliği Madde 6 ve Madde 7 (Parsel Büyüklükleri, İfraz ve Tevhit)',
    ref: 'Cilt 4 • RG: 27.10.2022 - Sayı: 31996 (Mevzuat No: 39787)',
    body: `<p><strong>Madde 7/3 (Resen Tevhit/İfraz):</strong> Mevcut haliyle yapılaşmaya elverişli olmayan parsellere ilişkin olarak, ilgili idarenin tebliğ tarihinden itibaren <strong>3 ay içerisinde</strong> maliklerin kendi aralarında anlaşamaması halinde resen tevhit ve ifraz yoluyla işlem yapmaya ilgili idare yetkilidir.</p>
    <p><strong>Madde 7/9 (Tevhitte Alan Artışı Yasağı):</strong> Aynı yapı nizamı ve kullanım kararına sahip parsellerin tevhit edilmeleri halinde; tevhit sonrası elde edilen parselin taban alanı ve katlar alanı, <strong>tevhit öncesi parsellerin ayrı ayrı hesaplanan taban alanları ve katlar alanları toplamını geçemez!</strong></p>
    <p><strong>Madde 7/10:</strong> Yapı nizamı veya kullanım kararı birbirinden farklı olan parseller ve farklı yollardan cephe alan ara parseller ile ifraz hattıyla ayrılan parseller tevhit edilemez.</p>`
  },
  'ant-m9': {
    title: 'Antalya İmar Yönetmeliği Madde 9 (Yol Genişliklerine Göre Kat Adetleri ve Min. Cephe/Derinlik)',
    ref: 'Cilt 4 • RG: 27.10.2022 - Sayı: 31996 (Madde 9)',
    body: `<p><strong>Madde 9/1 (Yol Genişliğine Göre En Çok Kat Adedi - Bodrum Hariç):</strong><br>
    • Yol ≤ 7,00 m: <strong>2 Kat</strong> | 7,00 m &lt; Yol ≤ 10,00 m: <strong>3 Kat</strong> | 10,00 m &lt; Yol ≤ 12,00 m: <strong>4 Kat</strong><br>
    • 12,00 m &lt; Yol ≤ 15,00 m: <strong>5 Kat</strong> | 15,00 m &lt; Yol ≤ 20,00 m: <strong>6 Kat</strong> | 20,00 m &lt; Yol ≤ 25,00 m: <strong>8 Kat</strong><br>
    • 25,00 m &lt; Yol ≤ 35,00 m: <strong>10 Kat</strong> | 35,00 m &lt; Yol ≤ 50,00 m: <strong>14 Kat</strong> | Yol &gt; 50,00 m: <strong>18 Kat</strong>.</p>
    <p><strong>Madde 9/2-3 (Minimum Bina Cephe ve Derinliği):</strong> 4 kata kadar: <strong>6,00 m</strong> | 6 kata kadar: <strong>7,00 m</strong> | 8 kata kadar: <strong>8,00 m</strong> | 9 kata kadar: <strong>9,00 m</strong> | 10 ve daha fazla katlı binalarda: <strong>12,00 m</strong>.</p>`
  },
  'ant-m11-18': {
    title: 'Antalya İmar Yönetmeliği m.11–18 & Planlı Alanlar Yön. m.5/26-29, m.18 (Kotlandırma, Köşe Parsel ve Bahçe Kazısı)',
    ref: 'Cilt 4 • Bakanlık Görüşleri (13517210, 10833579, 15550426, 13771439, 14076354)',
    body: `<p><strong>1) Arka Bahçe Kazısı (m.18/2 - Görüş: 13517210):</strong> Tabii zemini ±0.00 kotunun altında kalan arka bahçelerde bina köşelerinden en düşük kottakinin seviyesine kadar kazı yapılabilir.</p>
    <p><strong>2) 3 Yola Cepheli Parsel (Görüş: 10833579):</strong> Üç yola cepheli köşe parselde tüm yol cepheleri ön bahçe statüsündedir; arka bahçeden söz edilemez, diğer komşu sınır yan bahçedir.</p>
    <p><strong>3) Köşe Parsel Kotu ve >3,50 m Kademe (Görüş: 15550426):</strong> Köşe başı parselde sırf kat kazanmak amacıyla yüksek yol seçilemez; sokak silueti korunur. Köşeler arası kot farkı 3,50 m'den fazla ise en düşük iki köşe kotunun ortalaması esas alınır (m.5/26-29).</p>
    <p><strong>4) Bitişik–Ayrık Komşuluğu (Görüş: 13771439):</strong> Bitişik nizam parseldeki yapı, komşu ayrık nizam parseldeki yapıya bitişemez; o cephe yan bahçe mesafesine tabidir.</p>`
  },
  'ant-m22': {
    title: 'Antalya İmar Yönetmeliği Madde 22 & Bakanlık Balkon Görüşü (Emsal Harici Alanlar ve %20/%30 Kuralı)',
    ref: 'Cilt 4 • Antalya İmar Yön. m.22 & ÇŞİDB Görüşleri (15847027, 13000034, 14893759)',
    body: `<p><strong>Planlı Alanlar İmar Yön. m.5/8 Üst Sınırı:</strong> 22 nci maddeyle getirilebilecek emsal harici tüm alanların toplamı; <strong>parselin toplam emsale esas alanının %30'unu aşamaz!</strong> (Kapı/pencere/merdiven erişimi olmayan, kullanıma konu edilmeyen ortak <strong>gezilemeyen teras çatılar</strong> %30 hesabına da girmeden tamamen emsal haricidir).</p>
    <p><strong>Antalya İmar Yön. Madde 22 (%30 Hesabına Giren Alanlar):</strong> Zorunlu kapıcı dairesinin 70 m²'si; bodrumda emsalin %5'ini ve 1.000 m²'yi geçmeyen ortak sosyal mekânlar; gömülü bodrumda daire net alanının %50'sini geçmeyen depolar; <strong>bağımsız bölüm net alanının %20'sini geçmemek kaydıyla açık çıkma (en az bir ucu konsol) balkonlar</strong> ve merdiven evi.<br>
    <em>⚠️ Bakanlık Görüşü: Tüm köşeleri kolonlara oturan balkonlar ile zemin kat terasları hem TAKS hem KAKS (emsal) hesabına DÂHİL edilir!</em></p>`
  },
  'ant-m23': {
    title: 'Antalya İmar Yönetmeliği Madde 23 (Bahçe Mesafeleri, Ağaç Dikimi ve Panoramik Asansör)',
    ref: 'Cilt 4 • RG: 27.10.2022 - Sayı: 31996 (Madde 23)',
    body: `<p><strong>Ön Bahçe:</strong> En az <strong>5,00 m</strong> (7 kat üzeri binalarda yol aksından itibaren bina yüksekliğinin yarısından az olamaz).</p>
    <p><strong>Yan ve Arka Bahçe Kat Artışı:</strong> Yan bahçe en az <strong>3,00 m</strong>, arka bahçe en az bina yüksekliğinin yarısı (h/2) kadardır. <strong>4 katın üzerindeki her kat için +0,50 m, 7 katın üzerindeki her kat için +1,00 m artırılır!</strong></p>
    <p><strong>Ağaç ve Panoramik Asansör:</strong> Bina oturumu dışında kalan bahçe alanının her <strong>30 m²'si için 1 ağaç</strong> dikilir (m.23/6). Mevcut yapılarda parsel sınırına en az <strong>1,50 m</strong> bırakılarak bahçe mesafesinde panoramik asansör yapılabilir (m.23/7).</p>`
  },
  'ant-m34': {
    title: 'Antalya İmar Yönetmeliği Madde 34 & Bakanlık Görüşleri (Asansör Zorunluluğu, Bodrum Katlar ve Çatı Kulesi)',
    ref: 'Cilt 4 • Antalya İmar Yön. m.34 & ÇŞİDB Görüşleri (14988563, 15505716, 14226281)',
    body: `<p><strong>1) Bodrum Katların Kat Adedine Dahil Edilmesi ve Asansör (Görüş: 14988563):</strong> İskân edilen veya bağımsız bölüm bulunan bodrum katlar kat adedine dahildir. Uygulama imar planına göre 2 katlı olan bir binada, içinde bağımsız bölüm bulunan 2 kat bodrum inşa edilirse toplam kat adedi 4 kat olduğundan <strong>asansör tesisi zorunludur!</strong> (3 katlı binalarda asansör yeri bırakılması, 4 ve daha fazla katlılarda ise asansör tesisi zorunludur).</p>
    <p><strong>2) Çift Asansör, 1+1 İstisnası ve Sedye Asansörü (Antalya İmar Yön. m.34):</strong> Zemin kotu üzerinde <strong>20'den fazla konut</strong> bulunan binalarda en az <strong>2 adet asansör</strong> yapılması zorunludur. <em>İstisna: Bütün bağımsız bölümleri 1+1 (1 oturma odası + 1 yatak odası) olan ve emsale konu alanı 45 m²'yi geçmeyen binalarda 40 bağımsız bölüme kadar 1 asansör yeterlidir.</em> 10 kat ve üzeri binalarda sedye asansörü (kabin min. 1,20 × 2,10 m = 2,52 m²) şarttır.</p>
    <p><strong>3) Asansör Kulesi ve Merdiven Evi Yüksekliği (Görüş: 15505716):</strong> Saçak seviyesini aşan asansör makine dairesi, merdiven evi ve parapet duvarları <strong>yapı yüksekliğine dahildir</strong> (ancak kat adedine sayılmaz). Kullanılamayan boş çatı arası yüksekliğe girmez.</p>`
  },
  'ant-m41': {
    title: 'Antalya İmar Yönetmeliği Madde 41 (Açık ve Kapalı Çıkmalar ile 1,70 Çıkma Katsayısı)',
    ref: 'Cilt 1 & Cilt 4 • RG: 27.10.2022 - Sayı: 31996 (Madde 41)',
    body: `<p><strong>Kapalı Çıkmalar:</strong> Yol cephelerinde yapı yaklaşma sınırından en fazla <strong>1,50 m</strong>; yan ve arka bahçede parsel sınırlarına <strong>3,00 m'den fazla yaklaşmamak</strong> kaydı ile <strong>1,50 m</strong> taşabilir.</p>
    <p><strong>Açık Çıkmalar (Balkon):</strong> Yol cephesinde <strong>1,50 m</strong>; yan ve arka bahçede parsel sınırlarına <strong>2,00 m'den fazla yaklaşmamak</strong> kaydı ile <strong>1,50 m</strong> taşabilir (Bitişik nizamda komşu sınırına 2,00 m'den fazla yaklaşamaz). Çıkma altı şaküli mesafe en az <strong>2,20 m</strong>'dir.</p>
    <p><strong>1,70 Çıkma Katsayısı Formülü:</strong> <code>Yaklaşık Toplam Alan = [ (KAKS − TAKS) × 1,70 + TAKS ] × Net Parsel Alanı</code>.</p>`
  },
  'paiy-m59': {
    title: 'Planlı Alanlar İmar Yön. m.4, m.59 & Bakanlık Görüşleri (Pergola, Sundurma, Tiny House, Karavan, GES ve Elektrikli Şarj)',
    ref: 'Cilt 4 • ÇŞİDB Görüşleri (8590375, 15472226, 14966391, 15592640, 16593755)',
    body: `<p><strong>1) Pergola vs. Sundurma (Görüş: 15472226):</strong> Bahçede veya terasta gölge amaçlı yapılan <strong>Pergola yapı ruhsatına tabi değildir (m.59).</strong> Ancak binaya bitişik olarak yapılan, yağmur/güneşten koruma amaçlı üç tarafı açık <strong>"Sundurma" YAPI RUHSATINA TABİDİR!</strong></p>
    <p><strong>2) Tiny House, Konteyner ve Karavan (Görüş: 8590375):</strong> Sabitlenerek konut veya ticari amaçla kullanılan ya da elektrik/su/altyapı bağlanan <strong>Tiny House ve Konteynerler 3194 s.K. m.5 kapsamında "yapı" niteliğinde olup YAPI RUHSATINA TABİDİR!</strong> Yalnızca Karayolları Trafik Yönetmeliğine uygun plakalı, araç ruhsatlı ve sabitlenmeyen çekme karavanlar ruhsata tabi değildir.</p>
    <p><strong>3) Ortak Otoparka Elektrikli Araç Şarj Ünitesi (PAİY m.59/2 - Görüş: 16593755):</strong> Mevcut elektrik tesisatından/panosundan beslenen priz/şarj üniteleri kat maliklerinin <strong>sayı ve arsa payı çoğunluğuyla (>%50)</strong> yapı ruhsatı aranmadan kurulabilir. Ancak yeni trafo veya ortak ana panoda esaslı tadilat gerekiyorsa <strong>bütün kat maliklerinin oybirliği (%100)</strong> ve tadilat ruhsatı gerekir.</p>
    <p><strong>4) Çatı GES (Görüş: 14966391):</strong> Planlı alanda ruhsatlı veya Yapı Kayıt Belgeli binaya kendi ihtiyacı için saçak sınırını aşmadan ruhsatsız GES kurulabilir; kaçak yapıya GES kurulamaz.</p>`
  },
  'otopark-m8-12': {
    title: 'Otopark Yönetmeliği Madde 8, Madde 12 & Bakanlık Görüşleri (Yıkılıp Yeniden Yapılan Bina, %50 İndirim, Taksit ve Şarj Ünitesi)',
    ref: 'Cilt 4 • Otopark Yönetmeliği (Mevzuat No: 24408) & ÇŞİDB Görüşleri (13379899, 4264528, 16083587, 16593755)',
    body: `<p><strong>1) Yıkılıp Yeniden Yapılan Binada Eski Otopark Bedeli Mahsup Edilmez (Görüş: 13379899):</strong> Yıkılıp yeniden yapılan binalarda yeni projeye göre otopark ihtiyacı karşılanır; <strong>eski bina için geçmişte ödenmiş olan otopark bedeli yeni binanın otopark bedelinden MAHSUP EDİLMEZ (düşülmez), yeniden tahsil edilir!</strong></p>
    <p><strong>2) Küçük Parsellerde %50 Otopark İndirimi (Otopark Yön. m.8/2 - Görüş: 4264528):</strong> Parsel cephesi <strong>9 metreden</strong> veya parsel alanı <strong>250 m²'den</strong> az olan parsellerde, otopark ihtiyacının en az yarısının parselinde karşılanması kaydıyla konut otopark ihtiyacı <strong>%50 oranında azaltılabilir.</strong></p>
    <p><strong>3) Brüt Alan Esası ve 36 Ay 6 Taksit (Otopark Yön. m.12 - Görüş: 16590951 & 16083587):</strong> Meskenlerde otopark sayısı (80 m² altı 3 daireye 1; 80–120 m² arası 2 daireye 1; 120–180 m² arası her daireye 1; 180 m² üstü 2 adet) <strong>bağımsız bölüm BRÜT alanı</strong> (ortak alan payı hariç) üzerinden hesaplanır. Otopark bedelinin <strong>%25'i yapı ruhsatı aşamasında peşin, kalan %75'i ise 36 ay içinde 6 eşit taksitte</strong> ödenir.</p>
    <p><strong>4) Mekanik Otopark ve Elektrikli Araç Şarj Ünitesi (Görüş: 14681185 & 16593755):</strong> Arka bahçede binaya 2 m yaklaşımla zemin üstü mekanik otopark yapılabilir. Ortak otoparkta elektrikli şarj ünitesi kat maliklerinin <strong>sayı ve arsa payı çoğunluğuyla</strong> ruhsatsız kurulur.</p>`
  },
  'siginak-m8': {
    title: 'Sığınak Yönetmeliği Madde 8, Geçici Madde 2 & Bakanlık Görüşü (Sığınak Kişi Hesabı ve Salonun Oda Sayılması)',
    ref: 'Cilt 4 • Sığınak Yönetmeliği (Mevzuat No: 4883) & ÇŞİDB Görüşü (28.08.2026 - 16561318)',
    body: `<p><strong>1) Sığınak Zorunluluğu ve Kişi Başı Net Alan (Sığınak Yön. m.8):</strong> Bağımsız bölüm sayısı 12'den fazla olan konutlarda veya toplam emsal alanı 1.500 m²'yi aşan yapılarda sığınak zorunludur. Kişi başına <strong>en az net 1,00 m²</strong> sığınak alanı ayrılır (1 odalı konutta 2 kişi, 2 odalıda 3 kişi, 3 ve daha fazla odalıda 4 kişi esas alınır).</p>
    <p><strong>2) Salonun "Oda" Sayısına Dahil Edilmesi (Bakanlık Görüşü: 16561318):</strong> Sığınak kişi hesabında dairedeki <strong>"salon" oturma odası niteliğinde olduğundan (açık/Amerikan mutfaklı veya kapalı mutfaklı olmasına bakılmaksızın) toplam oda sayısına DÂHİL edilir!</strong> (Örn: 1 yatak odası + 1 salonu olan 1+1 daire "2 odalı" kabul edilir ve 3 kişi üzerinden 3 m² net sığınak hesaplanır).</p>
    <p><strong>3) Sığınakların Başka Amaçla Kullanım Yasağı (Geçici m.2 - Görüş: 14932019):</strong> Apartman sığınakları kat malikleri oybirliğiyle karar alsa dahi konut veya bağımsız ticari depoya dönüştürülemez; yalnızca barış zamanında ortak otopark veya ortak sosyal/spor alanı olarak kullanılabilir.</p>`
  },
  'plansiz-m63': {
    title: 'Plansız Alanlar İmar Yönetmeliği Madde 45, 50, 63, 64 & Bakanlık Görüşleri (Bağ Evi 75/150/250 m² ve Köy İfrazı)',
    ref: 'Cilt 4 • Plansız Alanlar İmar Yönetmeliği (Mevzuat No: 4882) & ÇŞİDB Görüşleri (12811380, 8197860, 13432148, 16020705)',
    body: `<p><strong>1) İskân Dışı Alanlarda Bağ Evi Sınırı (Madde 63 - Görüş: 12811380):</strong> Üst ölçek planı bulunmayan iskân dışı alanlarda yapılacak bağ veya sayfiye evlerinde; <strong>yapı inşaat alanı katsayısı (emsal) %5'i</strong>, <strong>toplam inşaat alanı (bodrum dahil) 250 m²'yi</strong>, saçak seviyesi tabii zeminden <strong>6,50 m'yi (eğimli arazide 7,50 m'yi) ve 2 katı</strong> geçemez!</p>
    <p><strong>2) Yapı Ruhsatı Aranmayan Bağ Evi İstisnası (Madde 64 - Görüş: 8197860):</strong> İskân dışı alanlarda 63 üncü maddedeki (%5 emsal) şartları sağlamak, <strong>her bir parselde 1 adet olmak, taban alanı 75 m²'yi, toplam inşaat alanı 150 m²'yi ve 2 katı (6,50 m yüksekliği) geçmemek</strong> kaydıyla; İl Tarım ve Orman Müdürlüğü uygun görüşü ve ilgili idare izni alınarak <strong>YAPI RUHSATI ARANMADAN</strong> bağ evi yapılabilir (Köy yerleşik alanı dışında oturanlar da yararlanabilir).</p>
    <p><strong>3) Köy Yerleşik Alanında İfraz ve Çoklu Bina (Madde 45 & 50 - Görüş: 13432148 & 16020705):</strong> Köy yerleşik alanında asgari ifraz cephesi <strong>15,00 m</strong>, derinliği <strong>20,00 m</strong>'dir (m.45). Hisseli olup <strong>1.500 m²'den büyük</strong> köy yerleşik alan parsellerinde, tüm hissedarların muvafakati ve binalar arası en az <strong>6,00 m</strong> mesafe bırakılması şartıyla parselde <strong>en fazla 3 adet bina</strong> (her biri max 250 m², toplamda max 750 m², emsal %40) yapılabilir.</p>`
  },
  'yangin-m48': {
    title: 'Binaların Yangından Korunması Hakkında Yönetmelik Madde 26 ve Madde 48 (Yangın Merdiveni ve Bodrum Ayırımı)',
    ref: 'Cilt 4 • BYKHY & ÇŞİDB Görüşleri (15974739, 15618314)',
    body: `<p><strong>1) Konutlarda Kaçış Merdiveni Sayısı (BYKHY m.48 - Görüş: 15974739):</strong> Yapı yüksekliği <strong>21,50 m'nin altındaki</strong> konutlarda 1 adet normal merdiven yeterlidir; <strong>21,50 m ile 30,50 m arasındaki</strong> konutlarda en az 2 merdiven (biri korunumlu yangın merdiveni); <strong>30,50 m ile 51,50 m arasındaki</strong> konutlarda ise her ikisi de korunumlu en az 2 kaçış merdiveni yapılması zorunludur.</p>
    <p><strong>2) Bodrum Katın Yangın Yüksekliğinden Sayılmaması (Görüş: 15618314):</strong> Bodrum katlar üst katlardan <strong>en az 120 dakika yangına dayanıklı</strong> döşeme ve bölmelerle tam olarak ayrılmış ve kaçışları bağımsız sağlanmışsa, yapı yüksekliği hesabında bodrum kat yüksekliği yangın yüksekliğine dahil edilmez.</p>`
  },
  'vekalet-tbk504': {
    title: 'TBK Madde 504 (Özel Yetki Kuralı) & Sınırlı Vekaletname vs. Noter Geniş Vekaletname (Ek-3L) Güvenlik Analizi',
    ref: 'Cilt 3 • Bölüm 6 & Ek-3L (6098 Sayılı Türk Borçlar Kanunu Madde 504)',
    body: `<p><strong>1) TBK Madde 504/3 Özel Yetki Şartı:</strong> Vekil, özel olarak yetkili kılınmadıkça dava açamaz, <strong>sulh olamaz, ibra edemez, taşınmazı devredemez (ferağ veremez) ve bir hak üzerinde sınırlama (ipotek/şerh) kuramaz.</strong></p>
    <p><strong>2) Noter Geniş Vekaletnamesindeki (Ek-3L) Çok Yüksek Riskli İbareler:</strong><br>
    Piyasada matbu kullanılan geniş vekaletnamelerde yer alan; <em>"dilediği bedel ve koşullarda sözleşme yapmaya"</em>, <em>"dilediği arsa payı üzerinden dilediği bağımsız bölümleri adıma seçmeye"</em>, <em>"riskli yapı raporuna ve değerleme raporuna itiraz hakkından peşinen feragate"</em> ve <em>"ahzu kabza (para tahsiline), sulh ve ibraya"</em> ibareleri arsa sahipleri için <strong>çok yüksek hukuki risk</strong> taşır ve vekaletnameden mutlaka çıkarılmalıdır!</p>
    <p><strong>3) Güvenli / Sınırlı Vekaletname Kuralı:</strong> Müteahhide sadece belediye/arşiv proje temini, abonelik kesme, yıkım/yapı ruhsatı takibi ve <strong>yalnızca noter sözleşmesinde müteahhide düşeceği açıkça yazılı bağımsız bölümlerin İdarenin inşaat ilerleme yazısına (%10 altı kademeli satış kuralına - m.13/10) bağlı olarak devri</strong> için sınırlı yetki verilmelidir.</p>`
  },
  'yergosterme-ek3k': {
    title: 'Taşınmaz Ticareti Hakkında Yönetmelik & Kat Karşılığı Yer Gösterme Belgesi (Ek-3K - %4 + KDV Hizmet Bedeli)',
    ref: 'Cilt 3 • Bölüm 7 & Ek-3K (Mevzuat No: 24645 & TBK Simsarlık Hükümleri m.520–525)',
    body: `<p><strong>1) %4 + KDV Hizmet Bedeli Güvencesi (Ek-3K):</strong> Emlak işletmesi (Aracı) tarafından Müşteri'ye (Alıcı / Müteahhit adayına) ilk defa gösterilen taşınmazın; Aracı'nın bilgisi olmaksızın Müşteri veya Müşteri'nin eşi, annesi, babası, kardeşleri, kan/sıhri hısımları ya da ortağı/çalışanı/idarecisi bulunduğu şirket tarafından satın alınması veya <strong>Kat Karşılığı İnşaat Sözleşmesi imzalanması</strong> halinde Aracı <strong>%4 + KDV</strong> oranında hizmet bedeline hak kazanır.</p>
    <p><strong>2) Yetkili Mahkeme ve İspat:</strong> Sözleşme 2 nüsha olarak imzalanır; doğacak uyuşmazlıklarda <strong>Antalya Mahkeme ve İcra Daireleri</strong> yetkilidir.</p>`
  },
  'ehliyet-tmk': {
    title: '4721 Sayılı TMK m.9–15 & 1512 Sayılı Noterlik Kanunu m.72 (65 Yaş Üstü Maliklerde Hukuki İşlem Ehliyeti Raporu)',
    ref: 'Cilt 3 • Bölüm 1 & Bölüm 5 (Noter Düzenleme Şeklinde Kat Karşılığı Sözleşme Güvenliği)',
    body: `<p><strong>1) Hukuki İşlem Ehliyeti (TMK m.9–15):</strong> Ayırt etme gücüne sahip olmayan kişinin yaptığı hukuki işlemler (Kat Karşılığı İnşaat Sözleşmesi, Vekaletname, Paylaşım Protokolü) kesin hükümsüzdür (batıldır).</p>
    <p><strong>2) Noterlik Kanunu m.72 ve 65 Yaş Üstü Sağlık Raporu Kuralı:</strong> Kat Karşılığı İnşaat Sözleşmesi veya Düzenleme Şeklinde Vekaletname noterde imzalanırken, <strong>65 yaş üstü arsa sahipleri</strong> (veya sağlık durumu şüphe doğuran malikler) bakımından ileride diğer mirasçılar veya malikler tarafından <em>"ehliyetsizlik / ayırt etme gücü kaybı"</em> iddiasıyla sözleşmenin iptali davası açılmasını önlemek için <strong>sözleşme/vekaletname ile aynı gün tarihli (tam teşekküllü devlet hastanesi veya adli tıptan) akıl sağlığı / hukuki işlem ehliyeti raporu</strong> alınarak noter evrakına eklenmelidir.</p>`
  },
  'mut-sinif': {
    title: 'Yapı Müteahhitlerinin Sınıflandırılması Yönetmeliği (Geçici Grup ve H–A Grupları) & Yıkım Sınıfları (Y1–Y3)',
    ref: 'Cilt 3 & Cilt 4 • Mevzuat No: 31301',
    body: `<p><strong>Yapı Müteahhitliği Grupları (2026 Yaklaşık Azami m²):</strong><br>
    • <strong>Geçici Grup:</strong> En çok 2 kat, max 500 m² (Kentsel dönüşüm/kat karşılığı yapamaz!).<br>
    • <strong>H:</strong> ~2.101 m² | <strong>G1:</strong> ~4.412 m² | <strong>G:</strong> ~6.177 m² | <strong>F1:</strong> ~9.303 m² | <strong>F:</strong> ~11.765 m² | <strong>E1:</strong> ~15.686 m² | <strong>E:</strong> ~22.549 m² | <strong>D:</strong> ~41.692 m² | <strong>C:</strong> ~58.824 m² | <strong>B1:</strong> ~70.589 m² | <strong>B:</strong> ~82.354 m² | <strong>A:</strong> Sınırsız.</p>
    <p><strong>Yıkım Müteahhitliği Grupları:</strong> <strong>Y3:</strong> ≤ 17,50 m | <strong>Y2:</strong> ≤ 51,50 m | <strong>Y1:</strong> Sınırsız ve patlayıcılı yıkım (Bina yüksekliği &gt; 21,50 m ise statik fenni mesul zorunludur).</p>`
  },
  'imark-m28': {
    title: '3194 Sayılı İmar Kanunu m.28/10 & Planlı Alanlar Yön. m.54/7, m.64/12 (İskân Uyuşmazlıkları ve SGK Borcu)',
    ref: 'Cilt 4 • Bakanlık Resmi Görüşleri (16028957, 12119520, 10059155, 16129578)',
    body: `<p><strong>1) Süresi Biten Ruhsatta İskân (Planlı Alanlar Yön. m.54/7 - Görüş: 16028957):</strong> 5 yıllık ruhsat süresi içinde ruhsat ve eklerine uygun olarak tamamlandığı belgelenen ancak iskân almamış yapılara, ruhsat süresi dolmuş olsa dahi <strong>yeniden ruhsat düzenlenmeksizin</strong> yapı kullanma izin belgesi (iskân) verilir.</p>
    <p><strong>2) Müteahhidin İmzadan İmtinası (Planlı Alanlar Yön. m.64/12 - Görüş: 12119520):</strong> Yapı ruhsat ve eklerine uygun tamamlanmışsa, müteahhidin alacak iddiasıyla imzadan imtina etmesi halinde <strong>müteahhidin imzası olmadan yapı kullanma izin belgesi (iskân) düzenlenir!</strong></p>
    <p><strong>3) Müteahhidin Vergi veya SGK Prim Borcu (3194 s. İmar K. m.28/10 - Görüş: 10059155):</strong> Yapının müteahhidi olmayan yapı sahibinin (arsa sahibinin) talebi üzerine, <strong>SGK/vergi borcu bulunan müteahhidin maliki olduğu bağımsız bölümler hariç tutularak arsa sahiplerinin bağımsız bölümleri için kısmi iskân düzenlenir!</strong></p>`
  },
  'yon-m6': {
    title: '6306 Uygulama Yönetmeliği MADDE 6 – Riskli Yapıların Tespitinde Görev Alacak Kurum ve Kuruluşlar',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 6 (RG: 21/05/2024 - 32552)',
    body: `<p><strong>MADDE 6 – (1) Riskli yapılar;</strong> a) Başkanlıkça, b) İdarece, c) Başkanlıkça lisanslandırılan; 1) Kamu kurum ve kuruluşları, 2) Üniversiteler, 3) Sermayesinin en az %40'ı kamuya ait şirketler, 4) Deprem mühendisliği alanında faaliyet gösteren STK'lar, 5) 4708 sayılı Kanuna göre izin belgesi almış yapı denetimi ve laboratuvar kuruluşları, 6) 6235 sayılı Kanun uyarınca inşaat, jeoloji ve jeofizik mühendisleri odalarına büro tescilini yaptırmış kuruluşlar tarafından tespit edilir. Başvurusu uygun görülenlere Ek-3 taahhütnamesi ile Ek-1 Lisans Belgesi düzenlenir.</p>
    <p><strong>(2)-(3) Mühendis Şartları:</strong> Görev alacak mühendislerin mesleklerinde fiilen <strong>en az 5 yıl</strong> çalışmış olmaları ve yazılı sınavda <strong>100 üzerinden en az 70 puan</strong> alarak başarı belgesi almış olmaları gerekir. En az 1 inşaat mühendisi görevlendirilmesi mecburidir.</p>
    <p><strong>(12) Ceza Hükmü:</strong> Gerçeğe aykırı belge sunanlar, mevcut olmayan bir yapı hakkında riskli yapı tespit raporu hazırlayan mühendis ile mevcut olmayan yapı hakkında talepte bulunan malik hakkında <strong>5237 sayılı Türk Ceza Kanunu uyarınca Cumhuriyet başsavcılığına suç duyurusunda bulunulur.</strong></p>`
  },
  'yon-m7': {
    title: '6306 Uygulama Yönetmeliği MADDE 7 – Riskli Yapıların Tespiti ve İtiraz',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 7 (RG: 21/05/2024 - 32552)',
    body: `<p><strong>MADDE 7 – (1) Kapsam ve İstisna:</strong> Riskli yapılar Ek-2'de yer alan Esaslara göre ve elektronik yazılım programı (ARAAD) kullanılarak tespit edilir. <strong>İnşaat halinde olup ikamet edilmeyen yapılar ile metrukluk veya başka bir sebeple statik bakımdan yapı bütünlüğü bozulmuş olan yapılar riskli yapı tespitine konu edilmez.</strong></p>
    <p><strong>(2) Başvuru ve Kolluk Kuvveti Desteği:</strong><br>
    • <strong>a)</strong> Öncelikle yapı malikleri veya kanunî temsilcileri tarafından yaptırılır. Kat irtifakı/mülkiyeti kurulmadığı için arsa paylı tapu var ise, arsa üzerinde fiilen bulunan yapının riskli yapı tespiti, <strong>yapının sahibi olan arsa payı sahibince</strong> yaptırılır.<br>
    • <strong>c) Engelleme Halinde Kapı Açtırma:</strong> Yapıya/bağımsız bölüme girilmesine izin verilmemesi durumunda mülki idare amirinin yazılı iznine istinaden <strong>kolluk kuvveti marifetiyle kapalı kapıları/alanları açmak veya açtırmak suretiyle resen tespit yapılır/yaptırılır.</strong></p>
    <p><strong>(3) Kayıt Silme (2 Ay / 6 Ay):</strong> Sistemde yapı kaydı oluşturulduktan sonra tespitin <strong>2 ay içerisinde</strong> yapılmaması halinde malik talebiyle, <strong>6 ay içerisinde</strong> yapılmaması halinde Başkanlıkça resen kayıt silinir.</p>
    <p><strong>(4)-(5) Tapu Belirtmesi (10 İş Günü), Ek-6 Askı İlanı (15 Gün) ve İtiraz (15 Gün):</strong> Eksiksiz raporlar <strong>en geç 10 iş günü içinde</strong> tapu müdürlüğüne bildirilir. Ek-6 tutanağı yapıya asılır, maliklere <strong>e-Devlet Kapısı</strong> üzerinden bildirilir ve ilgili <strong>muhtarlıkta 15 gün süre ile ilan edilir</strong> (son günü tebliğ edilmiş sayılır). İlanın son gününden itibaren <strong>15 gün içinde</strong> yapı malikleri veya kanuni temsilcilerince itiraz edilebilir.</p>`
  },
  'yon-m6-7': {
    title: '6306 Uygulama Yönetmeliği MADDE 6 ve MADDE 7 – Lisanslı Kuruluşlar, Riskli Yapı Tespiti ve İtiraz',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 6 ve Madde 7',
    body: `<p><strong>Madde 6 (Yetkili Kuruluşlar):</strong> Başkanlık, İdare veya Başkanlıkça lisanslandırılan kuruluşlar (Ek-1 belgeli) ülke genelinde sınır olmaksızın Ek-2 esaslarına göre tespit yapabilir.</p>
    <p><strong>Madde 7 (Tespit, Bildirim ve 15 Gün İtiraz):</strong> İnşaat halindeki ikamet edilmeyen yapılar ile metruk yapılar tespite konu edilmez (m.7/1). Engelleme olursa mülki amir izni ve kolluk kuvvetiyle kapalı kapılar açtırılarak tespit yapılır (m.7/2-c). Onaylanan rapor <strong>10 iş gününde</strong> tapuya bildirilir; Ek-6 tutanağı yapıya asılır, e-Devlet'ten bildirilir ve muhtarlıkta <strong>15 gün ilan edilir</strong> (son günü tebliğ sayılır). İlanın son gününden itibaren <strong>15 gün içinde</strong> Teknik Heyete itiraz edilebilir (m.7/4-5).</p>`
  },
  'yon-m8': {
    title: '6306 Uygulama Yönetmeliği MADDE 8 – Riskli Yapıların Yıktırılması, Güçlendirme ve Yıkım Sonrası Tapu Belirtmesi',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 8 (RG: 04/02/2026 - 33158 & Danıştay YD İşlenmiş)',
    body: `<p><strong>MADDE 8 – (1)-(2) Kesinleşme ve Ek-7/A Tebligatı:</strong> Riskli yapı tespitinin kesinleşmesi halinde riskli yapılarda Ek-7/A tutanağı, riskli/rezerv alanlarda ise Ek-7/B tutanağı yapıya asılır, e-Devlet Kapısı üzerinden bildirilir ve muhtarlıkta <strong>15 gün süre ile ilan edilir</strong>.</p>
    <p><strong>(3) 90 Gün Süre, 6 İş Gününde Yıkım Ruhsatı ve Danıştay Kararı:</strong><br>
    • <strong>a)</strong> İdarece <strong>90 günden fazla olmamak üzere</strong> tek seferde süre verilerek tahliye ve yıkım istenir.<br>
    • <strong>b) Yıkım Ruhsatı (6 İş Günü):</strong> Yapının tahliye edildiğine ve elektrik, su, doğalgaz hizmetlerinin kapatıldığına dair belgelerin sunulmasına ve <strong>bina yüksekliği 21,50 m'den fazla olan binalarda yıkım sorumlusu olarak statik fenni mesulün belirlenmesine</strong> istinaden, <strong>maliklerin muvafakati aranmaksızın 6 iş günü içerisinde</strong> düzenlenir.<br>
    • <strong>c) Danıştay YD Kararı:</strong> <em>(Danıştay 4. Dairesinin 12/02/2026 tarihli ve E:2025/5279 sayılı kararı ile hizmetlerin durdurulması bendinin yürütmesi durdurulmuştur.)</em></p>
    <p><strong>(7) Güçlendirme Alternatifi:</strong> Verilen süre içerisinde; güçlendirmenin teknik olarak mümkün olduğunun tespiti, <strong>KMK m.19/2 uyarınca (4/5 çoğunlukla) güçlendirme kararı alınması</strong>, güçlendirme projesi ve ruhsatı alınması gerekir.</p>
    <p><strong>(9) (Değişik: RG-04/02/2026-33158) Yıkım Sonrası Tapu Belirtmesi:</strong> Yıkımdan sonra riskli yapı şerhi terkin edilir ve taşınmazın beyanlar hanesinde <strong>"6306 sayılı Kanun kapsamında olduğuna dair belirtme"</strong> yapılır.</p>`
  },
  'yon-m9-10': {
    title: '6306 Uygulama Yönetmeliği MADDE 9 ve 10 – Teknik Heyetlerin Teşkili ve Çalışma Usulü',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 9 ve Madde 10',
    body: `<p><strong>MADDE 9 (Teşkili):</strong> Üniversitelerden <strong>4 öğretim üyesi</strong> ile Bakanlık/Başkanlık teşkilatından <strong>3 üyenin</strong> iştiraki ile <strong>7 üyeli</strong> olarak teşkil edilir.</p>
    <p><strong>MADDE 10 (Çalışma Usulü):</strong> En az 5 üye ile toplanır. Teknik heyet, <strong>itiraz dilekçesinde gösterilen itiraz sebebi ile bağlı olmaksızın</strong> raporu bütün unsurları ile Ek-2 esaslarına göre inceler. <strong>Teknik heyetçe karara bağlanan rapora karşı başka bir malikçe yapılan itiraz üzerine yeniden inceleme yapılmaz!</strong></p>`
  },
  'yon-m12': {
    title: '6306 Uygulama Yönetmeliği MADDE 12 – Taşınmazların Değerinin Tespiti',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 12',
    body: `<p><strong>MADDE 12 – (2)-(3):</strong> Taşınmazın değeri; kıymet takdir komisyonları marifetiyle veya hizmet satın alınmak suretiyle, Kamulaştırma Kanununun 11 inci maddesindeki esaslara göre veya <strong>Sermaye Piyasası Kurulu (SPK) tarafından kabul edilen değerleme standartlarına uygun olarak</strong> tespit edilir.</p>`
  },
  'yon-m13': {
    title: '6306 Uygulama Yönetmeliği MADDE 13 (m.13/9 %6 Teminat, m.13/10 Kademeli Satış, m.13/11 İdari Fesih) ve GEÇİCİ MADDE 5',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 13 & Geçici Madde 5 (RG: 04/02/2026 - 33158)',
    body: `<p><strong>MADDE 13/7 (Anlaşma İle Satın Alma):</strong> Başkanlıkça satın alma/trampa teklifinin kabulü halinde Ek-5 tutanağı düzenlenir (tapuda ferağ beyanı sayılır).</p>
    <p><strong>MADDE 13/9-c ve GEÇİCİ MADDE 5 (%6 Müteahhit Teminatı):</strong> Riskli yapı parsellerinde yapı ruhsatı alınmadan önce müteahhidince <strong>yapı yaklaşık maliyet bedelinin %6'sı kadar teminatın</strong> İdareye verilmesi mecburidir (1 bodrum hariç en çok 2 katlı ve toplam 500 m²'yi geçmeyen, malikin kendi inşa ettiği ve 3. kişilere satış yapılmayacağı tapuya şerh edilen yapılarda %6 teminat aranmaz). 1/1/2024'ten itibaren düzenlenen ruhsatlardaki teminatlar da talep halinde %6'ya göre yeniden düzenlenir (Geçici m.5).</p>
    <p><strong>MADDE 13/10 (Müteahhit Payının %10 Altında Kademeli Satışı):</strong> İdare inşaatın tamamlanma oranını belirler ve <strong>bu oranın %10 altındaki oranda</strong> müteahhit payına düşen bağımsız birimlerin satışının yapılabileceğini tapu müdürlüğüne bildirir. <strong>İdare yazısı olmadan müteahhide ait bağımsız birimlerin satışı yapılamaz! İnşaat tamamlanma oranında veya üstünde satış için bütün maliklerin (%100) muvafakati gerekir.</strong></p>
    <p><strong>MADDE 13/11 (Sözleşmelerin İdari Feshi):</strong> Müteahhitten kaynaklanan sebeplerle <strong>1 yıl içinde</strong> işe başlanılmamış olması VEYA yapım işinin durdurulmuş ve <strong>en az 6 aydır</strong> projenin bitirilmesini gerektirecek seviyede ekip ve ekipmanla devam edilmiyor olması halinde maliklerin <strong>&gt;%50 salt çoğunluk</strong> kararıyla başvurulur. Müteahhide 15 gün savunma, ardından <strong>30 gün işe başlama ihtarı</strong> verilir. Başlamazsa sözleşmeler <strong>resen feshedilmiş sayılır</strong>. Fesih tarihine kadar müteahhidin ödediği kira yardımları geri talep edilemez.</p>`
  },
  'yon-m15-1-2': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/1 ve 15/2 – Malik Kararı, Salt Çoğunluk (>%50), Toplantı Çağrısı (Ek-12) ve 15 Günlük Teklif Bildirimi (Ek-8)',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/1 ve 15/2 (Değişik: RG-04/02/2026 - 33158)',
    body: `<p><strong>MADDE 15 – (1):</strong> Öncelikle maliklerce uygulama yapılması esastır. Ortaklığın giderilmesi davası açılmış olması, Kanun kapsamında hisseleri oranında paydaşların salt çoğunluğu ile karar alınmasına engel teşkil etmez.</p>
    <p><strong>(2) (Değişik: RG-04/02/2026-33158):</strong><br>
    • Riskli yapı parsellerinde yapıların yıktırılmış olması şartı aranmaksızın parsellerin tevhit edilmesine, ifraz, taksim, terk, ihdas ve tescil işlemlerine, yeniden bina yaptırılmasına, payların satışına, kat karşılığı veya hasılat paylaşımı ile değerlendirilmesine <strong>sahip oldukları hisseleri oranında paydaşların salt çoğunluğu (&gt;%50) ile karar verilir.</strong><br>
    • <strong>Toplantı Çağrısı (Ek-12):</strong> Maliklerden birinin istemi ile bütün malikler toplantıya çağrılır. Toplantı yeri ve zamanı Ek-12 formuyla muhtarlıkta veya bina kapısında <strong>15 gün süre ile ilan edilmek suretiyle veya noter vasıtasıyla</strong> bildirilir.<br>
    • <strong>Teklif Bildirimi (Ek-8 / Ek-10):</strong> Alınan karar ve anlaşma şartlarını ihtiva eden teklif karara katılmayanlara e-tebligat, noter veya riskli yapılarda Ek-8 formuyla (riskli/rezerv alanlarda Ek-10 formuyla) muhtarlıkta 15 gün ilan edilerek bildirilir ve kabul için <strong>15 gün süre</strong> verilir.</p>`
  },
  'yon-m15-3-4-a': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/3, 15/4 ve MADDE 15/A – Ruhsat Öncesi Satış Başvurusu Şartı ve Açık Artırma Usulü İle Satış',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/3, 15/4 ve Madde 15/A (Değişik: RG-04/02/2026 - 33158)',
    body: `<p><strong>MADDE 15/4 (Değişik: RG-04/02/2026-33158 – Yapı Ruhsatı Öncesi Zorunlu Şart):</strong><br>
    Hisseleri oranında paydaşların salt çoğunluğu ile alınan karara istinaden <strong>ilgili İdareye yapılacak olan yapı ruhsatı başvurusu öncesinde; alınan karar ile anlaşma şartlarını ihtiva eden teklifin karara katılmayan maliklere (Ek-8 ile) tebliğ edilmiş olması VE bu maliklerin hisselerinin 15/A maddesi uyarınca satışı için Müdürlüğe veya İdareye müracaatta bulunulmuş olması gerekir!</strong></p>
    <p><strong>MADDE 15/A (Açık Artırma Usulü İle Satış):</strong><br>
    • Toplantı davet belgeleri (Ek-12), toplantı ve salt çoğunluk karar tutanağı, 15 günlük teklif bildirim belgeleri (Ek-8) ve SPK değerleme raporu ile başvurulur. <strong>Satış için yapıların yıktırılmış olması gerekmez.</strong><br>
    • Satış yeri ve zamanı riskli yapılarda Ek-9 tutanağı (alanlarda Ek-11 tutanağı) ile bildirilir. İlk satışa yalnız anlaşan paydaşlar katılır; alınmazsa sonraki satışlar Ek-13 formuyla (04.02.2026) 15 gün ilan edilir ve anlaşmaya uymayı kabul edip rayiç değerin <strong>%10'u nakit teminat</strong> yatıran <strong>üçüncü şahıslar</strong> da katılabilir (7 gün içinde bedel yatırılıp sözleşme imzalanır).</p>`
  },
  'yon-m15-6-7': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/6 ve 15/7 – Aynı Parselde Birden Fazla Yapı Bulunması',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/6 ve Madde 15/7',
    body: `<p><strong>MADDE 15/6 (Yapıların Tamamı Riskli İse):</strong> Bir parselde birden fazla yapı bulunması ve <strong>bu yapıların tamamının riskli yapı olarak tespit edilmiş olması halinde</strong>, yürütülecek uygulamalara yapının paydaşı olup olmadıkları gözetilmeksizin <strong>sahip oldukları hisseleri oranında bütün paydaşların salt çoğunluğu (&gt;%50) ile</strong> karar verilir.</p>
    <p><strong>MADDE 15/7 (Yapılardan Yalnızca Bazıları Riskli İse):</strong><br>
    • <strong>a)</strong> Tapu kütüğüne sadece riskli olarak tespit edilen yapıların açık adresi belirtilerek şerh işlenir.<br>
    • <strong>b)</strong> Uygulamalara <strong>sadece riskli olarak tespit edilen yapıların paydaşlarının salt çoğunluğu (&gt;%50) ile</strong> karar verilir.<br>
    • <strong>c)-ç)</strong> Diğer maliklerin hakları korunur; riskli yapı alanının <strong>ifrazı mümkün ise</strong> ifraz, taksim, terk, ihdas ve tescil işlemleri <strong>resen</strong> yapılır.</p>`
  },
  'yon-m15': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/6 ve 15/7 – Aynı Parselde Birden Fazla Yapı Bulunması',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/6 ve Madde 15/7',
    body: `<p><strong>Madde 15/6 (Tüm Yapılar Riskli İse):</strong> Yapının paydaşı olup olmadıkları gözetilmeksizin parseldeki <strong>bütün paydaşların salt çoğunluğu (&gt;%50)</strong> ile karar verilir.</p>
    <p><strong>Madde 15/7 (Yalnız Bazı Yapılar Riskli İse):</strong> Tapu şerhi yalnız riskli yapıların açık adresiyle işlenir. Kararı yalnız <strong>riskli yapıların paydaşları kendi aralarında &gt;%50 çoğunlukla</strong> alır. Diğer (risksiz) maliklerin hakları korunur; mümkünse resen ifraz yapılır.</p>`
  },
  'yon-m15-8': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/8 – İki Riskli Yapı Parselinin Tevhidi (Birleştirilmesi), Boş Parsel Şartı ve Yeni Parselde Karar',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/8 (Değişik: RG-04/02/2026 - 33158)',
    body: `<p><strong>MADDE 15/8 (Değişik: RG-04/02/2026-33158) Resmi Metni:</strong><br>
    "Üzerindeki yapıların tamamının riskli yapı olarak tespit edilmiş olması şartı ile tevhidi mümkün olan birden fazla parselin tevhit edilmesi ile taksim, terk, ihdas ve tapuya tescil işlemlerine, <strong>her parselde ayrı ayrı sahip oldukları hisseleri oranında paydaşların salt çoğunluğu ile karar verilir.</strong><br><br>
    Bu parsel veya parsellerin arasında veya bitişiğinde bulunan <strong>yapılaşmamış boş parsellerin</strong>, riskli yapıların bulunduğu parsellerle tevhit edilmek suretiyle birlikte değerlendirilebilmesi için Planlı Alanlar İmar Yönetmeliğinin 7 nci maddesinin üçüncü fıkrası hükmü saklı olmak üzere <strong>boş parsellerdeki bütün maliklerin, oybirliği ile karar alması gerekir.</strong><br><br>
    <strong>Tevhitten sonra yapılacak uygulamaya tevhit ile oluşan parselde sahip oldukları hisseleri oranında paydaşların salt çoğunluğu ile karar verilir.</strong>"</p>`
  },
  'yon-m15-9-12': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/9 ve 15/12 – Hak ve Şerhlerin Devamı ile Kat İrtifakı / Kat Mülkiyeti Tesisi',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/9 ve Madde 15/12',
    body: `<p><strong>MADDE 15/9 (Hak ve Şerhlerin Devamı):</strong> Yapıların yıktırılmasından sonra sicilde bulunan ayni ve şahsi haklar ile şerhler (ipotek, haciz, intifa vb.) hisseler üzerinde devam eder; tevhit, ifraz, kat irtifakı ve kat mülkiyeti tesisine engel teşkil etmez ve muvafakat aranmaz.</p>
    <p><strong>MADDE 15/12 (Kat İrtifakı ve Kat Mülkiyeti):</strong> Kat karşılığı sözleşmede hak sahiplerine isabet eden bağımsız bölümlerin belirlenmiş olması şartıyla kat irtifakı/kat mülkiyeti tesisi Başkanlık, TOKİ veya İdare tarafından yapılır. <strong>Onaylı mimari proje ile yönetim planında malik imzası aranmaz!</strong></p>`
  },
  'yon-m15-10': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/10 – Başka Parselde Uygulama ve İmar Hakkı Aktarımı',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/10 (Değişik: RG-04/02/2026 - 33158)',
    body: `<p><strong>MADDE 15/10 (Değişik: RG-04/02/2026-33158) Resmi Metni:</strong><br>
    "Uygulama alanında <strong>zeminden kaynaklanan sebeplerle veya herhangi bir afet riskinden dolayı veyahut mevzuata göre yapılaşma hakkının olmamasından dolayı yeni yapı yapılması mümkün değil ise</strong>, uygulama alanındaki yapının yerine yapılacak yeni yapı, uygulama alanı dışında <strong>başka bir parselde</strong> yapılabilir. Riskli yapının bulunduğu parselin yapılaşma hakkının, <strong>imar hakkı aktarımı ile başka bir parsele taşınması durumunda; maliklerin tamamının aynı parselde şuyulandırılması ve bu parseldeki diğer maliklerin muvafakatinin olması şartıyla</strong>, yeni parseldeki uygulamalar Kanun kapsamında yürütülür."</p>`
  },
  'yon-m15b': {
    title: '6306 Uygulama Yönetmeliği MADDE 15/B – Kentsel Dönüşüm Danışmanlık Kuruluşları ve Danıştay İptal Kararı',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 15/B (Danıştay 8. Dairesi 02/06/2026 Kararı İşlenmiş)',
    body: `<p><strong>MADDE 15/B:</strong> Başkanlıkça lisanslandırılan (600.000 TL teminatlı) danışmanlık şirketleridir. Kanun kapsamındaki uygulamalar ile karar alınması ve yürütülmesi süreçlerinde yazılı <strong>danışmanlık hizmeti</strong> verirler.<br>
    <em>🚨 Danıştay 8. Dairesinin 02/06/2026 tarihli (E:2024/5003, K:2026/3501) kararı ile "uyuşmazlıkların çözüme kavuşturulması / müzakere" yetkileri İPTAL edilmiştir.</em></p>`
  },
  'yon-m16': {
    title: '6306 Uygulama Yönetmeliği MADDE 16 – Kira Yardımı, Faiz Destekli Kredi ve 1,5 Kat Harç Muafiyeti',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 16 (Değişik: RG-04/02/2026 - 33158)',
    body: `<p><strong>MADDE 16/1–7 (Kira Yardımı ve Kredi):</strong> Kira yardımı süresi riskli yapılarda <strong>18 ay</strong>, riskli ve rezerv yapı alanlarında <strong>48 aya</strong> kadardır. Kiracılara <strong>2 katı</strong>, kapıcı ve sınırlı ayni hak sahiplerine <strong>5 katı</strong> defaten ödenir. Kira yardımı başvurusu tahliye/yıkımdan itibaren <strong>1 yıl içinde</strong>, faiz destekli kredi başvurusu <strong>en geç 3 yıl içinde</strong> yapılır.</p>
    <p><strong>MADDE 16/10–11 (1,5 Kat Harç Muafiyeti ve Tevhit Oranlaması):</strong> Özel sektör uygulamalarında <strong>mevcut inşaat alanının 1,5 katına kadar olan yeni inşaat alanı için belediyelerce harç ve ücret alınmaz!</strong> Boş parsellerle tevhit veya imar hakkı aktarımında tapu harç muafiyeti, riskli parsel alanının yeni parsel alanına oranı nispetinde uygulanır (m.16/11 - 04.02.2026).</p>`
  },
  'yon-m8-17': {
    title: '6306 Uygulama Yönetmeliği MADDE 8 ve MADDE 17 Karşılaştırması – Parsel Bazında Riskli Yapı Yıkımı vs. Alan Uygulamalarında Yıkım',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 8 ve Madde 17',
    body: `<p><strong>1) Parsel Bazındaki Riskli Yapı (MADDE 8):</strong> Riskli yapı tespiti kesinleştikten sonra Ek-7/A tutanağı ile maliklere <strong>90 günden fazla olmamak üzere</strong> tek seferde tahliye ve yıkım süresi verilir; abonelikler kesilip tahliye sağlandığında <strong>6 iş günü içinde</strong> yıkım ruhsatı düzenlenir.</p>
    <p><strong>2) Riskli Alan veya Rezerv Yapı Alanı (MADDE 17):</strong> Alan uygulamalarında kurum takvimine göre <strong>15 gün</strong> veya salt çoğunluk anlaşmasındaki sürede (belirtilmemişse en az 30 gün) tahliye istenir; tahliye edilmezse Ek-7/B tutanağı ile en az 30 gün süre verilerek zorla tahliye ve yıkım uygulanır.</p>`
  },
  'yon-m18-19': {
    title: '6306 Uygulama Yönetmeliği MADDE 18 ve 19 – Planlama Süreci ve Planların Değerlendirilmesi',
    ref: '6306 Sayılı Kanunun Uygulama Yönetmeliği • Madde 18 ve Madde 19',
    body: `<p><strong>MADDE 18 & 19:</strong> Bakanlık; riskli alan, rezerv yapı alanı ve riskli yapı parsellerine ilişkin her tür ve ölçekteki planı resen yapmaya ve onaylamaya yetkilidir. İlçe belediyesi plan tekliflerinde büyükşehir belediyesi <strong>15 gün içinde</strong>, sit alanlarında Kültür ve Turizm Bakanlığı <strong>30 gün içinde</strong> görüş bildirir.</p>`
  }
};

// 6. METİN İÇİNDEKİ "Ek-1" .. "Ek-13" İFADELERİNİ GÖRÜNTÜYÜ BOZMAYAN RENKLİ TIKLANABİLİR ROZETE DÖNÜŞTÜRME
// DANIŞMANLIK, YER GÖSTERME, TEKLİF ŞABLONLARI (EK-UZMAN-1..3) VE UYGULAMA DİLEKÇELERİ (EK-3A..3L) KAYDI
Object.assign(YON_EK_DB, {
  'Ek-Uzman-1': {
    title: 'EK-UZMAN-1: Malik Temsil, Koordinasyon ve Kentsel Dönüşüm Danışmanlık Yetki Belgesi',
    ref: '1. Malik Toplantısı Yetki Belgesi • Tapu Devir Yetkisi İçermez (6098 s. TBK m.502 vd.)',
    formText: `KENTSEL DÖNÜŞÜM SÜREÇ KOORDİNASYONU, TEMSİL VE DANIŞMANLIK YETKİ BELGESİ (EK-UZMAN-1)

1. TARAFLAR VE KONU TAŞINMAZ:
• Danışman / Uzman Kuruluş : [OZKAR GAYRİMENKUL / YILMAZ KARACABAY - MYK Seviye 5 Belge No: ...]
• Taşınmaz Bilgileri       : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mah., [ADA] Ada, [PARSEL] Parsel ([APARTMAN/SİTE ADI])
• Yetki Veren Malikler     : Ekli imza listesinde adı, soyadı, bağımsız bölüm/hisse oranı ve imzası bulunan taşınmaz malikleri.

2. VERİLEN YETKİLERİN KAPSAMI (TAPU DEVİR YETKİSİ İÇERMEZ):
İşbu belge ile yukarıda bilgileri yazılı taşınmazımızın 6306 sayılı Kanun kapsamında kentsel dönüşüm/yeniden yapım sürecinin yürütülmesi amacıyla Danışman Kuruluş;
a) Belediye, Tapu, Kadastro ve Kentsel Dönüşüm Müdürlüğünden imar durumu, arşiv projesi ve emsal/fizibilite verilerini incelemeye,
b) Taşınmazımızın imar haklarına en uygun mimari ön fizibilite ve teknik şartname taslağını hazırlamaya,
c) Malikler adına YAMBİS yetki belgesine sahip müteahhit firmalarla görüşerek Kat Karşılığı İnşaat Tekliflerini / Niyet Mektuplarını (Ek-Uzman-3) toplamaya ve malikler kuruluna sunmaya yetkilendirilmiştir.

3. DANIŞMANLIK HİZMET BEDELİ, MÜNHASIRLIK VE HAKKIN KORUNMASI HÜKMÜ:
a) Danışman Kuruluşun kentsel dönüşüm koordinasyon ve aracılık hizmet bedeli, maliklerce seçilip Kat Karşılığı İnşaat Sözleşmesi imzalanacak olan YÜKLENİCİ (MÜTEAHHİT) FİRMA tarafından ödenecektir; maliklerden ayrıca bir hizmet bedeli talep edilmeyecektir.
b) Ancak; Danışman Kuruluş tarafından taşınmaz gösterilen, fizibilite sunulan veya teklif alınan müteahhit firmalardan biriyle (veya bu firmaların ortakları/grup şirketleriyle), Danışman Kuruluşun yazılı bilgisi dışında doğrudan sözleşme akdedilmesi halinde, 6098 sayılı TBK m.520 vd. uyarınca doğacak [%4 + KDV] hizmet bedelinden ilgili müteahhit firma ile birlikte sözleşme imzalayan taraflar müteselsilen sorumludur.
c) İşbu yetki belgesi imza tarihinden itibaren [6 / 12] ay süreyle geçerlidir. Uyuşmazlıklarda Antalya Mahkemeleri ve İcra Daireleri yetkilidir. [TARİH]

DANIŞMAN / KENTSEL DÖNÜŞÜM UZMANI                 YETKİ VEREN MALİKLER / TEMSİLCİ HEYETİ
(Kaşe - İmza)                                      (Ad Soyad - Bağımsız Bölüm - İmza Listesi)`
  },
  'Ek-Uzman-2': {
    title: 'EK-UZMAN-2: Kat Karşılığı Proje Sunum, Yer Gösterme, Gizlilik ve Münhasırlık Sözleşmesi (%4 + KDV)',
    ref: 'Taşınmaz Ticareti Yön. m.20 & 6098 s. TBK m.520 vd. • Ada/Parsel Bilgisi Verilmeden Önce İmzalatılır',
    formText: `KAT KARŞILIĞI PROJE SUNUM, YER GÖSTERME, GİZLİLİK VE MÜNHASIRLIK SÖZLEŞMESİ (EK-UZMAN-2)

1. TARAFLAR:
• Aracı / Kentsel Dönüşüm Uzmanı : [OZKAR GAYRİMENKUL - YILMAZ KARACABAY / Vergi No - Yetki Belge No]
• Müteahhit / Yatırımcı Firma    : [FİRMA TAM UNVANI - Vergi No - MERSİS No - YAMBİS Yetki Grup No]
• Firma Yetkilisi                : [AD SOYAD - T.C. Kimlik No - Telefon]

2. SUNULAN PROJE / PARSEL BİLGİLERİ:
• İli / İlçesi / Mahallesi : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
• Ada / Parsel / Yüzölçümü : [ADA] Ada, [PARSEL] Parsel — [ ...... m² ]
• Mevcut Yapı / Malik Sayısı: [ ... Bağımsız Bölüm / ... Hissedar ]

3. GİZLİLİK, MÜNHASIRLIK, DOĞRUDAN SÖZLEŞME YASAĞI VE HİZMET BEDELİ TAAHHÜDÜ:
a) Müteahhit Firma; yukarıda bilgileri yazılı taşınmazın kentsel dönüşüm / kat karşılığı inşaat projesi fırsatının kendisine İLK DEFA Aracı/Uzman tarafından sunulduğunu, parsel imar analizi ve malik organizasyonu bilgilerinin ticari sır niteliğinde olduğunu kabul ve beyan eder.
b) Müteahhit Firma; Aracı/Uzman'ın yazılı bilgisi ve onayı olmaksızın taşınmaz malikleri veya bina yönetimi ile doğrudan veya dolaylı olarak temasa geçemez, münferit teklif sunamaz.
c) İşbu taşınmazla ilgili olarak Müteahhit Firma tarafından (veya Müteahhit Firma yetkililerinin eşi, kan/sıhri hısımları, ortakları, çalışanları, yeni kuracakları şirketler, adi ortaklıklar veya 3. kişiler üzerinden) taşınmaz malikleriyle Kat Karşılığı İnşaat Sözleşmesi, Hasılat Paylaşımı veya Satış Sözleşmesi akdedilmesi halinde; 6098 sayılı TBK m.520 vd. uyarınca toplam proje/inşaat rayiç bedelinin (veya arsa rayiç bedelinin) [%4 + KDV]'si tutarındaki Danışmanlık ve Aracılık Hizmet Bedelini ve ayrıca bu bedelin [%50]'si oranındaki cezai şartı hiçbir ihtara gerek kalmaksızın nakden ve defaten Aracı/Uzman'a ödemeyi gayrikabili rücu kabul ve taahhüt eder.
d) İşbu sözleşme 6098 sayılı TBK m.520 vd. ile Taşınmaz Ticareti Hakkında Yönetmelik hükümleri uyarınca 2 nüsha düzenlenmiş olup, uyuşmazlıklarda ANTALYA Mahkeme ve İcra Daireleri yetkilidir. [TARİH - SAAT]

ARACI / KENTSEL DÖNÜŞÜM UZMANI                    MÜTEAHHİT FİRMA YETKİLİSİ (KABUL EDEN)
(Ad Soyad - Kaşe - İmza)                           (Firma Kaşesi - Yetkili Ad Soyad - İmza)`
  },
  'Ek-Uzman-3': {
    title: 'EK-UZMAN-3: Müteahhit Kat Karşılığı İnşaat Teklif, Plan Tadilatı/DAP Üstlenme ve Resmi Niyet Mektubu (LOI)',
    ref: '2. Malik Toplantısında Sunulacak Bağlayıcı Müteahhit Teklif Formu',
    formText: `6306 SAYILI KANUN KAPSAMINDA KAT KARŞILIĞI İNŞAAT TEKNİK VE MALİ TEKLİF / NİYET MEKTUBU (EK-UZMAN-3)

KENTSEL DÖNÜŞÜM DANIŞMANLIĞI ([OZKAR GAYRİMENKUL]) ARACILIĞIYLA
[ADA] ADA [PARSEL] PARSEL MALİKLERİ KURULUNA

1. TEKLİF VEREN MÜTEAHHİT FİRMA BİLGİLERİ:
• Firma Unvanı ve Vergi No         : [ .................................................. ]
• YAMBİS Müteahhitlik Yetki Sınıfı : [ Örn: E Grubu / F Grubu - Belge No: ............... ]
• Teklifin Geçerlilik Süresi       : [ ../../2026 ] tarihine kadar ([30] Gün) geçerlidir.

2. MALİ VE PAYLAŞIM TEKLİFİMİZ:
• Arsa Sahipleri Paylaşım Oranı (%) : % [ .... ] Arsa Sahipleri / % [ .... ] Müteahhit Firma
• Arsa Sahiplerine Düşen Daire Adedi: Toplam [ .. ] adet bağımsız bölüm ([M² ve Cephe Özeti])
• Üstüne/Altına Nakit Denkleştirme  : [Varsa daire başı ödenecek/alınacak nakit farkı: ........ TL]
• Maliklere İlave Kira Desteği      : Devlet kira yardımına ek olarak aylık [ ........ TL/Daire ]
• Taşınma Yardımı Desteği           : Daire başına tek seferlik [ ........ TL ]

3. PLAN TADİLATI, DEĞER ARTIŞ PAYI (DAP) VE YASAL GÜVENCE TAAHHÜTLERİMİZ:
a) Plan Tadilatı ve DAP Taahhüdü: Parselde imar haklarının iyileştirilmesi (TAKS artırımı, çekme mesafesi veya İBT/TİCK ticari fonksiyon kazanımı) amacıyla uygulama imar planı değişikliği yapılması halinde; Şehir Plancısı hizmet bedeli, kurum harçları, SPK değerleme ücretleri ve 3194 sayılı Kanun Ek Madde 8 uyarınca doğabilecek Değer Artış Payının (DAP - %90) tamamı, arsa sahiplerinin daire paylarından hiçbir kesinti yapılmaksızın Yüklenici (Müteahhit) Firma tarafından karşılanacaktır.
b) Yapı ruhsatı alınmadan önce 6306 Uygulama Yönetmeliği m.13/9 uyarınca yapı yaklaşık maliyetinin %6'sı oranındaki teminatı İdareye sunacağımızı ve m.13/10 (%10 altı kademeli satış) kuralına tam uyacağımızı,
c) İnşaat süresi: Yapı ruhsatı tarihinden itibaren [18 / 24] ay (+ [3] ay hoşgörü süresi) içinde Yapı Kullanma İzin Belgesi (İskân) alınarak anahtar teslimi yapılacağını,
d) Süreç koordinasyonunu yürüten [OZKAR GAYRİMENKUL] danışmanlık hizmet bedelinin tarafımızca karşılanacağını beyan ve taahhüt ederiz. [TARİH]

TEKLİF VEREN MÜTEAHHİT FİRMA YETKİLİSİ             TEKLİFİ TESLİM ALAN DANIŞMAN / UZMAN
(Kaşe - İmza - Ek: İmza Sirküleri ve YAMBİS Belgesi)  (Ad Soyad - Tarih - İmza)`
  },
  'Ek-3A': {
    title: 'EK-3A: Tapu Müdürlüğü ve Belediye İmar/Arşiv İnceleme & Paydaş Listesi Başvuru Dilekçesi',
    ref: 'Cilt 3 Uygulama Dilekçesi (Aşama 1 - Ön Hazırlık)',
    formText: `TAPU MÜDÜRLÜĞÜNE / BELEDİYE İMAR VE ŞEHİRCİLİK MÜDÜRLÜĞÜNE\n\nKonu: 6306 Sayılı Kanun Hazırlık Süreci Kapsamında Tapu Kaydı, Paydaş Listesi ve Arşiv Proje Örneği Talebi.\n\nİlgi taşınmazımız olan [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi, [ADA] Ada, [PARSEL] Parselde kayıtlı taşınmazımızın 6306 sayılı Kanun kapsamında riskli yapı tespiti ve yeniden yapım fizibilitesinin hazırlanabilmesi amacıyla; güncel tapu kayıt örneğinin (paydaş/hisse listesi ve takyidatlı olarak) ve belediye arşiv dosyasındaki onaylı mimari/statik proje örnekleri ile resmi imar durum belgesinin tarafıma verilmesini arz ve talep ederim. [TARİH]\n\nBaşvuran Malik / Yetkili Vekil: [AD SOYAD - T.C. KİMLİK NO - İMZA]\nEk: Tapu Senedi / Kimlik Fotokopisi / Yetki Belgesi`
  },
  'Ek-3B': {
    title: 'EK-3B: Bakanlıkça Lisanslandırılmış Kuruluşa Riskli Yapı Tespiti (Karot) Başvuru Dilekçesi',
    ref: '6306 Uygulama Yönetmeliği Madde 7 • ARAAD Başvuru Dilekçesi (Aşama 3)',
    formText: `[LİSANSLI KURULUŞ UNVANI] YETKİLİ MÜDÜRLÜĞÜNE\n\nKonu: 6306 Sayılı Kanun Kapsamında Riskli Yapı Tespiti Talebi (ARAAD).\n\n[ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi, [ADA] Ada, [PARSEL] Parsel adresinde bulunan yapımızın 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun uyarınca riskli yapı tespitinin yapılması için ARAAD sistemi üzerinden başvurumuz oluşturulmuş olup, gerekli teknik inceleme ve karot numunesi alım işlemlerinin yapılarak Riskli Yapı Tespit Raporunun hazırlanmasını talep ederim. [TARİH]\n\nBaşvuran Malik: [AD SOYAD - T.C. No - İMZA]\nEkler: 1) Tapu Belgesi, 2) Kimlik Fotokopisi, 3) Emlak Vergisi Beyannamesi / Numarataj Yazısı`
  },
  'Ek-3C': {
    title: 'EK-3C: Riskli Yapı Tespitini Engelleyen / Kapalı Tutulan Bağımsız Bölümler İçin Mülki Amir İzin Dilekçesi',
    ref: '6306 Uygulama Yönetmeliği Madde 7/2-c • İstisnai Kriz Dilekçesi',
    formText: `[İLÇE] KAYMAKAMLIĞINA (Mülki İdare Amirliği)\n(Kentsel Dönüşüm Müdürlüğü / Belediye Başkanlığı Kanalıyla)\n\nKonu: 6306 Sayılı Kanun Kapsamında Riskli Yapı Tespiti Engellemesinin Kolluk Kuvvetiyle Giderilmesi (Yön. m.7/2-c).\n\n[ADA] Ada [PARSEL] Parselde bulunan binamızda Bakanlıkça lisanslı kuruluş tarafından yürütülen riskli yapı tespiti (karot/donatı tespiti) çalışmaları sırasında [ ... ] numaralı bağımsız bölüm maliki/kullanıcısı kapıyı açmamakta ve tespiti engellemektedir. 6306 sayılı Kanun Uygulama Yönetmeliği m.7/2-c uyarınca mülki idare amirliği yazılı izni ve kolluk kuvveti marifetiyle kapalı kapıların açtırılarak tespitin tamamlanmasını arz ederim. [TARİH]`
  },
  'Ek-3D': {
    title: 'EK-3D: Riskli Yapı Tespit Raporuna Karşı 15 Gün İçinde Teknik Heyet İtiraz Dilekçesi',
    ref: '6306 Uygulama Yönetmeliği Madde 9 & 10 • Tebliğden İtibaren 15 Gün İçinde Verilir',
    formText: `ANTALYA KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜNE\n\nKonu: [ADA] Ada [PARSEL] Parsel Riskli Yapı Tespit Raporuna İtirazımızın Sunulmasıdır (Yön. m.9).\n\nMaliki bulunduğum yukarıda bilgileri yazılı taşınmaza ilişkin düzenlenen Riskli Yapı Tespit Raporu, 6306 sayılı Kanun Uygulama Yönetmeliği Ek-2 (Riskli Yapıların Tespit Edilmesine İlişkin Esaslar) teknik kriterlerine uygun hazırlanmamıştır [İtiraz gerekçeleri: karot adedi, donatı röntgeni, zemin sınıfı vb.]. Raporun Yönetmelik m.10 uyarınca 7 üyeli Teknik Heyet tarafından incelenerek iptaline karar verilmesini arz ederim. [TARİH]\n\nİtiraz Eden Malik: [AD SOYAD - T.C. No - İMZA]`
  },
  'Ek-3E': {
    title: 'EK-3E: Elektrik, Su, Doğalgaz Abonelik Kesme (İlişik Kesme) ve 6 İş Gününde Yıkım Ruhsatı Başvuru Dilekçesi',
    ref: '6306 Uygulama Yönetmeliği Madde 8/3-b • Malik Muvafakati Aranmadan 6 İş Gününde Yıkım Ruhsatı',
    formText: `[İLÇE] BELEDİYE BAŞKANLIĞI İMAR VE ŞEHİRCİLİK MÜDÜRLÜĞÜNE\n\nKonu: Kesinleşen Riskli Yapının Abonelik İlişik Kesme Yazısı ve 6 İş Gününde Yıkım Ruhsatı Düzenlenmesi (Yön. m.8/3-b).\n\n[ADA] Ada [PARSEL] Parseldeki yapımızın riskli yapı tespiti kesinleşmiş olup bina tamamen tahliye edilmiştir. Elektrik, su ve doğalgaz idarelerine aboneliklerin kapatılması için müzekkere yazılmasını ve 6306 Uygulama Yönetmeliği m.8/3-b uyarınca diğer maliklerin muvafakati aranmaksızın 6 iş günü içinde Yıkım Ruhsatının düzenlenmesini arz ederim. [TARİH]\n\nEkler: 1) Kesinleşme Yazısı, 2) Y1/Y2/Y3 Yıkım Müteahhidi Sözleşmesi ve Yıkım Planı (Bina >21,50m ise Statik Fenni Mesul Taahhütnamesi)`
  },
  'Ek-3F': {
    title: 'EK-3F: 6306 Sayılı Kanun Kapsamında Salt Çoğunluk (>%50) Malikler Kurulu Karar Tutanağı',
    ref: '6306 Uygulama Yönetmeliği Madde 15/2 • Ek-12 Çağrısı Sonrası İmzalanan Resmi Karar Tutanağı',
    formText: `6306 SAYILI KANUN KAPSAMINDA MALİKLER KURULU SALT ÇOĞUNLUK (>%50) KARAR TUTANAĞI (EK-3F)\n\nToplantı Tarihi ve Yeri: [ ../../2026 - Saat: .... ]\nTaşınmaz: [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mah., [ADA] Ada, [PARSEL] Parsel\n\n1. Toplantı çağrısı 6306 Uygulama Yönetmeliği m.15/2 uyarınca Ek-12 formu ile muhtarlıkta/bina kapısında 15 gün süreyle ilan edilerek usulüne uygun tamamlanmıştır.\n2. Taşınmazımızın 6306 sayılı Kanun kapsamında yıkılarak yeniden yapılmasına, Yüklenici olarak [MÜTEAHHİT FİRMA UNVANI] seçilmesine, ekli Avan Proje ve Bağımsız Bölüm Paylaşım Cetvelinin kabulüne, hisseleri oranında paydaşların SALT ÇOĞUNLUĞU (>%50) ile karar verilmiştir.\n\nKABUL EDEN MALİKLER İMZA CETVELİ (Ad Soyad - T.C. No - Bağımsız Bölüm - Arsa Payı Oranı % - İmza)`
  },
  'Ek-3G': {
    title: 'EK-3G: Karara Katılmayan Maliklere Noter Vasıtasıyla Gönderilecek 15 Günlük Teklif İhtarnamesi',
    ref: '6306 Uygulama Yönetmeliği Madde 15/2 • Ek-8 Formu İle Birlikte Gönderilir',
    formText: `İHTARNAME (6306 SAYILI KANUN MADDE 6/1 VE YÖNETMELİK MADDE 15/2 UYARINCA)\n\nKEŞİDECİLER : [ >%50 Salt Çoğunluk Sağlayan Malikler / Vekili ]\nMUHATAP     : [ Karara Katılmayan Malik Ad Soyad ve Adresi ]\nKONU        : [ADA] Ada [PARSEL] Parselde >%50 Salt Çoğunlukla Alınan Yeniden Yapım Kararının ve Kat Karşılığı İnşaat Sözleşmesi Teklifinin Bildirilmesidir.\n\nAÇIKLAMALAR:\nHissedarı bulunduğunuz taşınmazda 6306 sayılı Kanun kapsamında hisseleri oranında paydaşların salt çoğunluğu (>%50) ile yeniden yapım kararı alınmış ve Noterde Kat Karşılığı İnşaat Sözleşmesi imzalanmıştır. Ekli Ek-8 Bildirim Formu ve sözleşme şartlarını işbu ihtarnamenin tarafınıza tebliğinden itibaren 15 (on beş) gün içinde kabul ederek sözleşmeyi imzalamanızı, aksi takdirde arsa payınızın 6306 Uygulama Yönetmeliği m.15/A uyarınca Müdürlük/İdare tarafından açık artırma usulüyle satılacağını ihtaren bildiririz.`
  },
  'Ek-3H': {
    title: 'EK-3H: Anlaşmaya Katılmayan Maliklerin Arsa Paylarının Açık Artırma İle Satışı Başvuru Dilekçesi (m.15/A)',
    ref: '6306 Uygulama Yönetmeliği Madde 15/4 & 15/A • Yapı Ruhsatı Öncesi Başvuru Zorunludur!',
    formText: `ANTALYA KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜNE\n\nKonu: 6306 Sayılı Kanun Kapsamında >%50 Karara Katılmayan Maliklerin Arsa Paylarının Satışı Başvurusu (m.15/A).\n\n[ADA] Ada [PARSEL] Parselde bulunan riskli yapımızın yeniden yapımı için Ek-12 çağrısı yapılmış, >%50 salt çoğunlukla Noter Kat Karşılığı İnşaat Sözleşmesi imzalanmış ve karara katılmayan maliklere Ek-8 teklifi tebliğ edilerek 15 günlük yasal süre beklenmiştir. Süresi içinde anlaşmaya katılmayan [ ... ] adlı maliklerin arsa paylarının Yönetmelik m.15/A uyarınca açık artırma usulüyle satış işlemlerinin başlatılmasını arz ederiz. [TARİH]\n\nEkler: 1) Ek-12 Çağrı Tutanağı, 2) >%50 Karar ve Noter Sözleşmesi, 3) Ek-8 Tebliğ Belgeleri, 4) SPK Değerleme Raporu`
  },
  'Ek-3I': {
    title: 'EK-3I: 6306 Sayılı Kanun Kapsamında Kira Yardımı (18 Ay) veya Taşınma Yardımı Başvuru Dilekçesi',
    ref: '6306 Uygulama Yönetmeliği Madde 16 • Tahliye/Yıkımdan İtibaren En Geç 1 Yıl İçinde Başvurulur',
    formText: `ANTALYA KENTSEL DÖNÜŞÜM MÜDÜRLÜĞÜNE / BELEDİYE BAŞKANLIĞINA\n\nKonu: 6306 Sayılı Kanun Kapsamında Kira Yardımı / Defaten Taşınma Yardımı Başvurusu (Yön. m.16).\n\n[ADA] Ada [PARSEL] Parselde bulunan ve riskli yapı tespiti kesinleşerek tahliye edilen/yıkılan binadaki [ ... ] numaralı bağımsız bölümün [Malikiyim / Kiracısıyım / İntifa Hakkı Sahibiyim]. 6306 sayılı Kanun Uygulama Yönetmeliği m.16 uyarınca tarafıma [18 Aylık Kira Yardımı / 2 Aylık Kiracı Defaten Yardımı / 5 Aylık Sınırlı Ayni Hak Yardımı] bağlanmasını arz ederim. [TARİH]\n\nIBAN No: TR [ .......................................... ]\nBaşvuran: [AD SOYAD - T.C. No - İMZA]`
  },
  'Ek-3J': {
    title: 'EK-3J: 6306 Kapsamında Haksız Tahsil Edilen Tapu / Noter / Belediye Harçlarının İadesi Dilekçesi',
    ref: '6306 Sayılı Kanun m.7/9 & Yön. m.16/9-10 • 5 Yıllık Zamanaşımı İçinde Vergi Dairesine Verilir',
    formText: `[ ................ ] VERGİ DAİRESİ MÜDÜRLÜĞÜNE / BELEDİYE GELİRLER MÜDÜRLÜĞÜNE\n\nKonu: 6306 Sayılı Kanun Kapsamında Muaf Olunan Harç ve Vergilerin İadesi Talebi (VUK m.116-126).\n\n6306 sayılı Kanun kapsamında yeniden inşa edilen [ADA] Ada [PARSEL] Parseldeki taşınmazımıza ilişkin yapılan işlemde, Kanunun 7/9 ve Yönetmeliğin 16/9-10 maddelerindeki tam muafiyet (ve 1,5 kat belediye harç muafiyeti) hükmüne rağmen ihtirazi kayıtla tahsil edilen [ .......... TL ] harç/vergi tutarının aşağıdaki IBAN hesabıma iade edilmesini arz ederim. [TARİH]`
  },
  'Ek-3K': {
    title: 'EK-3K: Taşınmaz Ticareti Yönetmeliği Uyarınca Standart Kat Karşılığı Yer Gösterme Belgesi (%4 + KDV)',
    ref: 'Taşınmaz Ticareti Hakkında Yönetmelik m.19-20 • Cilt 3 Standart Formu',
    formText: `KAT KARŞILIĞI / ARSA YER GÖSTERME BELGESİ (EK-3K)\n\nİşletme Unvanı ve Yetki Belge No: [OZKAR GAYRİMENKUL - Belge No: ...]\nGösterilen Taşınmaz: [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mah., [ADA] Ada, [PARSEL] Parsel\nTaşınmazı Gören Müteahhit / Yatırımcı: [FİRMA UNVANI / AD SOYAD / T.C. - VERGİ NO]\n\nYukarıda bilgileri yazılı taşınmaz tarafıma emlak işletmesi tarafından gösterilmiştir. İşbu taşınmazın şahsım, ortağım veya temsil ettiğim şirket tarafından satın alınması veya Kat Karşılığı İnşaat Sözleşmesi imzalanması halinde toplam bedelin [%4 + KDV]'si oranında hizmet bedelini ödeyeceğimi kabul ve beyan ederim. [TARİH - İMZA]`
  },
  'Ek-3L': {
    title: 'EK-3L: Noter Düzenleme Şeklinde Sınırlı İnşaat ve Ruhsat Takip Vekaletnamesi (Güvenli Şablon)',
    ref: '6098 s. TBK m.504 • Ahzu Kabz, Dilediği Bedelle Satış ve Feragat Yetkileri Çıkarılmış Güvenli Şablon',
    formText: `DÜZENLEME ŞEKLİNDE SINIRLI İNŞAAT VE RUHSAT TAKİP VEKALETNAMESİ (EK-3L)\n\nMaliki bulunduğum [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mah., [ADA] Ada, [PARSEL] Parseldeki taşınmazın, [../../2026] tarih ve [....] yevmiye numaralı Noter Düzenleme Şeklinde Kat Karşılığı İnşaat Sözleşmesi hükümlerine ve eki Bağımsız Bölüm Paylaşım Cetveline BİREBİR UYGUN OLMAK KAYDIYLA; belediye, tapu, kadastro ve kentsel dönüşüm müdürlüklerinde proje onayı, yıkım ruhsatı, yapı ruhsatı, kat irtifakı tesisi ve yapı kullanma izin belgesi (iskân) başvurularını yapmaya ve takip etmeye, (6306 Uygulama Yönetmeliği m.13/10 uyarınca İdarenin yazılı satış izni bulunmadıkça ve sözleşmedeki müteahhit payı haricinde FERAĞ/SATIŞ, AHZU KABZ, SULH, İBRA VE İTİRAZDAN FERAGAT YETKİSİ KAPSAM DIŞI OLMAK ÜZERE) [MÜTEAHHİT FİRMA YETKİLİSİ] vekil tayin edilmiştir.`
  }
});

LAW_DB['imark-ek8-dap'] = {
  title: '3194 Sayılı İmar Kanunu Ek Madde 8 & 22.11.2025 Değer Artış Payı (DAP) Yönetmeliği (0,80 ➔ 1,20 Emsal Artışı, %20 Muafiyet ve Antalya Uygulaması)',
  ref: '3194 s.K. Ek Madde 8 (7534 s.K. m.7) • 22.11.2025 RG: 33085 DAP Yönetmeliği m.5, 6, 7 & Geçici m.3',
  body: `
    <p><strong>1) Plan Tadilatında %100 Oybirliği ve Zamanlama Kuralı (3194 Ek Madde 8 &amp; DAP Yön. m.10):</strong> Malik talebiyle yapılacak uygulama imar planı değişikliği başvurularında parseldeki <strong>bütün maliklerin (%100 oybirliği ile) muvafakati veya noter vekaletnamesi</strong> zorunludur. Riskli yapı tespiti (ARAAD) kesinleşince 90 gün içinde yıkım zorunlu olduğundan, 6–12 ay süren plan tadilatı süreci <strong>ARAAD başvurusundan ÖNCE</strong> tamamlanmalıdır.</p>
    <table class="data-table" style="font-size:0.8rem; margin:10px 0;">
      <thead>
        <tr>
          <th>Plan Tadilatı Türü / Senaryo</th>
          <th>Yasal Şartı ve Emsal (0,80 ➔ 1,20) Durumu</th>
          <th>Değer Artış Payı (%90 DAP) ve Muafiyet Kuralı</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>A) Tek Parselde TAKS / Çekme / Fonksiyon Tadilatı</strong></td>
          <td>Tek parselde nüfus ve emsal (KAKS) artışı <strong>yapılamaz</strong>. Ancak emsal sabit kalmak kaydıyla <strong>TAKS (örn. 0,30 ➔ 0,50)</strong>, çekme mesafesi veya konut dışı <strong>Ticaret/İBT</strong> fonksiyon değişikliği yapılabilir.</td>
          <td>• <strong>6306 kapsamında emsal artmadan</strong> yapılan TAKS/kütle düzeltmesinde <strong>DAP = 0 TL (Tam Muaf)</strong>.<br>• Ticaret/İBT fonksiyon değişimi değer artışı yaratırsa <strong>%90 DAP</strong> doğar.</td>
        </tr>
        <tr>
          <td><strong>B) Riskli Yapıda &amp; Ada Bazında (≥1.000 m²) Emsal Artışı (Örn: 0,80 ➔ 1,20)</strong></td>
          <td><strong>12.12.2024 öncesi</strong> başvurularda 1,5 kat (<code>0,80 × 1,5 = 1,20</code>) muafiyeti vardı (Geçici m.3).<br><strong>Yeni Başvurularda:</strong> En az <strong>1.000 m² ada bazında</strong> veya 6306 riskli yapı kapsamında emsal artışı talep edilebilir.</td>
          <td>⚡ <strong>22.11.2025 Yön. m.6 &amp; m.7 (%20 Muafiyet):</strong> Riskli yapı parsellerinde;<br>• <strong>İlk %20 emsal artışı (0,80 ➔ 0,96 arası): DAP'tan MUAFTIR (0 TL)!</strong><br>• <strong>%20'yi aşan kısım (0,96 ➔ 1,20 arasındaki 0,24 emsal farkı):</strong> Değer artışının <strong>%90'ı DAP olarak ödenir!</strong></td>
        </tr>
        <tr>
          <td><strong>C) Antalya (Kepez / Muratpaşa) Plan Notu Tevhit Teşvikleri</strong></td>
          <td><strong>Kepez Plan Notu (m.1.4.5.2 &amp; 1.4.5.3.5):</strong> Ada bazında tek parselde <strong>+%10 emsal</strong>; tevhit ile <code>5.000–10.000 m²</code>'de <strong>+%5</strong>, <code>&gt;10.000 m²</code>'de <strong>+%10 emsal</strong>; ada bazında veya <strong>≥2.000 m² tevhitte Max 7 Kat</strong> hakkı verilir.</td>
          <td>🟢 <strong>DAP = 0 TL (Muaf):</strong> Mevcut yürürlükteki imar planı notunun tanıdığı tevhit teşvikinden yararlanıldığında veya belediyenin resen yaptığı revizyonlarda <strong>DAP ALINMAZ!</strong></td>
        </tr>
      </tbody>
    </table>
    <p><strong>2) DAP Ödeme Zamanı, %10 Peşin İndirimi ve İşlem Yasağı (Yön. m.13 &amp; m.15):</strong> Değer artışı en az 2 SPK lisanslı kuruluş raporuyla (mevcut bina değeri hariç, sadece arsa değeri üzerinden) Kıymet Takdir Komisyonunca belirlenir. Tebliğden itibaren <strong>7 gün</strong> içinde ödeme tercihi bildirilir: <strong>Peşin ödemede %10 indirim</strong> uygulanır veya <strong>4 eşit taksitle</strong> (TÜFE artışlı) ödenir. <strong>DAP tamamen ödenmeden tapuda satış/devir yapılamaz ve Yapı Ruhsatı düzenlenemez!</strong> (Sözleşme ve Ek-Uzman-3 ile DAP bedeli müteahhide üstlendirilir).</p>
  `
};

const EK_TOKEN_REGEX = /\b(Ek-(?:Uzman-1|Uzman-2|Uzman-3|13|12|11|10|9|8|7\/A|7\/B|7|6|5|4|3[A-L]|3|2|1))(?![A-Za-z0-9])/g;
function linkifyYonEkInElement(rootEl) {
  if (!rootEl) return;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      if (p.closest('a, button, h1, h2, h3, script, style, textarea, input, select, .yon-ek-chip, .template-box')) {
      return NodeFilter.FILTER_REJECT;
      }
      EK_TOKEN_REGEX.lastIndex = 0;
      return EK_TOKEN_REGEX.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });

  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach(node => {
    const text = node.nodeValue;
    EK_TOKEN_REGEX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let match;
    while ((match = EK_TOKEN_REGEX.exec(text)) !== null) {
      if (match.index > lastIdx) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const ekCode = match[1];
      const chip = document.createElement('span');
      chip.className = 'yon-ek-chip';
      chip.textContent = ekCode;
      chip.title = `${ekCode} Resmi Form / Tutanak Şablonunu Yan Ekranda Aç`;
      chip.setAttribute('onclick', `openYonEk('${ekCode}', event)`);
      frag.appendChild(chip);
      lastIdx = EK_TOKEN_REGEX.lastIndex;
    }
    if (lastIdx < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
    node.parentNode.replaceChild(frag, node);
  });
}

// 7. CİLT 4'TEKİ 34 BAKANLIK SORU-CEVAP TABLOSUNA OTOMATİK MEVZUAT BUTONU EKLEME
function enhanceCilt4GorusTable() {
  const rowMap = {
    'q-1-1': { key: 'ant-m22', label: '⚖️ m.22 & Balkon' },
    'q-1-2': { key: 'ant-m22', label: '⚖️ m.22 & Teras' },
    'q-1-4': { key: 'paiy-m4', label: '⚖️ PAİY m.5/6 & m.20' },
    'q-2-1': { key: 'ant-m34', label: '⚖️ m.34 Asansör & Kat' },
    'q-3-1': { key: 'ant-m11-18', label: '⚖️ m.11–18 Kot & Kazı' },
    'q-4-1': { key: 'imark-m28', label: '⚖️ İmar K. m.28/10 & m.64/12' },
    'q-4-5': { key: 'paiy-m59', label: '⚖️ PAİY m.59 Tadilat' },
    'q-5-1': { key: 'paiy-m59', label: '⚖️ PAİY m.59 Sundurma/Tiny' },
    'q-6-1': { key: 'otopark-m8-12', label: '⚖️ Otopark Yön. m.8 & m.12' },
    'q-7-1': { key: 'plansiz-m63', label: '⚖️ Sığınak m.8 & Bağ Evi m.63' }
  };
  Object.keys(rowMap).forEach(rowId => {
    const tr = document.getElementById(rowId);
    if (!tr) return;
    const lastTd = tr.querySelector('td:last-child');
    if (lastTd && !lastTd.querySelector('.auto-law-btn')) {
      const btn = document.createElement('button');
      btn.className = 'law-link auto-law-btn';
      btn.innerHTML = rowMap[rowId].label;
      btn.onclick = () => openSplitLaw(rowMap[rowId].key);
      lastTd.appendChild(document.createTextNode(' '));
      lastTd.appendChild(btn);
    }
    if (rowId === 'q-7-1' && lastTd && !lastTd.querySelector('.auto-law-btn-2')) {
      const btn2 = document.createElement('button');
      btn2.className = 'law-link auto-law-btn-2';
      btn2.innerHTML = '⚖️ Sığınak m.8';
      btn2.onclick = () => openSplitLaw('siginak-m8');
      const btn3 = document.createElement('button');
      btn3.className = 'law-link auto-law-btn-2';
      btn3.innerHTML = '⚖️ Yangın m.48';
      btn3.onclick = () => openSplitLaw('yangin-m48');
      lastTd.appendChild(btn2);
      lastTd.appendChild(btn3);
    }
  });
}

// 8. SAYFA YÜKLENDİĞİNDE ORTAK SOL FİHRİST, ÜST BAR, İKİZ EKRAN VE KILAVUZU OLUŞTUR
window.addEventListener('DOMContentLoaded', () => {
  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  injectSharedLayout(activeCilt);
  cleanPageMathArtifacts(document.body);
  linkifyYonEkInElement(document.querySelector('.main-content'));
  enhanceCilt4GorusTable();
  injectVisualDiagrams(activeCilt);
  renderUserNotes();
  renderUserNotes();
  initSplitToolsDefaults();
  if (activeQuizData.length > 0) renderQuiz();

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      toggleSidebar();
    }
    if (e.key === 'Escape') {
      closeKilavuzModal();
    }
  });
});

function injectSharedLayout(activeCilt) {
  const dynStyle = document.createElement('style');
  dynStyle.textContent = `
    .active-split-source {
      background-color: #fef9c3 !important;
      color: #0f172a !important;
      outline: 3px solid #f59e0b !important;
      border-radius: 6px;
      transition: all 0.3s ease;
    }
    tr.active-split-source td {
      background-color: #fef9c3 !important;
      color: #0f172a !important;
    }
    .yon-ek-chip {
      display: inline-block;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #6ee7b7;
      padding: 0px 6px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 0.88em;
      cursor: pointer;
      transition: all 0.15s ease;
      text-decoration: underline;
      text-decoration-color: #34d399;
      text-underline-offset: 2px;
    }
    .yon-ek-chip:hover {
      background: #059669;
      color: #ffffff;
      border-color: #047857;
      text-decoration: none;
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(5,150,105,0.25);
    }
    .tool-mini-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 14px;
      box-shadow: 0 1px 4px rgba(15,23,42,0.04);
    }
    .tool-mini-card h4 {
      font-size: 0.91rem;
      color: #0f172a;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tool-grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
      gap: 8px;
      margin-bottom: 10px;
    }
    .tool-mini-card label {
      font-size: 0.72rem;
      font-weight: 600;
      color: #475569;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin-bottom: 4px;
      min-height: 18px;
      white-space: nowrap;
    }
    .tool-mini-card input, .tool-mini-card select {
      width: 100%;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid #94a3b8;
      font-size: 0.81rem;
      font-weight: 600;
      color: #0f172a;
      background: #f8fafc;
    }
    .tool-mini-card input::placeholder {
      color: #94a3b8;
      font-weight: 400;
      font-style: italic;
    }
    .info-i-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 17px;
      height: 17px;
      flex-shrink: 0;
      background: #e0f2fe;
      color: #0369a1;
      border: 1px solid #7dd3fc;
      border-radius: 50%;
      font-family: Georgia, serif;
      font-style: italic;
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      user-select: none;
      transition: 0.15s;
    }
    .info-i-btn:hover {
      background: #0284c7;
      color: #ffffff;
    }
    .info-popover-box {
      display: none;
      background: #fffbeb;
      border: 1px solid #fcd34d;
      border-left: 4px solid #d97706;
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 0.77rem;
      color: #78350f;
      margin-bottom: 10px;
      line-height: 1.5;
    }
    .timeline-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      border-bottom: 1px solid #f1f5f9;
      font-size: 0.79rem;
    }
    .timeline-row:last-child { border-bottom: none; }
    .timeline-badge {
      background: #0f172a;
      color: #fbbf24;
      padding: 2px 8px;
      border-radius: 5px;
      font-weight: 700;
      font-size: 0.76rem;
      white-space: nowrap;
    }
  `;
  document.head.appendChild(dynStyle);
  const fav = document.createElement('link');
  fav.rel = 'icon'; fav.href = 'logo.png';
  const touchIcon = document.createElement('link');
  touchIcon.rel = 'apple-touch-icon'; touchIcon.href = 'logo.png';
  document.head.appendChild(fav);
  document.head.appendChild(touchIcon);
  const popup = document.createElement('div');
  popup.id = 'selectionPopup';
  popup.innerHTML = '📝 Seçimi Notlarıma Ekle';
  popup.onmousedown = addSelectedTextToNotes;
  document.body.appendChild(popup);

  const retBtn = document.createElement('button');
  retBtn.id = 'returnBtn';
  retBtn.innerHTML = '⬅ Okuduğum Cümleye Geri Dön';
  retBtn.onclick = returnToReading;
  document.body.appendChild(retBtn);

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.innerHTML = `
    <div class="sidebar-header">
      <div class="sidebar-title-row">
        <div class="sidebar-title">📚 Kentsel Dönüşüm Kütüphanesi</div>
        <button class="sidebar-close-btn" onclick="toggleSidebar()" title="Fihristi Gizle (Cmd+B)">◀ Gizle</button>
      </div>
      <div class="sidebar-subtitle">Ortak Akıllı Fihrist (Cilt 1 • 2 • 3 • 4)</div>
      <input type="text" id="fihristSearch" class="search-box" placeholder="🔍 Konu, parsel, madde veya Ek ara..." oninput="filterFihrist()">
      <div id="liveSearchResults" style="display:none; margin-top:8px; max-height:62vh; overflow-y:auto; background:#0f172a; border:1px solid #fbbf24; border-radius:8px; padding:6px;"></div>
    </div>
    <div class="fihrist-container" id="fihristList">
      <div class="cilt-group">
        <div class="cilt-header ${activeCilt==='1'?'active-cilt':''}" onclick="toggleCilt(this)"><span>📘 CİLT 1: İmar, Plan ve Hesaplar</span><span>▾</span></div>
        <ul class="cilt-links">
          <li><a href="cilt1.html#bolum-1">1. Belediye E-İmar Yazı ve Semboller Rehberi</a></li>
          <li><a href="cilt1.html#bolum-1-nizam">↳ Yapı Nizamları, Daire İçi Değerler & TAKS/KAKS</a></li>
          <li><a href="cilt1.html#bolum-2">2. EK-1d Uygulama İmar Planı Gösterimleri</a></li>
          <li><a href="cilt1.html#bolum-3">3. Toplam İnşaat Alanı ve 1,70 Çıkma Hesabı</a></li>
          <li><a href="cilt1.html#bolum-4">4. Saha Analizleri (1291/8 & Kepez 27594/1)</a></li>
          <li><a href="cilt1.html#bolum-5">📎 Cilt 1 Ekler (Ek-1A .. Ek-1F Malik Krokisi)</a></li>
          <li><a href="cilt1.html#bolum-6">🎓 Cilt 1 Soru ve Vaka Değerlendirme Testi</a></li>
        </ul>
      </div>
      <div class="cilt-group">
        <div class="cilt-header ${activeCilt==='2'?'active-cilt':''}" onclick="toggleCilt(this)"><span>📗 CİLT 2: 6306 Kanun ve Çoklu Yapılar</span><span>▾</span></div>
        <ul class="cilt-links">
          <li><a href="cilt2.html#bolum-1">1. 6306 Tanımlar, 16 Ana Konu & 10 Aşamalı Süreç</a></li>
          <li><a href="cilt2.html#bolum-2">2. Riskli Yapı Süreci: Başvuru, İlan, İtiraz, Yıkım</a></li>
          <li><a href="cilt2.html#bolum-3">3. 6306 Yönetmelik Hükümleri & Parsel Tevhidi (2026)</a></li>
          <li><a href="cilt2.html#bolum-3-tevhit">↳ İki Riskli Parselin Tevhidi (m.15/8) & Aktarım (m.15/10)</a></li>
          <li><a href="cilt2.html#bolum-3-teminat">↳ Teminat (%6), Satış (%10), Fesih ve m.8/m.17 Farkı</a></li>
          <li><a href="cilt2.html#bolum-4">4. 2023-2026 Değişiklikleri & Güçlendirme (KMK m.19/2)</a></li>
          <li><a href="cilt2.html#bolum-5">5. Harç Muafiyetleri (1,5 Kat), İade ve Kira Yardımı</a></li>
          <li><a href="cilt2.html#bolum-6">6. İdari Fesih (m.13/11), Davalar, İmar K. ve SSS</a></li>
          <li><a href="cilt2.html#bolum-7">7. Çoklu Ruhsatsız Riskli Yapılar (m.15/6 ve 15/7)</a></li>
          <li><a href="cilt2.html#bolum-8">8. 15 Dakikalık Malik Toplantısı ve 91 Hissedar Modeli</a></li>
          <li><a href="cilt2.html#bolum-9">📎 Cilt 2 Ekler (Emsal Kararlar, İlan ve Formlar)</a></li>
          <li><a href="cilt2.html#bolum-10">🎓 Cilt 2 Soru ve Vaka Değerlendirme Testi</a></li>
        </ul>
      </div>
      <div class="cilt-group">
        <div class="cilt-header ${activeCilt==='3'?'active-cilt':''}" onclick="toggleCilt(this)"><span>📙 CİLT 3: Dosyalama, Müteahhit ve Sözleşme</span><span>▾</span></div>
        <ul class="cilt-links">
          <li><a href="cilt3.html#bolum-1">1. Kentsel Dönüşüm Dosyası 9 Aşamalı Sistem</a></li>
          <li><a href="cilt3.html#bolum-2">2. Ana Evrak Kontrol Listesi (A1 – H5 Tablosu)</a></li>
          <li><a href="cilt3.html#bolum-3">3. Lisanslı Kuruluş Teknik Dosya İçeriği</a></li>
          <li><a href="cilt3.html#bolum-4">4. Dilekçe ve Tutanak Şablonları Rehberi</a></li>
          <li><a href="cilt3.html#bolum-5">5. Müteahhit Yetki Sınıfları (A–H & Y1–Y3)</a></li>
          <li><a href="cilt3.html#bolum-6">6. Sınırlı Vekaletname vs Geniş Vekaletname (Ek-3L)</a></li>
          <li><a href="cilt3.html#bolum-7">7. Kat Karşılığı Yer Gösterme Belgesi (%4 + KDV)</a></li>
          <li><a href="cilt3.html#bolum-8">📎 Cilt 3 Ekler (Ek-3A .. Ek-3L Vekaletname)</a></li>
          <li><a href="cilt3.html#bolum-9">🎓 Cilt 3 Soru ve Vaka Değerlendirme Testi</a></li>
        </ul>
      </div>
      <div class="cilt-group">
        <div class="cilt-header ${activeCilt==='4'?'active-cilt':''}" onclick="toggleCilt(this)"><span>⚖️ CİLT 4: Mevzuat ve Bakanlık Görüşleri</span><span>▾</span></div>
        <ul class="cilt-links">
          <li><a href="cilt4.html#bolum-1">1. Canlı Mevzuat Takip & 10 Yasal Danışma Kaynağı</a></li>
          <li><a href="cilt4.html#bolum-2">2. 6306 Uygulama Yönetmeliği (Madde 1–22 & 2026)</a></li>
          <li><a href="cilt4.html#bolum-3">3. Antalya Büyükşehir Belediyesi İmar Yönetmeliği</a></li>
          <li><a href="cilt4.html#bolum-4">4. Bakanlık Açıklamalı Soru-Cevap Rehberi (34 Görüş)</a></li>
          <li><a href="cilt4.html#bolum-5">📎 Cilt 4 Ekler: Bakanlık Resmi Görüş Yazıları</a></li>
          <li><a href="cilt4.html#bolum-6">🎓 Cilt 4 Soru ve Vaka Değerlendirme Testi</a></li>
        </ul>
      </div>
    </div>
  `;
  document.body.insertBefore(sidebar, document.body.firstChild);

  const topSlot = document.getElementById('topNavSlot');
  if (topSlot) {
    topSlot.outerHTML = `
      <div class="top-nav">
        <div class="cilt-tabs">
         <button class="fihrist-toggle-btn" onclick="toggleSidebar()" title="Sol Fihristi Aç / Kapat (Cmd+B)">☰ Fihrist</button>
          <a href="index.html" class="cilt-tab ${activeCilt==='0'?'active':''}">🏠 Ana Sayfa</a>
        <a href="cilt1.html" class="cilt-tab ${activeCilt==='1'?'active':''}">📘 CİLT 1: İmar & Hesaplar</a>
          <a href="cilt2.html" class="cilt-tab ${activeCilt==='2'?'active':''}">📗 CİLT 2: 6306 & Parsel Tevhidi</a>
          <a href="cilt3.html" class="cilt-tab ${activeCilt==='3'?'active':''}">📙 CİLT 3: Dosya, Müteahhit & Vekalet</a>
          <a href="cilt4.html" class="cilt-tab ${activeCilt==='4'?'active':''}">⚖️ CİLT 4: Mevzuat & 34 Görüş</a>
        </div>
        <div class="top-actions">
        <button class="action-pill" style="background:#e0f2fe; color:#0369a1; border-color:#7dd3fc;" onclick="openKilavuzModal()">❓ Kılavuz</button>
        <button class="action-pill" style="background:#fae8ff; color:#86198f; border-color:#e879f9;" onclick="openMasterGuideModal()">🧭 A'dan Z'ye Rehber</button>
        <button class="action-pill" style="background:#fef3c7; color:#b45309; border-color:#fcd34d;" onclick="openSemaGalleryModal()">📐 Şemalar (14)</button>
        <button class="action-pill" style="background:#dcfce7; color:#047857; border-color:#6ee7b7;" onclick="openSplitTools()">⚡ Araçlar & Süreler</button>
          <button class="action-pill" onclick="openSplitLaw('yon-m15-8')">⚖️ İkiz Ekran Mevzuat</button>
          <button class="action-pill notes-pill" onclick="openSplitNotes()">📝 Notlarım (<span id="noteCountBadge">0</span>)</button>
        </div>
      </div>
    `;
  }

  const splitPanel = document.createElement('aside');
  splitPanel.className = 'split-panel';
  splitPanel.id = 'splitPanel';
  splitPanel.innerHTML = `
    <div class="split-header">
      <div class="split-tabs">
        <button class="split-tab-btn active" id="tabBtnLaw" onclick="switchSplitTab('law')">⚖️ Mevzuat & Formlar</button>
        <button class="split-tab-btn" id="tabBtnTools" onclick="switchSplitTab('tools')">⚡ Araçlar & Süreler</button>
        <button class="split-tab-btn" id="tabBtnNotes" onclick="switchSplitTab('notes')">📝 Notlarım (<span id="splitNoteCount">0</span>)</button>
      </div>
      <div class="split-controls">
        <button class="split-ctrl-btn" style="background:#d97706; color:#fff;" onclick="scrollToSplitSource()" title="Sol sayfada bu ekranı açan satırın tam karşısına git">🎯 Açan Satır</button>
        <button class="split-ctrl-btn" onclick="toggleSidebar()" title="Sol Fihristi Aç/Kapat">☰ Fihrist</button>
        <button class="split-ctrl-btn" onclick="toggleSplitWidth()" title="Paneli Genişlet/Daralt">⤢ Genişlik</button>
        <button class="split-ctrl-btn close" onclick="closeSplitPanel()">✕ Kapat</button>
      </div>
    </div>
    <div class="split-body">
      <!-- SEKME 1: MEVZUAT VE RESMİ FORMLAR -->
      <div id="splitLawView">
        <div style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:8px; padding:8px 10px; margin-bottom:12px;">
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <strong style="font-size:0.75rem; color:#1e293b;">⚡ Hızlı Madde / Form Seç:</strong>
            <select id="quickLawSelect" onchange="if(this.value) openSplitLaw(this.value)" style="flex:1; min-width:170px; padding:5px 8px; border-radius:5px; border:1px solid #94a3b8; font-size:0.76rem; font-weight:600;">
              <option value="">⚖️ Mevzuat Maddesi Seçin...</option>
              <optgroup label="6306 Uygulama Yönetmeliği (2026)">
                <option value="yon-m6">Madde 6 – Lisanslı Kuruluşlar</option>
                <option value="yon-m7">Madde 7 – Riskli Yapı Tespiti & İtiraz (Ek-6)</option>
                <option value="yon-m8">Madde 8 – Yıkım (90 Gün), Ruhsat (6 İş Günü) & Güçlendirme</option>
                <option value="yon-m9-10">Madde 9 ve 10 – 7 Üyeli Teknik Heyet</option>
                <option value="yon-m12">Madde 12 – SPK Değer Tespiti</option>
                <option value="yon-m13">Madde 13 – %6 Teminat, %10 Kademeli Satış & İdari Fesih</option>
                <option value="yon-m15-1-2">Madde 15/1 ve 15/2 – Salt Çoğunluk (>%50), Ek-12 & Ek-8</option>
                <option value="yon-m15-3-4-a">Madde 15/3, 15/4 ve 15/A – Ruhsat Öncesi Şart & Açık Artırma</option>
                <option value="yon-m15-6-7">Madde 15/6 ve 15/7 – Çok Yapılı Parseller Karar Ağacı</option>
                <option value="yon-m15-8">Madde 15/8 – İki Riskli Parselin Tevhidi & Boş Parsel</option>
                <option value="yon-m15-9-12">Madde 15/9 ve 15/12 – Şerhlerin Devamı & Kat İrtifakı</option>
                <option value="yon-m15-10">Madde 15/10 – Başka Parselde Uygulama & İmar Aktarımı</option>
                <option value="yon-m15b">Madde 15/B – Danışmanlık Kuruluşları & Danıştay İptali</option>
                <option value="yon-m16">Madde 16 – Kira Yardımı (18/48 Ay) & 1,5 Kat Harç Muafiyeti</option>
                <option value="yon-m8-17">Madde 8 ve Madde 17 – Yapı vs. Alan Yıkımı Farkı</option>
                <option value="yon-m18-19">Madde 18 ve 19 – Planlama ve Değerlendirme</option>
              </optgroup>
              <optgroup label="Antalya İmar, Otopark, Sığınak, Bağ Evi & Sözleşme">
                <option value="paiy-m4">PAİY m.4, m.5/6, m.20/3 – TAKS, KAKS ve Yapı Zarfı</option>
                <option value="kepez-27594">Kepez 27594/1 – İBT, 157 m Mânia & Halihazır Gri Yapılar</option>
                <option value="ant-m6">Antalya İmar Yön. m.6–7 – İfraz ve Tevhitte Alan Kuralı</option>
                <option value="ant-m9">Antalya İmar Yön. m.9 – Yol Genişliği Kat Adedi & Cephe</option>
                <option value="ant-m11-18">Antalya İmar Yön. m.11–18 – Kotlandırma, Köşe Parsel & Kazı</option>
                <option value="ant-m22">Antalya İmar Yön. m.22 – %20 Konsol Balkon & %30 Emsal Dışı</option>
                <option value="ant-m23">Antalya İmar Yön. m.23 – Bahçe Mesafeleri & 30 m²'ye 1 Ağaç</option>
                <option value="ant-m34">Antalya İmar Yön. m.34 – Bodrum Katlarda Asansör & 1+1 İstisnası</option>
                <option value="ant-m41">Antalya İmar Yön. m.41 – Açık/Kapalı Çıkmalar & 1,70 Katsayı</option>
                <option value="imark-m28">İmar K. m.28/10 & m.64/12 – SGK Borcu ve İmzadan İmtinada İskân</option>
                <option value="paiy-m59">PAİY m.59 – Pergola, Sundurma, Tiny House, Karavan & GES</option>
                <option value="otopark-m8-12">Otopark Yön. m.8 & m.12 – Mahsup Yasağı, %50 İndirim & 36 Ay Taksit</option>
                <option value="siginak-m8">Sığınak Yön. m.8 – Kişi Başı 1 m² ve Salonun Oda Sayılması</option>
                <option value="plansiz-m63">Plansız Alanlar m.45, 50, 63, 64 – Bağ Evi (75/150/250 m²) & Köy</option>
                <option value="yangin-m48">Yangın Yön. m.48 – 21,50 m / 30,50 m Merdiven ve 120 dk Bodrum</option>
                <option value="mut-sinif">Müteahhitlik Yön. (31301) – A–H Yapı ve Y1–Y3 Yıkım Sınıfları</option>
                <option value="vekalet-tbk504">TBK m.504 & Ek-3L – Geniş Vekaletname Riskleri (Ferağ/Ahzu Kabz)</option>
                <option value="yergosterme-ek3k">Taşınmaz Ticareti & Ek-3K – Kat Karşılığı Yer Gösterme (%4+KDV)</option>
                <option value="ehliyet-tmk">TMK m.9–15 & Noterlik K. m.72 – 65 Yaş Üstü Ehliyet Raporu</option>
              </optgroup>
            </select>
            <select id="quickEkSelect" onchange="if(this.value) openYonEk(this.value)" style="padding:5px 8px; border-radius:5px; border:1px solid #059669; background:#ecfdf5; color:#047857; font-size:0.76rem; font-weight:700;">
              <option value="">📋 Ek-1..13 Form Seç...</option>
              <option value="Ek-1">Ek-1: Lisans Belgesi</option>
              <option value="Ek-2">Ek-2: Risk Tespiti Esasları (25m/8 Kat)</option>
              <option value="Ek-3">Ek-3: Lisans Taahhütnamesi</option>
              <option value="Ek-4">Ek-4: Riskli Alan %65 Formu</option>
              <option value="Ek-5">Ek-5: Anlaşma İle Satın Alma Tutanağı</option>
              <option value="Ek-6">Ek-6: Riskli Yapı Bina Askı Tutanağı (15 Gün)</option>
              <option value="Ek-7/A">Ek-7/A: Riskli Yapı Tahliye/Yıkım Tutanağı (90 Gün)</option>
              <option value="Ek-7/B">Ek-7/B: Riskli/Rezerv Alan Tahliye Tutanağı</option>
              <option value="Ek-8">Ek-8: Katılmayanlara 15 Günlük Teklif Formu</option>
              <option value="Ek-9">Ek-9: Açık Artırma Satış Yeri/Zamanı Tutanağı</option>
              <option value="Ek-10">Ek-10: Alan Uygulaması 15 Günlük Teklif Formu</option>
              <option value="Ek-11">Ek-11: Alan Uygulaması Satış Bildirim Tutanağı</option>
              <option value="Ek-12">Ek-12: Malikler Toplantı Çağrısı İlan Formu (15 Gün)</option>
              <option value="Ek-13">Ek-13: 3. Şahıslara Satış İlan Formu (%10 Teminat)</option>
            </select>
          </div>
        </div>
        <div id="splitLawContent"></div>
      </div>

      <!-- SEKME 2: HIZLI SAHA ARAÇLARI, KAT KARŞILIĞI VE 9 SENARYOLU OYLAMA SİMÜLATÖRÜ -->
      <div id="splitToolsView" style="display:none;">
        <!-- ARAÇ 1: 6306 KRİTİK SÜRELER VE SON GÜN TAKVİM MOTORU -->
        <div class="tool-mini-card" style="border-top:4px solid #d97706;">
          <h4>
            <span>⏱️ 1. 6306 Kritik Süreler ve Son Gün Takvim Motoru</span>
            <span style="font-size:0.72rem; color:#b45309;">Hak Kaybı Önleyici</span>
          </h4>
          <div class="tool-grid-2">
            <div>
              <label>İşlem Başlangıç / Askıya Çıkış Tarihi</label>
              <input type="date" id="t_tarih" onchange="hesapla6306Takvim()">
            </div>
            <div>
              <label>Başlangıç İşlemi Türü</label>
              <select id="t_islem" onchange="hesapla6306Takvim()">
                <option value="aski">Muhtarlık Askı İlanı Başlangıcı (Ek-6 / Ek-8 / Ek-12)</option>
                <option value="teblig">Doğrudan Noter / Elden Tebliğ Tarihi</option>
                <option value="tahliye">Bina Tahliye veya Yıkım Tarihi (Yardım/Kredi İçin)</option>
              </select>
            </div>
          </div>
          <div id="takvimSonucList" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:6px;"></div>
        </div>

        <!-- ARAÇ 2: KAT KARŞILIĞI PAYLAŞIM, %6 TEMİNAT VE 1,5 KAT HARÇ MUAFİYETİ SİMÜLATÖRÜ (ⓘ AÇIKLAMALI) -->
        <div class="tool-mini-card" style="border-top:4px solid #059669;">
         <h4>
            <span style="display:inline-flex; align-items:center; gap:6px;">
              🤝 2. Kat Karşılığı Paylaşım, %6 Teminat & 1,5 Kat Muafiyet
              <span class="info-i-btn" onclick="toggleToolInfo('info-kk-standart')" title="Yasal Standart ve Örnek Değer Açıklamasını Aç/Kapat">i</span>
            </span>
            <button onclick="printMalikSunumFoyu()" style="background:#059669; color:#fff; border:none; padding:4px 10px; border-radius:5px; font-size:0.74rem; font-weight:700; cursor:pointer;">🖨️ Malik Özeti Yazdır</button>
          </h4>

          <!-- (i) YASAL STANDART AÇIKLAMA KUTUSU -->
          <div id="info-kk-standart" class="info-popover-box">
            <strong>⚖️ Yasal Standart vs. Örnek Değer Ayrımı:</strong><br>
            • <strong>%6 Müteahhit Teminatı (6306 Yön. m.13/9-c):</strong> Türkiye genelinde <u>kesin yasal standarttır</u>. Müteahhit yapı ruhsatı almadan önce yapı yaklaşık maliyetinin %6'sı kadar teminatı İdareye vermek zorundadır.<br>
            • <strong>1,5 Kat Belediye Harç Muafiyeti (6306 Yön. m.16/10):</strong> <u>Kesin yasal standarttır</u>. Özel sektör dönüşümlerinde mevcut (eski) inşaat alanının 1,5 katına kadar olan yeni inşaat alanı için belediyelerce harç ve ücret alınmaz.<br>
            • <strong>Diğer Kutular (Parsel, Emsal, %50 Paylaşım, 1,70 Çıkma):</strong> Çalıştığınız parsele ve sözleşme pazarlığına göre değişen örnek değerlerdir; kendi parsel verilerinizi girerek hesaplayabilirsiniz.
          </div>

          <!-- (i) MEVCUT ESKİ BİNA ALANI AÇIKLAMA KUTUSU -->
          <div id="info-kk-eskibina" class="info-popover-box">
            <strong>🏚️ "Mevcut Eski Bina Alanı (m²)" Ne Demektir?</strong><br>
            Kentsel dönüşüme giren parsel üzerinde yıkılacak olan mevcut riskli binanın (yapı ruhsatında, iskân belgesinde veya belediye arşiv projesinde kayıtlı) <strong>toplam brüt inşaat alanıdır</strong>.<br>
            • <strong>Neden Girilir?</strong> Yönetmelik m.16/10 uyarınca belediye harç muafiyeti, yıkılan eski binanın <strong>1,5 katına kadar olan</strong> yeni inşaat alanı için geçerlidir (Örn: Eski bina 750 m² ise <code>750 × 1,5 = 1.125 m²</code> yeni inşaat alanı belediye harçlarından tamamen muaftır; sadece bunu aşan m² harca tabidir).
          </div>

          <!-- (i) YAPI YAKLAŞIK BİRİM MALİYETİ AÇIKLAMA KUTUSU -->
          <div id="info-kk-maliyet" class="info-popover-box">
            <strong>🏗️ "Yapı Yaklaşık Birim Maliyeti (₺/m²)" Ne Demektir?</strong><br>
            Çevre, Şehircilik ve İklim Değişikliği Bakanlığınca her yıl Resmî Gazete'de yayımlanan <em>"Mimarlık ve Mühendislik Hizmet Bedellerinin Hesabında Kullanılacak Yapı Yaklaşık Birim Maliyetleri Tebliği"</em>ndeki m² maliyetidir. Belediyeler ruhsat öncesi <strong>%6 müteahhit teminatını (m.13/9)</strong> bu resmi birim maliyet üzerinden hesaplar. Kutuyu boş bırakırsanız sistem <strong>2026 yılı ortalama referans değerini (22.500 ₺/m²)</strong> esas alır; güncel yıla veya yapı sınıfına göre değiştirebilirsiniz.
          </div>

          <div class="tool-grid-2">
            <div><label><span>Net İmar Parseli (m²)</span></label><input type="number" id="kk_parsel" value="1200" step="50" oninput="hesaplaKatKarsiligi()"></div>
            <div><label><span>TAKS / KAKS (Emsal)</span></label>
              <div style="display:flex; gap:4px;">
                <input type="number" id="kk_taks" value="0.30" step="0.05" oninput="hesaplaKatKarsiligi()" title="TAKS">
                <input type="number" id="kk_kaks" value="0.80" step="0.05" oninput="hesaplaKatKarsiligi()" title="KAKS">
              </div>
            </div>
            <div><label><span>Çıkma Katsayısı (1.0 / 1.70)</span></label><input type="number" id="kk_cikma" value="1.70" step="0.1" oninput="hesaplaKatKarsiligi()"></div>
            <div><label><span>Ort. Daire Alanı (Brüt m²)</span></label><input type="number" id="kk_daire_m2" value="95" step="5" oninput="hesaplaKatKarsiligi()"></div>
            <div><label><span>Arsa Sahibi Payı (%)</span></label><input type="number" id="kk_malik_oran" value="50" step="1" oninput="hesaplaKatKarsiligi()"></div>
           <div>
              <label>
                <span>Mevcut Eski Bina (m²)</span>
                <span class="info-i-btn" onclick="toggleToolInfo('info-kk-eskibina')" title="Mevcut Eski Bina Alanı Ne Demektir?">i</span>
              </label>
              <input type="number" id="kk_eski_m2" value="750" step="50" oninput="hesaplaKatKarsiligi()">
            </div>
            <div style="grid-column: 1 / -1;">
              <label>
                <span>Hesaplanan Yıla Ait Ort. Yapı Yaklaşık Birim Maliyeti (₺/m²)</span>
                <span class="info-i-btn" onclick="toggleToolInfo('info-kk-maliyet')" title="Yapı Yaklaşık Birim Maliyeti Açıklaması">i</span>
              </label>
              <input type="number" id="kk_birim_maliyet" placeholder="Örn: 22500 (2026 Yılı Ort. Birim Maliyeti - Değiştirebilirsiniz)" step="500" oninput="hesaplaKatKarsiligi()">
            </div>
          </div>
          <div id="kkSonucBox" style="background:#0f172a; color:#f8fafc; border-radius:8px; padding:10px; font-size:0.8rem;"></div>
        </div>

        <!-- ARAÇ 3: 9 SENARYOLU SEÇMELİ OYLAMA VE KARAR ÇOĞUNLUĞU SİMÜLATÖRÜ -->
        <div class="tool-mini-card" style="border-top:4px solid #2563eb;">
          <h4>
            <span>🗳️ 3. Seçmeli Oylama ve Karar Çoğunluğu Simülatörü (9 Senaryo)</span>
            <button class="law-link" id="voteLawBtn" onclick="openVotingScenarioLaw()">⚖️ Dayanak Maddeyi Aç</button>
          </h4>
          <div style="margin-bottom:8px;">
            <label>Oylama / Karar Senaryosunu Seçin (Cilt 1–4 Tüm Durumlar):</label>
            <select id="vote_scenario" onchange="renderVotingScenarioInputs()" style="background:#eff6ff; border-color:#3b82f6; color:#1e3a8a;">
              <option value="yeniden_yapim">1. Tek Parselde Yeniden Yapım / Kat Karşılığı / Müteahhit Seçimi (6306 Yön. m.15/2)</option>
              <option value="iki_riskli_tevhit" selected>2. İki Riskli Yapı Parselinin Tevhidi / Birleştirilmesi (6306 Yön. m.15/8)</option>
              <option value="bos_parsel_tevhit">3. Riskli Yapı Parseli + Bitişikteki BOŞ Parselin Tevhidi (6306 Yön. m.15/8)</option>
              <option value="coklu_kismi_risk">4. Çok Yapılı Parselde Yalnız Bazı Yapıların Riskli Olması (6306 Yön. m.15/7)</option>
              <option value="guclendirme">5. Yıkım Yerine Binanın Güçlendirilmesi Kararı (6306 Yön. m.8/7 & KMK m.19/2)</option>
              <option value="idari_fesih">6. Müteahhidin İşi Bırakması Halinde Sözleşmenin İdari Feshi (6306 Yön. m.13/11)</option>
              <option value="erken_satis">7. Müteahhit Dairelerinin İlerleme Oranı Üstünde Erken Satışı (6306 Yön. m.13/10)</option>
              <option value="imar_aktarim">8. İmar Hakkı Aktarımı İle Başka Parsele Taşınma (6306 Yön. m.15/10)</option>
              <option value="sarj_unitesi">9. Ortak Otoparka Elektrikli Araç Şarj Ünitesi Kurulumu (PAİY m.59/2)</option>
              <option value="plan_tadilati_dap">10. İmar Planı Tadilatı &amp; Değer Artış Payı - DAP (3194 Ek Madde 8)</option>
              </select>
          </div>
          <div id="voteDynamicInputs" class="tool-grid-2"></div>
          <div id="tvSonucBox" style="padding:9px 11px; border-radius:6px; font-size:0.81rem; font-weight:700; background:#ecfdf5; color:#065f46; line-height:1.5;"></div>
        </div>
      </div>

      <!-- SEKME 3: ÇALIŞMA NOTLARIM -->
      <div id="splitNotesView" style="display:none;">
        <div class="alert-box alert-info" style="margin-top:0; padding:9px 12px; font-size:0.81rem;">
          💡 Sol ekrandan herhangi bir metni fareyle seçtiğinizde çıkan <strong>"📝 Seçimi Notlarıma Ekle"</strong> butonuna basabilir veya aşağıdan elle yazabilirsiniz. Notlarınız 4 ciltte de ortak saklanır.
        </div>
        <div class="note-form">
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
            <select id="noteCat">
              <option value="📌 Önemli">📌 Önemli</option>
              <option value="🎓 Sınav / Ders">🎓 Sınav / Ders Notu</option>
              <option value="🏗️ Saha / Parsel">🏗️ Saha / Parsel Notu</option>
              <option value="⚠️ Mevzuat / Risk">⚠️ Mevzuat / Sözleşme Riski</option>
            </select>
            <input type="text" id="noteSource" value="${activeCilt==='0' ? 'Ana Sayfa / Genel Not' : 'Cilt ' + activeCilt + ' Notu'}">
            </div>
          <textarea id="noteQuote" rows="2" placeholder="Seçilen metin alıntısı (İsteğe bağlı)..." style="background:#fefce8;"></textarea>
          <textarea id="noteText" rows="3" placeholder="Kendi notunuzu veya değerlendirmenizi buraya yazın..."></textarea>
          <div style="display:flex; justify-content:space-between; gap:6px;">
            <button onclick="saveUserNote()" style="background:var(--green); color:#fff; border:none; padding:8px 14px; border-radius:6px; font-weight:700; cursor:pointer; flex:1;">➕ Notu Kaydet</button>
            <button onclick="exportNotesTxt()" style="background:var(--primary); color:#fff; border:none; padding:8px 11px; border-radius:6px; font-size:0.78rem; cursor:pointer;">💾 .TXT İndir</button>
            <button onclick="printUserNotes()" style="background:var(--blue); color:#fff; border:none; padding:8px 11px; border-radius:6px; font-size:0.78rem; cursor:pointer;">🖨️ Yazdır</button>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <strong style="font-size:0.88rem; color:var(--primary);">📂 Kayıtlı Notlarım (Tüm Ciltler)</strong>
          <button onclick="clearAllNotes()" style="background:none; border:none; color:var(--red); font-size:0.75rem; cursor:pointer; font-weight:600;">🗑️ Tümünü Sil</button>
        </div>
        <div id="notesListContainer"></div>
      </div>
    </div>
  `;
  document.body.appendChild(splitPanel);

  // SON DURUMA GÖRE GÜNCELLENMİŞ HIZLI KULLANIM KILAVUZU PENCERESİ
  const kilavuzModal = document.createElement('div');
  kilavuzModal.id = 'kilavuzModal';
  kilavuzModal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.68); z-index:4000; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(2px);';
  kilavuzModal.onclick = (e) => { if (e.target === kilavuzModal) closeKilavuzModal(); };
  kilavuzModal.innerHTML = `
    <div style="background:#ffffff; max-width:700px; width:100%; border-radius:12px; border:1px solid #cbd5e1; box-shadow:0 20px 45px rgba(0,0,0,0.35); overflow:hidden;">
      <div style="background:#0f172a; color:#ffffff; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #f59e0b;">
        <strong style="font-size:1.02rem; color:#fbbf24;">💡 Kentsel Dönüşüm Kütüphanesi — Sistem Yetenekleri ve Kullanım Kılavuzu</strong>
        <button onclick="closeKilavuzModal()" style="background:#dc2626; color:#fff; border:none; padding:5px 11px; border-radius:6px; font-weight:700; cursor:pointer; font-size:0.8rem;">✕ Kapat</button>
      </div>
      <div style="padding:18px 22px; font-size:0.86rem; color:#334155; line-height:1.6; max-height:76vh; overflow-y:auto;">
        <ul style="padding-left:18px; margin:0; display:flex; flex-direction:column; gap:9px;">
          <li><strong>📚 4 Ciltlik Modüler Yapı ve ☰ Açılır-Kapanır Fihrist:</strong> Üst bardan 4 cilt arasında geçiş yapabilir; sol üstteki <strong>"☰ Fihrist"</strong> butonuyla (veya <strong>Cmd/Ctrl + B</strong> kısayoluyla) sol menüyü gizleyerek çalışma alanınızı tam ekrana genişletebilirsiniz.</li>
          <li><strong>⚖️ Otomatik Hizalamalı İkiz Ekran ve Hızlı Mevzuat Seçici:</strong> Konu içindeki <strong>[⚖️ Madde Aç]</strong> butonlarına tıkladığınızda ilgili yönetmelik maddesi sağ ekranda açılır ve tıkladığınız satır sol ekranda <strong>sarı vurguyla tam karşısına otomatik hizalanır</strong> (Uzaklaşırsanız <strong>🎯 Açan Satır</strong> butonuyla geri dönebilirsiniz).</li>
          <li><strong>📋 Tıklanabilir <span class="yon-ek-chip">Ek-12</span> / <span class="yon-ek-chip">Ek-8</span> Resmi Form Rozetleri:</strong> Metinlerde geçen yeşil renkli <strong>Ek-1..Ek-13</strong> rozetlerine tıklayarak resmi askı, toplantı çağrısı, 15 günlük teklif ve satış tutanaklarını sağ ekranda açıp tek tıkla kopyalayabilirsiniz.</li>
          <li><strong>⏱️ 6306 Kritik Süreler Takvim Motoru:</strong> Üst bardaki <strong>"⚡ Araçlar & Süreler"</strong> sekmesinden; muhtarlık askı, tebliğ veya tahliye tarihine göre <strong>15/30/90 günlük ve 1/3/5 yıllık resmi son başvuru/itiraz tarihlerini</strong> otomatik hesaplayabilirsiniz.</li>
          <li><strong>🤝 Kat Karşılığı Paylaşım, %6 Teminat & 1,5 Kat Muafiyet Simülatörü (<span class="info-i-btn">i</span> Açıklamalı):</strong> Parsel, emsal, mevcut eski bina alanı ve yılına göre değiştirilebilir <strong>Yapı Yaklaşık Birim Maliyetini (₺/m²)</strong> girerek daire paylaşımını, %6 teminatı (m.13/9) ve 1,5 kat belediye harç muafiyetini (m.16/10) hesaplayabilir; <strong>ⓘ</strong> butonlarıyla yasal standart açıklamalarını okuyup <strong>🖨️ Malik Özeti</strong> yazdırabilirsiniz.</li>
          <li><strong>🗳️ 9 Senaryolu Seçmeli Oylama ve Karar Çoğunluğu Simülatörü:</strong> Tek parselde yeniden yapım (>%50), iki riskli parsel tevhidi (ayrı ayrı >%50), boş parsel tevhidi (%100), güçlendirme (4/5), idari fesih (>%50), erken satış (%100) ve şarj istasyonu dahil <strong>9 farklı oylama senaryosunu</strong> seçerek karar yeterliliğini ve dayanak maddesini anında test edebilirsiniz.</li>
          <li><strong>📝 Seç-Not Al ve 🎓 Yanlışlarımı Notlara Kaydet:</strong> Sayfadaki herhangi bir cümleyi fareyle seçip notlarınıza ekleyebilir; cilt sonlarındaki 8 soruluk değerlendirme testlerinde yanlış yaptığınız soruları <strong>"📌 Yanlışlarımı Notlara Ekle"</strong> butonuyla çalışma defterinize kaydedip <strong>.TXT / Yazıcı</strong> çıktısı alabilirsiniz.</li>
        </ul>
      </div>
      <div style="padding:12px 20px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; font-size:0.78rem; color:#64748b;">
        <span>Kısayollar: Sol Menü (Cmd/Ctrl + B) • Kapat (ESC)</span>
        <button onclick="closeKilavuzModal()" style="background:#1e293b; color:#fff; border:none; padding:7px 16px; border-radius:6px; font-weight:700; cursor:pointer;">Anlaşıldı, Kapat</button>
      </div>
    </div>
  `;
  document.body.appendChild(kilavuzModal);
}

// 9. TIKLANAN SATIRI YAKALAMA VE YAN EKRANIN TAM KARŞISINA HİZALAMA
window._lastMainContentClickEl = null;
document.addEventListener('click', (e) => {
  if (e.target && e.target.closest && e.target.closest('.main-content') && !e.target.closest('.top-nav')) {
    window._lastMainContentClickEl = e.target;
  }
}, true);

function captureAndAlignSplitTrigger(explicitId, ev) {
  // Eğer tam ekran şema galerisi açıksa ve içinden bir maddeye tıklandıysa galeriyi kapat
  if (typeof closeSemaGalleryModal === 'function') closeSemaGalleryModal();

  let targetEl = null;
  if (explicitId) {
    targetEl = document.getElementById(explicitId);
  }
  const eventObj = ev || (typeof window.event !== 'undefined' ? window.event : null);
  const rawClicked = (eventObj && eventObj.target) ? eventObj.target : window._lastMainContentClickEl;

  if (!targetEl && rawClicked && rawClicked.closest) {
    if (!rawClicked.closest('.top-nav') && !rawClicked.closest('.split-panel') && !rawClicked.closest('.sidebar')) {
      targetEl = rawClicked.closest('.visual-diagram-box, tr, p, li, .mini-card, .alert-box, .quiz-card, h3, h2');
    }
  }
  if (targetEl) {
    document.querySelectorAll('.active-split-source').forEach(el => el.classList.remove('active-split-source'));
    lastSplitTriggerEl = targetEl;
    lastSplitTriggerEl.classList.add('active-split-source');
    [60, 270, 420].forEach(delay => {
      setTimeout(() => {
        if (lastSplitTriggerEl) {
          lastSplitTriggerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, delay);
    });
  }
}

function scrollToSplitSource() {
  if (!lastSplitTriggerEl) return;
  document.querySelectorAll('.active-split-source').forEach(el => el.classList.remove('active-split-source'));
  lastSplitTriggerEl.classList.add('active-split-source');
  lastSplitTriggerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function openKilavuzModal() {
  const m = document.getElementById('kilavuzModal');
  if (m) m.style.display = 'flex';
}

function closeKilavuzModal() {
  const m = document.getElementById('kilavuzModal');
  if (m) m.style.display = 'none';
}

function toggleSidebar() {
  document.body.classList.toggle('sidebar-collapsed');
  if (lastSplitTriggerEl && document.body.classList.contains('split-open')) {
    setTimeout(() => {
      lastSplitTriggerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 280);
  }
}

function openSplitLaw(lawKey) {
  captureAndAlignSplitTrigger();
  previousLawKey = lawKey;
  const item = LAW_DB[lawKey] || LAW_DB['yon-m15-8'];
  document.body.classList.add('split-open');
  document.body.classList.add('sidebar-collapsed');
  switchSplitTab('law');
  const sel = document.getElementById('quickLawSelect');
  if (sel) sel.value = lawKey;
  const container = document.getElementById('splitLawContent');
  container.innerHTML = `
    <div style="background:#fff; border:1px solid #cbd5e1; border-top:4px solid var(--purple); border-radius:10px; padding:16px;">
      <div style="font-size:0.74rem; font-weight:700; color:var(--purple); margin-bottom:4px;">${item.ref}</div>
      <h3 style="margin:0 0 10px 0; color:var(--primary); font-size:1.02rem;">${item.title}</h3>
      <div id="splitLawBodyInner" style="font-size:0.87rem; color:#334155; line-height:1.65;">${cleanLatexString(item.body)}</div>
      <div style="margin-top:14px; padding-top:10px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <button onclick="quickNoteFromLaw('${lawKey}')" style="background:var(--accent); color:#fff; border:none; padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700; cursor:pointer;">📝 Bu Maddeyi Notlarıma Ekle</button>
        <a href="cilt4.html#bolum-2" style="background:var(--purple-light); color:var(--purple); text-decoration:none; padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700;">⚖️ Cilt 4 Mevzuat Merkezine Git ➔</a>
      </div>
    </div>
  `;
  linkifyYonEkInElement(document.getElementById('splitLawBodyInner'));
}

function openYonEk(ekCode, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  const fromInsideSplit = ev && ev.target && ev.target.closest && ev.target.closest('#splitPanel');
  if (!fromInsideSplit) {
    captureAndAlignSplitTrigger(null, ev);
  }
  const item = YON_EK_DB[ekCode] || YON_EK_DB['Ek-12'];
  document.body.classList.add('split-open');
  document.body.classList.add('sidebar-collapsed');
  switchSplitTab('law');
  const ekSel = document.getElementById('quickEkSelect');
  if (ekSel) ekSel.value = ekCode;
  const container = document.getElementById('splitLawContent');
  const backBtnHtml = previousLawKey
    ? `<button onclick="openSplitLaw('${previousLawKey}')" style="background:#f3e8ff; color:#7c3aed; border:1px solid #d8b4fe; padding:5px 10px; border-radius:6px; font-size:0.76rem; font-weight:700; cursor:pointer;">⬅ Madde Metnine Geri Dön</button>`
    : '';

  container.innerHTML = `
    <div style="background:#fff; border:1px solid #cbd5e1; border-top:4px solid #059669; border-radius:10px; padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
        <span style="font-size:0.74rem; font-weight:700; color:#059669;">📋 ${item.ref}</span>
        ${backBtnHtml}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <h3 style="margin:0; color:var(--primary); font-size:1rem;">${item.title}</h3>
        <button class="btn-small" style="background:#059669;" onclick="copyTemplate('yon-ek-tpl-box', this)">📋 Formu Kopyala</button>
      </div>
      <div class="template-box" id="yon-ek-tpl-box" style="border-top-color:#059669; font-size:0.82rem;">${item.formText}</div>
      <div style="margin-top:12px; padding-top:10px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <button onclick="quickNoteFromYonEk('${ekCode}')" style="background:var(--accent); color:#fff; border:none; padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700; cursor:pointer;">📝 Bu Formu Notlarıma Ekle</button>
        <a href="cilt3.html#bolum-8" style="background:#eff6ff; color:#2563eb; text-decoration:none; padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700;">📙 Cilt 3 Tüm Dilekçe & Şablonlara Git ➔</a>
      </div>
    </div>
  `;
}

function quickNoteFromYonEk(ekCode) {
  const item = YON_EK_DB[ekCode] || YON_EK_DB['Ek-12'];
  openSplitNotes();
  document.getElementById('noteSource').value = item.ref;
  document.getElementById('noteQuote').value = item.title;
  document.getElementById('noteText').focus();
}

function openSplitEk(ekId, sourceSentenceId) {
  captureAndAlignSplitTrigger(sourceSentenceId);
  const ekEl = document.getElementById(ekId);
  if (!ekEl) return;
  document.body.classList.add('split-open');
  document.body.classList.add('sidebar-collapsed');
  switchSplitTab('law');
  document.getElementById('splitLawContent').innerHTML = `
    <div style="background:#fff; border:1px solid #cbd5e1; border-top:4px solid var(--blue); border-radius:10px; padding:15px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span style="font-size:0.75rem; font-weight:700; color:var(--blue);">📎 EK BELGE & KROKİ • İKİZ EKRAN ÖNİZLEME</span>
        <button onclick="goToEk('${ekId}', '${sourceSentenceId || ''}')" style="background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; padding:4px 9px; border-radius:5px; font-size:0.74rem; cursor:pointer; font-weight:600;">⬇ Sayfada Belgeye İn</button>
      </div>
      ${cleanLatexString(ekEl.innerHTML)}
    </div>
  `;
}

function openSplitTools() {
  document.body.classList.add('split-open');
  document.body.classList.add('sidebar-collapsed');
  switchSplitTab('tools');
}

function openSplitNotes() {
  document.body.classList.add('split-open');
  document.body.classList.add('sidebar-collapsed');
  switchSplitTab('notes');
  renderUserNotes();
}

function switchSplitTab(tab) {
  const lawView = document.getElementById('splitLawView');
  const toolsView = document.getElementById('splitToolsView');
  const notesView = document.getElementById('splitNotesView');
  const btnLaw = document.getElementById('tabBtnLaw');
  const btnTools = document.getElementById('tabBtnTools');
  const btnNotes = document.getElementById('tabBtnNotes');

  lawView.style.display = (tab === 'law') ? 'block' : 'none';
  toolsView.style.display = (tab === 'tools') ? 'block' : 'none';
  notesView.style.display = (tab === 'notes') ? 'block' : 'none';

  btnLaw.classList.toggle('active', tab === 'law');
  btnTools.classList.toggle('active', tab === 'tools');
  btnNotes.classList.toggle('active', tab === 'notes');

  if (tab === 'notes') renderUserNotes();
}

function toggleSplitWidth() {
  document.body.classList.toggle('split-wide');
  if (lastSplitTriggerEl) {
    setTimeout(() => {
      lastSplitTriggerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 280);
  }
}

function closeSplitPanel() {
  document.body.classList.remove('split-open');
  document.body.classList.remove('split-wide');
  document.body.classList.remove('sidebar-collapsed');
  if (lastSplitTriggerEl) {
    setTimeout(() => {
      lastSplitTriggerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        if (lastSplitTriggerEl) lastSplitTriggerEl.classList.remove('active-split-source');
      }, 1500);
    }, 280);
  }
}

// 10. YAN EKRAN HIZLI SAHA ARAÇLARI (6306 TAKVİM, KAT KARŞILIĞI & 9 SENARYOLU OYLAMA MOTORU)
function toggleToolInfo(boxId) {
  const el = document.getElementById(boxId);
  if (!el) return;
  el.style.display = (el.style.display === 'block') ? 'none' : 'block';
}

function initSplitToolsDefaults() {
  const dateInput = document.getElementById('t_tarih');
  if (dateInput && !dateInput.value) {
    const today = new Date();
    dateInput.value = today.toISOString().split('T')[0];
  }
  hesapla6306Takvim();
  hesaplaKatKarsiligi();
  renderVotingScenarioInputs();
}

function addDaysToDate(baseDate, days) {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', weekday: 'short' });
}

function hesapla6306Takvim() {
  const dInput = document.getElementById('t_tarih');
  const turSelect = document.getElementById('t_islem');
  const box = document.getElementById('takvimSonucList');
  if (!dInput || !box) return;
  const base = dInput.value ? new Date(dInput.value + 'T12:00:00') : new Date();
  const tur = turSelect ? turSelect.value : 'aski';

  let rows = [];
  if (tur === 'aski') {
    rows = [
      { label: '📌 15. Gün: Muhtarlık Askı Bitişi (Resmi Tebliğ Tarihi)', date: addDaysToDate(base, 15) },
      { label: '⚠️ +15. Gün (Toplam 30. Gün): Risk İtirazı / Teklif Kabul SON GÜNÜ', date: addDaysToDate(base, 30) },
      { label: '⚖️ +30. Gün (Tebliğden +30): İdare Mahkemesi Dava Açma SON GÜNÜ', date: addDaysToDate(base, 45) },
      { label: '🏚️ +90. Gün (Tebliğden +90): Tahliye ve Yıkım Azami Süre SONU', date: addDaysToDate(base, 105) }
    ];
  } else if (tur === 'teblig') {
    rows = [
      { label: '⚠️ +15. Gün: Teklif Kabul (m.15/2) / Müteahhit Savunma SON GÜNÜ', date: addDaysToDate(base, 15) },
      { label: '⚖️ +30. Gün: İdare Mahkemesi Dava / Müteahhit İhtar (m.13/11) SONU', date: addDaysToDate(base, 30) },
      { label: '🏚️ +90. Gün: Riskli Yapı Tahliye ve Yıkım Azami Süre SONU (m.8)', date: addDaysToDate(base, 90) }
    ];
  } else {
    rows = [
      { label: '💰 +1 Yıl (365 Gün): Kira / Taşınma Yardımı Başvuru SON GÜNÜ (m.16/4)', date: addDaysToDate(base, 365) },
      { label: '🏦 +3 Yıl: Faiz Destekli Kredi Başvuru SON GÜNÜ (m.16/6)', date: addDaysToDate(base, 365 * 3) },
      { label: '⚖️ +5 Yıl: Fazla Ödenen Tapu/Noter Harcı İadesi Zamanaşımı SONU', date: addDaysToDate(base, 365 * 5) }
    ];
  }

  box.innerHTML = rows.map(r => `
    <div class="timeline-row">
      <span style="color:#1e293b; font-weight:600;">${r.label}</span>
      <span class="timeline-badge">${r.date}</span>
    </div>
  `).join('');
}

function hesaplaKatKarsiligi() {
  const box = document.getElementById('kkSonucBox');
  if (!box) return;
  const parsel = parseFloat(document.getElementById('kk_parsel').value) || 0;
  const taks = parseFloat(document.getElementById('kk_taks').value) || 0;
  const kaks = parseFloat(document.getElementById('kk_kaks').value) || 0;
  const cikma = parseFloat(document.getElementById('kk_cikma').value) || 1;
  const daireM2 = Math.max(25, parseFloat(document.getElementById('kk_daire_m2').value) || 95);
  const malikOran = parseFloat(document.getElementById('kk_malik_oran').value) || 50;
  const eskiM2 = parseFloat(document.getElementById('kk_eski_m2').value) || 0;
  const birimMaliyetRaw = document.getElementById('kk_birim_maliyet') ? document.getElementById('kk_birim_maliyet').value : '';
  const birimMaliyet = parseFloat(birimMaliyetRaw) > 0 ? parseFloat(birimMaliyetRaw) : 22500;

  const taban = parsel * taks;
  const bazEmsal = parsel * kaks;
  const ustEmsal = Math.max(0, bazEmsal - taban);
  const yeniToplamAlan = (cikma > 1) ? (taban + ustEmsal * cikma) : bazEmsal;

  const toplamDaire = yeniToplamAlan / daireM2;
  const malikDaire = toplamDaire * (malikOran / 100);
  const mutDaire = toplamDaire - malikDaire;

  const muafSinir = eskiM2 * 1.5;
  const harcaTabiM2 = Math.max(0, yeniToplamAlan - muafSinir);
  const yaklasikMaliyet = yeniToplamAlan * birimMaliyet;
  const teminat6 = yaklasikMaliyet * 0.06;

  const fmtM2 = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' m²';
  const fmtDaire = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' Adet';
  const fmtTL = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';

  box.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
      <div><span style="color:#94a3b8; font-size:0.72rem;">Yeni İnşaat Alanı:</span><br><strong style="color:#fbbf24;">${fmtM2(yeniToplamAlan)}</strong></div>
      <div><span style="color:#94a3b8; font-size:0.72rem;">Üretilecek Yaklaşık Daire:</span><br><strong style="color:#38bdf8;">${fmtDaire(toplamDaire)}</strong></div>
      <div><span style="color:#94a3b8; font-size:0.72rem;">Arsa Sahiplerine (%${malikOran}):</span><br><strong style="color:#34d399;">${fmtDaire(malikDaire)}</strong></div>
      <div><span style="color:#94a3b8; font-size:0.72rem;">Müteahhide (%${100 - malikOran}):</span><br><strong style="color:#c4b5fd;">${fmtDaire(mutDaire)}</strong></div>
      <div><span style="color:#94a3b8; font-size:0.72rem;">1,5 Kat Harçtan Muaf Alan (m.16/10):</span><br><strong style="color:#34d399;">${fmtM2(muafSinir)}</strong> <small style="color:#fca5a5;">(Aşan: ${fmtM2(harcaTabiM2)})</small></div>
      <div><span style="color:#94a3b8; font-size:0.72rem;">%6 Teminat (m.13/9 • ${birimMaliyet.toLocaleString('tr-TR')} ₺/m²):</span><br><strong style="color:#fbbf24;">~ ${fmtTL(teminat6)}</strong></div>
    </div>
  `;
}

// 9 SENARYOLU SEÇMELİ OYLAMA VE KARAR ÇOĞUNLUĞU SİMÜLATÖRÜ
const VOTING_SCENARIOS = {
  'yeniden_yapim': {
    lawKey: 'yon-m15-1-2',
    inputsHtml: `
      <div><label>Toplam Arsa Payı Paydası</label><input type="number" id="v_payda" value="2400" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Kabul Eden (Evet) Arsa Payı</label><input type="number" id="v_evet" value="1250" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
  'iki_riskli_tevhit': {
    lawKey: 'yon-m15-8',
    inputsHtml: `
      <div><label>1. Riskli Parsel Kabul Payı (%)</label><input type="number" id="v_p1" value="60" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>2. Riskli Parsel Kabul Payı (%)</label><input type="number" id="v_p2" value="55" step="1" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
  'bos_parsel_tevhit': {
    lawKey: 'yon-m15-8',
    inputsHtml: `
      <div><label>Riskli Yapı Parseli Kabul Payı (%)</label><input type="number" id="v_p1" value="65" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Yapılaşmamış BOŞ Parsel Kabul (%)</label><input type="number" id="v_p2" value="100" step="1" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
  'coklu_kismi_risk': {
    lawKey: 'yon-m15-6-7',
    inputsHtml: `
      <div><label>Riskli Yapı Paydaşları İçinde Kabul (%)</label><input type="number" id="v_p1" value="60" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Risksiz Yapı Maliklerinin Hak Durumu</label>
        <select id="v_flag" onchange="hesaplaSecmeliOylama()">
          <option value="korunuyor">Hakları Korunuyor / Resen İfraz Mümkün</option>
          <option value="zarar">Diğer Maliklerin Hakları Menfi Etkileniyor</option>
        </select>
      </div>
    `
  },
  'guclendirme': {
    lawKey: 'yon-m8',
    inputsHtml: `
      <div><label>Kabul Eden Malik Kişi Sayısı Oranı (%)</label><input type="number" id="v_p1" value="80" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Kabul Eden Arsa Payı Oranı (%)</label><input type="number" id="v_p2" value="82" step="1" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
  'idari_fesih': {
    lawKey: 'yon-m13',
    inputsHtml: `
      <div><label>Fesih İsteyen Arsa Payı Oranı (%)</label><input type="number" id="v_p1" value="55" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Müteahhit Gecikme / Durma Durumu</label>
        <select id="v_flag" onchange="hesaplaSecmeliOylama()">
          <option value="uygun">1 Yıldır Başlamadı VEYA En Az 6 Aydır Durdu</option>
          <option value="yetersiz">Süre Şartı (1 Yıl / 6 Ay) Henüz Dolmadı</option>
        </select>
      </div>
    `
  },
  'erken_satis': {
    lawKey: 'yon-m13',
    inputsHtml: `
      <div><label>İnşaat Tamamlanma Oranı (%)</label><input type="number" id="v_p1" value="50" step="5" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Arsa Sahipleri Muvafakat Oranı (%)</label><input type="number" id="v_p2" value="100" step="5" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
  'imar_aktarim': {
    lawKey: 'yon-m15-10',
    inputsHtml: `
      <div><label>Riskli Parsel Şuyulanma Oranı (%)</label><input type="number" id="v_p1" value="100" step="5" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Taşınılacak Parsel Malik Muvafakati (%)</label><input type="number" id="v_p2" value="100" step="5" oninput="hesaplaSecmeliOylama()"></div>
    `
  },
'sarj_unitesi': {
    lawKey: 'paiy-m59',
    inputsHtml: `
      <div><label>Sayı ve Arsa Payı Kabul Oranı (%)</label><input type="number" id="v_p1" value="55" step="1" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Tesisat / Trafo Durumu</label>
        <select id="v_flag" onchange="hesaplaSecmeliOylama()">
          <option value="mevcut">Mevcut Panodan Besleniyor (Tadilat Yok)</option>
          <option value="trafo">Yeni Trafo / Ana Panoda Esaslı Tadilat Var</option>
        </select>
      </div>
    `
  },
  'plan_tadilati_dap': {
    lawKey: 'imark-ek8-dap',
    inputsHtml: `
      <div><label>Plan Tadilatı Malik Muvafakati (%)</label><input type="number" id="v_p1" value="100" step="5" oninput="hesaplaSecmeliOylama()"></div>
      <div><label>Plan Tadilatı Kapsamı ve DAP Durumu</label>
        <select id="v_flag" onchange="hesaplaSecmeliOylama()">
          <option value="emsal_sabit_6306">6306 Kapsamında Emsal Artışsız TAKS/Çekme Tadilatı (DAP Muaf)</option>
          <option value="dap_dogar">Fonksiyon (Ticaret/İBT) veya Değer Artışı Var (%90 DAP - Müteahhit Öder)</option>
        </select>
      </div>
    `
  }
}; 

function renderVotingScenarioInputs() {
  const sel = document.getElementById('vote_scenario');
  const container = document.getElementById('voteDynamicInputs');
  if (!sel || !container) return;
  const sc = VOTING_SCENARIOS[sel.value] || VOTING_SCENARIOS['iki_riskli_tevhit'];
  container.innerHTML = sc.inputsHtml;
  hesaplaSecmeliOylama();
}

function openVotingScenarioLaw() {
  const sel = document.getElementById('vote_scenario');
  const sc = sel ? VOTING_SCENARIOS[sel.value] : null;
  openSplitLaw(sc ? sc.lawKey : 'yon-m15-8');
}

function hesaplaSecmeliOylama() {
  const sel = document.getElementById('vote_scenario');
  const res = document.getElementById('tvSonucBox');
  if (!sel || !res) return;
  const code = sel.value;

  const setOk = (msg) => { res.style.background = '#ecfdf5'; res.style.color = '#065f46'; res.innerHTML = msg; };
  const setErr = (msg) => { res.style.background = '#fef2f2'; res.style.color = '#991b1b'; res.innerHTML = msg; };

  if (code === 'yeniden_yapim') {
    const payda = parseFloat(document.getElementById('v_payda').value) || 100;
    const evet = parseFloat(document.getElementById('v_evet').value) || 0;
    const oran = (evet / payda) * 100;
    if (evet > payda / 2) {
      setOk(`✅ SALT ÇOĞUNLUK SAĞLANDI (%${oran.toFixed(2)} > %50): Yeniden yapım/sözleşme kararı geçerlidir. Katılmayanlara Ek-8 ile 15 gün süre verilir ve ruhsat öncesi m.15/A pay satışı başvurusu yapılır.`);
    } else if (evet === payda / 2) {
      setErr(`⚠️ TAM %50 YETERLİ DEĞİLDİR! Salt çoğunluk toplam payın yarısını aşmalıdır (> ${(payda / 2).toFixed(1)} pay gerekir - m.15/2).`);
    } else {
      setErr(`❌ ÇOĞUNLUK SAĞLANMADI (%${oran.toFixed(2)}): Toplam arsa payının yarısından fazlası (>%50) sağlanmadan m.15/A pay satışı işletilemez.`);
    }
  } else if (code === 'iki_riskli_tevhit') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const p2 = parseFloat(document.getElementById('v_p2').value) || 0;
    if (p1 > 50 && p2 > 50) {
      setOk(`✅ TEVHİT YAPILABİLİR (m.15/8): Her iki riskli parselde ayrı ayrı >%50 salt çoğunluk (%${p1} ve %${p2}) sağlandı. Tevhit sonrası yeni parselde de >%50 ile uygulama yürütülür.`);
    } else {
      setErr(`❌ TEVHİT YAPILAMAZ (m.15/8): Her parselde ayrı ayrı >%50 arsa payı çoğunluğu şarttır! (Tam %50 yetmez; iki parselin oyları toplanarak eksik çoğunluk tamamlanamaz).`);
    }
  } else if (code === 'bos_parsel_tevhit') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const p2 = parseFloat(document.getElementById('v_p2').value) || 0;
    if (p1 > 50 && p2 === 100) {
      setOk(`✅ BOŞ PARSELLE TEVHİT YAPILABİLİR (m.15/8): Riskli parselde >%50 (%${p1}) ve yapılaşmamış boş parselde %100 oybirliği sağlandı. (Tapu harç muafiyeti m.16/11 uyarınca riskli parsel alanı oranında uygulanır).`);
    } else {
      setErr(`❌ TEVHİT YAPILAMAZ (m.15/8): Bitişikteki yapılaşmamış BOŞ parselin tevhidi için boş parseldeki bütün maliklerin %100 OYBİRLİĞİ ve riskli parselde >%50 çoğunluk şarttır!`);
    }
  } else if (code === 'coklu_kismi_risk') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const flag = document.getElementById('v_flag').value;
    if (p1 > 50 && flag === 'korunuyor') {
      setOk(`✅ KISMİ RİSK KARARI GEÇERLİ (m.15/7): Yalnız riskli yapı paydaşları arasında >%50 (%${p1}) sağlandı. Tapu şerhi yalnız riskli binaların adresiyle işlenir; mümkünse resen ifraz yapılır.`);
    } else {
      setErr(`❌ UYGULAMA YAPILAMAZ (m.15/7): Riskli yapı paydaşlarının >%50 çoğunluğu ve parseldeki diğer (risksiz) maliklerin haklarının menfi etkilenmemesi şarttır.`);
    }
  } else if (code === 'guclendirme') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const p2 = parseFloat(document.getElementById('v_p2').value) || 0;
    if (p1 >= 80 && p2 >= 80) {
      setOk(`✅ GÜÇLENDİRME KARARI ALINABİLİR (m.8/7 & KMK m.19/2): Kat maliklerinin 4/5 (%80) çoğunluğu sağlandı. 90 günlük yıkım süresi içinde teknik rapor + güçlendirme projesi ve ruhsatı alınmalıdır.`);
    } else {
      setErr(`❌ GÜÇLENDİRME YAPILAMAZ (KMK m.19/2): Yıkım yerine güçlendirme için 4/5 (%80) çoğunluk (veya mahkeme kararı) ve 90 gün içinde güçlendirme ruhsatı alınması zorunludur.`);
    }
  } else if (code === 'idari_fesih') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const flag = document.getElementById('v_flag').value;
    if (p1 > 50 && flag === 'uygun') {
      setOk(`✅ İDARİ FESİH BAŞVURUSU YAPILABİLİR (m.13/11): Arsa payı >%50 (%${p1}) ve süre şartı sağlandı. Müdürlük müteahhide 30 gün ihtar verir; işe başlamazsa sözleşme resen feshedilir (Ödenen kiralar geri istenemez).`);
    } else {
      setErr(`❌ İDARİ FESİH ŞARTLARI OLUŞMADI (m.13/11): Müteahhitten kaynaklı 1 yıl işe başlamama veya en az 6 ay durma şartı ile maliklerin >%50 salt çoğunluk kararı birlikte aranır.`);
    }
  } else if (code === 'erken_satis') {
    const ilerleme = parseFloat(document.getElementById('v_p1').value) || 0;
    const muvafakat = parseFloat(document.getElementById('v_p2').value) || 0;
    const normalSinir = Math.max(0, ilerleme - 10);
    if (muvafakat === 100) {
      setOk(`✅ ERKEN SATIŞ İZNİ VERİLEBİLİR (m.13/10): Bütün maliklerin %100 muvafakati olduğu için inşaat tamamlanma oranı (%${ilerleme}) veya üstünde müteahhit payı satışı yapılabilir.`);
    } else {
      setErr(`⚠️ YALNIZCA %${normalSinir} ORANINDA KADEMELİ SATIŞ YAPILABİLİR (m.13/10): %100 malik muvafakati yoksa İdare yalnızca inşaat tamamlanma oranının (%${ilerleme}) %10 altındaki oranda (%${normalSinir}) satışa izin verir!`);
    }
  } else if (code === 'imar_aktarim') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const p2 = parseFloat(document.getElementById('v_p2').value) || 0;
    if (p1 === 100 && p2 === 100) {
      setOk(`✅ İMAR HAKKI AKTARIMI KANUN KAPSAMINDA YÜRÜTÜLÜR (m.15/10): Riskli parsel maliklerinin tamamı aynı parselde şuyulandırıldı ve karşı parsel maliklerinin %100 muvafakati sağlandı.`);
    } else {
      setErr(`❌ AKTARIM ŞARTI EKSİK (m.15/10): İmar hakkı aktarımında maliklerin tamamının aynı parselde şuyulandırılması (%100) ve taşınılacak parseldeki diğer maliklerin muvafakati (%100) şarttır.`);
    }
  } else if (code === 'sarj_unitesi') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const flag = document.getElementById('v_flag').value;
    if (flag === 'mevcut' && p1 > 50) {
      setOk(`✅ RUHSATSIZ KURULABİLİR (PAİY m.59/2 & Görüş 16593755): Mevcut elektrik tesisatından beslendiği ve sayı/arsa payı çoğunluğu (>%50) sağlandığı için ruhsatsız kurulabilir.`);
    } else if (flag === 'trafo' && p1 === 100) {
      setOk(`✅ TADİLAT RUHSATIYLA KURULABİLİR: Yeni trafo/esaslı pano tadilatı için %100 oybirliği sağlandı; proje ve ruhsatla kurulabilir.`);
    } else {
      setErr(`❌ KURULUM YAPILAMAZ: Mevcut panodan besleniyorsa >%50 çoğunluk; yeni trafo veya ortak ana panoda esaslı tadilat gerekiyorsa %100 OYBİRLİĞİ şarttır!`);
    }
  } else if (code === 'plan_tadilati_dap') {
    const p1 = parseFloat(document.getElementById('v_p1').value) || 0;
    const flag = document.getElementById('v_flag').value;
    if (p1 === 100 && flag === 'emsal_sabit_6306') {
      setOk(`✅ PLAN TADİLATI YAPILABİLİR & DAP MUAFİYETİ VAR (3194 Ek m.8/3): %100 malik oybirliği sağlandı. 6306 kapsamında toplam inşaat alanı (emsal) artırılmadan yapılan TAKS/çekme tadilatlarından Değer Artış Payı (DAP) ALINMAZ!`);
    } else if (p1 === 100 && flag === 'dap_dogar') {
      setOk(`✅ PLAN TADİLATI YAPILABİLİR (%90 DAP DOĞAR - 3194 Ek m.8): %100 oybirliği sağlandı. Hak kaybı olmaması için ARAAD (Riskli Yapı) başvurusundan ÖNCE meclisten geçirilmeli; %90 DAP ve Şehir Plancısı bedeli Ek-Uzman-3 ile müteahhide üstlendirilmelidir!`);
    } else {
      setErr(`❌ PLAN TADİLATI BAŞVURUSU YAPILAMAZ (3194 Ek m.8): Malik talebiyle yapılacak uygulama imar planı değişikliği başvurularında bütün maliklerin %100 OYBİRLİĞİ şarttır!`);
    }
  }
}


function printMalikSunumFoyu() {
  const parsel = document.getElementById('kk_parsel').value;
  const taks = document.getElementById('kk_taks').value;
  const kaks = document.getElementById('kk_kaks').value;
  const cikma = document.getElementById('kk_cikma').value;
  const daireM2 = document.getElementById('kk_daire_m2').value;
  const malikOran = document.getElementById('kk_malik_oran').value;
  const eskiM2 = document.getElementById('kk_eski_m2').value;
  const birimRaw = document.getElementById('kk_birim_maliyet').value;
  const birimMaliyet = parseFloat(birimRaw) > 0 ? parseFloat(birimRaw).toLocaleString('tr-TR') : '22.500 (2026 Ort.)';
  const kkHtml = document.getElementById('kkSonucBox').innerHTML;
  const takvimHtml = document.getElementById('takvimSonucList').innerHTML;

  const win = window.open('', '_blank');
  win.document.write(`
    <html><head><title>Kentsel Dönüşüm Malik Toplantısı Bilgi ve Fizibilite Föyü</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; padding: 28px; color: #1e293b; line-height: 1.6; }
      h1 { font-size: 1.35rem; color: #0f172a; border-bottom: 3px solid #059669; padding-bottom: 8px; }
      h2 { font-size: 1.05rem; color: #059669; margin-top: 20px; }
      .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; background: #f8fafc; margin-top: 8px; }
      .timeline-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0; }
      .timeline-badge { font-weight: bold; color: #b45309; }
    </style></head><body>
    <h1>🏗️ KENTSEL DÖNÜŞÜM MALİK TOPLANTISI ÖN FİZİBİLİTE VE SÜREÇ BİLGİ FÖYÜ</h1>
    <p><strong>Düzenlenme Tarihi:</strong> ${new Date().toLocaleDateString('tr-TR')} | <strong>Yasal Çerçeve:</strong> 6306 Sayılı Kanun ve Uygulama Yönetmeliği (04.02.2026 Değişiklikleri Dahil)</p>
    <h2>1. Parsel İmar ve Kat Karşılığı Paylaşım Simülasyonu</h2>
    <div class="box">
      <p><strong>Girdi Parametreleri:</strong> Net Parsel: <b>${parsel} m²</b> | TAKS: <b>${taks}</b> | KAKS: <b>${kaks}</b> | Çıkma Katsayısı: <b>${cikma}</b> | Ort. Daire: <b>${daireM2} m²</b> | Malik Payı: <b>%${malikOran}</b> | Mevcut Eski Bina Alanı: <b>${eskiM2} m²</b> | Birim Maliyet: <b>${birimMaliyet} ₺/m²</b></p>
      <div style="background:#0f172a; color:#fff; padding:12px; border-radius:8px;">${kkHtml}</div>
    </div>
    <h2>2. 6306 Sayılı Kanun Kritik Süreler Takvimi</h2>
    <div class="box">${takvimHtml}</div>
    <h2>3. Maliklerin Temel Yasal Hak ve Güvenceleri (Yönetmelik m.13, m.15, m.16)</h2>
    <div class="box">
      <ul>
        <li><strong>Salt Çoğunluk (>%50):</strong> Yeniden yapım ve müteahhit seçimi kararları arsa payının %50'sini aşan salt çoğunlukla alınır; katılmayanlara Ek-8 formuyla 15 gün kabul süresi verilir (m.15/2).</li>
        <li><strong>%6 Müteahhit Teminatı ve %10 Kademeli Satış:</strong> Müteahhit ruhsat öncesi yapı yaklaşık maliyetinin %6'sı kadar teminat verir (m.13/9) ve kendi payına düşen daireleri İdare izni olmadan (inşaat ilerleme oranının %10 altını aşacak şekilde) satamaz (m.13/10).</li>
        <li><strong>1,5 Kat Belediye Harç Muafiyeti ve Kira Yardımı:</strong> Mevcut inşaat alanının 1,5 katına kadar olan yeni inşaat alanı belediye harç ve ücretlerinden muaftır (m.16/10). Maliklere 18 ay kira yardımı (kiracılara 2 aylık defaten) ödenir.</li>
      </ul>
    </div>
    </body></html>
  `);
  win.document.close();
  win.print();
}

// 11. NOT DEFTERİ FONKSİYONLARI
document.addEventListener('mouseup', (e) => {
  const popup = document.getElementById('selectionPopup');
  if (!popup) return;
  const sel = window.getSelection();
  const text = sel ? sel.toString().trim() : '';
  if (text.length > 5 && !e.target.closest('.split-panel') && !e.target.closest('.sidebar') && !e.target.closest('#kilavuzModal')) {
    selectedQuoteBuffer = text;
    popup.style.left = Math.min(window.innerWidth - 220, e.pageX - 40) + 'px';
    popup.style.top = Math.max(10, e.pageY - 42) + 'px';
    popup.style.display = 'block';
  } else if (!e.target.closest('#selectionPopup')) {
    popup.style.display = 'none';
  }
});

function addSelectedTextToNotes(e) {
  e.preventDefault();
  document.getElementById('selectionPopup').style.display = 'none';
  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  openSplitNotes();
  document.getElementById('noteQuote').value = selectedQuoteBuffer;
  document.getElementById('noteSource').value = `Cilt ${activeCilt} • Seçili Metin`;
  document.getElementById('noteText').focus();
  window.getSelection().removeAllRanges();
}

function quickNoteFromLaw(lawKey) {
  const item = LAW_DB[lawKey] || LAW_DB['yon-m15-8'];
  openSplitNotes();
  document.getElementById('noteSource').value = item.ref;
  document.getElementById('noteQuote').value = item.title;
  document.getElementById('noteText').focus();
}

function getSavedNotes() {
  try { return JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || '[]'); }
  catch (e) { return []; }
}

function saveUserNote() {
  const cat = document.getElementById('noteCat').value;
  const src = document.getElementById('noteSource').value.trim() || 'Çalışma Notu';
  const quote = document.getElementById('noteQuote').value.trim();
  const text = document.getElementById('noteText').value.trim();
  if (!quote && !text) { alert('Lütfen bir metin seçin veya not alanına açıklama yazın.'); return; }
  const notes = getSavedNotes();
  notes.unshift({ id: Date.now(), date: new Date().toLocaleString('tr-TR'), cat, src, quote, text });
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  document.getElementById('noteQuote').value = '';
  document.getElementById('noteText').value = '';
  renderUserNotes();
}

function deleteUserNote(id) {
  const notes = getSavedNotes().filter(n => n.id !== id);
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  renderUserNotes();
}

function clearAllNotes() {
  if (!confirm('Kaydedilen tüm çalışma notlarınızı silmek istediğinize emin misiniz?')) return;
  localStorage.removeItem(NOTES_STORAGE_KEY);
  renderUserNotes();
}

function renderUserNotes() {
  const notes = getSavedNotes();
  const b1 = document.getElementById('noteCountBadge');
  const b2 = document.getElementById('splitNoteCount');
  if (b1) b1.textContent = notes.length;
  if (b2) b2.textContent = notes.length;
  const container = document.getElementById('notesListContainer');
  if (!container) return;
  if (notes.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:20px; color:#94a3b8; font-size:0.84rem; background:#fff; border-radius:8px; border:1px dashed #cbd5e1;">Henüz kayıtlı notunuz yok. Sayfadan bir cümleyi fareyle seçip ekleyebilir veya yukarıdan yazabilirsiniz.</div>`;
    return;
  }
  container.innerHTML = notes.map(n => `
    <div class="note-item">
      <div class="note-item-header">
        <span><strong>${n.cat}</strong> • ${n.src}</span>
        <span>${n.date} <button onclick="deleteUserNote(${n.id})" style="background:none; border:none; color:#dc2626; cursor:pointer; font-weight:700; margin-left:6px;">✕</button></span>
      </div>
      ${n.quote ? `<div class="note-quote">"${n.quote}"</div>` : ''}
      ${n.text ? `<div style="color:#1e293b; white-space:pre-wrap;">${n.text}</div>` : ''}
    </div>
  `).join('');
}

function exportNotesTxt() {
  const notes = getSavedNotes();
  if (notes.length === 0) { alert('İndirilecek not bulunamadı.'); return; }
  let content = 'KENTSEL DÖNÜŞÜM KÜTÜPHANESİ - ÇALIŞMA VE SAHA NOTLARIM\n========================================================\n\n';
  notes.forEach((n, i) => {
    content += `${i + 1}. [${n.cat}] ${n.src} (${n.date})\n`;
    if (n.quote) content += `   Alıntı: "${n.quote}"\n`;
    if (n.text) content += `   Not: ${n.text}\n`;
    content += `--------------------------------------------------------\n`;
  });
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Kentsel_Donusum_Calisma_Notlarim.txt';
  a.click();
}

function printUserNotes() {
  const notes = getSavedNotes();
  if (notes.length === 0) { alert('Yazdırılacak not bulunamadı.'); return; }
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>Çalışma Notlarım</title><style>body{font-family:sans-serif; padding:24px;} .n{border:1px solid #ccc; border-left:4px solid #d97706; padding:12px; margin-bottom:12px; border-radius:6px;} .q{background:#fef9c3; padding:8px; font-style:italic; margin:6px 0;}</style></head><body><h2>📚 Kentsel Dönüşüm Kütüphanesi - Çalışma Notlarım</h2>`);
  notes.forEach(n => {
    win.document.write(`<div class="n"><div><strong>${n.cat}</strong> • ${n.src} <small>(${n.date})</small></div>${n.quote ? `<div class="q">"${n.quote}"</div>` : ''}<div>${n.text || ''}</div></div>`);
  });
  win.document.write(`</body></html>`);
  win.document.close();
  win.print();
}

// 12. AKILLI SORU–MEVZUAT EŞLEŞTİRİCİ VE DEĞERLENDİRME TESTİ MOTORU
function resolveQuizLawKey(item) {
  const txt = trNorm((item.q || '') + ' ' + (item.exp || ''));
  if (txt.includes('otopark')) return 'otopark-m8-12';
  if (txt.includes('siginak')) return 'siginak-m8';
  if (txt.includes('bag evi') || txt.includes('iskan disi')) return 'plansiz-m63';
  if (txt.includes('sundurma') || txt.includes('tiny house') || txt.includes('pergola')) return 'paiy-m59';
  if (txt.includes('asansor')) return 'ant-m34';
  if (txt.includes('vekaletname') && txt.includes('ek-3l')) return 'vekalet-tbk504';
  if (txt.includes('yer gosterme')) return 'yergosterme-ek3k';
  if (txt.includes('65 yas') || txt.includes('ehliyet')) return 'ehliyet-tmk';
  if (txt.includes('mania') || txt.includes('gri renkli')) return 'kepez-27594';
  return item.lawKey || 'yon-m15-8';
}

function initQuiz(quizArray) {
  activeQuizData = quizArray.map(item => ({
    ...item,
    lawKey: resolveQuizLawKey(item)
  }));
  quizAnswers = {};
  renderQuiz();
}

function renderQuiz() {
  const container = document.getElementById('quizContainer');
  if (!container || activeQuizData.length === 0) return;

  const scoreBox = document.getElementById('quizScoreBox');
  if (scoreBox && scoreBox.parentElement && !document.getElementById('saveWrongBtn')) {
    const wBtn = document.createElement('button');
    wBtn.id = 'saveWrongBtn';
    wBtn.className = 'ek-link';
    wBtn.style.cssText = 'background:#fef2f2; color:#dc2626; border-color:#fecaca;';
    wBtn.innerHTML = '📌 Yanlışlarımı Notlara Ekle';
    wBtn.onclick = saveWrongQuizAnswersToNotes;
    scoreBox.parentElement.appendChild(wBtn);
  }

  container.innerHTML = activeQuizData.map((item, qIdx) => `
    <div class="quiz-card" id="qcard-${qIdx}">
      <div class="quiz-q">${item.q}</div>
      <div class="quiz-opts">
        ${item.opts.map((opt, oIdx) => `
          <button class="quiz-opt" id="qopt-${qIdx}-${oIdx}" onclick="answerQuiz(${qIdx}, ${oIdx})">${opt}</button>
        `).join('')}
      </div>
      <div class="quiz-exp" id="qexp-${qIdx}">
        <div><strong>💡 Çözüm ve Dayanak:</strong> ${item.exp}</div>
        <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap;">
          <button class="law-link" onclick="openSplitLaw('${item.lawKey}')">⚖️ Dayanak Maddeyi Sağ Ekranda Aç</button>
          <button class="ek-link" onclick="saveQuizToNotes(${qIdx})">📝 Soruyu Notlarıma Ekle</button>
        </div>
      </div>
    </div>
  `).join('');
  linkifyYonEkInElement(container);
  updateQuizScore();
}

function answerQuiz(qIdx, oIdx) {
  if (quizAnswers[qIdx] !== undefined) return;
  quizAnswers[qIdx] = oIdx;
  const item = activeQuizData[qIdx];
  item.opts.forEach((_, idx) => {
    const btn = document.getElementById(`qopt-${qIdx}-${idx}`);
    if (idx === item.ans) btn.classList.add('correct');
    else if (idx === oIdx) btn.classList.add('wrong');
  });
  document.getElementById(`qexp-${qIdx}`).style.display = 'block';
  updateQuizScore();
}

function updateQuizScore() {
  let correct = 0;
  Object.keys(quizAnswers).forEach(k => {
    if (quizAnswers[k] === activeQuizData[k].ans) correct++;
  });
  const sb = document.getElementById('quizScoreBox');
  if (sb) sb.textContent = `Skor: ${correct} / ${activeQuizData.length}`;
}

function resetQuiz() {
  quizAnswers = {};
  renderQuiz();
}

function saveQuizToNotes(qIdx) {
  const item = activeQuizData[qIdx];
  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  openSplitNotes();
  document.getElementById('noteCat').value = '🎓 Sınav / Ders';
  document.getElementById('noteSource').value = `Cilt ${activeCilt} • Soru ${qIdx + 1}`;
  document.getElementById('noteQuote').value = item.q;
  document.getElementById('noteText').value = `Doğru Yanıt: ${item.opts[item.ans]}\nÇözüm: ${item.exp}`;
  saveUserNote();
}

function saveWrongQuizAnswersToNotes() {
  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  const notes = getSavedNotes();
  let added = 0;
  Object.keys(quizAnswers).forEach(k => {
    const qIdx = parseInt(k);
    const item = activeQuizData[qIdx];
    if (quizAnswers[qIdx] !== item.ans) {
      notes.unshift({
        id: Date.now() + qIdx,
        date: new Date().toLocaleString('tr-TR'),
        cat: '🎓 Sınav / Ders',
        src: `Cilt ${activeCilt} • Tekrar Edilecek Soru ${qIdx + 1}`,
        quote: item.q,
        text: `Doğru Yanıt: ${item.opts[item.ans]}\nÇözüm: ${item.exp}`
      });
      added++;
    }
  });
  if (added === 0) {
    alert('Şu ana kadar işaretlediğiniz sorular arasında yanlış yanıt bulunmuyor.');
    return;
  }
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  openSplitNotes();
}

// 13. ARAMA VE GEZİNME FONKSİYONLARI
function filterFihrist() {
  const inputEl = document.getElementById('fihristSearch');
  const rawQ = inputEl.value;
  const q = trNorm(rawQ);
  const resultsBox = document.getElementById('liveSearchResults');
  const groups = document.querySelectorAll('.cilt-group');

  if (q.length < 2) {
    if (resultsBox) resultsBox.style.display = 'none';
    groups.forEach(group => {
      group.style.display = 'block';
      const ul = group.querySelector('.cilt-links');
      if (ul) ul.style.display = 'block';
      group.querySelectorAll('.cilt-links li').forEach(li => li.style.display = 'block');
    });
    return;
  }

  groups.forEach(group => {
    const ul = group.querySelector('.cilt-links');
    if (ul) ul.style.display = 'block';
    const links = group.querySelectorAll('.cilt-links li');
    let hasVisible = false;
    links.forEach(li => {
      if (trNorm(li.textContent).includes(q)) { li.style.display = 'block'; hasVisible = true; }
      else { li.style.display = 'none'; }
    });
    group.style.display = hasVisible ? 'block' : 'none';
  });

  const inPageMatches = [];
  const contentEls = document.querySelectorAll('.main-content h2, .main-content h3, .main-content p, .main-content li, .main-content td, .main-content .mini-card strong');
  contentEls.forEach((el, idx) => {
    const txt = el.innerText || '';
    if (trNorm(txt).includes(q)) {
      if (!el.id) el.id = 'search-hit-' + idx;
      const cleanSnippet = txt.replace(/\s+/g, ' ').substring(0, 95) + (txt.length > 95 ? '...' : '');
      inPageMatches.push({ id: el.id, snippet: cleanSnippet });
    }
  });

  const globalMatches = GLOBAL_INDEX.filter(item => trNorm(item.title + ' ' + item.keys + ' ' + item.cilt).includes(q));

  if (resultsBox) {
    resultsBox.style.display = 'block';
    let html = `<div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #334155; font-size:0.74rem; color:#fbbf24;">
      <span>🔎 <b>"${rawQ}"</b> (${inPageMatches.length + globalMatches.length} sonuç)</span>
      <span style="cursor:pointer; color:#f87171; font-weight:700;" onclick="clearSearch()">✕ Temizle</span>
    </div>`;
    if (inPageMatches.length > 0) {
      html += `<div style="padding:5px 8px 2px 8px; font-size:0.71rem; color:#34d399; font-weight:700;">📍 BU CİLTTEKİ EŞLEŞMELER (${inPageMatches.length})</div>`;
      inPageMatches.slice(0, 8).forEach(m => {
        html += `<div onclick="jumpToInPage('${m.id}')" style="padding:5px 8px; margin:3px 0; background:#1e293b; border-radius:5px; cursor:pointer; font-size:0.75rem; color:#e2e8f0; border-left:3px solid #34d399;">${m.snippet}</div>`;
      });
    }
    if (globalMatches.length > 0) {
      html += `<div style="padding:5px 8px 2px 8px; font-size:0.71rem; color:#60a5fa; font-weight:700;">📚 TÜM CİLTLER & RESMİ FORMLAR (${globalMatches.length})</div>`;
      globalMatches.forEach(g => {
        html += `<a href="${g.url}" style="display:block; text-decoration:none; padding:5px 8px; margin:3px 0; background:#1e293b; border-radius:5px; font-size:0.75rem; color:#f8fafc; border-left:3px solid #60a5fa;"><span style="color:#fbbf24; font-weight:700;">[${g.cilt}]</span> ${g.title}</a>`;
      });
    }
    resultsBox.innerHTML = html;
  }
}

function jumpToInPage(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('highlight-return');
  setTimeout(() => { el.classList.remove('highlight-return'); }, 2800);
}

function clearSearch() {
  const inputEl = document.getElementById('fihristSearch');
  if (inputEl) inputEl.value = '';
  filterFihrist();
}

function goToEk(ekId, sourceSentenceId) {
  if (sourceSentenceId) lastReadingId = sourceSentenceId;
  const target = document.getElementById(ekId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.style.outline = '3px solid #2563eb';
    setTimeout(() => { target.style.outline = 'none'; }, 2200);
  }
  const btn = document.getElementById('returnBtn');
  if (btn && lastReadingId) btn.style.display = 'inline-flex';
}

function returnToReading() {
  if (!lastReadingId) return;
  const sourceEl = document.getElementById(lastReadingId);
  if (sourceEl) {
    sourceEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    sourceEl.classList.add('highlight-return');
    setTimeout(() => { sourceEl.classList.remove('highlight-return'); }, 2500);
  }
  document.getElementById('returnBtn').style.display = 'none';
}

function toggleCilt(headerEl) {
  const ul = headerEl.nextElementSibling;
  ul.style.display = (ul.style.display === 'none') ? 'block' : 'none';
}

// 14. CANLI HESAPLAYICILAR (CİLT 1, 2, 3 SAYFA İÇİ)
function hesaplaFizibilite() {
  if (!document.getElementById('c_parsel')) return;
  const parsel = parseFloat(document.getElementById('c_parsel').value) || 0;
  const taks = parseFloat(document.getElementById('c_taks').value) || 0;
  const kaks = parseFloat(document.getElementById('c_kaks').value) || 0;
  const kat = Math.max(1, parseInt(document.getElementById('c_kat').value) || 1);
  const cikma = parseFloat(document.getElementById('c_cikma').value) || 1;
  const tabanAlani = parsel * taks;
  const bazEmsal = parsel * kaks;
  const katBasi = bazEmsal / kat;
  const ustKatEmsal = Math.max(0, bazEmsal - tabanAlani);
  const cikmaliToplam = (cikma > 1) ? (tabanAlani + (ustKatEmsal * cikma)) : bazEmsal;
  const fmt = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²';
  document.getElementById('r_taks').textContent = fmt(tabanAlani);
  document.getElementById('r_kaks').textContent = fmt(bazEmsal);
  document.getElementById('r_katbasi').textContent = fmt(katBasi) + '/kat';
  document.getElementById('r_haric').textContent = fmt(cikmaliToplam);
}

function hesaplaCogunluk() {
  if (!document.getElementById('s_payda')) return;
  const payda = parseFloat(document.getElementById('s_payda').value) || 100;
  const evet = parseFloat(document.getElementById('s_evet').value) || 0;
  const oran = (evet / payda) * 100;
  const yarisi = payda / 2;
  document.getElementById('sr_oran').textContent = '%' + oran.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById('sr_gereken').textContent = '> ' + yarisi.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Pay (%50,01+)';
  const sonucEl = document.getElementById('sr_sonuc');
  if (evet > yarisi) { sonucEl.textContent = '✅ SALT ÇOĞUNLUK SAĞLANDI (m.15/A Pay Satışı İşletilebilir)'; sonucEl.style.color = '#34d399'; }
  else if (evet === yarisi) { sonucEl.textContent = '⚠️ TAM %50 YETERLİ DEĞİLDİR! (Yarısından Fazlası Şart)'; sonucEl.style.color = '#fbbf24'; }
  else { sonucEl.textContent = '❌ ÇOĞUNLUK SAĞLANMADI (Pay Satışı Yapılamaz)'; sonucEl.style.color = '#f87171'; }
}

function copyTemplate(tplId, btnEl) {
  const text = document.getElementById(tplId).innerText;
  navigator.clipboard.writeText(text).then(() => {
    const orig = btnEl.textContent;
    btnEl.textContent = '✅ Kopyalandı!';
    setTimeout(() => { btnEl.textContent = orig; }, 1800);
  });
}

function updateEvrakProgress() {
  const checks = document.querySelectorAll('#evrakTable input[type="checkbox"]');
  const total = checks.length;
  let checkedCount = 0;
  checks.forEach(c => { if (c.checked) checkedCount++; });
  const pct = Math.round((checkedCount / total) * 100);
  document.getElementById('evrakProgressText').textContent = `${checkedCount} / ${total} Evrak Hazır (%${pct})`;
}

function sorgulaMuteahhitSinifi() {
  if (!document.getElementById('m_alan')) return;
  const alan = parseFloat(document.getElementById('m_alan').value) || 0;
  const yukseklik = parseFloat(document.getElementById('m_yukseklik').value) || 0;
  let yapiSinif = '';
  if (alan <= 2101) yapiSinif = 'H Grubu (veya G1, G, F1, F, E1, E, D, C, B, A)';
  else if (alan <= 4412) yapiSinif = 'G1 Grubu (veya G, F1, F, E1, E, D, C, B, A)';
  else if (alan <= 6177) yapiSinif = 'G Grubu (veya F1, F, E1, E, D, C, B, A)';
  else if (alan <= 9303) yapiSinif = 'F1 Grubu (veya F, E1, E, D, C, B, A)';
  else if (alan <= 11765) yapiSinif = 'F Grubu (veya E1, E, D, C, B, A)';
  else if (alan <= 15686) yapiSinif = 'E1 Grubu (veya E, D, C, B, A)';
  else if (alan <= 22549) yapiSinif = 'E Grubu (veya D1, D, C, B, A)';
  else if (alan <= 41692) yapiSinif = 'D Grubu (veya C1, C, B1, B, A)';
  else if (alan <= 58824) yapiSinif = 'C Grubu (veya B1, B, A)';
  else if (alan <= 70589) yapiSinif = 'B1 Grubu (veya B, A)';
  else if (alan <= 82354) yapiSinif = 'B Grubu (veya A Grubu)';
  else yapiSinif = 'A Grubu (Sınırsız Yetki Grubu Zorunludur)';

  let yikimSinif = (yukseklik <= 17.5) ? 'Y3 Grubu (Y1, Y2 ve Y3 Yetkilidir)' : (yukseklik <= 51.5) ? 'Y2 Grubu (Yalnızca Y1 ve Y2 Yetkilidir)' : 'Y1 Grubu (51,50 m Üstü Yalnızca Y1 Yetkilidir)';
  const fenniEl = document.getElementById('mr_fenni');
  if (yukseklik > 21.5) { fenniEl.textContent = '🚨 ZORUNLU: Bina > 21,50 m olduğu için STATİK FENNİ MESUL şarttır!'; fenniEl.style.color = '#f87171'; }
  else { fenniEl.textContent = '✅ Bina ≤ 21,50 m (Standart yıkım fenni mesulü yeterlidir)'; fenniEl.style.color = '#34d399'; }
  document.getElementById('mr_yapi').textContent = yapiSinif;
  document.getElementById('mr_yikim').textContent = yikimSinif;
}

function hesaplaHizmet() {
  if (!document.getElementById('yg_bedel')) return;
  const bedel = parseFloat(document.getElementById('yg_bedel').value) || 0;
  const oran = parseFloat(document.getElementById('yg_oran').value) || 0;
  const kdvOran = parseFloat(document.getElementById('yg_kdv').value) || 0;
  const net = bedel * (oran / 100);
  const kdv = net * (kdvOran / 100);
  const toplam = net + kdv;
  const fmt = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
  document.getElementById('ygr_net').textContent = fmt(net);
  document.getElementById('ygr_kdv').textContent = fmt(kdv);
  document.getElementById('ygr_toplam').textContent = fmt(toplam);
}
// 15. İNTERAKTİF VEKTÖREL (SVG) MİMARİ ÇİZİM, VAKA VE AKIŞ ŞEMA MOTORU (14 TEKNİK ŞEMA)
const VISUAL_DIAGRAMS_DB = [
  // 1. CİLT 1 - BÖLÜM 1: PARSEL, ÇEKME MESAFELERİ VE DAİRE SEMBOLÜ
  {
    id: 'sema-cilt1-parsel',
    cilt: '1',
    targetSelector: '#bolum-1-nizam, #bolum-1',
    badge: '📐 İNTERAKTİF TEKNİK ŞEMA 1 • CİLT 1 (ÜZERİNE TIKLAYABİLİRSİNİZ)',
    title: 'Kuşbakışı İmar Parseli, Bahçe Çekme Mesafeleri, Yapı Zarfı (TAKS) ve İmar Dairesi (5 / A-4 / 3)',
    desc: 'Şema üzerindeki yapı oturum alanına, çekme mesafelerine veya sağdaki imar çapı dairesine tıklayarak ilgili yönetmelik maddesini yan ekranda açabilirsiniz:',
    svgHtml: `
      <svg viewBox="0 0 820 335" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;">
        <rect x="25" y="20" width="470" height="240" fill="#e2e8f0" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="8,5"/>
        <text x="35" y="40" fill="#dc2626" font-size="11" font-weight="bold">PARSEL SINIRI (Net İmar Parseli: 1.000 m²)</text>

        <rect x="25" y="270" width="470" height="48" fill="#334155" rx="4"/>
        <line x1="40" y1="294" x2="480" y2="294" stroke="#fbbf24" stroke-width="2" stroke-dasharray="12,10"/>
        <text x="260" y="289" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">15,00 m İMAR YOLU (Ön Cephe)</text>
        <text x="260" y="310" fill="#cbd5e1" font-size="10" text-anchor="middle">Yol Genişliği 12,00–15,00 m Arası ➔ Max 5 Kat (Antalya İmar Yön. m.9)</text>

        <g onclick="openSplitLaw('paiy-m4')" style="cursor:pointer;">
          <rect x="95" y="80" width="330" height="125" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5" rx="4"/>
          <text x="260" y="130" fill="#1e3a8a" font-size="14" font-weight="bold" text-anchor="middle">BİNA TABAN OTURUMU (YAPI ZARFI)</text>
          <text x="260" y="150" fill="#1d4ed8" font-size="12" font-weight="bold" text-anchor="middle">TAKS = 0,30 (Max 300 m² Taban Alanı)</text>
          <text x="260" y="170" fill="#334155" font-size="10" text-anchor="middle">🔍 (PAİY m.5/6 ve m.20/3 detayını açmak için tıklayın)</text>
        </g>

        <g onclick="openSplitLaw('ant-m23')" style="cursor:pointer;">
          <line x1="260" y1="205" x2="260" y2="260" stroke="#059669" stroke-width="2.5"/>
          <rect x="185" y="221" width="150" height="22" fill="#059669" rx="4"/>
          <text x="260" y="236" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">↕ Ön Bahçe: Min. 5,00 m</text>
          <line x1="260" y1="20" x2="260" y2="80" stroke="#059669" stroke-width="2"/>
          <rect x="175" y="42" width="170" height="22" fill="#0f766e" rx="4"/>
          <text x="260" y="57" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">↕ Arka Bahçe: h/2 (Min 3m+)</text>
          <rect x="30" y="130" width="60" height="26" fill="#047857" rx="4"/>
          <text x="60" y="147" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">↔ Yan: 3m</text>
          <rect x="430" y="130" width="60" height="26" fill="#047857" rx="4"/>
          <text x="460" y="147" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">↔ Yan: 3m</text>
        </g>

        <g onclick="openSplitLaw('ant-m9')" style="cursor:pointer;">
          <rect x="520" y="20" width="275" height="298" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="8"/>
          <text x="657" y="44" fill="#0f172a" font-size="13" font-weight="bold" text-anchor="middle">🎯 E-İMAR DAİRE SEMBOLÜ</text>
          <circle cx="657" cy="124" r="56" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/>
          <line x1="602" y1="112" x2="712" y2="112" stroke="#0f172a" stroke-width="2"/>
          <line x1="657" y1="112" x2="657" y2="180" stroke="#0f172a" stroke-width="2"/>
          <text x="657" y="98" fill="#b45309" font-size="18" font-weight="bold" text-anchor="middle">A - 4</text>
          <text x="630" y="150" fill="#1d4ed8" font-size="17" font-weight="bold" text-anchor="middle">5</text>
          <text x="684" y="150" fill="#047857" font-size="17" font-weight="bold" text-anchor="middle">3</text>
          <text x="535" y="206" fill="#b45309" font-size="11" font-weight="bold">• Üst (A - 4): Ayrık Nizam, Max 4 Kat</text>
          <text x="535" y="228" fill="#1d4ed8" font-size="11" font-weight="bold">• Sol Alt (5): Ön Bahçe Mesafesi (5,00 m)</text>
          <text x="535" y="250" fill="#047857" font-size="11" font-weight="bold">• Sağ Alt (3): Yan Bahçe Mesafesi (3,00 m)</text>
          <text x="535" y="272" fill="#dc2626" font-size="10" font-weight="bold">⚠️ 4 kat üstü her katta yan/arka +0,50 m artar!</text>
          <rect x="545" y="286" width="225" height="22" fill="#ede9fe" rx="4"/>
          <text x="657" y="301" fill="#6d28d9" font-size="10" font-weight="bold" text-anchor="middle">⚖️ Antalya İmar Yön. m.9 &amp; m.23 Aç</text>
        </g>
      </svg>
    `
  },

  // 2. CİLT 1 - BÖLÜM 2: EK-1d UYGULAMA İMAR PLANI RENK VE TARAMA KARTELASI
  {
    id: 'sema-cilt1-ek1d',
    cilt: '1',
    targetSelector: '#bolum-2',
    badge: '📐 İNTERAKTİF LEJANT ŞEMASI 2 • CİLT 1 (EK-1d RENK VE TARAMA REHBERİ)',
    title: 'Mekânsal Planlar Yapım Yönetmeliği EK-1d: Uygulama İmar Planı Renk, Tarama ve Sınır Çizgileri Kartelası',
    desc: 'İmar planı paftalarında yer alan arazi kullanım renkleri, TİCK/İBT taramaları ve teknik çizgi sembollerinin görsel anahtarı:',
    svgHtml: `
      <svg viewBox="0 0 820 220" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('paiy-m4')">
        <!-- Kutu 1: Konut -->
        <rect x="18" y="18" width="145" height="85" fill="#92400e" stroke="#451a03" stroke-width="2" rx="6"/>
        <text x="90" y="48" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">KONUT ALANI</text>
        <text x="90" y="68" fill="#fef3c7" font-size="10" text-anchor="middle">Kahverengi Tonu</text>
        <text x="90" y="86" fill="#fde68a" font-size="9.5" text-anchor="middle">RGB (153, 76, 0)</text>

        <!-- Kutu 2: Ticaret -->
        <rect x="175" y="18" width="145" height="85" fill="#ef4444" stroke="#991b1b" stroke-width="2" rx="6"/>
        <text x="247" y="48" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">TİCARET (T1/T2)</text>
        <text x="247" y="68" fill="#fee2e2" font-size="10" text-anchor="middle">Canlı Kırmızı</text>
        <text x="247" y="86" fill="#fecaca" font-size="9.5" text-anchor="middle">RGB (255, 0, 0)</text>

        <!-- Kutu 3: TİCK / İBT Karma -->
        <rect x="332" y="18" width="155" height="85" fill="#f59e0b" stroke="#dc2626" stroke-width="2.5" rx="6"/>
        <line x1="340" y1="100" x2="400" y2="20" stroke="#dc2626" stroke-width="4" opacity="0.45"/>
        <line x1="400" y1="100" x2="460" y2="20" stroke="#dc2626" stroke-width="4" opacity="0.45"/>
        <text x="410" y="48" fill="#0f172a" font-size="12" font-weight="bold" text-anchor="middle">TİCK / T+K / İBT</text>
        <text x="410" y="68" fill="#0f172a" font-size="10" font-weight="bold" text-anchor="middle">Sarı/Turuncu + Kırmızı</text>
        <text x="410" y="86" fill="#78350f" font-size="9.5" font-weight="bold" text-anchor="middle">Ticaret + Konut Karma</text>

        <!-- Kutu 4: Kamu / BHA / Eğitim -->
        <rect x="500" y="18" width="145" height="85" fill="#2563eb" stroke="#1e3a8a" stroke-width="2" rx="6"/>
        <text x="572" y="48" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">KAMU / BHA / EĞİTİM</text>
        <text x="572" y="68" fill="#dbeafe" font-size="10" text-anchor="middle">Mavi Tonları</text>
        <text x="572" y="86" fill="#bfdbfe" font-size="9.5" text-anchor="middle">(Özel Konut Yapılamaz)</text>

        <!-- Kutu 5: Park ve Yeşil Alan -->
        <rect x="657" y="18" width="145" height="85" fill="#16a34a" stroke="#14532d" stroke-width="2" rx="6"/>
        <text x="730" y="48" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">PARK / YEŞİL ALAN</text>
        <text x="730" y="68" fill="#dcfce7" font-size="10" text-anchor="middle">Açık Yeşil (0,255,0)</text>
        <text x="730" y="86" fill="#bbf7d0" font-size="9.5" text-anchor="middle">DOP Terki Alanı</text>

        <!-- Alt Bölüm: Plan Çizgi Sembolleri -->
        <rect x="18" y="118" width="784" height="86" fill="#f8fafc" stroke="#cbd5e1" rx="6"/>
        <text x="35" y="140" fill="#0f172a" font-size="11.5" font-weight="bold">📏 PAFTA ÜZERİNDEKİ KRİTİK ÇİZGİ VE SINIR SEMBOLLERİ:</text>

        <line x1="35" y1="165" x2="135" y2="165" stroke="#0f172a" stroke-width="3"/>
        <text x="145" y="169" fill="#1e293b" font-size="10.5" font-weight="bold">İmar Hattı / Ada Sınırı (Yol ile parsel sınırını ayırır)</text>

        <line x1="430" y1="165" x2="530" y2="165" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="8,5"/>
        <polygon points="465,165 473,157 481,165" fill="#dc2626"/>
        <text x="540" y="169" fill="#dc2626" font-size="10.5" font-weight="bold">Yapı Yaklaşma Sınırı (Bina cephesinin aşamayacağı çekme sınırı)</text>

        <line x1="35" y1="190" x2="135" y2="190" stroke="#2563eb" stroke-width="2" stroke-dasharray="4,4"/>
        <text x="145" y="194" fill="#1d4ed8" font-size="10.5" font-weight="bold">İfraz Hattı (Parselin bölünebileceği sınır; ifraz hattıyla ayrılanlar tevhit edilemez - Ant. m.7/10)</text>
      </svg>
    `
  },

  // 3. CİLT 1 - BÖLÜM 3: BİNA YAN KESİTİ VE 1,70 ÇIKMA KATSAYISI
  {
    id: 'sema-cilt1-kesit',
    cilt: '1',
    targetSelector: '#bolum-3',
    badge: '📐 İNTERAKTİF TEKNİK ŞEMA 3 • CİLT 1 (MİMARİ YAN KESİT)',
    title: 'Bina Yan Kesiti: ±0.00 Kırmızı Kot, +2,50 m Subasman, 1,50 m Konsol Çıkma (1,70 Katsayısı) ve 157 m Mânia',
    desc: 'Subasman kotu, 1,50 m konsol çıkmalar (1,70 katsayısı) ve 157 m Havaalanı Mânia sınırının bina kesiti üzerindeki teknik gösterimi:',
    svgHtml: `
      <svg viewBox="0 0 820 320" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;">
        <line x1="30" y1="26" x2="790" y2="26" stroke="#dc2626" stroke-width="2" stroke-dasharray="10,6"/>
        <rect x="460" y="10" width="315" height="24" fill="#fef2f2" stroke="#dc2626" rx="4" onclick="openSplitLaw('kepez-27594')" style="cursor:pointer;"/>
        <text x="617" y="26" fill="#dc2626" font-size="11" font-weight="bold" text-anchor="middle">✈️ HAVAALANI MÂNİA SINIRI: MAX 157,00 m (Tıkla)</text>

        <line x1="30" y1="250" x2="790" y2="250" stroke="#15803d" stroke-width="3"/>
        <rect x="35" y="226" width="175" height="20" fill="#dcfce7" rx="4"/>
        <text x="122" y="240" fill="#166534" font-size="11" font-weight="bold" text-anchor="middle">±0.00 KIRMIZI KOT (Yol/Zemin)</text>

        <rect x="240" y="210" width="260" height="80" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <line x1="210" y1="210" x2="540" y2="210" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6,4"/>
        <text x="370" y="233" fill="#0f172a" font-size="11" font-weight="bold" text-anchor="middle">BODRUM KAT / OTOPARK &amp; SIĞINAK</text>
        <text x="370" y="272" fill="#334155" font-size="10" text-anchor="middle">Toprak Altı Gömülü Kısım (Emsal Harici)</text>
        <rect x="545" y="200" width="240" height="24" fill="#fef3c7" stroke="#d97706" rx="4"/>
        <text x="665" y="216" fill="#b45309" font-size="11" font-weight="bold" text-anchor="middle">↕ +2,50 m SUBASMAN KOTU (Zemin Tabanı)</text>

        <rect x="240" y="165" width="260" height="45" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>
        <text x="370" y="192" fill="#1e3a8a" font-size="12" font-weight="bold" text-anchor="middle">ZEMİN KAT (TAKS Taban Oturumu - Çıkma Yapılmaz)</text>

        <g onclick="openSplitLaw('ant-m41')" style="cursor:pointer;">
          <rect x="200" y="120" width="340" height="45" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
          <rect x="200" y="75" width="340" height="45" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
          <text x="370" y="102" fill="#78350f" font-size="12" font-weight="bold" text-anchor="middle">ÜST KATLAR: (KAKS − TAKS) × 1,70 ÇIKMA HAKKI</text>
          <text x="370" y="147" fill="#92400e" font-size="11" font-weight="bold" text-anchor="middle">Her İki Yana 1,50 m Kapalı/Açık Konsol Çıkma (m.41 - Tıkla)</text>
          <rect x="65" y="105" width="128" height="38" fill="#fffbeb" stroke="#f59e0b" rx="4"/>
          <text x="129" y="121" fill="#b45309" font-size="10" font-weight="bold" text-anchor="middle">⬅ 1,50 m Konsol Çıkma</text>
          <text x="129" y="135" fill="#78350f" font-size="9" text-anchor="middle">(Yan sınıra min 3m kalmalı)</text>
        </g>

        <polygon points="195,75 370,38 545,75" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
        <text x="370" y="68" fill="#334155" font-size="10" font-weight="bold" text-anchor="middle">ÇATI ARASI &amp; ASANSÖR KULESİ (m.34)</text>
      </svg>
    `
  },

  // 4. CİLT 1 - VAKA 4.1: MURATPAŞA 1291 ADA 8 PARSEL (435 m²) GÖRSEL ŞEMASI
  {
    id: 'sema-cilt1-vaka41',
    cilt: '1',
    headingMatch: '4.1.',
    targetSelector: '#bolum-4',
    badge: '📐 SAHA VAKA ŞEMASI 4.1 • CİLT 1 (MURATPAŞA 1291 ADA 8 PARSEL - 435 m²)',
    title: 'Vaka 4.1 Görsel Analizi: 435 m² Parselde TAKS (0,50), KAKS (1,50 × 1,70) ve 15 Daire (8 Malik + 7 Müteahhit) Paylaşımı',
    desc: 'Muratpaşa 1291 Ada 8 Parselin 435 m² arsa alanından 1.109 m² inşaat alanı üretilmesi ve 15 bağımsız bölümün katlara göre paylaşım şeması:',
    svgHtml: `
      <svg viewBox="0 0 820 230" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitEk('ek-1e')">
        <!-- Sol: Parsel ve Katsayı Dönüşümü -->
        <rect x="18" y="18" width="250" height="194" fill="#ffffff" stroke="#0284c7" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="143" y="42" fill="#0369a1" font-size="12.5" font-weight="bold" text-anchor="middle">📍 1291 ADA 8 PARSEL ÖZETİ</text>
        <rect x="34" y="55" width="218" height="32" fill="#e0f2fe" rx="5"/>
        <text x="143" y="75" fill="#0c4a6e" font-size="11.5" font-weight="bold" text-anchor="middle">Net Arsa Alanı: 435,00 m²</text>
        <text x="34" y="108" fill="#334155" font-size="10.5" font-weight="bold">• TAKS (0,50): 217,50 m² (Kullanılan: 218 m²)</text>
        <text x="34" y="128" fill="#334155" font-size="10.5" font-weight="bold">• Baz KAKS (1,50): 435 × 1,50 = 652,50 m²</text>
        <text x="34" y="148" fill="#b45309" font-size="10.5" font-weight="bold">• 1,70 Çıkmalı Kapasite: 1.109,25 m²</text>
        <text x="34" y="168" fill="#047857" font-size="10.5" font-weight="bold">• Projelendirilen: 1.109 m² (15 Daire × ~79 m²)</text>
        <rect x="34" y="178" width="218" height="24" fill="#0284c7" rx="4"/>
        <text x="143" y="194" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">📎 Ek-1E Kat Paylaşım Cetvelini Aç ➔</text>

        <!-- Orta & Sağ: 15 Dairelik Bina Kat Dağılımı -->
        <rect x="285" y="18" width="515" height="194" fill="#0f172a" rx="8" style="cursor:pointer;"/>
        <text x="542" y="42" fill="#fbbf24" font-size="12.5" font-weight="bold" text-anchor="middle">🏢 15 BAĞIMSIZ BÖLÜM KAT PAYLAŞIM ŞEMASI (%53,3 ARSA SAHİPLERİ / %46,7 MÜTEAHHİT)</text>

        <!-- Kat Satırları -->
        <rect x="305" y="56" width="310" height="24" fill="#065f46" rx="4"/><text x="460" y="72" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">4. Normal Kat (3 Daire): 2 Malik + 1 Müteahhit</text>
        <rect x="305" y="84" width="310" height="24" fill="#047857" rx="4"/><text x="460" y="100" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">3. Normal Kat (3 Daire): 2 Malik + 1 Müteahhit</text>
        <rect x="305" y="112" width="310" height="24" fill="#059669" rx="4"/><text x="460" y="128" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">2. Normal Kat (3 Daire): 2 Malik + 1 Müteahhit</text>
        <rect x="305" y="140" width="310" height="24" fill="#1d4ed8" rx="4"/><text x="460" y="156" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">1. Normal Kat (3 Daire): 1 Malik + 2 Müteahhit</text>
        <rect x="305" y="168" width="310" height="24" fill="#4338ca" rx="4"/><text x="460" y="184" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">Zemin Kat (3 Daire): 1 Malik + 2 Müteahhit</text>

        <!-- Sağ Özet Kutuları -->
        <rect x="630" y="58" width="152" height="62" fill="#064e3b" stroke="#34d399" stroke-width="1.5" rx="6"/>
        <text x="706" y="80" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">ARSA SAHİPLERİ</text>
        <text x="706" y="102" fill="#ffffff" font-size="16" font-weight="bold" text-anchor="middle">8 DAİRE</text>

        <rect x="630" y="130" width="152" height="62" fill="#1e1b4b" stroke="#818cf8" stroke-width="1.5" rx="6"/>
        <text x="706" y="152" fill="#a5b4fc" font-size="11" font-weight="bold" text-anchor="middle">YÜKLENİCİ (MÜT.)</text>
        <text x="706" y="174" fill="#ffffff" font-size="16" font-weight="bold" text-anchor="middle">7 DAİRE</text>
      </svg>
    `
  },

  // 5. CİLT 1 - VAKA 4.2: KEPEZ GÜNEŞ MAH. 27594 ADA 1 PARSEL (16.250,65 m²) E-İMAR PAFTA ŞEMASI
  {
    id: 'sema-cilt1-vaka42',
    cilt: '1',
    headingMatch: '4.2.',
    targetSelector: '#bolum-4',
    badge: '📐 SAHA VAKA ŞEMASI 4.2 • CİLT 1 (KEPEZ GÜNEŞ MAH. 27594 ADA 1 PARSEL - 16.250,65 m²)',
    title: 'Vaka 4.2 Görsel E-İmar Paftası: 22m/12m Yollar, 10m/5m Çekmeler, İBT, 157m Mânia ve Gri Gecekondu İzleri',
    desc: 'Kepez Belediyesi e-imar belgesindeki tüm sembollerin (Turkuaz parsel dolgusu, 22.00/12.00 yol daireleri, İBT, +2,50 m subasman ve gri mevcut bina izlerinin) görsel pafta çözümü:',
    svgHtml: `
      <svg viewBox="0 0 820 290" style="width:100%; height:auto; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('kepez-27594')">
        <!-- Kuzey 22.00m Yol -->
        <rect x="75" y="12" width="415" height="32" fill="#334155" rx="4"/>
        <circle cx="282" cy="28" r="13" fill="#fef3c7" stroke="#0f172a" stroke-width="1.5"/>
        <text x="282" y="32" fill="#0f172a" font-size="10" font-weight="bold" text-anchor="middle">22</text>
        <text x="165" y="32" fill="#ffffff" font-size="11" font-weight="bold">KUZEY ANA İMAR YOLU (22.00 m)</text>

        <!-- Batı 22.00m Yol -->
        <rect x="18" y="12" width="50" height="265" fill="#334155" rx="4"/>
        <text x="43" y="145" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle" transform="rotate(-90 43 145)">BATI YOLU (22.00 m)</text>

        <!-- Güney 12.00m Yol -->
        <rect x="75" y="248" width="415" height="29" fill="#475569" rx="4"/>
        <text x="282" y="267" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">GÜNEY İMAR YOLU (Daire İçi: 12.00 m)</text>

        <!-- Turkuaz Parsel (27594/1) -->
        <rect x="75" y="50" width="415" height="192" fill="#67e8f9" fill-opacity="0.45" stroke="#0891b2" stroke-width="3" rx="6" style="cursor:pointer;"/>
        <!-- Yapı Yaklaşma Sınırı (10m ve 5m) -->
        <rect x="115" y="86" width="345" height="130" fill="#ffffff" fill-opacity="0.7" stroke="#dc2626" stroke-width="2" stroke-dasharray="7,4" rx="4"/>

        <!-- Çekme Rakamları (10 ve 5) -->
        <rect x="235" y="56" width="110" height="22" fill="#dc2626" rx="4"/>
        <text x="290" y="71" fill="#ffffff" font-size="10.5" font-weight="bold" text-anchor="middle">↕ 22m Yoldan: 10m</text>
        <text x="95" y="150" fill="#dc2626" font-size="10" font-weight="bold" text-anchor="middle">↔ 10m</text>
        <text x="290" y="234" fill="#047857" font-size="10.5" font-weight="bold" text-anchor="middle">↕ 12m Yoldan Çekme: 5,00 m</text>

        <!-- Gri Mevcut Bina/Gecekondu İzleri -->
        <polygon points="135,105 185,100 190,135 140,140" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
        <polygon points="215,155 270,150 275,190 210,195" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
        <polygon points="365,110 425,115 420,155 360,150" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
        <text x="290" y="116" fill="#0f172a" font-size="13" font-weight="bold" text-anchor="middle">27594 / 1 (İBT - İsteğe Bağlı Ticaret)</text>
        <text x="290" y="136" fill="#1e3a8a" font-size="11" font-weight="bold" text-anchor="middle">Gri Çokgenler = Halihazır Mevcut Gecekondu İzleridir!</text>
        <text x="290" y="152" fill="#b91c1c" font-size="10" font-weight="bold" text-anchor="middle">(Yeni projenin vaziyet planı değildir; yıkılacak yapıları gösterir)</text>

        <!-- Sağ: Teknik Hesap ve Kısıt Kartı -->
        <rect x="505" y="12" width="298" height="265" fill="#0f172a" rx="8" style="cursor:pointer;"/>
        <text x="654" y="36" fill="#fbbf24" font-size="12" font-weight="bold" text-anchor="middle">📊 27594/1 PARSEL KÜTLE HESABI</text>
        <text x="520" y="60" fill="#e2e8f0" font-size="10.5" font-weight="bold">• Gösterilen Alan: <tspan fill="#38bdf8">16.250,65 m²</tspan></text>
        <text x="520" y="80" fill="#e2e8f0" font-size="10.5" font-weight="bold">• Yapı Nizamı: <tspan fill="#34d399">Ayrık Nizam, MAX = 7 Kat</tspan></text>
        <text x="520" y="100" fill="#e2e8f0" font-size="10.5" font-weight="bold">• TAKS (0,30): <tspan fill="#fbbf24">Max 4.875,20 m² Taban</tspan></text>
        <text x="520" y="120" fill="#e2e8f0" font-size="10.5" font-weight="bold">• EMSAL (0,60): <tspan fill="#fbbf24">9.750,39 m² Baz Emsal</tspan></text>
        <text x="520" y="140" fill="#e2e8f0" font-size="10.5" font-weight="bold">• Subasman &amp; Çıkma: <tspan fill="#c4b5fd">+2,50 m | Katsayı: 1,70</tspan></text>
        <text x="520" y="160" fill="#e2e8f0" font-size="10.5" font-weight="bold">• Min. İfraz Şartı: <tspan fill="#34d399">En az 1.200 m²</tspan></text>
        <rect x="520" y="175" width="268" height="44" fill="#7f1d1d" stroke="#f87171" rx="5"/>
        <text x="654" y="193" fill="#fef08a" font-size="10.5" font-weight="bold" text-anchor="middle">✈️ HAVAALANI MÂNİA SINIRI: 157 METRE</text>
        <text x="654" y="210" fill="#fecaca" font-size="9.5" text-anchor="middle">(Arazi Kotu + Bina + Baca/Anten ≤ 157 m)</text>
        <rect x="520" y="232" width="268" height="28" fill="#0284c7" rx="5" onclick="event.stopPropagation(); openSplitEk('ek-1f');"/>
        <text x="654" y="250" fill="#ffffff" font-size="10.5" font-weight="bold" text-anchor="middle">📎 Ek-1F: 27594/1 Malik İsimleri Krokisini Aç ➔</text>
      </svg>
    `
  },

  // 6. CİLT 2 - BÖLÜM 2: 6306 7 ADIMLI ZAMAN ŞEMASI
  {
    id: 'sema-cilt2-akis',
    cilt: '2',
    targetSelector: '#bolum-2',
    badge: '📐 İNTERAKTİF AKIŞ ŞEMASI 6 • CİLT 2 (6306 SÜREÇ HARİTASI)',
    title: '6306 Sayılı Kanun Riskli Yapı Tespiti, İtiraz, Yıkım, >%50 Karar ve Satış (m.15/A) 7 Adımlı Zaman Şeması',
    desc: 'Aşağıdaki 7 aşamadan herhangi birinin kutusuna tıklayarak ilgili yönetmelik maddesini veya resmi tutanak şablonunu (Ek-6, Ek-7/A, Ek-12, Ek-8) sağ ekranda açabilirsiniz:',
    svgHtml: `
      <svg viewBox="0 0 840 220" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif; padding:6px;">
        <g onclick="openSplitLaw('yon-m7')" style="cursor:pointer;">
          <rect x="12" y="25" width="105" height="165" fill="#1e293b" stroke="#38bdf8" stroke-width="2" rx="8"/>
          <circle cx="64" cy="52" r="15" fill="#0284c7"/><text x="64" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">1</text>
          <text x="64" y="84" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">ARAAD TESPİT</text>
          <text x="64" y="104" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Tek malik başvurabilir</text>
          <text x="64" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Lisanslı Kuruluş (Ek-1)</text>
          <text x="64" y="136" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">En geç 10 İş Günü</text>
          <text x="64" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">Tapuya Şerh Bildirimi</text>
          <text x="64" y="176" fill="#38bdf8" font-size="9" font-weight="bold" text-anchor="middle">⚖️ Madde 7 Aç</text>
        </g>
        <g onclick="openYonEk('Ek-6', event)" style="cursor:pointer;">
          <rect x="130" y="25" width="105" height="165" fill="#1e293b" stroke="#34d399" stroke-width="2" rx="8"/>
          <circle cx="182" cy="52" r="15" fill="#059669"/><text x="182" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">2</text>
          <text x="182" y="84" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">ASKI &amp; TEBLİĞ</text>
          <text x="182" y="104" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Bina Kapısına Askı</text>
          <text x="182" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">e-Devlet Bildirimi</text>
          <text x="182" y="136" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">Muhtarlıkta 15 Gün</text>
          <text x="182" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">(15. gün tebliğ sayılır)</text>
          <text x="182" y="176" fill="#34d399" font-size="9" font-weight="bold" text-anchor="middle">📋 Ek-6 Formu Aç</text>
        </g>
        <g onclick="openSplitLaw('yon-m9-10')" style="cursor:pointer;">
          <rect x="248" y="25" width="105" height="165" fill="#1e293b" stroke="#f59e0b" stroke-width="2" rx="8"/>
          <circle cx="300" cy="52" r="15" fill="#d97706"/><text x="300" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">3</text>
          <text x="300" y="84" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">İTİRAZ &amp; HEYET</text>
          <text x="300" y="104" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">+15 Gün İtiraz Süresi</text>
          <text x="300" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">7 Üyeli Teknik Heyet</text>
          <text x="300" y="136" fill="#e2e8f0" font-size="9.5" text-anchor="middle">(4 Üniv. + 3 Bakanlık)</text>
          <text x="300" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">Kesinleşme &amp; İdari Dava</text>
          <text x="300" y="176" fill="#fbbf24" font-size="9" font-weight="bold" text-anchor="middle">⚖️ Madde 9-10 Aç</text>
        </g>
        <g onclick="openYonEk('Ek-7/A', event)" style="cursor:pointer;">
          <rect x="366" y="25" width="105" height="165" fill="#1e293b" stroke="#f87171" stroke-width="2" rx="8"/>
          <circle cx="418" cy="52" r="15" fill="#dc2626"/><text x="418" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">4</text>
          <text x="418" y="84" fill="#f87171" font-size="11" font-weight="bold" text-anchor="middle">TAHLİYE &amp; YIKIM</text>
          <text x="418" y="104" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">Max 90 Gün Süre</text>
          <text x="418" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Aboneliklerin Kesilmesi</text>
          <text x="418" y="136" fill="#34d399" font-size="9.5" font-weight="bold" text-anchor="middle">6 İş Günü Yıkım Ruhsatı</text>
          <text x="418" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">(Muvafakat aranmaz)</text>
          <text x="418" y="176" fill="#f87171" font-size="9" font-weight="bold" text-anchor="middle">📋 Ek-7/A Formu Aç</text>
        </g>
        <g onclick="openYonEk('Ek-12', event)" style="cursor:pointer;">
          <rect x="484" y="25" width="105" height="165" fill="#1e293b" stroke="#c084fc" stroke-width="2" rx="8"/>
          <circle cx="536" cy="52" r="15" fill="#9333ea"/><text x="536" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">5</text>
          <text x="536" y="84" fill="#c084fc" font-size="11" font-weight="bold" text-anchor="middle">&gt;%50 KARAR</text>
          <text x="536" y="104" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Ek-12 ile 15 Gün Çağrı</text>
          <text x="536" y="120" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">Salt Çoğunluk (&gt;%50)</text>
          <text x="536" y="136" fill="#e2e8f0" font-size="9.5" text-anchor="middle">(Yıkım şartı aranmaz)</text>
          <text x="536" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">Sözleşme &amp; Müteahhit</text>
          <text x="536" y="176" fill="#c084fc" font-size="9" font-weight="bold" text-anchor="middle">📋 Ek-12 Formu Aç</text>
        </g>
        <g onclick="openYonEk('Ek-8', event)" style="cursor:pointer;">
          <rect x="602" y="25" width="105" height="165" fill="#1e293b" stroke="#34d399" stroke-width="2" rx="8"/>
          <circle cx="654" cy="52" r="15" fill="#059669"/><text x="654" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">6</text>
          <text x="654" y="84" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">TEKLİF BİLDİRİMİ</text>
          <text x="654" y="104" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Katılmayan Maliklere</text>
          <text x="654" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Noter / e-Tebligat /</text>
          <text x="654" y="136" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">Ek-8 ile 15 Gün Süre</text>
          <text x="654" y="152" fill="#94a3b8" font-size="9" text-anchor="middle">SPK Değerleme Raporu</text>
          <text x="654" y="176" fill="#34d399" font-size="9" font-weight="bold" text-anchor="middle">📋 Ek-8 Formu Aç</text>
        </g>
        <g onclick="openSplitLaw('yon-m15-3-4-a')" style="cursor:pointer;">
          <rect x="720" y="25" width="108" height="165" fill="#1e293b" stroke="#fbbf24" stroke-width="2" rx="8"/>
          <circle cx="774" cy="52" r="15" fill="#b45309"/><text x="774" y="57" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">7</text>
          <text x="774" y="84" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">SATIŞ &amp; RUHSAT</text>
          <text x="774" y="104" fill="#f87171" font-size="9.5" font-weight="bold" text-anchor="middle">Ruhsat Öncesi m.15/A</text>
          <text x="774" y="120" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Satış Başvurusu Şart!</text>
          <text x="774" y="136" fill="#e2e8f0" font-size="9.5" text-anchor="middle">%6 Teminat (m.13/9)</text>
          <text x="774" y="152" fill="#34d399" font-size="9" font-weight="bold" text-anchor="middle">1,5 Kat Harç Muafiyeti</text>
          <text x="774" y="176" fill="#fbbf24" font-size="9" font-weight="bold" text-anchor="middle">⚖️ Madde 15/A Aç</text>
        </g>
      </svg>
    `
  },

  // 7. CİLT 2 - BÖLÜM 3: İKİ RİSKLİ PARSEL VE BOŞ PARSEL TEVHİDİ (MADDE 15/8)
  {
    id: 'sema-cilt2-tevhit',
    cilt: '2',
    targetSelector: '#bolum-3-tevhit, #bolum-3',
    badge: '📐 İNTERAKTİF PARSEL ŞEMASI 7 • CİLT 2 (MADDE 15/8 TEVHİT KURALI)',
    title: '6306 Yönetmeliği Madde 15/8: İki Riskli Yapı Parselinin ve Bitişik Boş Parselin Tevhidi (Birleştirilmesi)',
    desc: 'Parsellerin birleştirilebilmesi için her parselde ayrı ayrı aranan karar çoğunlukları ve tevhit sonrası yeni parseldeki karar kuralı:',
    svgHtml: `
      <svg viewBox="0 0 820 235" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('yon-m15-8')">
        <rect x="20" y="25" width="160" height="145" fill="#dcfce7" stroke="#059669" stroke-width="2.5" rx="6" style="cursor:pointer;"/>
        <text x="100" y="52" fill="#065f46" font-size="13" font-weight="bold" text-anchor="middle">1. RİSKLİ PARSEL</text>
        <text x="100" y="72" fill="#047857" font-size="10.5" text-anchor="middle">(Yapıların Tamamı Riskli)</text>
        <rect x="35" y="88" width="130" height="32" fill="#059669" rx="5"/>
        <text x="100" y="109" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">Ayrı &gt;%50 Şart</text>
        <text x="100" y="145" fill="#065f46" font-size="10" font-weight="bold" text-anchor="middle">✅ Örn: %60 Kabul (Geçerli)</text>

        <text x="195" y="105" fill="#0f172a" font-size="22" font-weight="bold" text-anchor="middle">+</text>

        <rect x="210" y="25" width="160" height="145" fill="#dcfce7" stroke="#059669" stroke-width="2.5" rx="6" style="cursor:pointer;"/>
        <text x="290" y="52" fill="#065f46" font-size="13" font-weight="bold" text-anchor="middle">2. RİSKLİ PARSEL</text>
        <text x="290" y="72" fill="#047857" font-size="10.5" text-anchor="middle">(Yapıların Tamamı Riskli)</text>
        <rect x="225" y="88" width="130" height="32" fill="#059669" rx="5"/>
        <text x="290" y="109" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">Ayrı &gt;%50 Şart</text>
        <text x="290" y="145" fill="#dc2626" font-size="10" font-weight="bold" text-anchor="middle">⚠️ %45 Olursa Tevhit YASAK!</text>

        <text x="385" y="105" fill="#0f172a" font-size="22" font-weight="bold" text-anchor="middle">+</text>

        <rect x="400" y="25" width="165" height="145" fill="#fef3c7" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6,4" rx="6" style="cursor:pointer;"/>
        <text x="482" y="52" fill="#92400e" font-size="12.5" font-weight="bold" text-anchor="middle">YAPILAŞMAMIŞ BOŞ</text>
        <text x="482" y="70" fill="#b45309" font-size="10.5" text-anchor="middle">(Bitişik Boş Parsel Varsa)</text>
        <rect x="415" y="88" width="135" height="32" fill="#dc2626" rx="5"/>
        <text x="482" y="109" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">%100 OYBİRLİĞİ</text>
        <text x="482" y="145" fill="#78350f" font-size="9.5" font-weight="bold" text-anchor="middle">(Harç muafiyeti oranlanır m.16/11)</text>

        <text x="585" y="105" fill="#2563eb" font-size="24" font-weight="bold" text-anchor="middle">➔</text>

        <rect x="605" y="25" width="195" height="145" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3" rx="8" style="cursor:pointer;"/>
        <text x="702" y="52" fill="#1e3a8a" font-size="13" font-weight="bold" text-anchor="middle">TEVHİT SONRASI YENİ</text>
        <text x="702" y="70" fill="#1d4ed8" font-size="11" font-weight="bold" text-anchor="middle">BİRLEŞİK İMAR PARSELİ</text>
        <rect x="620" y="88" width="165" height="32" fill="#1d4ed8" rx="5"/>
        <text x="702" y="109" fill="#ffffff" font-size="11.5" font-weight="bold" text-anchor="middle">Yeni Parselde &gt;%50 Karar</text>
        <text x="702" y="145" fill="#1e3a8a" font-size="9.5" font-weight="bold" text-anchor="middle">Alan artışı olamaz (Ant. Yön m.7/9)</text>

        <rect x="20" y="185" width="780" height="36" fill="#0f172a" rx="6"/>
        <text x="410" y="208" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">💡 ALTIN KURAL (m.15/8): İki riskli parselin oyları toplanarak ortalama alınamaz! (Örn: 1. Parsel %80 + 2. Parsel %45 ➔ TEVHİT YAPILAMAZ)</text>
      </svg>
    `
  },

  // 8. CİLT 2 - BÖLÜM 5 & 6: FİNANSAL GÜVENCELER (%6 TEMİNAT, %10 SATIŞ, 1,5 KAT MUAFİYET) VE İDARİ FESİH (m.13/11)
  {
    id: 'sema-cilt2-finans-fesih',
    cilt: '2',
    targetSelector: '#bolum-5, #bolum-6',
    badge: '📐 İNTERAKTİF SÜREÇ ŞEMASI 8 • CİLT 2 (TEMİNAT, KADEMELİ SATIŞ, MUAFİYET VE İDARİ FESİH)',
    title: '6306 Yönetmeliği m.13 & m.16: %10 Altı Kademeli Satış Barometresi, 1,5 Kat Muafiyet ve Sözleşmenin İdari Feshi',
    desc: 'Müteahhidin daire satış sınırı (m.13/10), belediye harç muafiyeti (m.16/10) ve işi bırakan müteahhidin sözleşmesinin Bakanlıkça feshi (m.13/11) akışı:',
    svgHtml: `
      <svg viewBox="0 0 820 235" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('yon-m13')">
        <!-- Sol Üst: Kademeli Satış Barometresi -->
        <rect x="18" y="16" width="385" height="98" fill="#f8fafc" stroke="#0284c7" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="210" y="36" fill="#0369a1" font-size="11.5" font-weight="bold" text-anchor="middle">📊 MÜTEAHHİT PAYI KADEMELİ SATIŞ SINIRI (Madde 13/10)</text>
        <rect x="35" y="48" width="350" height="22" fill="#e2e8f0" rx="4"/>
        <rect x="35" y="48" width="210" height="22" fill="#0284c7" rx="4"/>
        <text x="140" y="63" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">İnşaat İlerlemesi: %60</text>
        <rect x="35" y="76" width="175" height="22" fill="#059669" rx="4"/>
        <text x="122" y="91" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">Satış İzin Sınırı: Max %50 (%10 Altı!)</text>
        <text x="300" y="91" fill="#dc2626" font-size="9.5" font-weight="bold" text-anchor="middle">İdare Yazısı Şarttır!</text>

        <!-- Sağ Üst: 1,5 Kat Harç Muafiyeti -->
        <rect x="417" y="16" width="385" height="98" fill="#ecfdf5" stroke="#059669" stroke-width="2" rx="8" onclick="event.stopPropagation(); openSplitLaw('yon-m16');" style="cursor:pointer;"/>
        <text x="610" y="36" fill="#065f46" font-size="11.5" font-weight="bold" text-anchor="middle">💰 1,5 KAT BELEDİYE HARÇ MUAFİYETİ (Madde 16/10)</text>
        <rect x="435" y="48" width="230" height="28" fill="#059669" rx="4"/>
        <text x="550" y="66" fill="#ffffff" font-size="10.5" font-weight="bold" text-anchor="middle">Eski Bina × 1,5 Kat = %100 HARÇTAN MUAF</text>
        <rect x="668" y="48" width="118" height="28" fill="#ef4444" rx="4"/>
        <text x="727" y="66" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">Aşan m²: Harca Tabi</text>
        <text x="610" y="98" fill="#047857" font-size="10" font-weight="bold" text-anchor="middle">📌 Haksız alınan tapu/noter harçları 5 yıl içinde Vergi Dairesinden iade alınır.</text>

        <!-- Alt: İdari Fesih Akışı (Madde 13/11) -->
        <rect x="18" y="126" width="784" height="94" fill="#0f172a" rx="8" style="cursor:pointer;"/>
        <text x="410" y="148" fill="#fbbf24" font-size="12" font-weight="bold" text-anchor="middle">⚠️ SÖZLEŞMELERİN BAKANLIK / MÜDÜRLÜK ELİYLE İDARİ FESHİ AKIŞI (MADDE 13/11)</text>
        <rect x="32" y="160" width="175" height="44" fill="#1e293b" stroke="#f87171" rx="6"/>
        <text x="119" y="178" fill="#fca5a5" font-size="10" font-weight="bold" text-anchor="middle">1. ŞART: 1 Yıl Başlamama</text>
        <text x="119" y="194" fill="#e2e8f0" font-size="9.5" text-anchor="middle">veya En Az 6 Ay Durma</text>

        <text x="218" y="186" fill="#fbbf24" font-size="16" font-weight="bold">➔</text>

        <rect x="232" y="160" width="165" height="44" fill="#1e293b" stroke="#38bdf8" rx="6"/>
        <text x="314" y="178" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">2. BAŞVURU: &gt;%50 Karar</text>
        <text x="314" y="194" fill="#e2e8f0" font-size="9.5" text-anchor="middle">ile Müdürlüğe Müracaat</text>

        <text x="408" y="186" fill="#fbbf24" font-size="16" font-weight="bold">➔</text>

        <rect x="422" y="160" width="175" height="44" fill="#1e293b" stroke="#fbbf24" rx="6"/>
        <text x="509" y="178" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">3. İHTAR: 15 Gün Savunma</text>
        <text x="509" y="194" fill="#e2e8f0" font-size="9.5" text-anchor="middle">+ 30 Gün İşe Başlama Süresi</text>

        <text x="608" y="186" fill="#fbbf24" font-size="16" font-weight="bold">➔</text>

        <rect x="622" y="160" width="165" height="44" fill="#7f1d1d" stroke="#ef4444" rx="6"/>
        <text x="704" y="178" fill="#ffffff" font-size="10" font-weight="bold" text-anchor="middle">4. SONUÇ: Resen Fesih</text>
        <text x="704" y="194" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">(Ödenen kiralar geri istenemez)</text>
      </svg>
    `
  },

  // 9. CİLT 2 - BÖLÜM 7: ÇOKLU YAPILAR ALT ALTA 4 SENARYOLU TAM ŞEMA (SENARYO A, B, C, D)
  {
    id: 'sema-cilt2-coklu',
    cilt: '2',
    targetSelector: '#bolum-7',
    badge: '📐 İNTERAKTİF 4 KATMANLI VAZİYET ŞEMASI 9 • CİLT 2 (MADDE 15/6, 15/7, 7/2-a VE PAİY m.55/12)',
    title: 'Aynı Parselde Birden Fazla Yapı Bulunması: Alt Alta 4 Senaryolu Karar, Resen İfraz ve Uygulama Rehberi',
    desc: 'Sahada karşılaşılan 4 farklı çoklu yapı senaryosunun (Tamamı Riskli, Kısmi Riskli + Resen İfraz, İfraz Edilemeyen Kaçak Yapı Engeli ve Hisseli Arsada Fiili Gecekondu) alt alta şematik çözümü:',
    svgHtml: `
      <svg viewBox="0 0 820 490" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('yon-m15-6-7')">
        <!-- SENARYO A (Üst 1. Satır) -->
        <rect x="16" y="14" width="788" height="106" fill="#fef2f2" stroke="#dc2626" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="30" y="35" fill="#991b1b" font-size="12.5" font-weight="bold">🔴 SENARYO A — PARSELDEKİ BÜTÜN YAPILARIN RİSKLİ OLMASI (Yönetmelik Madde 15/6 &amp; Örnek A)</text>
        <rect x="30" y="46" width="88" height="44" fill="#ef4444" rx="4"/><text x="74" y="72" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">A Yapısı (Riskli)</text>
        <rect x="126" y="46" width="88" height="44" fill="#ef4444" rx="4"/><text x="170" y="72" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">B Yapısı (Riskli)</text>
        <rect x="222" y="46" width="88" height="44" fill="#ef4444" rx="4"/><text x="266" y="72" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">C Yapısı (Riskli)</text>
        <rect x="325" y="44" width="465" height="64" fill="#ffffff" stroke="#fca5a5" rx="6"/>
        <text x="338" y="63" fill="#0f172a" font-size="11" font-weight="bold">• Karar Kuralı: <tspan fill="#dc2626">Yapının paydaşı olup olmadığına bakılmaksızın BÜTÜN PAYDAŞLARIN &gt;%50'si</tspan></text>
        <text x="338" y="81" fill="#334155" font-size="10.5">• Saha Örneği A: Paylar P1(%35) + P2(%25) + P3(%20) + P4(%20) ➔ <tspan font-weight="bold" fill="#047857">P1+P2 = %60 (&gt;%50) ile karar alınır.</tspan></text>
        <text x="338" y="98" fill="#475569" font-size="10">• Katılmayan P3 ve P4'e Ek-8 ile 15 gün süre verilir; kabul etmezlerse m.15/A açık artırma satışı uygulanır.</text>

        <!-- SENARYO B (2. Satır) -->
        <rect x="16" y="132" width="788" height="106" fill="#ecfdf5" stroke="#059669" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="30" y="153" fill="#065f46" font-size="12.5" font-weight="bold">🟢 SENARYO B — YALNIZ BAZI YAPILARIN RİSKLİ OLMASI VE RESEN İFRAZ (Yönetmelik Madde 15/7 &amp; Örnek B)</text>
        <rect x="30" y="164" width="82" height="44" fill="#ef4444" rx="4"/><text x="71" y="185" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">A (RİSKLİ)</text><text x="71" y="199" fill="#fef08a" font-size="8.5" text-anchor="middle">Oy Kullanır</text>
        <rect x="118" y="164" width="82" height="44" fill="#ef4444" rx="4"/><text x="159" y="185" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">B (RİSKLİ)</text><text x="159" y="199" fill="#fef08a" font-size="8.5" text-anchor="middle">Oy Kullanır</text>
        <line x1="212" y1="158" x2="212" y2="228" stroke="#2563eb" stroke-width="3" stroke-dasharray="5,3"/>
        <text x="212" y="232" fill="#1d4ed8" font-size="9" font-weight="bold" text-anchor="middle">✂️ Resen İfraz</text>
        <rect x="224" y="164" width="86" height="44" fill="#10b981" rx="4"/><text x="267" y="185" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">C (RİSKSİZ)</text><text x="267" y="199" fill="#ecfdf5" font-size="8.5" text-anchor="middle">Kapsam Dışı</text>
        <rect x="325" y="162" width="465" height="64" fill="#ffffff" stroke="#6ee7b7" rx="6"/>
        <text x="338" y="181" fill="#065f46" font-size="11" font-weight="bold">• Karar Kuralı: <tspan fill="#047857">Yalnızca RİSKLİ YAPI (A ve B) PAYDAŞLARININ kendi içinde &gt;%50 çoğunluğu</tspan></text>
        <text x="338" y="199" fill="#334155" font-size="10.5">• Tapu Şerhi &amp; İfraz: Şerh yalnız A ve B adresine işlenir; <tspan font-weight="bold" fill="#1d4ed8">ifraz mümkünse A ve B alanı RESEN İFRAZ edilir.</tspan></text>
        <text x="338" y="216" fill="#475569" font-size="10">• C yapısı yıkılmaz ve C maliklerinin mülkiyet hakları korunur (Örnek B: R1 %40 + R2 %35 = %75 &gt; %50 geçerli).</text>

        <!-- SENARYO C (3. Satır) -->
        <rect x="16" y="250" width="788" height="106" fill="#fffbeb" stroke="#d97706" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="30" y="271" fill="#92400e" font-size="12.5" font-weight="bold">🟡 SENARYO C — İFRAZ MÜMKÜN DEĞİLSE VE PARSELDE RUHSATSIZ (KAÇAK) YAPI VARSA (m.15/7-c &amp; PAİY m.55/12)</text>
        <rect x="30" y="284" width="135" height="54" fill="#ef4444" rx="4"/><text x="97" y="308" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">A Yapısı (Riskli Yıkıldı)</text><text x="97" y="324" fill="#fef08a" font-size="9" text-anchor="middle">Yeni Ruhsat İstiyor</text>
        <rect x="175" y="284" width="135" height="54" fill="#b45309" rx="4"/><text x="242" y="308" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">C Yapısı (Ruhsatsız/Kaçak)</text><text x="242" y="324" fill="#fde68a" font-size="9" text-anchor="middle">İfraz Edilemiyor</text>
        <rect x="325" y="280" width="465" height="64" fill="#ffffff" stroke="#fcd34d" rx="6"/>
        <text x="338" y="299" fill="#92400e" font-size="11" font-weight="bold">• Kritik Engel (PAİY m.55/12): <tspan fill="#dc2626">Parseldeki kaçak yapı ruhsata bağlanmadan / yıkılmadan ruhsat çıkmaz!</tspan></text>
        <text x="338" y="317" fill="#334155" font-size="10.5">• Çözüm Yolu: Min. ifraz şartı (örn. 1.200 m²) sağlanamıyorsa C yapısı için de riskli yapı tespiti yaptırılır</text>
        <text x="338" y="334" fill="#475569" font-size="10">veya imar mevzuatına uygun hale getirilerek/yıktırılarak tüm parsel bütün olarak projelendirilir.</text>

        <!-- SENARYO D (4. Satır) -->
        <rect x="16" y="368" width="788" height="108" fill="#eff6ff" stroke="#2563eb" stroke-width="2" rx="8" onclick="event.stopPropagation(); openSplitLaw('yon-m7');" style="cursor:pointer;"/>
        <text x="30" y="389" fill="#1e3a8a" font-size="12.5" font-weight="bold">🔵 SENARYO D — KAT İRTİFAKI OLMAYAN HİSSELİ ARSADA FİİLİ GECEKONDU / 91 HİSSEDAR MODELİ (Madde 7/2-a)</text>
        <rect x="30" y="402" width="135" height="54" fill="#1d4ed8" rx="4"/><text x="97" y="425" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">1. Tespit Başvurusu</text><text x="97" y="441" fill="#bfdbfe" font-size="9" text-anchor="middle">Fiili Yapı Sahibi (m.7/2-a)</text>
        <rect x="175" y="402" width="135" height="54" fill="#059669" rx="4"/><text x="242" y="425" fill="#fff" font-size="10.5" font-weight="bold" text-anchor="middle">2. Yıkım Sonrası Karar</text><text x="242" y="441" fill="#dcfce7" font-size="9" text-anchor="middle">Tüm Hissedarlar &gt;%50</text>
        <rect x="325" y="398" width="465" height="66" fill="#ffffff" stroke="#93c5fd" rx="6"/>
        <text x="338" y="417" fill="#1e3a8a" font-size="11" font-weight="bold">• Tespit Aşaması (m.7/2-a): <tspan fill="#0f172a">Arsa paylı tapuda risk tespitini binanın FİİLİ SAHİBİ olan hissedar yaptırır.</tspan></text>
        <text x="338" y="435" fill="#334155" font-size="10.5">• Sözleşme Aşaması (m.15/2): Yapı yıkıldıktan/risk kesinleştikten sonra yeni yapılacak binanın sözleşmesine</text>
        <text x="338" y="452" fill="#047857" font-size="10" font-weight="bold">tapudaki tüm arsa hissedarları (Örn: Sinan Mah. 539/90 parsel 91 hissedar) hisseleri oranında &gt;%50 ile karar verir.</text>
      </svg>
    `
  },

  // 10. CİLT 3 - BÖLÜM 5: MÜTEAHHİT VE YIKIM SINIFLARI KULE ŞEMASI
  {
    id: 'sema-cilt3-muteahhit',
    cilt: '3',
    targetSelector: '#bolum-5',
    badge: '📐 İNTERAKTİF KULE ŞEMASI 10 • CİLT 3 (MÜTEAHHİT VE YIKIM SINIFLARI)',
    title: 'Yapı Müteahhitliği Yetki Grupları (Geçici ve H–A) ile Yıkım Müteahhitliği (Y3, Y2, Y1 & 21,50 m Fenni Mesul Sınırı)',
    desc: 'Projenin toplam inşaat alanına (m²) ve bina yüksekliğine göre zorunlu müteahhit yetki belgesi grupları:',
    svgHtml: `
      <svg viewBox="0 0 820 230" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('mut-sinif')">
        <text x="260" y="28" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">🏗️ YAPI MÜTEAHHİTLİĞİ YETKİ SINIFLARI (m² SINIRI)</text>
        <rect x="20" y="165" width="52" height="35" fill="#ef4444" rx="4"/><text x="46" y="158" fill="#fca5a5" font-size="9.5" font-weight="bold" text-anchor="middle">Geçici</text><text x="46" y="186" fill="#fff" font-size="9" text-anchor="middle">500m²</text>
        <rect x="80" y="148" width="52" height="52" fill="#f59e0b" rx="4"/><text x="106" y="142" fill="#fde68a" font-size="10" font-weight="bold" text-anchor="middle">H Grubu</text><text x="106" y="178" fill="#fff" font-size="9" text-anchor="middle">2.101m²</text>
        <rect x="140" y="130" width="52" height="70" fill="#10b981" rx="4"/><text x="166" y="124" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle">G1 / G</text><text x="166" y="168" fill="#fff" font-size="9" text-anchor="middle">6.177m²</text>
        <rect x="200" y="110" width="52" height="90" fill="#06b6d4" rx="4"/><text x="226" y="104" fill="#67e8f9" font-size="10" font-weight="bold" text-anchor="middle">F1 / F</text><text x="226" y="158" fill="#fff" font-size="9" text-anchor="middle">11.765m²</text>
        <rect x="260" y="90" width="52" height="110" fill="#3b82f6" rx="4"/><text x="286" y="84" fill="#93c5fd" font-size="10" font-weight="bold" text-anchor="middle">E1 / E</text><text x="286" y="148" fill="#fff" font-size="9" text-anchor="middle">22.549m²</text>
        <rect x="320" y="70" width="52" height="130" fill="#8b5cf6" rx="4"/><text x="346" y="64" fill="#c4b5fd" font-size="10" font-weight="bold" text-anchor="middle">D / C</text><text x="346" y="138" fill="#fff" font-size="9" text-anchor="middle">58.824m²</text>
        <rect x="380" y="48" width="52" height="152" fill="#ec4899" rx="4"/><text x="406" y="42" fill="#fbcfe8" font-size="10" font-weight="bold" text-anchor="middle">B1 / B</text><text x="406" y="128" fill="#fff" font-size="9" text-anchor="middle">82.354m²</text>
        <rect x="440" y="36" width="55" height="164" fill="#fbbf24" rx="4"/><text x="467" y="120" fill="#0f172a" font-size="11" font-weight="bold" text-anchor="middle">A GRUBU</text><text x="467" y="138" fill="#0f172a" font-size="9.5" font-weight="bold" text-anchor="middle">SINIRSIZ</text>
        <text x="255" y="218" fill="#fca5a5" font-size="10" font-weight="bold" text-anchor="middle">⚠️ Geçici Grup (500 m²) yalnızca kendi arsasını yapabilir; Kat Karşılığı Kentsel Dönüşüm YAPAMAZ!</text>

        <rect x="520" y="20" width="285" height="198" fill="#1e293b" stroke="#f87171" stroke-width="2" rx="8"/>
        <text x="662" y="44" fill="#f87171" font-size="12.5" font-weight="bold" text-anchor="middle">🏚️ YIKIM SINIFLARI &amp; 21,50 m KURALI</text>
        <rect x="538" y="58" width="250" height="34" fill="#065f46" rx="5"/>
        <text x="663" y="79" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">Y3 Grubu: Bina Yüksekliği ≤ 17,50 m (5-6 Kat)</text>
        <rect x="538" y="100" width="250" height="34" fill="#1d4ed8" rx="5"/>
        <text x="663" y="121" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">Y2 Grubu: Bina Yüksekliği ≤ 51,50 m (16-17 Kat)</text>
        <rect x="538" y="142" width="250" height="32" fill="#7c3aed" rx="5"/>
        <text x="663" y="162" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">Y1 Grubu: Sınırsız İrtifa &amp; Patlayıcılı Yıkım</text>
        <text x="662" y="198" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">🚨 Bina &gt; 21,50 m ise STATİK FENNİ MESUL Şart! (m.8/3)</text>
      </svg>
    `
  },

  // 11. CİLT 3 - BÖLÜM 6: VEKALETNAME TRAFİK IŞIĞI MATRİSİ (EK-3L GÜVENLİK ANALİZİ)
  {
    id: 'sema-cilt3-vekalet',
    cilt: '3',
    targetSelector: '#bolum-6',
    badge: '📐 İNTERAKTİF GÜVENLİK ŞEMASI 11 • CİLT 3 (TBK m.504 & EK-3L VEKALETNAME ANALİZİ)',
    title: 'Müteahhide Verilecek Noter Vekaletnamesinde Trafik Işığı Güvenlik Matrisi (🟢 Güvenli / 🟡 Şartlı / 🔴 Tehlikeli)',
    desc: 'Noterde düzenleme şeklinde vekaletname (Ek-3L) verilirken arsa sahiplerini koruyan 3 kademeli yetki kontrol şeması:',
    svgHtml: `
      <svg viewBox="0 0 820 220" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('vekalet-tbk504')">
        <!-- Yeşil: Güvenli Yetkiler -->
        <rect x="16" y="16" width="252" height="188" fill="#ecfdf5" stroke="#059669" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="142" y="40" fill="#065f46" font-size="12" font-weight="bold" text-anchor="middle">🟢 VERİLEBİLİR (GÜVENLİ) YETKİLER</text>
        <text x="28" y="66" fill="#0f172a" font-size="10.5">✅ Belediye arşivinden proje/belge alma</text>
        <text x="28" y="88" fill="#0f172a" font-size="10.5">✅ Elektrik, su, doğalgaz abonelik kesme</text>
        <text x="28" y="110" fill="#0f172a" font-size="10.5">✅ Yıkım ruhsatı ve yapı ruhsatı başvurusu</text>
        <text x="28" y="132" fill="#0f172a" font-size="10.5">✅ Zemin etüdü, mimari/statik proje onayı</text>
        <text x="28" y="154" fill="#0f172a" font-size="10.5">✅ Sözleşmedeki paylaşım cetveline uygun</text>
        <text x="40" y="170" fill="#047857" font-size="10" font-weight="bold">kat irtifakı ve iskân başvurusu yapma</text>

        <!-- Sarı: Şarta Bağlı Yetkiler -->
        <rect x="284" y="16" width="252" height="188" fill="#fffbeb" stroke="#d97706" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="410" y="40" fill="#92400e" font-size="12" font-weight="bold" text-anchor="middle">🟡 ŞARTA BAĞLANMASI GEREKENLER</text>
        <text x="296" y="66" fill="#0f172a" font-size="10.5">⚠️ <tspan font-weight="bold">Ferağ (Tapu Devir) Yetkisi:</tspan> Yalnızca</text>
        <text x="306" y="82" fill="#78350f" font-size="10">sözleşmede müteahhide düşen daireler için</text>
        <text x="306" y="96" fill="#78350f" font-size="10">ve İdarenin %10 altı kademeli satış iznine</text>
        <text x="306" y="110" fill="#78350f" font-size="10">(m.13/10) bağlı olarak verilmelidir.</text>
        <text x="296" y="134" fill="#0f172a" font-size="10.5">⚠️ <tspan font-weight="bold">Tevhit / İfraz Yetkisi:</tspan> Noter sözleşmesi</text>
        <text x="306" y="150" fill="#78350f" font-size="10">ve onaylı avan projeye uygunluk şartıyla</text>
        <text x="296" y="172" fill="#b45309" font-size="10" font-weight="bold">⚠️ 65+ Yaş Maliklerde Aynı Gün Ehliyet Raporu!</text>

        <!-- Kırmızı: Çıkarılması Gereken Tehlikeli Yetkiler -->
        <rect x="552" y="16" width="252" height="188" fill="#fef2f2" stroke="#dc2626" stroke-width="2.5" rx="8" style="cursor:pointer;"/>
        <text x="678" y="40" fill="#991b1b" font-size="12" font-weight="bold" text-anchor="middle">🔴 ÇIKARILMASI ŞART (ÇOK RİSKLİ!)</text>
        <text x="564" y="66" fill="#dc2626" font-size="10.5" font-weight="bold">❌ "Dilediği bedel ve şartlarla satış/sözleşme"</text>
        <text x="564" y="88" fill="#dc2626" font-size="10.5" font-weight="bold">❌ "Dilediği bağımsız bölümü adıma seçme"</text>
        <text x="564" y="110" fill="#dc2626" font-size="10.5" font-weight="bold">❌ "Ahzu kabz" (Arsa sahibi adına para çekme)</text>
        <text x="564" y="132" fill="#dc2626" font-size="10.5" font-weight="bold">❌ "Sulh olma, ibra etme, davadan feragat"</text>
        <text x="564" y="154" fill="#dc2626" font-size="10.5" font-weight="bold">❌ "Risk ve değerleme raporuna itirazdan</text>
        <text x="578" y="170" fill="#991b1b" font-size="10" font-weight="bold">peşinen feragat etme" (Ek-3L Analizini Aç ➔)</text>
      </svg>
    `
  },

  // 12. CİLT 4 - BÖLÜM 3: BALKON VE TERAS EMSAL PLANI
  {
    id: 'sema-cilt4-balkon',
    cilt: '4',
    targetSelector: '#bolum-3',
    badge: '📐 İNTERAKTİF MİMARİ PLAN ŞEMASI 12 • CİLT 4 (EMSAL HARİCİ BALKON VE TERAS KURALI)',
    title: 'Antalya İmar Yönetmeliği m.22 & Bakanlık Görüşü: Emsal Harici Açık Konsol Balkon (%20) vs. Emsale Dahil Balkonlar',
    desc: 'Hangi balkon ve terasların %20/%30 emsal harici hakkından yararlandığını, hangilerinin doğrudan KAKS (emsal) hesabına dahil edildiğini gösteren kat planı:',
    svgHtml: `
      <svg viewBox="0 0 820 225" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('ant-m22')">
        <rect x="20" y="20" width="380" height="185" fill="#ecfdf5" stroke="#059669" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="210" y="44" fill="#065f46" font-size="12.5" font-weight="bold" text-anchor="middle">✅ EMSAL HARİCİ AÇIK ÇIKMA BALKON (Ant. Yön. m.22)</text>
        <rect x="50" y="65" width="180" height="100" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
        <text x="140" y="118" fill="#0f172a" font-size="12" font-weight="bold" text-anchor="middle">DAİRE NET ALANI</text>
        <rect x="230" y="75" width="135" height="80" fill="#34d399" stroke="#047857" stroke-width="2.5" stroke-dasharray="6,3"/>
        <text x="297" y="108" fill="#022c22" font-size="11" font-weight="bold" text-anchor="middle">AÇIK KONSOL BALKON</text>
        <text x="297" y="125" fill="#064e3b" font-size="10" font-weight="bold" text-anchor="middle">(En az 1 ucu konsol,</text>
        <text x="297" y="140" fill="#064e3b" font-size="10" font-weight="bold" text-anchor="middle">köşede kolon YOK)</text>
        <text x="210" y="188" fill="#047857" font-size="10.5" font-weight="bold" text-anchor="middle">📌 Daire net alanının %20'sine kadar (%30 genel sınır içinde) EMSAL DIŞI!</text>

        <rect x="420" y="20" width="380" height="185" fill="#fef2f2" stroke="#dc2626" stroke-width="2" rx="8" style="cursor:pointer;"/>
        <text x="610" y="44" fill="#991b1b" font-size="12.5" font-weight="bold" text-anchor="middle">❌ EMSALE (KAKS) DÂHİL EDİLEN BALKON &amp; TERASLAR</text>
        <rect x="445" y="65" width="160" height="100" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
        <text x="525" y="118" fill="#0f172a" font-size="11.5" font-weight="bold" text-anchor="middle">DAİRE İÇ MEKÂNI</text>
        <rect x="605" y="65" width="165" height="100" fill="#fca5a5" stroke="#dc2626" stroke-width="2.5"/>
        <rect x="758" y="65" width="12" height="12" fill="#1e293b"/><rect x="758" y="153" width="12" height="12" fill="#1e293b"/>
        <text x="685" y="102" fill="#7f1d1d" font-size="11" font-weight="bold" text-anchor="middle">KOLONLU / GÖMME</text>
        <text x="685" y="118" fill="#7f1d1d" font-size="10.5" font-weight="bold" text-anchor="middle">VEYA ZEMİN TERASI</text>
        <text x="685" y="136" fill="#991b1b" font-size="9.5" text-anchor="middle">(Köşelerde Taşıyıcı Kolon Var)</text>
        <text x="610" y="188" fill="#dc2626" font-size="10.5" font-weight="bold" text-anchor="middle">🚨 Bakanlık Görüşü (15847027): Hem TAKS hem KAKS (Emsal) hesabına GİRER!</text>
      </svg>
    `
  },

  // 13. CİLT 4 - BÖLÜM 4: BİNA İRTİFASINA GÖRE ASANSÖR (m.34) VE YANGIN MERDİVENİ (BYKHY m.48) CETVELİ
  {
    id: 'sema-cilt4-asansor-yangin',
    cilt: '4',
    targetSelector: '#bolum-4',
    badge: '📐 İNTERAKTİF İRTİFA CETVELİ 13 • CİLT 4 (ASANSÖR m.34 & YANGIN MERDİVENİ m.48)',
    title: 'Bina Kat Adedi ve Yüksekliğine Göre Asansör (Ant. İmar m.34) ve Yangın Merdiveni (BYKHY m.48) Zorunluluk Cetveli',
    desc: 'Bodrum katlar dahil kat adedine ve bina yüksekliğine (21,50 m / 30,50 m) göre değişen asansör ve yangın merdiveni kuralları:',
    svgHtml: `
      <svg viewBox="0 0 820 215" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;">
        <!-- Sol: Asansör Cetveli (m.34) -->
        <g onclick="openSplitLaw('ant-m34')" style="cursor:pointer;">
          <rect x="16" y="16" width="388" height="183" fill="#eff6ff" stroke="#2563eb" stroke-width="2" rx="8"/>
          <text x="210" y="38" fill="#1e3a8a" font-size="12" font-weight="bold" text-anchor="middle">🛗 ASANSÖR ZORUNLULUK EŞİKLERİ (Ant. Yön. m.34)</text>
          <rect x="30" y="50" width="360" height="28" fill="#dbeafe" rx="4"/>
          <text x="40" y="68" fill="#1e3a8a" font-size="10.5" font-weight="bold">• 3 Katlı Binalar: <tspan font-weight="normal" fill="#0f172a">Projede asansör yeri bırakılması zorunlu</tspan></text>
          <rect x="30" y="84" width="360" height="32" fill="#bfdbfe" rx="4"/>
          <text x="40" y="100" fill="#1e3a8a" font-size="10.5" font-weight="bold">• 4+ Katlı Binalar: <tspan fill="#dc2626">Asansör tesisi ZORUNLU!</tspan></text>
          <text x="48" y="112" fill="#334155" font-size="9.5">(İskân edilen 2 bodrum + 2 kat = 4 kat sayılır ➔ Asansör zorunlu!)</text>
          <rect x="30" y="122" width="360" height="34" fill="#93c5fd" rx="4"/>
          <text x="40" y="137" fill="#1e3a8a" font-size="10.5" font-weight="bold">• &gt;20 Konut (Min 2 Asansör): <tspan font-weight="normal" fill="#0f172a">20 daire üstünde çift asansör şart</tspan></text>
          <text x="48" y="151" fill="#065f46" font-size="9.5" font-weight="bold">(İstisna: Tamamı ≤45 m² 1+1 olan binalarda 40 daireye kadar 1 asansör)</text>
          <rect x="30" y="162" width="360" height="26" fill="#1d4ed8" rx="4"/>
          <text x="210" y="179" fill="#ffffff" font-size="10.5" font-weight="bold" text-anchor="middle">• 10+ Katlı Binalar: Sedye Asansörü (Min 1,20 × 2,10 m) Şart!</text>
        </g>

        <!-- Sağ: Yangın Merdiveni Cetveli (BYKHY m.48) -->
        <g onclick="openSplitLaw('yangin-m48')" style="cursor:pointer;">
          <rect x="416" y="16" width="388" height="183" fill="#fef2f2" stroke="#dc2626" stroke-width="2" rx="8"/>
          <text x="610" y="38" fill="#991b1b" font-size="12" font-weight="bold" text-anchor="middle">🔥 KONUT YANGIN MERDİVENİ CETVELİ (BYKHY m.48)</text>
          <rect x="430" y="50" width="360" height="30" fill="#dcfce7" rx="4"/>
          <text x="440" y="69" fill="#065f46" font-size="10.5" font-weight="bold">• Yapı Yüksekliği ≤ 21,50 m: <tspan font-weight="normal" fill="#0f172a">1 adet normal merdiven yeterli</tspan></text>
          <rect x="430" y="86" width="360" height="34" fill="#fef3c7" rx="4"/>
          <text x="440" y="102" fill="#92400e" font-size="10.5" font-weight="bold">• 21,50 m &lt; Yükseklik ≤ 30,50 m: <tspan fill="#dc2626">En az 2 Merdiven Şart!</tspan></text>
          <text x="448" y="115" fill="#78350f" font-size="9.5">(1 normal merdiven + 1 korunumlu yangın kaçış merdiveni)</text>
          <rect x="430" y="126" width="360" height="30" fill="#fee2e2" rx="4"/>
          <text x="440" y="145" fill="#991b1b" font-size="10.5" font-weight="bold">• 30,50 m &lt; Yükseklik ≤ 51,50 m: <tspan fill="#dc2626">Her İkisi de Korunumlu 2 Merdiven</tspan></text>
          <rect x="430" y="162" width="360" height="26" fill="#7f1d1d" rx="4"/>
          <text x="610" y="179" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">💡 120 dk yangın ayrımlı ve bağımsız çıkışlı bodrum irtifaya girmez!</text>
        </g>
      </svg>
    `
  },

  // 14. CİLT 4 - BÖLÜM 4: OTOPARK, SIĞINAK VE BAĞ EVİ ÖZETİ
  {
    id: 'sema-cilt4-otopark-bagevi',
    cilt: '4',
    targetSelector: '#bolum-4',
    badge: '📐 İNTERAKTİF KARŞILAŞTIRMA ŞEMASI 14 • CİLT 4 (OTOPARK, SIĞINAK VE BAĞ EVİ ÖZETİ)',
    title: 'Bakanlık Görüşleri Özeti: Otopark (m.8/12), Sığınak Kişi Hesabı (m.8) ve İskân Dışı Bağ Evi (m.63 vs m.64)',
    desc: 'Her bir kutuya tıklayarak ilgili yönetmelik hükmünü ve Bakanlık resmi görüş yazısını sağ ikiz ekranda açabilirsiniz:',
    svgHtml: `
      <svg viewBox="0 0 820 210" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;">
        <g onclick="openSplitLaw('otopark-m8-12')" style="cursor:pointer;">
          <rect x="15" y="18" width="255" height="174" fill="#1e293b" stroke="#38bdf8" stroke-width="2" rx="8"/>
          <text x="142" y="42" fill="#38bdf8" font-size="12" font-weight="bold" text-anchor="middle">🚗 OTOPARK YÖNETMELİĞİ (m.8 &amp; 12)</text>
          <text x="28" y="68" fill="#fca5a5" font-size="10.5" font-weight="bold">• Eski Otopark Bedeli: Mahsup EDİLMEZ!</text>
          <text x="28" y="90" fill="#34d399" font-size="10.5" font-weight="bold">• Küçük Parselde %50 İndirim (m.8/2):</text>
          <text x="36" y="106" fill="#e2e8f0" font-size="9.5">Cephe &lt;9 m veya Alan &lt;250 m² (Yarısı parselde)</text>
          <text x="28" y="128" fill="#fbbf24" font-size="10.5" font-weight="bold">• Otopark Bedeli Taksidi (m.12):</text>
          <text x="36" y="144" fill="#e2e8f0" font-size="9.5">%25 Ruhsatta Peşin + %75'i 36 Ay 6 Eşit Taksit</text>
          <text x="142" y="176" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">⚖️ Otopark Yön. m.8 &amp; m.12 Aç ➔</text>
        </g>

        <g onclick="openSplitLaw('siginak-m8')" style="cursor:pointer;">
          <rect x="282" y="18" width="255" height="174" fill="#1e293b" stroke="#f59e0b" stroke-width="2" rx="8"/>
          <text x="410" y="42" fill="#fbbf24" font-size="12" font-weight="bold" text-anchor="middle">🛡️ SIĞINAK YÖNETMELİĞİ (Madde 8)</text>
          <text x="295" y="68" fill="#e2e8f0" font-size="10.5" font-weight="bold">• Zorunluluk: &gt;12 Bağımsız Bölüm / &gt;1500m²</text>
          <text x="295" y="90" fill="#34d399" font-size="10.5" font-weight="bold">• Kişi Başı Net Alan: En az 1,00 m²/kişi</text>
          <text x="303" y="106" fill="#cbd5e1" font-size="9.5">(1 oda: 2 kişi | 2 oda: 3 kişi | 3+ oda: 4 kişi)</text>
          <text x="295" y="128" fill="#fca5a5" font-size="10.5" font-weight="bold">• Salon Oda Sayılır mı? (Görüş 16561318):</text>
          <text x="303" y="144" fill="#fbbf24" font-size="9.5" font-weight="bold">EVET! Açık/kapalı mutfaklı SALON = 1 ODA</text>
          <text x="410" y="176" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">⚖️ Sığınak Yön. m.8 Aç ➔</text>
        </g>

        <g onclick="openSplitLaw('plansiz-m63')" style="cursor:pointer;">
          <rect x="550" y="18" width="255" height="174" fill="#1e293b" stroke="#34d399" stroke-width="2" rx="8"/>
          <text x="677" y="42" fill="#34d399" font-size="12" font-weight="bold" text-anchor="middle">🏡 İSKÂN DIŞI BAĞ EVİ (m.63 &amp; m.64)</text>
          <text x="563" y="68" fill="#fbbf24" font-size="10.5" font-weight="bold">• Ruhsatlı Bağ Evi Üst Sınırı (m.63):</text>
          <text x="570" y="84" fill="#e2e8f0" font-size="9.5">Emsal %5, Toplam Max 250 m², 2 Kat (6,50m)</text>
          <text x="563" y="108" fill="#34d399" font-size="10.5" font-weight="bold">• RUHSATSIZ Bağ Evi İstisnası (m.64):</text>
          <text x="570" y="124" fill="#e2e8f0" font-size="9.5">Parselde 1 adet, Taban ≤75 m², Toplam ≤150 m²</text>
          <text x="570" y="140" fill="#cbd5e1" font-size="9">(Tarım İl Md. görüşü ve idare izniyle ruhsatsız)</text>
          <text x="677" y="176" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">⚖️ Plansız Alanlar m.63-64 Aç ➔</text>
        </g>
      </svg>
    `
  }
];

function createDiagramCardElement(d) {
  const wrapper = document.createElement('div');
  wrapper.className = 'visual-diagram-box';
  wrapper.id = d.id;
  wrapper.style.cssText = 'background:#ffffff; border:2px solid #cbd5e1; border-left:5px solid #0284c7; border-radius:10px; padding:14px 16px; margin:16px 0; box-shadow:0 3px 10px rgba(15,23,42,0.05);';
  wrapper.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
      <span style="font-size:0.72rem; font-weight:800; color:#0369a1; background:#e0f2fe; padding:2px 8px; border-radius:5px;">${d.badge}</span>
      <button onclick="openSemaGalleryModal()" style="background:#fef3c7; color:#b45309; border:1px solid #fcd34d; padding:3px 9px; border-radius:5px; font-size:0.72rem; font-weight:700; cursor:pointer;">📐 Tüm Şemaları Gör (14)</button>
    </div>
    <h3 style="margin:4px 0 6px 0; font-size:0.98rem; color:#0f172a;">${d.title}</h3>
    <p style="margin:0 0 10px 0; font-size:0.82rem; color:#475569;">${d.desc}</p>
    ${d.svgHtml}
  `;
  return wrapper;
}

function injectVisualDiagrams(activeCilt) {
  VISUAL_DIAGRAMS_DB.filter(d => d.cilt === String(activeCilt)).forEach(d => {
    if (document.getElementById(d.id)) return;
    const card = createDiagramCardElement(d);

    // Eğer 4.1 veya 4.2 gibi spesifik bir alt başlık eşleşmesi varsa doğrudan o başlığın altına yerleştir
    if (d.headingMatch) {
      const allHeadings = document.querySelectorAll('.main-content h2, .main-content h3');
      for (const h of allHeadings) {
        if ((h.textContent || '').includes(d.headingMatch)) {
          const nextEl = h.nextElementSibling;
          if (nextEl && nextEl.tagName === 'P') {
            nextEl.parentNode.insertBefore(card, nextEl.nextSibling);
          } else {
            h.parentNode.insertBefore(card, h.nextSibling);
          }
          return;
        }
      }
    }

    const selectors = d.targetSelector.split(',').map(s => s.trim());
    let targetEl = null;
    for (const sel of selectors) {
      targetEl = document.querySelector(sel);
      if (targetEl) break;
    }
    if (targetEl) {
      const firstHeading = targetEl.querySelector('h2, h3');
      if (firstHeading && firstHeading.nextSibling) {
        firstHeading.parentNode.insertBefore(card, firstHeading.nextSibling);
      } else {
        targetEl.appendChild(card);
      }
    }
  });

  if (!document.getElementById('semaGalleryModal')) {
    const modal = document.createElement('div');
    modal.id = 'semaGalleryModal';
    modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.76); z-index:3900; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(3px);';
    modal.onclick = (e) => { if (e.target === modal) closeSemaGalleryModal(); };
    modal.innerHTML = `
      <div style="background:#f8fafc; max-width:960px; width:100%; max-height:88vh; border-radius:12px; border:1px solid #cbd5e1; box-shadow:0 20px 50px rgba(0,0,0,0.45); display:flex; flex-direction:column; overflow:hidden;">
        <div style="background:#0f172a; color:#ffffff; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #fbbf24;">
          <strong style="font-size:1.02rem; color:#fbbf24;">📐 Kentsel Dönüşüm ve İmar Mevzuatı — İnteraktif Teknik Şema ve Vaka Galerisi (14 Şema)</strong>
          <button onclick="closeSemaGalleryModal()" style="background:#dc2626; color:#fff; border:none; padding:6px 12px; border-radius:6px; font-weight:700; cursor:pointer; font-size:0.8rem;">✕ Kapat</button>
        </div>
        <div style="padding:16px 20px; overflow-y:auto; flex:1;" id="semaGalleryBody"></div>
      </div>
    `;
    document.body.appendChild(modal);
    const bodyEl = document.getElementById('semaGalleryBody');
    VISUAL_DIAGRAMS_DB.forEach(d => {
      bodyEl.appendChild(createDiagramCardElement(d));
    });
  }
}

function openSemaGalleryModal() {
  const m = document.getElementById('semaGalleryModal');
  if (m) m.style.display = 'flex';
}

function closeSemaGalleryModal() {
  const m = document.getElementById('semaGalleryModal');
  if (m) m.style.display = 'none';
}
// 16. A'DAN Z'YE KENTSEL DÖNÜŞÜM, PLAN TADİLATI/DAP (0,80->1,20), TOPLANTI VE DANIŞMANLIK SÖZLEŞMELERİ KILAVUZ MOTORU
const AZ_STAGES_DATA = [
  {
    no: 'AŞAMA 0',
    color: '#7c3aed',
    bg: '#f5f3ff',
    title: 'İhtiyari Ön Strateji: İmar Planı Tadilatı (%100 Oybirliği), Emsal/TAKS Artışı ve Değer Artış Payı (DAP) Yönetimi',
    timing: '⏳ Riskli Yapı (ARAAD) Başvurusundan ÖNCE (6–12 Ay)',
    prepDocs: '• <strong>Malikler (%100 Oybirliği):</strong> Noter Onaylı Plan Tadilatı Muvafakatnamesi / Vekaletnamesi<br>• <strong>Şehir Plancısı:</strong> 1/1000 Uygulama İmar Planı Değişikliği Teklif Dosyası ve Plan Açıklama Raporu<br>• <strong>Müteahhit:</strong> Ek-Uzman-3 (Plan Tadilatı ve %90 DAP Bedelini Üstlenme Taahhütlü Niyet Mektubu)',
    applyTo: '🏛️ <strong>İlçe Belediyesi İmar ve Şehircilik Md.</strong> (İlçe Meclis Kararı İçin) ➔ <strong>Antalya Büyükşehir Belediyesi</strong> (Büyükşehir Meclis Onayı ve 30 Gün İmar Askı İlanı İçin)',
    receivedDocs: '📥 <strong>1)</strong> İlçe ve Büyükşehir Belediye Meclisi Onay Kararları ve 30 Günlük Askı Kesinleşme Tutanağı,<br>📥 <strong>2)</strong> Yeni İmar Durum Belgesi (Artırılmış TAKS / Yeni Emsal / İBT Fonksiyonlu İmar Çapı),<br>📥 <strong>3)</strong> SPK Değerleme Raporu ve Kıymet Takdir Komisyonu DAP Tahakkuk / Muafiyet Belgesi.',
    what: '<strong>1) Tek Parselde:</strong> Emsal sabit kalarak TAKS artırımı (örn. Vaka 4.1 Muratpaşa 1291/8\'de TAKS 0,50), çekme düzeltmesi veya İBT/Ticaret fonksiyon tadilatı yapılabilir.<br><strong>2) Ada Bazında (≥1.000 m²) veya Riskli Yapıda Emsal Artışı (Örn: 0,80 ➔ 1,20):</strong> 22.11.2025 DAP Yönetmeliği m.6–7 uyarınca riskli yapı parsellerinde <strong>ilk %20 emsal artışı (0,80 ➔ 0,96) DAP\'tan muaftır!</strong> %20\'yi aşan kısım (0,96 ➔ 1,20 farkı) için oluşan değer artışının %90\'ı DAP olarak ödenir.<br><strong>3) Antalya Plan Notu Teşviki:</strong> Kepez\'de ada bazında +%10 emsal ve ≥2.000 m² tevhitte Max 7 Kat teşviki DAP\'sız uygulanır.',
    warn: '🚨 ZAMANLAMA VE DAP KURALI (3194 Ek Madde 8 &amp; 22.11.2025 RG: 33085): Plan tadilatı malik talebiyle yapılacaksa %100 OYBİRLİĞİ şarttır. Plan tadilatı kesinleşmeden önce Riskli Yapı (ARAAD) başvurusu yapılırsa, 90 günde bina yıkılır ancak meclis/askı süreci (6–12 ay) bitmediği için yeni ruhsat alınamaz ve kira yardımı erir! DAP tamamen ödenmeden tapuda satış yapılamaz ve Yapı Ruhsatı düzenlenemez (Peşin ödemede %10 indirim veya 4 taksit vardır; Ek-Uzman-3 ile müteahhide ödetilir).',
    lawKey: 'imark-ek8-dap'
  },
  {
    no: 'AŞAMA 1',
    color: '#0284c7',
    bg: '#f0f9ff',
    title: 'Ön Hazırlık, İmar/Tapu Check-Up ve 1. Malik Tanışma & Yetki Toplantısı',
    timing: '⏱️ Süre: 3 – 7 Gün | Çoğunluk Aranmaz',
    prepDocs: '• <strong>Malik / Bina Yönetimi:</strong> Ek-3A (Tapu Kaydı ve Belediye Arşiv Projesi Başvuru Dilekçesi)<br>• <strong>Kentsel Dönüşüm Uzmanı &amp; Malikler:</strong> Ek-Uzman-1 (Malik Temsil, Koordinasyon ve Teklif Toplama Yetki Belgesi)',
    applyTo: '🏛️ <strong>Tapu Müdürlüğü</strong> (veya WebTapu Sistemi) &amp; <strong>İlçe Belediyesi İmar ve Şehircilik Md. / Arşiv Birimi</strong>',
    receivedDocs: '📥 <strong>1)</strong> Takyidatlı Güncel Tapu Kaydı ve Tüm Hissedarlar/Paydaşlar Listesi,<br>📥 <strong>2)</strong> Resmi İmar Durum Belgesi (İmar Çapı - TAKS/KAKS/Kat/Yol Bilgisi),<br>📥 <strong>3)</strong> Mevcut Binanın Onaylı Mimari ve Statik Arşiv Projesi (1,5 Kat Harç Muafiyeti Hesabı İçin).',
    what: 'Belediye ve tapudan alınan resmi belgelerle Kentsel Dönüşüm Uzmanı binanın yeni imar haklarını (1,70 çıkma katsayısı dahil toplam inşaat alanını ve daire dağılımını) hesaplar. Maliklerle 1. Tanışma Toplantısı yapılarak tapu devri içermeyen Ek-Uzman-1 Koordinasyon Yetki Belgesi imzalanır.',
    warn: '⚠️ DİKKAT: 65 yaş üstü malikler, veraset (intikal) işlemi yapılmamış vefat eden malikler ve parseldeki ruhsatsız/kaçak yapılar (PAİY m.55/12) bu aşamada tapu ve arşiv kayıtlarından tespit edilmelidir.',
    lawKey: 'paiy-m4'
  },
  {
    no: 'AŞAMA 2',
    color: '#059669',
    bg: '#ecfdf5',
    title: 'Müteahhit Adaylarıyla Görüşme, Yer Gösterme Sözleşmesi ve Teklif (Niyet Mektubu) Toplama',
    timing: '⏱️ Süre: 10 – 20 Gün | En Az 3–4 Teklif',
    prepDocs: '• <strong>Kentsel Dönüşüm Uzmanı:</strong> Ek-Uzman-2 (Kat Karşılığı Proje Sunum, Yer Gösterme, Gizlilik ve Münhasırlık Sözleşmesi - %4+KDV) veya Ek-3K<br>• <strong>Teklif Veren Müteahhit Firmalar:</strong> Ek-Uzman-3 (Resmi Kat Karşılığı Teklif ve Niyet Mektubu)',
    applyTo: '🏗️ <strong>YAMBİS Yetki Belgesine Sahip (H–A Grubu) Müteahhit Firmalar</strong> ➔ <strong>2. Malikler Kurulu Kısa Liste Toplantısı</strong>',
    receivedDocs: '📥 <strong>1)</strong> Müteahhit Yetkilisince Kaşeli ve İmzalı Ek-Uzman-2 Yer Gösterme ve Gizlilik Sözleşmesi,<br>📥 <strong>2)</strong> En az 3–4 Müteahhitten İmzalı Ek-Uzman-3 Resmi Niyet Mektubu, YAMBİS Yetki Belgesi ve İmza Sirküleri,<br>📥 <strong>3)</strong> Seçilen Müteahhidin Hazırladığı Avan Proje ve Bağımsız Bölüm Paylaşım Taslağı.',
    what: 'Uzman, ada/parsel bilgisini ve imar fizibilitesini müteahhit adaylarına vermeden ÖNCE Ek-Uzman-2 sözleşmesini imzalatır. Toplanan Ek-Uzman-3 Niyet Mektupları 2. Malik Toplantısında maliklere yan yana kıyaslamalı tablo olarak sunulur ve 1 asil + 1 yedek müteahhit belirlenir.',
    warn: '🛡️ HUKUKİ GÜVENCE (TBK m.520 &amp; Yönetmelik m.20): Ada/parsel numarası ve malik iletişim bilgileri, müteahhide Ek-Uzman-2 imzalatılmadan kesinlikle paylaşılmamalıdır! Ayrıca müteahhidin YAMBİS yetki sınıfı (H–A) toplam inşaat alanına (m²) yetiyor mu kontrol edilmelidir (Geçici grup kat karşılığı yapamaz!).',
    lawKey: 'yergosterme-ek3k'
  },
  {
    no: 'AŞAMA 3',
    color: '#d97706',
    bg: '#fffbeb',
    title: 'Riskli Yapı Tespiti Başvurusu (ARAAD) ve Karot Numunesi Alımı (m.6–7)',
    timing: '⏱️ ARAAD Kaydı: 2 Ay / 6 Ay Silme Sınırı | İnceleme: 10 İş Günü',
    prepDocs: '• <strong>Tek Bir Malik (veya Kanuni Temsilcisi):</strong> e-Devlet / ARAAD Sistem Başvurusu + Ek-3B (Lisanslı Kuruluşa Başvuru Dilekçesi) + Tapu ve Kimlik Fotokopisi',
    applyTo: '🏢 <strong>Bakanlıkça Lisanslandırılmış Kuruluş</strong> (Karot ve Rapor Hazırlığı İçin) ➔ 🏛️ <strong>Kentsel Dönüşüm Müdürlüğü / Yetkili Belediye</strong> (Rapor İnceleme ve Onayı İçin)',
    receivedDocs: '📥 <strong>1)</strong> ARAAD Yapı Kimlik Numarası ve Lisanslı Kuruluş Hizmet Sözleşmesi,<br>📥 <strong>2)</strong> Lisanslı Kuruluşça Hazırlanan <strong>Riskli Yapı Tespit Raporu</strong>,<br>📥 <strong>3)</strong> İdarenin (Müdürlük/Belediye) 10 İş Günü İçinde Verdiği <strong>Rapor Onay ve Tapu Şerh Bildirim Yazısı</strong>.',
    what: 'Riskli yapı tespiti için çoğunluk aranmaz; tek bir malikin başvurusu yeterlidir. Lisanslı kuruluş (Ek-1 belgeli) binadan karot alır, donatı röntgeni çeker ve Ek-2 teknik esaslarına göre hazırladığı raporu ARAAD sistemine yükler. İdare raporu 10 iş günü içinde inceler.',
    warn: '⚠️ İSTİSNAİ DURUMLAR &amp; KRİTİK KURALLAR (m.7): 1) Binada karot alınmasını engelleyen / kapıyı açmayan malik çıkarsa, İdarece Ek-3C dilekçesi ile Mülki Amirlikten yazılı izin alınarak kolluk kuvvetiyle kapalı kapı açtırılır (m.7/2-c). 2) İnşaat halindeki ikamet edilmeyen yapılara ve metruk binalara risk raporu düzenlenemez! 3) Kat irtifakı olmayan arsa paylı tapularda başvuruyu yapının fiili sahibi yapar (m.7/2-a).',
    lawKey: 'yon-m7'
  },
  {
    no: 'AŞAMA 4',
    color: '#dc2626',
    bg: '#fef2f2',
    title: 'Tapu Şerhi, Ek-6 Bina/Muhtarlık Askı İlanı (15 Gün) ve Teknik Heyet İtiraz Süreci (m.7–10)',
    timing: '⏱️ 10 İş Günü Tapu | 15 Gün Muhtarlık Askı | +15 Gün İtiraz | +30 Gün İdari Dava',
    prepDocs: '• <strong>İdare / Belediye &amp; Muhtarlık (Resen):</strong> Ek-6 (Riskli Yapı Tespiti Bina Askı ve Muhtarlık İlan Tutanağı)<br>• <strong>İtiraz Eden Malik Varsa (İhtiyari):</strong> Ek-3D (15 Gün İçinde Riskli Yapı Raporuna İtiraz Dilekçesi)',
    applyTo: '📒 <strong>Tapu Müdürlüğü</strong> (Şerh İçin) &amp; <strong>Mahalle Muhtarlığı</strong> (15 Gün Askı İlanı İçin) | <em>(İtiraz varsa ➔ Kentsel Dönüşüm Müdürlüğü 7 Üyeli Teknik Heyeti)</em>',
    receivedDocs: '📥 <strong>1)</strong> Tapu Kaydına İşlenen <strong>"Riskli Yapı Belirtmesi"</strong> ve e-Devlet Bildirimi,<br>📥 <strong>2)</strong> Muhtarlıkça Onaylı <strong>Ek-6 Askı İndirme / Tebliğ Kesinleşme Tutanağı</strong> (15. Günün Sonu),<br>📥 <strong>3)</strong> (İtiraz edilmişse) 7 Üyeli <strong>Teknik Heyet Nihai Kararı</strong> ve İdarenin <strong>Riskli Yapı Kesinleşme Yazısı</strong>.',
    what: 'Onaylanan rapor en geç 10 iş gününde Tapuya bildirilir. Ek-6 tutanağı bina kapısına asılır ve Muhtarlıkta 15 gün ilan edilir. Muhtarlık ilanının SON GÜNÜ (15. gün) tüm maliklere resmi tebliğ sayılır. Tebliğden itibaren 15 gün içinde itiraz edilmezse (veya itiraz Teknik Heyetçe reddedilirse) riskli yapı kesinleşir.',
    warn: '⚖️ TEK İNCELEME KURALI (m.10/6): 7 üyeli Teknik Heyet (4 üniversite + 3 Bakanlık üyesi) bir malikin Ek-3D itirazı üzerine raporu tüm unsurlarıyla inceler. Teknik heyetçe karara bağlanan rapora karşı başka bir malikçe yapılan sonraki itirazlar üzerine yeniden inceleme yapılmaz!',
    lawKey: 'yon-m9-10'
  },
  {
    no: 'AŞAMA 5',
    color: '#b91c1c',
    bg: '#fef2f2',
    title: 'Tahliye, Yıkım Süresi (En Çok 90 Gün), 6 İş Gününde Yıkım Ruhsatı veya Güçlendirme (m.8)',
    timing: '⏱️ 15 Gün Askı (Ek-7/A) | En Çok 90 Gün Tahliye/Yıkım | 6 İş Günü Yıkım Ruhsatı',
    prepDocs: '• <strong>İdare / Belediye (Resen):</strong> Ek-7/A (Riskli Yapı Tahliye ve Yıktırma Askı Tutanağı) <em>[Riskli Alan ise Ek-7/B]</em><br>• <strong>Malik Temsilcisi / Yıkım Müteahhidi (Y1–Y3):</strong> Ek-3E (Abonelik İlişik Kesme ve Yıkım Ruhsatı Başvuru Dilekçesi)',
    applyTo: '🏛️ <strong>İlgili İlçe Belediyesi İmar Md.</strong> (Yıkım Ruhsatı İçin) &amp; <strong>Elektrik / Su / Doğalgaz İdareleri</strong> (Abonelik Kesimi İçin) &amp; <strong>Tapu Müdürlüğü</strong> (m.8/9 Yıkım Sonrası Belirtme İçin)',
    receivedDocs: '📥 <strong>1)</strong> Elektrik, Su ve Doğalgaz Kurumlarından Alınan <strong>"Abonelik İlişik Kesme / Borcu Yoktur Yazıları"</strong>,<br>📥 <strong>2)</strong> Belediyeden Alınan <strong>Yıkım Ruhsatı</strong> (6 İş Günü İçinde) ve Yıkım Sonrası <strong>Yanan ve Yıkılan Yapılar Formu</strong>,<br>📥 <strong>3)</strong> Tapu Kütüğüne İşlenen <strong>"6306 Sayılı Kanun Kapsamında Olduğuna Dair Belirtme"</strong> (m.8/9).',
    what: 'Risk tespiti kesinleşince Ek-7/A tutanağı muhtarlıkta 15 gün ilan edilir ve tebliğden itibaren tahliye/yıkım için tek seferde EN ÇOK 90 GÜN süre verilir. Bina boşaltılıp abonelikler kesildiğinde diğer maliklerin muvafakati aranmaksızın 6 İŞ GÜNÜ içinde yıkım ruhsatı verilir.',
    warn: '🚨 YAPTIRIM &amp; GÜÇLENDİRME: 1) 90 günde boşaltılmazsa mülki amir ve kolluk kuvvetiyle zorla tahliye/yıkım yapılır, masrafı %10 fazlasıyla (6183 s.K.) maliklerden tahsil edilir. 2) Bina yüksekliği >21,50 m ise yıkımda Statik Fenni Mesul şarttır! 3) Yıkım yerine güçlendirme isteniyorsa 90 gün içinde KMK m.19/2 (4/5 = %80 çoğunluk) kararı, projesi ve ruhsatı alınmalıdır.',
    lawKey: 'yon-m8'
  },
  {
    no: 'AŞAMA 6',
    color: '#9333ea',
    bg: '#faf5ff',
    title: 'Ek-12 İle Resmi Toplantı Çağrısı (15 Gün İlan) ve >%50 Salt Çoğunluk Kararı (m.15/2)',
    timing: '⏱️ Toplantı Öncesi 15 Gün Askı İlanı (Ek-12) | Karar Oranı: >%50 (Salt Çoğunluk)',
    prepDocs: '• <strong>Çağrı Yapan Malik / Uzman:</strong> Ek-12 (Malikler Toplantı Çağrısı İlan Formu - 04.02.2026)<br>• <strong>Toplantıya Katılan Malikler:</strong> Ek-3F (>%50 Salt Çoğunluk Toplantı ve Karar Tutanağı)',
    applyTo: '📌 <strong>Mahalle Muhtarlığı veya Yıkılmamış Bina Kapısı/Panosu</strong> (15 Gün Askı İlanı İçin) veya <strong>Noterlik</strong> ➔ <strong>3. Malikler Kurulu Toplantısı</strong>',
    receivedDocs: '📥 <strong>1)</strong> Muhtarlık Mühürlü ve İmzalı <strong>Ek-12 Toplantı Çağrısı Askı İlan ve İndirme Tutanağı</strong> (15 Günlük Süre Kanıtı),<br>📥 <strong>2)</strong> Hisseleri Oranında En Az <strong>&gt;%50 (%50,01+) Malik İmzalı Ek-3F Karar Tutanağı</strong> ve Onaylı Paylaşım Cetveli.',
    what: 'Binanın yıkılmış olması şartı aranmaksızın; müteahhit seçimi, kat karşılığı sözleşme, paylaşım cetveli ve tevhit kararları için Ek-12 formu muhtarlıkta veya yıkılmamış bina kapısında 15 gün süreyle ilan edilerek (veya noterle) tüm malikler toplantıya çağrılır. Hisseleri oranında paydaşların SALT ÇOĞUNLUĞU (>%50) ile karar alınır.',
    warn: '🚨 USUL ŞARTI (04.02.2026 RG-33158): Ek-12 toplantı çağrısı usulüne uygun (15 gün askı veya noter) yapılıp tutanak altına alınmazsa, ileride karara katılmayanların arsa payı satışı (m.15/A) reddedilir! İki riskli parsel tevhidinde her parselde ayrı ayrı >%50, boş parsel tevhidinde ise boş parselde %100 oybirliği şarttır (m.15/8).',
    lawKey: 'yon-m15-1-2'
  },
  {
    no: 'AŞAMA 7',
    color: '#2563eb',
    bg: '#eff6ff',
    title: 'Noter Kat Karşılığı Sözleşmesi, Sınırlı Vekaletname ve Katılmayanlara 15 Günlük Teklif (Ek-8)',
    timing: '⏱️ e-Tebligat (5. Gün) / Muhtarlık (15. Gün) Tebliğ + 15 Gün Teklif Kabul Süresi',
    prepDocs: '• <strong>&gt;%50 Anlaşan Malikler &amp; Müteahhit:</strong> Noter Kat Karşılığı İnşaat Sözleşmesi + Ek-3L (Sınırlı İnşaat Vekaletnamesi)<br>• <strong>Katılmayan Maliklere Bildirim İçin:</strong> Ek-8 (Karar ve Teklif Bildirim Formu) + Ek-3G (Noter İhtarname Metni) <em>[Riskli Alan ise Ek-10]</em>',
    applyTo: '🏛️ <strong>Noterlik</strong> (Sözleşme, Vekaletname ve İhtarname İçin) &amp; <strong>PTT e-Tebligat / Mahalle Muhtarlığı</strong> (Ek-8 15 Gün Askı İlanı İçin)',
    receivedDocs: '📥 <strong>1)</strong> Noter Düzenleme Şeklinde <strong>Kat Karşılığı İnşaat Sözleşmesi</strong> ve <strong>Ek-3L Sınırlı Vekaletname</strong>,<br>📥 <strong>2)</strong> Katılmayan Maliklere Yapılan <strong>Noter Tebliğ Şerhi / e-Tebligat Kaydı veya Muhtarlık Onaylı Ek-8 15 Günlük Askı Tutanağı</strong>.',
    what: '>%50 çoğunluk malikleri Noterde sözleşmeyi ve Ek-3L sınırlı vekaletnameyi imzalar. Karara katılmayan maliklere sözleşme teklifi noterle, e-tebligatla veya Ek-8 formuyla muhtarlıkta 15 gün ilan edilerek bildirilir ve kabul etmeleri için tebliğden itibaren 15 gün süre verilir.',
    warn: '🛡️ SÖZLEŞME &amp; VEKALET GÜVENLİĞİ: 1) 65 yaş üstü maliklerden imza günü tarihli devlet hastanesi ehliyet (akıl sağlığı) raporu alınmalıdır. 2) Müteahhide verilen vekaletnameden (Ek-3L) "ahzu kabz, dilediği bedelle satış/ferağ, sulh/ibra, itirazdan feragat" ibareleri kesinlikle çıkarılmalıdır (TBK m.504).',
    lawKey: 'vekalet-tbk504'
  },
  {
    no: 'AŞAMA 8',
    color: '#ea580c',
    bg: '#fff7ed',
    title: 'SPK Değerleme ve Katılmayan Hisselerin Açık Artırma İle Satışı (m.15/4 & m.15/A)',
    timing: '⏱️ 15 Gün Satış İlanı (Ek-9 / Ek-13) | İhale Sonrası 7 Gün Bedel Yatırma Süresi',
    prepDocs: '• <strong>&gt;%50 Anlaşan Malikler / Vekili:</strong> Ek-3H (Pay Satışı Başvuru Dilekçesi) + SPK Lisanslı Değerleme Raporu<br>• <strong>Satış Komisyonu / Muhtarlık:</strong> Ek-9 (İlk Satış İlan Tutanağı) ve Ek-13 (3. Şahıslara Satış İlan Formu - %10 Teminatlı) <em>[Alan ise Ek-11]</em>',
    applyTo: '🏛️ <strong>Kentsel Dönüşüm Müdürlüğü</strong> (veya Yetki Devri Yapılan Belediye Satış Komisyonu) ➔ <strong>Tapu Müdürlüğü</strong> (Resen Tescil İçin)',
    receivedDocs: '📥 <strong>1)</strong> Belediyeye Yapı Ruhsatı Başvurusu İçin Zorunlu <strong>"Pay Satışı Başvuru Kayıt Belgesi"</strong> (m.15/4),<br>📥 <strong>2)</strong> Satış Komisyonu <strong>Açık Artırma İhale Kararı</strong> ve Banka Bloke Dekontu,<br>📥 <strong>3)</strong> Satılan Payların Alıcı Adına Tescil Edildiğini Gösteren <strong>Yeni Tapu Senedi</strong>.',
    what: '15 günlük teklif süresinde anlaşmaya katılmayan maliklerin payları için SPK değerleme raporu alınarak Ek-3H ile Müdürlüğe satış başvurusu yapılır. İlk satış (Ek-9) yalnız anlaşan paydaşlar arasında yapılır; alıcı çıkmazsa sonraki satışlar Ek-13 ile 15 gün ilan edilir ve anlaşmaya uymayı kabul edip rayiç değerin %10\'u nakit teminat yatıran 3. şahıslara satılır.',
    warn: '🚨 04.02.2026 YAPI RUHSATI ÖN ŞARTI (m.15/4): Belediyeye Yapı Ruhsatı başvurusu yapılmadan ÖNCE, karara katılmayan maliklere Ek-8 teklifinin tebliğ edilmiş olması VE bu payların satışı için Müdürlüğe/İdareye müracaat edilmiş olması ZORUNLUDUR! (Satış başvurusu yapılmadan yapı ruhsatı düzenlenemez).',
    lawKey: 'yon-m15-3-4-a'
  },
  {
    no: 'AŞAMA 9',
    color: '#0d9488',
    bg: '#f0fdfa',
    title: '%6 Teminat, 1,5 Kat Harç Muafiyeti, Kat İrtifakı, Yapı Ruhsatı ve Kira/Kredi Başvurusu',
    timing: '⏱️ Kira Yardımı Başvurusu: Tahliyeden İtibaren 1 Yıl (18/48 Ay Ödeme) | Kredi: 3 Yıl | Harç İadesi: 5 Yıl',
    prepDocs: '• <strong>Müteahhit Firma:</strong> %6 Kesin Teminat Mektubu (m.13/9) + Mimari/Statik/Mekanik/Elektrik Projeler ve Yapı Ruhsatı Başvurusu<br>• <strong>Malikler / Kiracılar:</strong> <span class="yon-ek-chip" onclick="openYonEk(\'Ek-3I\', event)">📋 Ek-3I (Kira Yardımı Dilekçesi)</span> ve Ek-3J (Vergi Dairesi Fazla Harç İadesi Dilekçesi)',
    applyTo: '🏛️ <strong>Belediye İmar Md.</strong> (Yapı Ruhsatı İçin) &amp; <strong>Tapu Md.</strong> (Kat İrtifakı İçin) &amp; <strong>Kentsel Dönüşüm Md. / e-Devlet</strong> (Kira/Kredi İçin) &amp; <strong>Vergi Dairesi</strong>',
    receivedDocs: '📥 <strong>1)</strong> 1,5 Kat Harç Muafiyetli <strong>Onaylı Yapı Ruhsatı</strong> (İnşaat İzni),<br>📥 <strong>2)</strong> Maliklerin İmzası Aranmadan Sözleşmeye Göre Kurulan <strong>Kat İrtifakı Tapuları</strong> (m.15/12),<br>📥 <strong>3)</strong> <strong>18 Aylık Kira Yardımı Onayı</strong> (veya Faiz Destekli Kredi Onayı).',
    what: 'Müteahhit yapı yaklaşık maliyetinin %6\'sı oranındaki teminatı (m.13/9) İdareye sunar. Mevcut eski bina alanının 1,5 katına kadar belediye harç muafiyeti (m.16/10) uygulanarak Yapı Ruhsatı alınır. Mimari proje ve yönetim planında malik imzası aranmadan (m.15/12) Kat İrtifakı kurulur.',
    warn: '💰 MALİ HAKLAR: 1) Kira yardımı (18 ay; kiracıya 2 aylık, kapıcı/intifa sahibine 5 aylık defaten) için tahliye/yıkımdan itibaren EN GEÇ 1 YIL içinde <span class="yon-ek-chip" onclick="openYonEk(\'Ek-3I\', event)">📋 Ek-3I</span> ile başvurulmalıdır. 2) Boş parselle tevhitte tapu harç muafiyeti riskli parsel alanı oranında uygulanır (m.16/11). 3) Haksız alınan harçlar 5 yıl içinde Ek-3J ile Vergi Dairesinden iade alınır.',
    lawKey: 'yon-m16'
  },
  {
    no: 'AŞAMA 10',
    color: '#1e293b',
    bg: '#f8fafc',
    title: 'İnşaat Denetimi, %10 Altı Kademeli Satış, İdari Fesih Güvencesi ve İskân (Kat Mülkiyeti)',
    timing: '⏱️ Kademeli Satış: İlerleme − %10 | İdari Fesih: 1 Yıl Başlamama / 6 Ay Durma + 30 Gün İhtar',
    prepDocs: '• <strong>Müteahhit &amp; Yapı Denetim:</strong> Seviye Tespit Raporu (%10 Altı Satış İzni İçin) ve İş Bitirme / İskân Başvurusu<br>• <strong>Malikler (Sorun Halinde):</strong> Sözleşmenin İdari Feshi Başvurusu (m.13/11) veya Kısmi İskân Dilekçesi (İmar K. m.28/10)',
    applyTo: '🏢 <strong>Belediye Yapı Kontrol / İskân Birimi</strong> &amp; <strong>Tapu Müdürlüğü</strong> (Kademeli Satış ve Kat Mülkiyeti İçin) | <em>(İdari Fesih ise ➔ Kentsel Dönüşüm Md.)</em>',
    receivedDocs: '📥 <strong>1)</strong> İdarenin Tapu Müdürlüğüne Yazdığı <strong>"%10 Altı Kademeli Satış İzin Yazısı"</strong> (m.13/10),<br>📥 <strong>2)</strong> İnşaat Bitiminde Alınan <strong>Yapı Kullanma İzin Belgesi (İskân)</strong>,<br>📥 <strong>3)</strong> Her Bağımsız Bölüm İçin Düzenlenen <strong>Kat Mülkiyeti Tapu Senetleri</strong> ve Müteahhidin %6 Teminat İadesi.',
    what: 'Müteahhit kendi payına düşen daireleri İdare yazısı olmadan satamaz; İdare yalnız inşaat tamamlanma oranının %10 altındaki oranda satışa izin verir (m.13/10). İnşaat tamamlanınca Yapı Kullanma İzin Belgesi (İskân) alınarak Kat Mülkiyeti tapuları dağıtılır.',
    warn: '🛡️ MALİK SON AŞAMA KALKANLARI: 1) Müteahhit 1 yıl işe başlamaz veya 6 ay işi durdurursa >%50 kararla Müdürlüğe başvurulur; 30 gün ihtar sonunda sözleşme mahkemesiz RESEN FESHEDİLİR ve ödenen kiralar geri istenemez (m.13/11). 2) Bina bitmiş ancak müteahhit imzadan kaçınıyorsa imzası olmadan iskân verilir (PAİY m.64/12). 3) Müteahhidin SGK/vergi borcu varsa arsa sahiplerinin dairelerine KISMİ İSKÂN verilir (İmar K. m.28/10).',
    lawKey: 'yon-m13'
  }
];

function populateAllEkSelectDropdowns() {
  const shortLabels = {
    'Ek-Uzman-1': 'Ek-Uzman-1: Malik Temsil & Danışmanlık Yetki Belgesi',
    'Ek-Uzman-2': 'Ek-Uzman-2: Yer Gösterme & Gizlilik Sözleşmesi (%4+KDV)',
    'Ek-Uzman-3': 'Ek-Uzman-3: Müteahhit Teklif & DAP Niyet Mektubu',
    'Ek-3A': 'Ek-3A: Tapu ve Belediye Arşiv Başvuru Dilekçesi',
    'Ek-3B': 'Ek-3B: Lisanslı Kuruluş (ARAAD Karot) Başvurusu',
    'Ek-3C': 'Ek-3C: Kapalı Kapı Mülki Amir İzin Dilekçesi (m.7/2-c)',
    'Ek-3D': 'Ek-3D: Riskli Yapı Raporuna İtiraz Dilekçesi (15 Gün)',
    'Ek-3E': 'Ek-3E: Abonelik Kesme & Yıkım Ruhsatı Dilekçesi',
    'Ek-3F': 'Ek-3F: >%50 Salt Çoğunluk Karar Tutanağı',
    'Ek-3G': 'Ek-3G: Katılmayanlara Noter Teklif İhtarnamesi',
    'Ek-3H': 'Ek-3H: Açık Artırma Pay Satışı Başvurusu (m.15/A)',
    'Ek-3I': 'Ek-3I: Kira ve Taşınma Yardımı Başvuru Dilekçesi',
    'Ek-3J': 'Ek-3J: Fazla Harç/Vergi İadesi Başvuru Dilekçesi',
    'Ek-3K': 'Ek-3K: Standart Kat Karşılığı Yer Gösterme Belgesi',
    'Ek-3L': 'Ek-3L: Noter Sınırlı İnşaat Vekaletnamesi (Güvenli)'
  };

  document.querySelectorAll('select').forEach(sel => {
    const hasEk1 = Array.from(sel.options).some(o => o.value === 'Ek-1' || (o.textContent || '').includes('Ek-1:'));
    if (hasEk1) {
      // Kutu genişliğini sabitle ve üst bardaki diğer select ile yan yana simetrik hizala
      sel.style.cssText = 'flex:1 1 190px; max-width:260px; min-width:160px; height:32px; padding:4px 8px; border-radius:6px; border:1px solid #059669; background:#ecfdf5; color:#065f46; font-weight:700; font-size:0.78rem; box-sizing:border-box; cursor:pointer;';
      if (sel.parentElement) {
        sel.parentElement.style.display = 'flex';
        sel.parentElement.style.flexWrap = 'wrap';
        sel.parentElement.style.alignItems = 'center';
        sel.parentElement.style.gap = '6px';
        const firstSel = sel.parentElement.querySelector('select');
        if (firstSel && firstSel !== sel) {
          firstSel.style.cssText = 'flex:1 1 190px; max-width:260px; min-width:160px; height:32px; padding:4px 8px; border-radius:6px; border:1px solid #cbd5e1; font-size:0.78rem; box-sizing:border-box; cursor:pointer;';
        }
      }
      if (sel.options[0]) {
        sel.options[0].textContent = '📋 Ek Form / Sözleşme Seç...';
      }
      if (!sel.querySelector('option[value="Ek-Uzman-1"]')) {
        const grpUzman = document.createElement('optgroup');
        grpUzman.label = '🛡️ Danışmanlık & Teklif Sözleşmeleri (Ek-Uzman-1..3)';
        ['Ek-Uzman-1', 'Ek-Uzman-2', 'Ek-Uzman-3'].forEach(k => {
          const opt = document.createElement('option');
          opt.value = k;
          opt.textContent = shortLabels[k];
          grpUzman.appendChild(opt);
        });
        sel.insertBefore(grpUzman, sel.options[1] || null);

        const grpDilekce = document.createElement('optgroup');
        grpDilekce.label = '📝 Uygulama Dilekçeleri & Vekalet (Ek-3A..3L)';
        ['Ek-3A','Ek-3B','Ek-3C','Ek-3D','Ek-3E','Ek-3F','Ek-3G','Ek-3H','Ek-3I','Ek-3J','Ek-3K','Ek-3L'].forEach(k => {
          const opt = document.createElement('option');
          opt.value = k;
          opt.textContent = shortLabels[k];
          grpDilekce.appendChild(opt);
        });
        sel.appendChild(grpDilekce);
      }
    }
  });
}

function enhanceGlobalSearchSensitivity() {
  if (typeof GLOBAL_SEARCH_INDEX !== 'undefined' && Array.isArray(GLOBAL_SEARCH_INDEX)) {
    if (!GLOBAL_SEARCH_INDEX.some(x => x.title && x.title.includes('Ek-Uzman-1'))) {
      GLOBAL_SEARCH_INDEX.push(
        { cilt: '4', title: '🧭 A\'dan Z\'ye Kentsel Dönüşüm Süreci, Plan Tadilatı (0,80->1,20 DAP) ve Toplantı Rehberi', url: 'javascript:openMasterGuideModal(1)', keywords: 'adan zye rehber aşama 0 plan tadilati dap değer artış payı 0.80 1.20 3194 ek madde 8 toplantı' },
        { cilt: '3', title: '🛡️ Ek-Uzman-1: Malik Temsil, Koordinasyon ve Danışmanlık Yetki Belgesi', url: 'javascript:openYonEk("Ek-Uzman-1")', keywords: 'ek-uzman-1 ek uzman 1 danışmanlık yetki belgesi malik temsil toplantı' },
        { cilt: '3', title: '🛡️ Ek-Uzman-2: Kat Karşılığı Proje Sunum, Yer Gösterme, Gizlilik ve Münhasırlık Sözleşmesi (%4+KDV)', url: 'javascript:openYonEk("Ek-Uzman-2")', keywords: 'ek-uzman-2 ek uzman 2 yer gösterme gizlilik münhasırlık %4 komisyon hizmet bedeli' },
        { cilt: '3', title: '🛡️ Ek-Uzman-3: Müteahhit Kat Karşılığı Teklif, Plan Tadilatı/DAP Üstlenme ve Niyet Mektubu (LOI)', url: 'javascript:openYonEk("Ek-Uzman-3")', keywords: 'ek-uzman-3 ek uzman 3 niyet mektubu teklif dap değer artış payı plan tadilatı' },
        { cilt: '1', title: '📐 14 İnteraktif Teknik Şema ve Vaka Galerisi (TAKS/KAKS, Tevhit, Çoklu Yapı, Asansör)', url: 'javascript:openSemaGalleryModal()', keywords: 'şema semalar çizim kroki kesit 1291 27594 senaryo a b c d' }
      );
      ['Ek-3A','Ek-3B','Ek-3C','Ek-3D','Ek-3E','Ek-3F','Ek-3G','Ek-3H','Ek-3I','Ek-3J','Ek-3K','Ek-3L'].forEach(k => {
        if (YON_EK_DB[k]) {
          GLOBAL_SEARCH_INDEX.push({
            cilt: '3',
            title: '📝 ' + YON_EK_DB[k].title,
            url: `javascript:openYonEk("${k}")`,
            keywords: `${k.toLowerCase()} ${k.replace('-',' ').toLowerCase()} dilekçe ${YON_EK_DB[k].title.toLowerCase()}`
          });
        }
      });
    }
  }

  // Türkçe karakter duyarsız (ı/i, ş/s, ğ/g, ü/u, ö/o, ç/c) ve çoklu kelime hassas arama iyileştirmesi
  const searchInput = document.getElementById('globalSearchInput');
  const resultsBox = document.getElementById('globalSearchResults');
  if (searchInput && resultsBox && !searchInput.dataset.enhancedTr) {
    searchInput.dataset.enhancedTr = '1';
    const normTR = (str) => (str || '').toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9\s.%]/g, ' ').replace(/\s+/g, ' ').trim();

    searchInput.addEventListener('input', function() {
      const q = normTR(this.value);
      if (q.length < 2) return;
      const tokens = q.split(' ').filter(Boolean);
      const matches = (GLOBAL_SEARCH_INDEX || []).filter(item => {
        const hay = normTR((item.title || '') + ' ' + (item.keywords || ''));
        return tokens.every(t => hay.includes(t));
      }).slice(0, 10);

      if (matches.length > 0) {
        resultsBox.style.display = 'block';
        resultsBox.innerHTML = matches.map(m => `
          <a href="${m.url}" class="search-result-item" style="display:block; padding:8px 10px; border-bottom:1px solid #334155; color:#f8fafc; text-decoration:none; font-size:0.78rem;">
            <span style="background:#0284c7; color:#fff; padding:1px 6px; border-radius:4px; font-size:0.68rem; font-weight:700; margin-right:6px;">CİLT ${m.cilt}</span>
            ${m.title}
          </a>
        `).join('');
      }
    });
  }
}

function enhanceSearchAndFormsWithUzmanTemplates() {
  populateAllEkSelectDropdowns();
  enhanceGlobalSearchSensitivity();

  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  if (activeCilt === '3') {
    const bolum8 = document.getElementById('bolum-8');
    if (bolum8 && !document.getElementById('cilt3UzmanTemplatesBlock')) {
      const box = document.createElement('div');
      box.id = 'cilt3UzmanTemplatesBlock';
      box.style.cssText = 'background:#ecfdf5; border:2px solid #059669; border-radius:10px; padding:16px; margin:16px 0;';
      box.innerHTML = `
        <span class="section-badge" style="background:#059669; color:#fff;">🛡️ DANIŞMANLIK YETKİ, YER GÖSTERME VE NİYET MEKTUBU SÖZLEŞMELERİ (EK-UZMAN-1 .. EK-UZMAN-3)</span>
        <h3 style="margin:6px 0 8px 0; color:#065f46;">Kentsel Dönüşüm Uzmanı Yetki, Gizlilik/Yer Gösterme (%4+KDV) ve Müteahhit Niyet Mektubu Şablonları</h3>
        <p style="font-size:0.84rem; color:#334155; margin-bottom:12px;">Aşağıdaki şablonları doğrudan kopyalayabilir veya yeşil rozetlerine tıklayarak sağ ikiz ekranda açabilirsiniz:</p>
        ${['Ek-Uzman-1', 'Ek-Uzman-2', 'Ek-Uzman-3'].map((code, i) => `
          <div style="background:#fff; border:1px solid #a7f3d0; border-radius:8px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <strong style="font-size:0.9rem; color:#0f172a;">${YON_EK_DB[code].title}</strong>
              <button class="btn-small" style="background:#059669;" onclick="copyTemplate('cilt3-uzman-box-${i}', this)">📋 Şablonu Kopyala</button>
            </div>
            <div class="template-box" id="cilt3-uzman-box-${i}" style="font-size:0.79rem;">${YON_EK_DB[code].formText}</div>
          </div>
        `).join('')}
      `;
      const firstH2 = bolum8.querySelector('h2');
      if (firstH2 && firstH2.nextSibling) {
        firstH2.parentNode.insertBefore(box, firstH2.nextSibling);
      } else {
        bolum8.appendChild(box);
      }
      linkifyYonEkInElement(box);
    }
  }
}

// 🎯 AÇAN SATIR ENTEGRASYONU: Tam Sayfa Rehberden veya Şemalar Galerisinden bir Ek veya Madde açıldığında
// sağ paneldeki turuncu "🎯 Açan Satır" butonuna basılırsa tam sayfa pencereyi kaldığı sekme ve kartta geri açar!
window._lastModalReturnState = null;

document.addEventListener('click', (e) => {
  const inMaster = e.target && e.target.closest && e.target.closest('#masterGuideModal');
  const inSema = e.target && e.target.closest && e.target.closest('#semaGalleryModal');
  if (inMaster) {
    const stageCard = e.target.closest('.az-stage-card');
    let activeTab = 1;
    if (document.getElementById('azTabContent2') && document.getElementById('azTabContent2').style.display !== 'none') activeTab = 2;
    if (document.getElementById('azTabContent3') && document.getElementById('azTabContent3').style.display !== 'none') activeTab = 3;
    window._lastModalReturnState = {
      modalType: 'master',
      tabNo: activeTab,
      cardId: stageCard ? stageCard.id : null
    };
  } else if (inSema) {
    const diagCard = e.target.closest('.visual-diagram-box');
    window._lastModalReturnState = {
      modalType: 'sema',
      cardId: diagCard ? diagCard.id : null
    };
  } else if (e.target && e.target.closest && e.target.closest('.main-content')) {
    window._lastModalReturnState = null;
  }
}, true);

const _origOpenYonEkRef = typeof openYonEk === 'function' ? openYonEk : null;
window.openYonEk = function(ekKey, ev) {
  const modal = document.getElementById('masterGuideModal');
  if (modal && modal.style.display === 'flex') closeMasterGuideModal();
  const sModal = document.getElementById('semaGalleryModal');
  if (sModal && sModal.style.display === 'flex') closeSemaGalleryModal();

  if (_origOpenYonEkRef) _origOpenYonEkRef(ekKey, ev);
  populateAllEkSelectDropdowns();
};

const _origOpenSplitLawRef = typeof openSplitLaw === 'function' ? openSplitLaw : null;
window.openSplitLaw = function(lawKey, triggerId, ev) {
  const modal = document.getElementById('masterGuideModal');
  if (modal && modal.style.display === 'flex') closeMasterGuideModal();
  const sModal = document.getElementById('semaGalleryModal');
  if (sModal && sModal.style.display === 'flex') closeSemaGalleryModal();

  if (_origOpenSplitLawRef) _origOpenSplitLawRef(lawKey, triggerId, ev);
  populateAllEkSelectDropdowns();
};

const _origScrollToSplitSource = typeof scrollToSplitSource === 'function' ? scrollToSplitSource : null;
window.scrollToSplitSource = function() {
  if (window._lastModalReturnState) {
    const st = window._lastModalReturnState;
    if (st.modalType === 'master') {
      openMasterGuideModal(st.tabNo || 1);
      if (st.cardId) {
        setTimeout(() => {
          const el = document.getElementById(st.cardId);
          if (el) {
            document.querySelectorAll('.active-split-source').forEach(x => x.classList.remove('active-split-source'));
            el.classList.add('active-split-source');
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 80);
      }
      return;
    } else if (st.modalType === 'sema') {
      openSemaGalleryModal();
      return;
    }
  }
  if (_origScrollToSplitSource) _origScrollToSplitSource();
};

function injectMasterGuideTriggerIntoPage() {
  enhanceSearchAndFormsWithUzmanTemplates();
  const activeCilt = document.body.getAttribute('data-cilt') || '1';
  if (activeCilt === '0') {
    const heroBtnBar = document.querySelector('.section-card button[onclick*="openSplitTools"]');
    if (heroBtnBar && heroBtnBar.parentElement && !document.getElementById('heroMasterGuideBtn')) {
      const btn = document.createElement('button');
      btn.id = 'heroMasterGuideBtn';
      btn.setAttribute('onclick', 'openMasterGuideModal()');
      btn.style.cssText = 'background:#fbbf24; color:#0f172a; border:2px solid #fff; padding:9px 16px; border-radius:8px; font-weight:800; font-size:0.85rem; cursor:pointer; box-shadow:0 4px 12px rgba(251,191,36,0.35);';
      btn.innerHTML = '🧭 A\'dan Z\'ye Kentsel Dönüşüm, Plan Tadilatı & Danışmanlık Rehberi (Tam Sayfa)';
      heroBtnBar.parentElement.insertBefore(btn, heroBtnBar);
    }
  }
  if (activeCilt === '4') {
    const bolum1 = document.getElementById('bolum-1');
    if (bolum1 && !document.getElementById('cilt4MasterBanner')) {
      const banner = document.createElement('div');
      banner.id = 'cilt4MasterBanner';
      banner.style.cssText = 'background:linear-gradient(135deg, #0f172a 0%, #3b0764 100%); color:#fff; border:2px solid #f59e0b; border-radius:12px; padding:18px 22px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; box-shadow:0 8px 25px rgba(15,23,42,0.18);';
      banner.innerHTML = `
        <div style="flex:1; min-width:260px;">
          <span style="background:#fbbf24; color:#0f172a; font-size:0.72rem; font-weight:800; padding:3px 9px; border-radius:5px;">🧭 TAM SAYFA UYGULAMA MODÜLÜ • AŞAMA 0–10 + TOPLANTI REHBERİ + DANIŞMANLIK SÖZLEŞMELERİ</span>
          <h3 style="color:#fff; margin:6px 0 4px 0; font-size:1.15rem;">A'dan Z'ye Kentsel Dönüşüm, Plan Tadilatı (DAP) ve Danışmanlık Sözleşmeleri Kılavuzu</h3>
          <p style="color:#cbd5e1; margin:0; font-size:0.84rem;">Her aşamada kimin hangi belgeyi hazırlayacağını, hangi kuruma başvuracağını ve kurumdan hangi sonuç belgesini alacağını şemalarla anlatan 11 aşamalı yol haritası, 3 malik toplantısı rehberi ve danışmanlık sözleşmeleri (Ek-Uzman-1..3).</p>
        </div>
        <button onclick="openMasterGuideModal()" style="background:#10b981; color:#022c22; border:none; padding:11px 18px; border-radius:8px; font-weight:800; font-size:0.88rem; cursor:pointer; white-space:nowrap;">🧭 Tam Sayfa Rehberi Aç ➔</button>
      `;
      bolum1.parentNode.insertBefore(banner, bolum1);
    }
  }
}

function buildMasterGuideModalIfNeeded() {
  if (document.getElementById('masterGuideModal')) return;
  const modal = document.createElement('div');
  modal.id = 'masterGuideModal';
  modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.82); z-index:3950; align-items:center; justify-content:center; padding:12px; backdrop-filter:blur(4px);';
  modal.onclick = (e) => { if (e.target === modal) closeMasterGuideModal(); };

  const stagesCardsHtml = AZ_STAGES_DATA.map((s, idx) => `
    <div id="az-stage-card-${idx}" class="az-stage-card" style="background:#ffffff; border:1px solid #cbd5e1; border-left:6px solid ${s.color}; border-radius:10px; padding:14px 16px; margin-bottom:14px; box-shadow:0 2px 6px rgba(15,23,42,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #e2e8f0;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:${s.color}; color:#fff; font-weight:800; font-size:0.78rem; padding:4px 10px; border-radius:6px;">${s.no}</span>
          <strong style="font-size:1rem; color:#0f172a;">${s.title}</strong>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#0f172a; color:#fbbf24; font-size:0.74rem; font-weight:700; padding:4px 9px; border-radius:5px;">${s.timing}</span>
          <button class="law-link" onclick="openSplitLaw('${s.lawKey}');">⚖️ Dayanak Maddeyi Aç</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(245px, 1fr)); gap:10px; font-size:0.81rem; color:#334155; line-height:1.55;">
        <div style="background:${s.bg}; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1;">
          <div style="font-weight:800; color:#0f172a; margin-bottom:4px; border-bottom:1px dashed #cbd5e1; padding-bottom:3px;">1️⃣ Hazırlayan &amp; Başvuru Evrakı (Tıklanabilir)</div>
          <div>${s.prepDocs}</div>
        </div>
        <div style="background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1;">
          <div style="font-weight:800; color:#1e3a8a; margin-bottom:4px; border-bottom:1px dashed #cbd5e1; padding-bottom:3px;">2️⃣ Müracaat Edilen Kurum / Muhatap</div>
          <div style="margin-bottom:8px;">${s.applyTo}</div>
          <div style="font-weight:800; color:#065f46; margin-bottom:3px; border-top:1px dashed #cbd5e1; padding-top:5px;">3️⃣ Kurumdan Alınacak Sonuç Evrakı</div>
          <div>${s.receivedDocs}</div>
        </div>
        <div style="background:#ffffff; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1;">
          <div style="font-weight:800; color:#0f172a; margin-bottom:4px; border-bottom:1px dashed #cbd5e1; padding-bottom:3px;">4️⃣ Bu Aşamada Ne Yapılır? (Uygulama Özeti)</div>
          <div>${s.what}</div>
        </div>
      </div>

      <div style="margin-top:9px; background:#fffbeb; border:1px solid #fcd34d; border-left:4px solid #d97706; padding:8px 12px; border-radius:6px; font-size:0.8rem; color:#78350f; line-height:1.5;">
        ${s.warn}
      </div>
    </div>
  `).join('');

  modal.innerHTML = `
    <div style="background:#f1f5f9; max-width:1200px; width:100%; height:93vh; border-radius:14px; border:2px solid #fbbf24; box-shadow:0 25px 60px rgba(0,0,0,0.55); display:flex; flex-direction:column; overflow:hidden;">
      <div style="background:#0f172a; color:#ffffff; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:2px solid #f59e0b;">
        <div>
          <div style="font-size:0.72rem; font-weight:800; color:#34d399; letter-spacing:0.4px;">TAM SAYFA SAHA, MEVZUAT VE DANIŞMANLIK SÖZLEŞMELERİ KILAVUZU</div>
          <strong style="font-size:1.08rem; color:#fbbf24;">🧭 A'dan Z'ye Kentsel Dönüşüm Süreci, Plan Tadilatı (DAP), Malik Toplantıları ve Danışmanlık Sözleşmeleri</strong>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button onclick="printMasterGuideSummary()" style="background:#059669; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-weight:700; cursor:pointer; font-size:0.8rem;">🖨️ Malik Sunum Haritası Yazdır</button>
          <button onclick="closeMasterGuideModal()" style="background:#dc2626; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-weight:700; cursor:pointer; font-size:0.8rem;">✕ Kapat</button>
        </div>
      </div>

      <div style="background:#1e293b; padding:8px 20px; display:flex; gap:8px; flex-wrap:wrap; border-bottom:1px solid #334155;">
        <button id="azTabBtn1" onclick="switchMasterGuideTab(1)" style="background:#fbbf24; color:#0f172a; border:none; padding:8px 14px; border-radius:7px; font-weight:800; font-size:0.82rem; cursor:pointer;">🗺️ 1. Aşama 0–10 Görsel Süreç Haritası &amp; Plan Tadilatı/DAP</button>
        <button id="azTabBtn2" onclick="switchMasterGuideTab(2)" style="background:#334155; color:#e2e8f0; border:none; padding:8px 14px; border-radius:7px; font-weight:700; font-size:0.82rem; cursor:pointer;">🗣️ 2. Maliklerle 3 Stratejik Toplantı &amp; Yetki Rehberi</button>
        <button id="azTabBtn3" onclick="switchMasterGuideTab(3)" style="background:#334155; color:#e2e8f0; border:none; padding:8px 14px; border-radius:7px; font-weight:700; font-size:0.82rem; cursor:pointer;">🛡️ 3. Danışmanlık Yetki, Yer Gösterme ve Teklif Sözleşmeleri (Ek-Uzman-1..3)</button>
      </div>

      <div id="masterGuideBody" style="padding:18px 22px; overflow-y:auto; flex:1;">
        <!-- SEKME 1 -->
        <div id="azTabContent1">
          <div style="background:#ffffff; border:2px solid #7c3aed; border-radius:10px; padding:14px; margin-bottom:16px;">
            <div style="font-size:0.75rem; font-weight:800; color:#6d28d9; margin-bottom:4px;">📐 STRATEJİK KARAR ŞEMASI • RİSKLİ YAPI BAŞVURUSUNDAN ÖNCE PLAN TADİLATI (TAKS / EMSAL 0,80➔1,20) VE DAP ANALİZİ</div>
            <svg viewBox="0 0 860 185" style="width:100%; height:auto; background:#0f172a; border-radius:8px; font-family:'Segoe UI',sans-serif;">
              <rect x="14" y="14" width="832" height="72" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" rx="6"/>
              <text x="26" y="33" fill="#fca5a5" font-size="11" font-weight="bold">❌ YANLIŞ SIRALAMA (MALİKLER İÇİN HAK VE KİRA YARDIMI KAYBI RİSKİ):</text>
              <rect x="26" y="42" width="175" height="34" fill="#dc2626" rx="4"/><text x="113" y="63" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">1. Önce ARAAD Risk Tespiti</text>
              <text x="211" y="63" fill="#fca5a5" font-size="14" font-weight="bold">➔</text>
              <rect x="225" y="42" width="185" height="34" fill="#991b1b" rx="4"/><text x="317" y="63" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">2. Max 90 Günde Zorunlu Yıkım</text>
              <text x="420" y="63" fill="#fca5a5" font-size="14" font-weight="bold">➔</text>
              <rect x="434" y="42" width="195" height="34" fill="#7f1d1d" rx="4"/><text x="531" y="63" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">3. Plan Tadilatı (6-12 Ay) Yetişmez</text>
              <text x="639" y="63" fill="#fca5a5" font-size="14" font-weight="bold">➔</text>
              <rect x="652" y="42" width="182" height="34" fill="#ef4444" rx="4"/><text x="743" y="57" fill="#fff" font-size="9.5" font-weight="bold" text-anchor="middle">4. Ruhsat Çıkmaz / Kira Erir /</text><text x="743" y="70" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">Eski Düşük İmara Mecbur Kalınır!</text>

              <rect x="14" y="98" width="832" height="74" fill="#022c22" stroke="#10b981" stroke-width="1.5" rx="6"/>
              <text x="26" y="117" fill="#6ee7b7" font-size="11" font-weight="bold">✅ DOĞRU STRATEJİ (3194 EK MADDE 8 &amp; 22.11.2025 RG: 33085 DAP YÖNETMELİĞİ m.6–7):</text>
              <rect x="26" y="126" width="185" height="36" fill="#059669" rx="4"/><text x="118" y="142" fill="#fff" font-size="9.5" font-weight="bold" text-anchor="middle">1. %100 Malik İmza + Şehir Plancısı</text><text x="118" y="155" fill="#d1fae5" font-size="8.5" text-anchor="middle">(İlçe &amp; Büyükşehir Meclisi + 30 Gün Askı)</text>
              <text x="220" y="148" fill="#34d399" font-size="14" font-weight="bold">➔</text>
              <rect x="234" y="126" width="215" height="36" fill="#047857" rx="4"/><text x="341" y="142" fill="#fef08a" font-size="9.5" font-weight="bold" text-anchor="middle">2. İlk %20 Emsal Artışı DAP Muaf!</text><text x="341" y="155" fill="#fff" font-size="8.5" text-anchor="middle">(Aşan Kısmın %90 DAP\'ı Müteahhide)</text>
              <text x="458" y="148" fill="#34d399" font-size="14" font-weight="bold">➔</text>
              <rect x="472" y="126" width="175" height="36" fill="#0d9488" rx="4"/><text x="559" y="142" fill="#fff" font-size="9.5" font-weight="bold" text-anchor="middle">3. Plan Kesinleşince ARAAD</text><text x="559" y="155" fill="#ccfbf1" font-size="8.5" text-anchor="middle">Riskli Yapı Başvurusu (m.7)</text>
              <text x="656" y="148" fill="#34d399" font-size="14" font-weight="bold">➔</text>
              <rect x="670" y="126" width="164" height="36" fill="#2563eb" rx="4"/><text x="752" y="142" fill="#fff" font-size="9.5" font-weight="bold" text-anchor="middle">4. Yıkım + Hemen Yeni Ruhsat</text><text x="752" y="155" fill="#bfdbfe" font-size="8.5" text-anchor="middle">(Sıfır Hak ve Zaman Kaybı!)</text>
            </svg>
          </div>
          ${stagesCardsHtml}
        </div>

        <!-- SEKME 2 -->
        <div id="azTabContent2" style="display:none;">
          <div style="background:#ffffff; border:2px solid #0284c7; border-radius:10px; padding:14px; margin-bottom:16px;">
            <div style="font-size:0.75rem; font-weight:800; color:#0369a1; margin-bottom:6px;">📐 MALİKLERLE 3 ADIMLI TOPLANTI VE YETKİLENDİRME AKIŞ ŞEMASI</div>
            <svg viewBox="0 0 840 135" style="width:100%; height:auto; background:#0f172a; border-radius:8px; font-family:'Segoe UI',sans-serif;">
              <rect x="16" y="16" width="255" height="103" fill="#064e3b" stroke="#34d399" stroke-width="2" rx="8"/>
              <text x="143" y="38" fill="#34d399" font-size="12" font-weight="bold" text-anchor="middle">1. TANIŞMA &amp; ÖN YETKİ TOPLANTISI</text>
              <text x="143" y="58" fill="#ffffff" font-size="10" text-anchor="middle">• Tapu devir vekaleti İSTENMEZ!</text>
              <text x="143" y="76" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">• Belge: Ek-Uzman-1 (Koordinasyon Yetkisi)</text>
              <text x="143" y="94" fill="#a7f3d0" font-size="9.5" text-anchor="middle">• Amaç: İmar analizi ve müteahhit teklifi toplama</text>
              <text x="283" y="72" fill="#fbbf24" font-size="20" font-weight="bold">➔</text>
              <rect x="300" y="16" width="255" height="103" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2" rx="8"/>
              <text x="427" y="38" fill="#93c5fd" font-size="12" font-weight="bold" text-anchor="middle">2. TEKLİF SEÇİMİ &amp; KAROT TOPLANTISI</text>
              <text x="427" y="58" fill="#ffffff" font-size="10" text-anchor="middle">• 3-4 Müteahhidin teklifi yan yana kıyaslanır</text>
              <text x="427" y="76" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">• Belge: Ek-Uzman-3 (Niyet Mektupları) &amp; Ek-3B</text>
              <text x="427" y="94" fill="#bfdbfe" font-size="9.5" text-anchor="middle">• Amaç: Kısa liste seçimi, avan proje ve ARAAD</text>
              <text x="567" y="72" fill="#fbbf24" font-size="20" font-weight="bold">➔</text>
              <rect x="584" y="16" width="240" height="103" fill="#4c1d95" stroke="#c084fc" stroke-width="2" rx="8"/>
              <text x="704" y="38" fill="#e9d5ff" font-size="12" font-weight="bold" text-anchor="middle">3. RESMİ &gt;%50 KARAR TOPLANTISI</text>
              <text x="704" y="58" fill="#ffffff" font-size="10" text-anchor="middle">• 15 gün önceden Ek-12 ile resmi çağrı ilanı</text>
              <text x="704" y="76" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">• Belge: Ek-12, Ek-3F, Ek-3L ve Ek-8</text>
              <text x="704" y="94" fill="#ddd6fe" font-size="9.5" text-anchor="middle">• Amaç: &gt;%50 Noter sözleşmesi ve pay satışı</text>
            </svg>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:14px;">
            <div style="background:#fff; border:1px solid #cbd5e1; border-top:5px solid #059669; border-radius:10px; padding:16px;">
              <h3 style="margin:0 0 8px 0; color:#065f46; font-size:1rem;">🟢 1. Toplantı: Tanışma, Bilgilendirme ve Ön Yetki</h3>
              <p style="font-size:0.83rem; color:#334155;"><strong>Ne Zaman:</strong> Sürecin en başında, henüz hiçbir müteahhitle görüşülmeden ve karot alınmadan önce.</p>
              <p style="font-size:0.83rem; color:#334155;"><strong>Konuşulacak Gündem:</strong><br>
              1. Parselin mevcut e-imar hakları (TAKS, KAKS, 1,70 çıkma) ve Plan Tadilatı (Aşama 0) potansiyeli,<br>
              2. 6306 Kanun avantajları (18 ay kira yardımı, 1,5 kat harç muafiyeti, %6 teminat),<br>
              3. Bireysel hareket etmek yerine Uzman koordinasyonunda Teknik Şartname hazırlanarak müteahhitlerden kapalı teklif toplanması.</p>
              <div style="background:#ecfdf5; padding:10px; border-radius:8px; font-size:0.81rem;">
                <strong>📄 İmzalanacak Belge:</strong> Ek-Uzman-1 ve Ek-3A.<br>
                <em>💡 Maliklere Güvence: "Bu belge tapu devir vekaleti değildir; sadece araştırma ve teklif toplama yetkisidir. Danışmanlık ücreti seçilecek müteahhitten alınacaktır."</em>
              </div>
            </div>

            <div style="background:#fff; border:1px solid #cbd5e1; border-top:5px solid #2563eb; border-radius:10px; padding:16px;">
              <h3 style="margin:0 0 8px 0; color:#1e3a8a; font-size:1rem;">🔵 2. Toplantı: Müteahhit Tekliflerini Kıyaslama ve Karot</h3>
              <p style="font-size:0.83rem; color:#334155;"><strong>Ne Zaman:</strong> Uzman en az 3–4 müteahhide Ek-Uzman-2 imzalatıp yazılı Ek-Uzman-3 Niyet Mektuplarını topladıktan sonra.</p>
              <p style="font-size:0.83rem; color:#334155;"><strong>Konuşulacak Gündem:</strong><br>
              1. Müteahhitlerin YAMBİS yetki sınıfları (H–A), paylaşım oranları (%50 vb.), ilave kira/taşınma destekleri ve DAP üstlenme taahhütlerinin karşılaştırılması,<br>
              2. En güçlü 1 asil + 1 yedek firmanın seçilerek Avan Proje ve Paylaşım Cetvelinin hazırlatılması,<br>
              3. Plan tadilatı yoksa ARAAD Riskli Yapı başvurusunun başlatılması.</p>
              <div style="background:#eff6ff; padding:10px; border-radius:8px; font-size:0.81rem;">
                <strong>📄 İncelenecek &amp; İmzalanacak Belgeler:</strong> Ek-Uzman-3 (Niyet Mektupları) ve Ek-3B (Lisanslı Kuruluş Başvurusu).
              </div>
            </div>

            <div style="background:#fff; border:1px solid #cbd5e1; border-top:5px solid #9333ea; border-radius:10px; padding:16px;">
              <h3 style="margin:0 0 8px 0; color:#6b21a8; font-size:1rem;">🟣 3. Toplantı: Ek-12 Çağrılı Resmi &gt;%50 Sözleşme Toplantısı</h3>
              <p style="font-size:0.83rem; color:#334155;"><strong>Ne Zaman:</strong> Avan proje, paylaşım cetveli ve noter sözleşme taslağı son halini aldığında (Binanın yıkılmış olması şart değildir - m.15/2).</p>
              <p style="font-size:0.83rem; color:#334155;"><strong>Zorunlu Çağrı Usulü (04.02.2026):</strong><br>
              Toplantı yeri ve zamanı en az 15 gün önceden Ek-12 formuyla muhtarlıkta veya bina kapısında 15 gün ilan edilir (veya noterle tebliğ edilir).</p>
              <div style="background:#faf5ff; padding:10px; border-radius:8px; font-size:0.81rem;">
                <strong>📄 İmzalanacak Belgeler:</strong><br>
                • Ek-12 (Toplantı Çağrı İlan Tutanağı),<br>
                • Ek-3F (&gt;%50 Salt Çoğunluk Karar Tutanağı),<br>
                • Noter Kat Karşılığı Sözleşmesi &amp; Ek-3L (Sınırlı Vekaletname),<br>
                • Ek-8 ve Ek-3G (Katılmayan Maliklere 15 Günlük Teklif Bildirimi).
              </div>
            </div>
          </div>
        </div>

        <!-- SEKME 3 (TAM BOY SÖZLEŞME GÖRÜNÜMÜ) -->
        <div id="azTabContent3" style="display:none;">
          <div style="background:#ffffff; border:2px solid #059669; border-radius:10px; padding:14px; margin-bottom:16px;">
            <div style="font-size:0.75rem; font-weight:800; color:#047857; margin-bottom:6px;">📐 DANIŞMANLIK HİZMET BEDELİNİ VE MÜNHASIRLIĞI GÜVENCEYE ALAN ÜÇLÜ SÖZLEŞME SİSTEMİ (TBK m.520 vd.)</div>
            <svg viewBox="0 0 840 135" style="width:100%; height:auto; background:#0f172a; border-radius:8px; font-family:'Segoe UI',sans-serif;">
              <rect x="18" y="18" width="250" height="99" fill="#1e293b" stroke="#38bdf8" stroke-width="2" rx="8"/>
              <text x="143" y="40" fill="#38bdf8" font-size="11.5" font-weight="bold" text-anchor="middle">1. SÖZLEŞME: MALİKLER ↔ UZMAN</text>
              <text x="143" y="60" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">Belge: EK-UZMAN-1</text>
              <text x="143" y="78" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Teklif toplama yetkisi uzmana verilir;</text>
              <text x="143" y="94" fill="#94a3b8" font-size="9" text-anchor="middle">hizmet bedelinin müteahhitten alınacağı tescillenir.</text>
              <text x="280" y="72" fill="#34d399" font-size="18" font-weight="bold">⚖️</text>
              <rect x="302" y="18" width="250" height="99" fill="#1e293b" stroke="#34d399" stroke-width="2" rx="8"/>
              <text x="427" y="40" fill="#34d399" font-size="11.5" font-weight="bold" text-anchor="middle">2. SÖZLEŞME: UZMAN ↔ MÜTEAHHİT</text>
              <text x="427" y="60" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">Belge: EK-UZMAN-2 (Ada/Parselden Önce!)</text>
              <text x="427" y="78" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Gizlilik, münhasırlık ve doğrudan temas yasağı</text>
              <text x="427" y="94" fill="#fca5a5" font-size="9.5" font-weight="bold" text-anchor="middle">(%4 + KDV Hizmet Bedeli + %50 Cezai Şart)</text>
              <text x="564" y="72" fill="#34d399" font-size="18" font-weight="bold">⚖️</text>
              <rect x="586" y="18" width="236" height="99" fill="#1e293b" stroke="#fbbf24" stroke-width="2" rx="8"/>
              <text x="704" y="40" fill="#fbbf24" font-size="11.5" font-weight="bold" text-anchor="middle">3. BELGE: MÜTEAHHİT ➔ MALİKLER</text>
              <text x="704" y="60" fill="#34d399" font-size="10.5" font-weight="bold" text-anchor="middle">Belge: EK-UZMAN-3 (Niyet Mektubu)</text>
              <text x="704" y="78" fill="#e2e8f0" font-size="9.5" text-anchor="middle">Paylaşım, %6 teminat, DAP üstlenme ve</text>
              <text x="704" y="94" fill="#fde68a" font-size="9" font-weight="bold" text-anchor="middle">uzman hizmet bedeli taahhüdünü içerir.</text>
            </svg>
          </div>

          <div style="display:flex; flex-direction:column; gap:16px;">
            ${['Ek-Uzman-1', 'Ek-Uzman-2', 'Ek-Uzman-3'].map((code, idx) => `
              <div style="background:#ffffff; border:1px solid #cbd5e1; border-top:4px solid #059669; border-radius:10px; padding:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                  <div>
                    <span style="font-size:0.74rem; font-weight:700; color:#059669;">${YON_EK_DB[code].ref}</span>
                    <h3 style="margin:2px 0 0 0; font-size:0.98rem; color:#0f172a;">${YON_EK_DB[code].title}</h3>
                  </div>
                  <button class="btn-small" style="background:#059669;" onclick="copyTemplate('az-uzman-tpl-${idx}', this)">📋 Şablonu Kopyala</button>
                </div>
                <div class="template-box" id="az-uzman-tpl-${idx}" style="font-size:0.81rem; line-height:1.55;">${YON_EK_DB[code].formText}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  linkifyYonEkInElement(modal);
}

function openMasterGuideModal(tabNo) {
  buildMasterGuideModalIfNeeded();
  const m = document.getElementById('masterGuideModal');
  if (m) m.style.display = 'flex';
  if (tabNo) switchMasterGuideTab(tabNo);
}

function closeMasterGuideModal() {
  const m = document.getElementById('masterGuideModal');
  if (m) m.style.display = 'none';
}

function switchMasterGuideTab(tabNo) {
  [1, 2, 3].forEach(n => {
    const content = document.getElementById('azTabContent' + n);
    const btn = document.getElementById('azTabBtn' + n);
    if (content) content.style.display = (n === tabNo) ? 'block' : 'none';
    if (btn) {
      btn.style.background = (n === tabNo) ? '#fbbf24' : '#334155';
      btn.style.color = (n === tabNo) ? '#0f172a' : '#e2e8f0';
    }
  });
}

function printMasterGuideSummary() {
  buildMasterGuideModalIfNeeded();
  const c1 = document.getElementById('azTabContent1').innerHTML;
  const c2 = document.getElementById('azTabContent2').innerHTML;
  const win = window.open('', '_blank');
  win.document.write(`
    <html><head><title>A'dan Z'ye Kentsel Dönüşüm Yol Haritası ve Malik Rehberi</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; padding: 20px; color: #0f172a; line-height: 1.5; }
      h1 { font-size: 1.3rem; border-bottom: 3px solid #0f172a; padding-bottom: 6px; }
      button { display: none !important; }
    </style></head><body>
    <h1>🧭 A'DAN Z'YE KENTSEL DÖNÜŞÜM SÜRECİ, PLAN TADİLATI (DAP) VE MALİK TOPLANTI REHBERİ</h1>
    ${c1}
    <hr style="margin:24px 0;">
    ${c2}
    </body></html>
  `);
  win.document.close();
  win.print();
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(injectMasterGuideTriggerIntoPage, 80);
});
// 17. MALİK SUNUM MODU: CANLI TAKS/KAT ANİMASYONU, PLAN TADİLATI (EMSAL & TAKS) SİMÜLATÖRÜ VE SENARYO KAYIT MOTORU
(function initMalikSunumModulu() {
  const STORAGE_KEY = 'kd_malik_sunum_saved_scenarios_v1';

  // VARSAYILAN SENARYO: ADA BAZLI PLAN TADİLATI ÖRNEĞİ (Her açılışta bu değerlerle başlar)
  const DEFAULT_SCENARIO = {
    id: 'default_ada_bazli',
    name: '⭐ Varsayılan: Ada Bazlı Plan Tadilatı Örneği (Emsal 0,80➔1,20 | TAKS 0,30➔0,40)',
    kunye: 'ÖRNEK SENARYO: ADA BAZLI PLAN TADİLATI (EMSAL 0,80 ➔ 1,20 & TAKS 0,30 ➔ 0,40)',
    arsaNet: 2000,
    cks: 1.70,
    verim: 80,
    satisM2: 120000,
    hissePayda: 10,
    daireBolunum: 2,
    simSource: '2', // Sol animasyonda hangi sütunun baz alındığı ('1': Mevcut İmar, '2': Tadilatlı İmar)
    taks1: 0.30,
    emsal1: 0.80,
    kat1: 5,
    oran1: 50,
    taks2: 0.40,
    emsal2: 1.20,
    kat2: 7,
    oran2: 50
  };

  const sunumState = {
    acik: false,
    gorunumModu: 'ikili',
    hedefKat: 7,
    guncelKat: 7.0,
    otoOynat: false,
    otoTimer: null,
    rafId: null,
    aktifData: { ...DEFAULT_SCENARIO }
  };

  function getSavedScenarios() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveScenariosToStorage(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function injectMalikSunumStylesAndButtons() {
    if (!document.getElementById('malikSunumStyles')) {
      const st = document.createElement('style');
      st.id = 'malikSunumStyles';
      st.textContent = `
        #kdMalikSunumModal input[type="range"].ms-slider {
          -webkit-appearance: none; appearance: none; width: 100%; height: 9px;
          background: #cbd5e1; border: 1.5px solid #475569; border-radius: 999px;
          outline: none; cursor: pointer;
        }
        #kdMalikSunumModal input[type="range"].ms-slider-blue {
          background: linear-gradient(90deg, #bfdbfe 0%, #60a5fa 100%); border-color: #1e40af;
        }
        #kdMalikSunumModal input[type="range"].ms-slider-green {
          background: linear-gradient(90deg, #bbf7d0 0%, #4ade80 100%); border-color: #15803d;
        }
        #kdMalikSunumModal input[type="range"].ms-slider::-webkit-slider-thumb {
          -webkit-appearance: none; appearance: none; width: 18px; height: 18px;
          border-radius: 50%; background: #1d4ed8; border: 2px solid #ffffff;
          box-shadow: 0 2px 5px rgba(15,23,42,0.45); cursor: grab;
        }
        #kdMalikSunumModal input[type="range"].ms-slider-green::-webkit-slider-thumb {
          background: #15803d;
        }
        .ms-num-input {
          width: 64px; height: 24px; padding: 1px 4px; border: 1.5px solid #94a3b8;
          border-radius: 5px; font-weight: 800; font-size: 0.78rem; text-align: center;
          color: #0f172a; background: #ffffff;
        }
        .ms-top-input {
          height: 26px; padding: 2px 6px; border: 1.5px solid #475569; border-radius: 5px;
          font-weight: 800; font-size: 0.78rem; text-align: center; color: #0f172a; background: #fff;
        }
      `;
      document.head.appendChild(st);
    }

    // 1) Üst Navigasyon Barına "🎬 Malik Sunum" Butonu Ekle
    const topActions = document.querySelector('.top-actions');
    if (topActions && !document.getElementById('topMalikSunumBtn')) {
      const btn = document.createElement('button');
      btn.id = 'topMalikSunumBtn';
      btn.className = 'action-pill';
      btn.style.cssText = 'background:linear-gradient(135deg,#fde047 0%,#f59e0b 100%); color:#0f172a; border-color:#b45309; font-weight:800;';
      btn.innerHTML = '🎬 Malik Sunum Modu';
      btn.onclick = () => window.openMalikSunumModal();
      topActions.insertBefore(btn, topActions.firstChild);
    }

    // 2) Ana Sayfa (index.html) Hero Komuta Butonlarına Ekle
    const heroBtnBar = document.querySelector('.section-card button[onclick*="openSplitTools"]');
    if (heroBtnBar && heroBtnBar.parentElement && !document.getElementById('heroMalikSunumBtn')) {
      const hBtn = document.createElement('button');
      hBtn.id = 'heroMalikSunumBtn';
      hBtn.style.cssText = 'background:linear-gradient(135deg,#f59e0b 0%,#d97706 100%); color:#0f172a; border:2px solid #fff; padding:9px 15px; border-radius:8px; font-weight:800; font-size:0.84rem; cursor:pointer; box-shadow:0 4px 12px rgba(245,158,11,0.35);';
      hBtn.innerHTML = '🎬 Canlı Malik Sunum & Plan Tadilatı Animasyonu';
      hBtn.onclick = () => window.openMalikSunumModal();
      heroBtnBar.parentElement.insertBefore(hBtn, heroBtnBar);
    }
  }

  function buildMalikSunumModalDOM() {
    let modal = document.getElementById('kdMalikSunumModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'kdMalikSunumModal';
    modal.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; background:#0f172a; z-index:4200; display:none; flex-direction:column; overflow:hidden; font-family:"Segoe UI",system-ui,sans-serif;';

    modal.innerHTML = `
      <!-- 1. ÜST KOMUTA VE SENARYO YÖNETİM BARI -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%); color:#fff; padding:8px 14px; border-bottom:2px solid #f59e0b; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#fbbf24; color:#0f172a; font-weight:900; font-size:0.74rem; padding:3px 8px; border-radius:5px;">🎬 MALİK SUNUM MODU</span>
          <input type="text" id="ms_kunye" placeholder="Proje / Senaryo Başlığı Yazın..." oninput="msOnInputChange()" style="background:rgba(255,255,255,0.12); color:#fff; border:1px solid #60a5fa; border-radius:6px; padding:3px 10px; font-size:0.82rem; font-weight:700; min-width:290px;">
        </div>

        <!-- KAYITLI SENARYOLAR, KAYDET, TEMİZLE VE GÖRÜNÜM BUTONLARI -->
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <select id="ms_scenarioSelect" onchange="msLoadSelectedScenario(this.value)" style="height:27px; border-radius:6px; border:1.5px solid #fbbf24; background:#1e293b; color:#fde047; font-weight:700; font-size:0.74rem; padding:0 8px; max-width:270px; cursor:pointer;"></select>
          <button type="button" onclick="msSaveCurrentScenario()" style="background:#10b981; color:#022c22; border:none; padding:4px 10px; border-radius:6px; font-weight:800; font-size:0.73rem; cursor:pointer;" title="Mevcut değerleri isim vererek kaydet">💾 Kaydet</button>
          <button type="button" id="ms_btnDeleteScenario" onclick="msDeleteSelectedScenario()" style="display:none; background:#ef4444; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-weight:800; font-size:0.73rem; cursor:pointer;" title="Seçili özel senaryoyu sil">🗑️ Sil</button>
          <button type="button" onclick="msClearForm()" style="background:#f97316; color:#fff; border:none; padding:4px 10px; border-radius:6px; font-weight:800; font-size:0.73rem; cursor:pointer;" title="Tüm değerleri temizleyip sıfırdan gerçek veri gir">🧹 Temizle</button>
          <button type="button" onclick="msResetToDefault()" style="background:#38bdf8; color:#0f172a; border:none; padding:4px 10px; border-radius:6px; font-weight:800; font-size:0.73rem; cursor:pointer;" title="Varsayılan Ada Bazlı Plan Tadilatı örneğine dön">↺ Varsayılan Örnek</button>

          <div style="display:inline-flex; border:1px solid #94a3b8; border-radius:6px; overflow:hidden; margin-left:4px;">
            <button type="button" id="ms_viewIkili" onclick="msSetViewMode('ikili')" style="background:#fbbf24; color:#0f172a; border:none; padding:4px 8px; font-size:0.71rem; font-weight:800; cursor:pointer;">🗔 İkili</button>
            <button type="button" id="ms_viewSol" onclick="msSetViewMode('sol')" style="background:transparent; color:#fff; border:none; padding:4px 8px; font-size:0.71rem; font-weight:700; cursor:pointer;">🏗️ Kütle</button>
            <button type="button" id="ms_viewSag" onclick="msSetViewMode('sag')" style="background:transparent; color:#fff; border:none; padding:4px 8px; font-size:0.71rem; font-weight:700; cursor:pointer;">⚖️ Kıyaslama</button>
          </div>
          <button type="button" onclick="msToggleFullscreen()" style="background:#334155; color:#fff; border:1px solid #64748b; padding:4px 8px; border-radius:6px; font-size:0.71rem; font-weight:700; cursor:pointer;">⛶ F11</button>
          <button type="button" onclick="closeMalikSunumModal()" style="background:#dc2626; color:#fff; border:none; padding:4px 11px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">✕ Kapat</button>
        </div>
      </div>

      <!-- 2. ORTAK PARSEL PARAMETRELERİ GİRİŞ BARI -->
      <div style="background:#e2e8f0; padding:6px 14px; border-bottom:1.5px solid #cbd5e1; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.76rem; color:#0f172a;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <label style="font-weight:800;">📐 Net Arsa (m²): <input type="number" id="ms_arsaNet" step="50" placeholder="Örn: 2000" oninput="msOnInputChange()" class="ms-top-input" style="width:82px; border-color:#1d4ed8;"></label>
          <label style="font-weight:800;">🏢 Çıkma / Büyüme Çarpanı: <input type="number" id="ms_cks" step="0.05" placeholder="1.70" oninput="msOnInputChange()" class="ms-top-input" style="width:62px;" title="Antalya 1,70 Çıkma Katsayısı veya 1,30 Emsal Harici Çarpan"></label>
          <label style="font-weight:800;">📏 Mimari Verim (%): <input type="number" id="ms_verim" step="1" placeholder="80" oninput="msOnInputChange()" class="ms-top-input" style="width:55px;"></label>
          <label style="font-weight:800; color:#15803d;">🏷️ Bitmiş Satış (₺/m²): <input type="text" id="ms_satisM2" placeholder="120.000" oninput="msOnMoneyInput(this)" class="ms-top-input" style="width:88px; border-color:#15803d; color:#15803d;"></label>
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <label style="font-weight:800; color:#1e3a8a;">👤 Tek Hissedar Payı: 1 / <input type="number" id="ms_hissePayda" min="1" max="500" placeholder="10" oninput="msOnInputChange()" class="ms-top-input" style="width:56px; border-color:#1e3a8a;"></label>
          <label style="font-weight:800;">🏠 Daire Bölünümü:
            <select id="ms_daireBolunum" onchange="msOnInputChange()" class="ms-top-input" style="width:auto; padding:0 8px; cursor:pointer;">
              <option value="1">1 Tam Daireye Böl</option>
              <option value="2" selected>2 Tam Daireye Böl</option>
              <option value="3">3 Tam Daireye Böl</option>
              <option value="4">4 Tam Daireye Böl</option>
            </select>
          </label>
        </div>
      </div>

      <!-- 3. ANA İKİLİ SAHNE GÖVDESİ -->
      <div id="ms_mainGrid" style="flex:1; display:grid; grid-template-columns: 1fr 1fr; gap:10px; padding:10px; background:#f1f5f9; overflow:hidden; min-height:0;">

        <!-- SOL SAHNE: TAKS, KAT VE YANAN HAK KÜTLE ANİMASYONU -->
        <div id="ms_leftCol" style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:10px; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; min-height:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border-bottom:1px solid #e2e8f0; padding-bottom:6px; margin-bottom:6px; flex-wrap:wrap;">
            <strong style="font-size:0.8rem; color:#0f172a;">🏗️ 1. "ARSAMIZ BÜYÜK, NEDEN BU ALANA SIKIŞIYORUZ?" (TAKS & KAT SİMÜLASYONU)</strong>
            <div style="display:flex; align-items:center; gap:6px;">
              <select id="ms_simSource" onchange="msChangeSimSource(this.value)" style="height:24px; font-size:0.7rem; font-weight:800; border-radius:5px; border:1px solid #2563eb; background:#eff6ff; color:#1e3a8a; cursor:pointer;">
                <option value="1">🟦 1. Sütunu (Mevcut İmar) Simüle Et</option>
                <option value="2" selected>🟩 2. Sütunu (Plan Tadilatlı) Simüle Et</option>
              </select>
              <button type="button" id="ms_btnAutoPlay" onclick="msToggleAutoPlay()" style="background:#fbbf24; color:#0f172a; border:1px solid #d97706; border-radius:5px; padding:2px 9px; font-size:0.7rem; font-weight:800; cursor:pointer;">▶️ Otomatik Oynat</button>
            </div>
          </div>

          <!-- 3'LÜ CANLI DİJİTAL SAYAÇ -->
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; background:#0f172a; padding:6px; border-radius:8px; margin-bottom:6px; text-align:center;">
            <div style="background:rgba(30,58,138,0.65); border:1px solid #38bdf8; border-radius:6px; padding:4px;">
              <div style="font-size:0.6rem; font-weight:800; color:#7dd3fc;">🏛️ 1. TOPLAM İNŞAAT HAKKI</div>
              <div id="ms_cntTopTia" style="font-size:0.95rem; font-weight:900; color:#fff;">0 m² TİA</div>
              <div id="ms_cntTopIc" style="font-size:0.63rem; font-weight:700; color:#fde047;">(0 m² Net İç)</div>
            </div>
            <div id="ms_boxUsed" style="background:rgba(6,95,70,0.75); border:1px solid #4ade80; border-radius:6px; padding:4px;">
              <div style="font-size:0.6rem; font-weight:800; color:#fff;">✅ 2. KULLANILAN İNŞAAT</div>
              <div id="ms_cntUsedTia" style="font-size:0.95rem; font-weight:900; color:#fff;">0 m² (%100)</div>
              <div id="ms_cntUsedIc" style="font-size:0.63rem; font-weight:700; color:#86efac;">(0 m² Net İç)</div>
            </div>
            <div id="ms_boxBurned" style="background:rgba(30,41,59,0.9); border:1px solid #64748b; border-radius:6px; padding:4px;">
              <div id="ms_lblBurnedTitle" style="font-size:0.6rem; font-weight:800; color:#e2e8f0;">🔥 3. TAKS İLE YANAN HAK</div>
              <div id="ms_cntBurnedTia" style="font-size:0.95rem; font-weight:900; color:#4ade80;">0 m² (Kayıp Yok ✓)</div>
              <div id="ms_cntBurnedIc" style="font-size:0.63rem; font-weight:700; color:#cbd5e1;">(%100 Kullanılıyor)</div>
            </div>
          </div>

          <!-- CANLI ANİMASYON KANVASI -->
          <div style="flex:1; background:#0f172a; border-radius:8px; overflow:hidden; display:flex; align-items:center; justify-content:center; min-height:170px; margin-bottom:6px;">
            <canvas id="ms_animCanvas" style="width:100%; height:100%; object-fit:contain; display:block;"></canvas>
          </div>

          <!-- KAT SÜRGÜSÜ -->
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:6px 10px; margin-bottom:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; flex-wrap:wrap; gap:4px;">
              <span style="font-size:0.74rem; font-weight:800; color:#0f172a;">🏗️ Denenen Kat Sayısı: <span id="ms_lblActiveKat" style="background:#1d4ed8; color:#fff; padding:1px 8px; border-radius:4px;">7 Kat</span></span>
              <div style="display:flex; gap:4px;">
                <button type="button" onclick="msSelectAnimKat(3)" style="background:#fee2e2; color:#991b1b; border:1px solid #f87171; border-radius:4px; padding:2px 7px; font-size:0.66rem; font-weight:800; cursor:pointer;">📉 3 Kat (Hak Yanar)</button>
                <button type="button" onclick="msSelectAnimKat(4)" style="background:#fef3c7; color:#92400e; border:1px solid #fbbf24; border-radius:4px; padding:2px 7px; font-size:0.66rem; font-weight:800; cursor:pointer;">4 Kat</button>
                <button type="button" id="ms_btnIdealKat" onclick="msSelectAnimKat(7)" style="background:#dcfce7; color:#166534; border:1px solid #4ade80; border-radius:4px; padding:2px 7px; font-size:0.66rem; font-weight:800; cursor:pointer;">✅ 7 Kat (İdeal)</button>
                <button type="button" onclick="msSelectAnimKat(10)" style="background:#e2e8f0; color:#0f172a; border:1px solid #64748b; border-radius:4px; padding:2px 7px; font-size:0.66rem; font-weight:800; cursor:pointer;">📈 10 Kat (Aşım)</button>
              </div>
            </div>
            <input type="range" id="ms_rngAnimKat" min="1" max="15" step="1" value="7" oninput="msSelectAnimKat(this.value)" class="ms-slider">
          </div>

          <div id="ms_leftWarnBox" style="padding:7px 10px; border-radius:7px; font-size:0.71rem; line-height:1.38;"></div>
        </div>

        <!-- SAĞ SAHNE: MEVCUT İMAR (TAKS/EMSAL/KAT) VS PLAN TADİLATLI İMAR SİMÜLATÖRÜ -->
        <div id="ms_rightCol" style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:10px; display:flex; flex-direction:column; justify-content:space-between; overflow-y:auto; min-height:0;">
          <div style="border-bottom:1px solid #e2e8f0; padding-bottom:6px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.8rem; color:#0f172a;">⚖️ 2. MEVCUT İMAR vs. PLAN TADİLATLI İMAR (TAKS, EMSAL, KAT & PAYLAŞIM)</strong>
            <span style="font-size:0.68rem; font-weight:700; color:#475569;">Kutulara yazabilir veya sürgüleri kaydırabilirsiniz</span>
          </div>

          <!-- 2 SÜTUNLU SKORBORD KARTLARI -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
            <!-- 1. SÜTUN: MEVCUT İMAR -->
            <div style="border:2px solid #1e40af; border-radius:8px; background:#f8fafc; overflow:hidden;">
              <div style="background:linear-gradient(135deg,#0f172a 0%,#1e40af 100%); color:#fff; padding:5px 10px; font-size:0.75rem; font-weight:800; display:flex; justify-content:space-between;">
                <span>🟦 1. MEVCUT İMAR DURUMU</span>
                <span id="ms_col1BurnBadge" style="background:#dcfce7; color:#166534; padding:0 6px; border-radius:4px; font-size:0.63rem;">Tam Kullanım</span>
              </div>
              <div style="padding:8px; display:flex; flex-direction:column; gap:6px; font-size:0.72rem;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#1e3a8a;">1. Mevcut TAKS:</span>
                    <input type="number" id="ms_taks1" step="0.05" min="0.10" max="0.80" oninput="msSyncFromInputs('1')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngTaks1" min="0.10" max="0.80" step="0.05" oninput="msSyncFromSliders('1')" class="ms-slider ms-slider-blue">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#1e3a8a;">2. Mevcut Emsal (KAKS):</span>
                    <input type="number" id="ms_emsal1" step="0.05" min="0.20" max="3.00" oninput="msSyncFromInputs('1')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngEmsal1" min="0.20" max="3.00" step="0.05" oninput="msSyncFromSliders('1')" class="ms-slider ms-slider-blue">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#1e3a8a;">3. Mevcut Kat (Gabari):</span>
                    <input type="number" id="ms_kat1" step="1" min="1" max="15" oninput="msSyncFromInputs('1')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngKat1" min="1" max="15" step="1" oninput="msSyncFromSliders('1')" class="ms-slider ms-slider-blue">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#0f172a;">4. Malik Oranı (%):</span>
                    <input type="number" id="ms_oran1" step="1" min="20" max="80" oninput="msSyncFromInputs('1')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngOran1" min="20" max="80" step="1" oninput="msSyncFromSliders('1')" class="ms-slider ms-slider-blue">
                </div>
              </div>
            </div>

            <!-- 2. SÜTUN: PLAN TADİLATLI YENİ İMAR -->
            <div style="border:2px solid #15803d; border-radius:8px; background:#f0fdf4; overflow:hidden;">
              <div style="background:linear-gradient(135deg,#065f46 0%,#16a34a 100%); color:#fff; padding:5px 10px; font-size:0.75rem; font-weight:800; display:flex; justify-content:space-between;">
                <span>🟩 2. PLAN TADİLATLI İMAR</span>
                <span id="ms_col2BurnBadge" style="background:#fef08a; color:#0f172a; padding:0 6px; border-radius:4px; font-size:0.63rem;">Yeni İmar</span>
              </div>
              <div style="padding:8px; display:flex; flex-direction:column; gap:6px; font-size:0.72rem;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#166534;">1. Tadilatlı TAKS:</span>
                    <input type="number" id="ms_taks2" step="0.05" min="0.10" max="0.80" oninput="msSyncFromInputs('2')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngTaks2" min="0.10" max="0.80" step="0.05" oninput="msSyncFromSliders('2')" class="ms-slider ms-slider-green">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#166534;">2. Tadilatlı Emsal (KAKS):</span>
                    <input type="number" id="ms_emsal2" step="0.05" min="0.20" max="3.00" oninput="msSyncFromInputs('2')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngEmsal2" min="0.20" max="3.00" step="0.05" oninput="msSyncFromSliders('2')" class="ms-slider ms-slider-green">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#166534;">3. Tadilatlı Kat (Gabari):</span>
                    <input type="number" id="ms_kat2" step="1" min="1" max="15" oninput="msSyncFromInputs('2')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngKat2" min="1" max="15" step="1" oninput="msSyncFromSliders('2')" class="ms-slider ms-slider-green">
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                    <span style="font-weight:800; color:#0f172a;">4. Malik Oranı (%):</span>
                    <input type="number" id="ms_oran2" step="1" min="20" max="80" oninput="msSyncFromInputs('2')" class="ms-num-input">
                  </div>
                  <input type="range" id="ms_rngOran2" min="20" max="80" step="1" oninput="msSyncFromSliders('2')" class="ms-slider ms-slider-green">
                </div>
              </div>
            </div>
          </div>

          <!-- BÖLÜM 1: TOPLAM İNŞAAT PASTASI KIYASLAMASI -->
          <div id="ms_pastaCompareBox" style="border:1px solid #cbd5e1; border-radius:8px; padding:8px; background:#fff; margin-bottom:8px;"></div>

          <!-- BÖLÜM 2: TEK HİSSEDARIN DAİRE VE SERVET KAZANCI + DAP ANALİZİ -->
          <div id="ms_hissedarCompareBox" style="border:1px solid #cbd5e1; border-radius:8px; padding:8px; background:#fff;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    return modal;
  }

  function populateScenarioDropdown(selectedId) {
    const sel = document.getElementById('ms_scenarioSelect');
    const delBtn = document.getElementById('ms_btnDeleteScenario');
    if (!sel) return;
    const saved = getSavedScenarios();
    sel.innerHTML = `<option value="default_ada_bazli">${DEFAULT_SCENARIO.name}</option>` +
      saved.map(s => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>📂 ${s.name}</option>`).join('');
    if (!selectedId || selectedId === 'default_ada_bazli') {
      sel.value = 'default_ada_bazli';
      if (delBtn) delBtn.style.display = 'none';
    } else {
      sel.value = selectedId;
      if (delBtn) delBtn.style.display = 'inline-block';
    }
  }

  function applyScenarioToInputs(sc) {
    sunumState.aktifData = { ...sc };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = (v !== undefined && v !== '') ? v : ''; };
    setVal('ms_kunye', sc.kunye);
    setVal('ms_arsaNet', sc.arsaNet);
    setVal('ms_cks', sc.cks);
    setVal('ms_verim', sc.verim);
    setVal('ms_satisM2', sc.satisM2 ? Number(sc.satisM2).toLocaleString('tr-TR') : '');
    setVal('ms_hissePayda', sc.hissePayda);
    setVal('ms_daireBolunum', sc.daireBolunum || 2);
    setVal('ms_simSource', sc.simSource || '2');

    ['1', '2'].forEach(col => {
      setVal('ms_taks' + col, sc['taks' + col]);
      setVal('ms_rngTaks' + col, sc['taks' + col] || 0.30);
      setVal('ms_emsal' + col, sc['emsal' + col]);
      setVal('ms_rngEmsal' + col, sc['emsal' + col] || 0.80);
      setVal('ms_kat' + col, sc['kat' + col]);
      setVal('ms_rngKat' + col, sc['kat' + col] || 5);
      setVal('ms_oran' + col, sc['oran' + col]);
      setVal('ms_rngOran' + col, sc['oran' + col] || 50);
    });

    const targetKat = (sc.simSource === '1' ? sc.kat1 : sc.kat2) || 7;
    sunumState.hedefKat = targetKat;
    sunumState.guncelKat = targetKat;
    setVal('ms_rngAnimKat', targetKat);
    const lblK = document.getElementById('ms_lblActiveKat');
    if (lblK) lblK.innerText = `${targetKat} Kat`;

    msRecalculateAll();
  }

  // HER AÇILIŞTA VARSAYILAN "ADA BAZLI PLAN TADİLATI" SENARYOSU İLE BAŞLAR
  window.openMalikSunumModal = function() {
    const modal = buildMalikSunumModalDOM();
    sunumState.acik = true;
    modal.style.display = 'flex';
    populateScenarioDropdown('default_ada_bazli');
    applyScenarioToInputs(DEFAULT_SCENARIO);
    msSetViewMode('ikili');
    startAnimLoop();
  };

  window.closeMalikSunumModal = function() {
    sunumState.acik = false;
    stopAutoPlay();
    if (sunumState.rafId) cancelAnimationFrame(sunumState.rafId);
    const modal = document.getElementById('kdMalikSunumModal');
    if (modal) modal.style.display = 'none';
  };

  window.msResetToDefault = function() {
    stopAutoPlay();
    populateScenarioDropdown('default_ada_bazli');
    applyScenarioToInputs(DEFAULT_SCENARIO);
  };

  window.msClearForm = function() {
    stopAutoPlay();
    const emptyScenario = {
      id: 'custom_empty',
      name: 'Yeni Özel Çalışma',
      kunye: '',
      arsaNet: '',
      cks: 1.70,
      verim: 80,
      satisM2: '',
      hissePayda: 10,
      daireBolunum: 2,
      simSource: '2',
      taks1: '', emsal1: '', kat1: '', oran1: '',
      taks2: '', emsal2: '', kat2: '', oran2: ''
    };
    applyScenarioToInputs(emptyScenario);
    const arsaInput = document.getElementById('ms_arsaNet');
    if (arsaInput) arsaInput.focus();
  };

  window.msSaveCurrentScenario = function() {
    msReadInputsIntoState();
    const d = sunumState.aktifData;
    if (!d.arsaNet || d.arsaNet <= 0) {
      alert('Kaydetmeden önce lütfen geçerli bir Net Arsa (m²) değeri giriniz.');
      return;
    }
    const defaultName = d.kunye && !d.kunye.includes('ÖRNEK SENARYO')
      ? d.kunye
      : `Özel Senaryo (${d.arsaNet} m² | Emsal ${d.emsal1 || 0}➔${d.emsal2 || 0})`;
    const name = prompt('Bu senaryoyu hangi isimle kaydetmek istersiniz?', defaultName);
    if (!name || !name.trim()) return;

    const saved = getSavedScenarios();
    const newId = 'sc_' + Date.now();
    const record = {
      ...d,
      id: newId,
      name: name.trim(),
      kunye: name.trim().toLocaleUpperCase('tr-TR')
    };
    saved.push(record);
    saveScenariosToStorage(saved);
    populateScenarioDropdown(newId);
    document.getElementById('ms_kunye').value = record.kunye;
  };

  window.msLoadSelectedScenario = function(scId) {
    stopAutoPlay();
    if (!scId || scId === 'default_ada_bazli') {
      populateScenarioDropdown('default_ada_bazli');
      applyScenarioToInputs(DEFAULT_SCENARIO);
      return;
    }
    const saved = getSavedScenarios();
    const found = saved.find(x => x.id === scId);
    if (found) {
      populateScenarioDropdown(found.id);
      applyScenarioToInputs(found);
    }
  };

  window.msDeleteSelectedScenario = function() {
    const sel = document.getElementById('ms_scenarioSelect');
    if (!sel || !sel.value || sel.value === 'default_ada_bazli') return;
    if (!confirm('Seçili kayıtlı senaryoyu silmek istediğinize emin misiniz?')) return;
    const saved = getSavedScenarios().filter(x => x.id !== sel.value);
    saveScenariosToStorage(saved);
    populateScenarioDropdown('default_ada_bazli');
    applyScenarioToInputs(DEFAULT_SCENARIO);
  };

  window.msOnMoneyInput = function(el) {
    const raw = (el.value || '').replace(/[^\d]/g, '');
    const num = parseInt(raw) || 0;
    el.value = num > 0 ? num.toLocaleString('tr-TR') : '';
    msOnInputChange();
  };

  window.msSyncFromInputs = function(col) {
    ['Taks', 'Emsal', 'Kat', 'Oran'].forEach(k => {
      const inp = document.getElementById('ms_' + k.toLowerCase() + col);
      const rng = document.getElementById('ms_rng' + k + col);
      if (inp && rng && inp.value !== '') rng.value = inp.value;
    });
    msOnInputChange();
  };

  window.msSyncFromSliders = function(col) {
    ['Taks', 'Emsal', 'Kat', 'Oran'].forEach(k => {
      const inp = document.getElementById('ms_' + k.toLowerCase() + col);
      const rng = document.getElementById('ms_rng' + k + col);
      if (inp && rng) inp.value = rng.value;
    });
    msOnInputChange();
  };

  window.msChangeSimSource = function(src) {
    sunumState.aktifData.simSource = src;
    const d = sunumState.aktifData;
    const hedefK = (src === '1' ? d.kat1 : d.kat2) || 5;
    msSelectAnimKat(hedefK);
    msRecalculateAll();
  };

  function msReadInputsIntoState() {
    const gNum = (id) => parseFloat(document.getElementById(id)?.value) || 0;
    const gMoney = (id) => parseInt((document.getElementById(id)?.value || '').replace(/[^\d]/g, '')) || 0;
    const d = sunumState.aktifData;
    d.kunye = document.getElementById('ms_kunye')?.value || '';
    d.arsaNet = gNum('ms_arsaNet');
    d.cks = gNum('ms_cks') || 1.70;
    d.verim = gNum('ms_verim') || 80;
    d.satisM2 = gMoney('ms_satisM2');
    d.hissePayda = Math.max(1, parseInt(document.getElementById('ms_hissePayda')?.value) || 10);
    d.daireBolunum = Math.max(1, parseInt(document.getElementById('ms_daireBolunum')?.value) || 2);
    d.simSource = document.getElementById('ms_simSource')?.value || '2';

    d.taks1 = gNum('ms_taks1'); d.emsal1 = gNum('ms_emsal1'); d.kat1 = Math.max(1, parseInt(document.getElementById('ms_kat1')?.value) || 1); d.oran1 = gNum('ms_oran1');
    d.taks2 = gNum('ms_taks2'); d.emsal2 = gNum('ms_emsal2'); d.kat2 = Math.max(1, parseInt(document.getElementById('ms_kat2')?.value) || 1); d.oran2 = gNum('ms_oran2');
  }

  window.msOnInputChange = function() {
    msReadInputsIntoState();
    const d = sunumState.aktifData;
    const aktifImarKat = (d.simSource === '1' ? d.kat1 : d.kat2) || 5;
    sunumState.hedefKat = aktifImarKat;
    const rngK = document.getElementById('ms_rngAnimKat');
    if (rngK) rngK.value = aktifImarKat;
    const lblK = document.getElementById('ms_lblActiveKat');
    if (lblK) lblK.innerText = `${aktifImarKat} Kat`;
    const btnIdeal = document.getElementById('ms_btnIdealKat');
    if (btnIdeal) {
      btnIdeal.innerText = `✅ ${aktifImarKat} Kat (İmar Sınırı)`;
      btnIdeal.setAttribute('onclick', `msSelectAnimKat(${aktifImarKat})`);
    }
    msRecalculateAll();
  };

  function calcColumnMetrics(arsaNet, taks, emsal, kat, oran, cks, verimYuzde, satisM2) {
    const verim = (verimYuzde || 80) / 100;
    const hamTia = arsaNet * emsal * cks;
    const maxTaksTaban = arsaNet * taks;
    const gerekenTaban = kat > 0 ? (hamTia / kat) : hamTia;
    const fiiliTaban = Math.min(maxTaksTaban, gerekenTaban);
    const kullanilanTia = Math.min(hamTia, fiiliTaban * kat);
    const yananTia = Math.max(0, hamTia - kullanilanTia);
    const kullanilanIc = kullanilanTia * verim;
    const malikTopIc = kullanilanIc * (oran / 100);
    const mutTopIc = kullanilanIc - malikTopIc;
    const malikTopDeger = Math.round(malikTopIc * satisM2);
    return {
      hamTia, maxTaksTaban, gerekenTaban, fiiliTaban,
      kullanilanTia, yananTia, kullanilanIc,
      malikTopIc, mutTopIc, malikTopDeger
    };
  }

  function getDaireSinifEtiketi(m2Val) {
    if (m2Val >= 115) return '3+1 Geniş Daire';
    if (m2Val >= 85) return '2+1 Normal Daire';
    if (m2Val >= 65) return '2+1 Kompakt Daire';
    return '1+1 Daire';
  }

  function msRecalculateAll() {
    const d = sunumState.aktifData;
    const c1 = calcColumnMetrics(d.arsaNet, d.taks1, d.emsal1, d.kat1, d.oran1, d.cks, d.verim, d.satisM2);
    const c2 = calcColumnMetrics(d.arsaNet, d.taks2, d.emsal2, d.kat2, d.oran2, d.cks, d.verim, d.satisM2);

    const b1 = document.getElementById('ms_col1BurnBadge');
    if (b1) {
      b1.style.background = c1.yananTia > 5 ? '#fef08a' : '#dcfce7';
      b1.style.color = c1.yananTia > 5 ? '#991b1b' : '#166534';
      b1.innerText = c1.yananTia > 5 ? `🔥 -${Math.round(c1.yananTia)} m² TAKS Kaybı` : `✓ Tam Kullanım (TA:${Math.round(c1.fiiliTaban)}m²)`;
    }
    const b2 = document.getElementById('ms_col2BurnBadge');
    if (b2) {
      b2.style.background = c2.yananTia > 5 ? '#fef08a' : '#dcfce7';
      b2.style.color = c2.yananTia > 5 ? '#991b1b' : '#166534';
      b2.innerText = c2.yananTia > 5 ? `🔥 -${Math.round(c2.yananTia)} m² TAKS Kaybı` : `✓ Tam Kullanım (TA:${Math.round(c2.fiiliTaban)}m²)`;
    }

    const pastaArtisYuzde = c1.kullanilanIc > 0 ? (((c2.kullanilanIc - c1.kullanilanIc) / c1.kullanilanIc) * 100) : 0;
    const malikTopFarkM2 = c2.malikTopIc - c1.malikTopIc;
    const malikTopFarkTL = c2.malikTopDeger - c1.malikTopDeger;

    const pastaBox = document.getElementById('ms_pastaCompareBox');
    if (pastaBox) {
      pastaBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:4px; margin-bottom:6px; font-size:0.75rem;">
          <strong style="color:#0f172a;">📦 1. TOPLAM KULLANILABİLİR İNŞAAT PASTASI VE PAYLAŞIM DEĞİŞİMİ</strong>
          <span style="background:${pastaArtisYuzde >= 0 ? '#16a34a' : '#dc2626'}; color:#fff; padding:2px 8px; border-radius:4px; font-weight:800; font-size:0.7rem;">
            Pasta Büyümesi: ${pastaArtisYuzde >= 0 ? '+' : ''}%${pastaArtisYuzde.toFixed(1)}
          </span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; text-align:center; font-size:0.73rem;">
          <div style="background:#f8fafc; border:1.5px solid #93c5fd; border-radius:6px; padding:6px;">
            <div style="background:#1d4ed8; color:#fff; font-weight:800; border-radius:4px; padding:2px; margin-bottom:4px; font-size:0.68rem;">
              🟦 1. MEVCUT (TAKS:${d.taks1} • Emsal:${d.emsal1} • ${d.kat1}K)
            </div>
            <div><b>${Math.round(c1.kullanilanTia).toLocaleString('tr-TR')} m² TİA</b> ➔ <b style="color:#1d4ed8;">${Math.round(c1.kullanilanIc).toLocaleString('tr-TR')} m² Net İç</b></div>
            <div style="font-size:0.66rem; color:#475569; margin-top:3px;">👥 Malikler (%${d.oran1}): <b>${Math.round(c1.malikTopIc)} m²</b> | 🏗️ Müt: <b>${Math.round(c1.mutTopIc)} m²</b></div>
          </div>
          <div style="background:#f0fdf4; border:1.5px solid #4ade80; border-radius:6px; padding:6px;">
            <div style="background:#15803d; color:#fff; font-weight:800; border-radius:4px; padding:2px; margin-bottom:4px; font-size:0.68rem;">
              🟩 2. TADİLATLI (TAKS:${d.taks2} • Emsal:${d.emsal2} • ${d.kat2}K)
            </div>
            <div><b>${Math.round(c2.kullanilanTia).toLocaleString('tr-TR')} m² TİA</b> ➔ <b style="color:#15803d;">${Math.round(c2.kullanilanIc).toLocaleString('tr-TR')} m² Net İç</b></div>
            <div style="font-size:0.66rem; color:#475569; margin-top:3px;">👥 Malikler (%${d.oran2}): <b>${Math.round(c2.malikTopIc)} m²</b> | 🏗️ Müt: <b>${Math.round(c2.mutTopIc)} m²</b></div>
          </div>
        </div>
        <div style="margin-top:6px; background:#0f172a; color:#fff; padding:5px 10px; border-radius:6px; display:flex; justify-content:space-between; align-items:center; font-size:0.71rem;">
          <span>📊 <b>Tüm Maliklerin Toplam Kazanç Farkı:</b></span>
          <div>
            <span style="background:#16a34a; padding:2px 7px; border-radius:4px; font-weight:800; margin-right:6px;">${malikTopFarkM2 >= 0 ? '+' : ''}${Math.round(malikTopFarkM2).toLocaleString('tr-TR')} m² Net Daire</span>
            <span style="background:#fbbf24; color:#0f172a; padding:2px 7px; border-radius:4px; font-weight:800;">${malikTopFarkTL >= 0 ? '+' : ''}${malikTopFarkTL.toLocaleString('tr-TR')} ₺ Toplam Değer</span>
          </div>
        </div>
      `;
    }

    const payda = d.hissePayda || 10;
    const bolunum = d.daireBolunum || 2;
    const hisseArsaM2 = d.arsaNet / payda;
    const hIc1 = c1.malikTopIc / payda, hDeger1 = Math.round(hIc1 * d.satisM2);
    const hIc2 = c2.malikTopIc / payda, hDeger2 = Math.round(hIc2 * d.satisM2);
    const hFarkIc = hIc2 - hIc1, hFarkTL = hDeger2 - hDeger1;

    const daireBasi1 = hIc1 / bolunum, daireBasi2 = hIc2 / bolunum;

    // DAP Analiz Notu (3194 Ek Madde 8 & 22.11.2025 RG: 33085)
    let dapHtml = '';
    if (d.emsal2 <= d.emsal1 && d.taks2 > d.taks1) {
      dapHtml = `<div style="margin-top:6px; background:#ecfdf5; border:1px solid #10b981; padding:5px 8px; border-radius:6px; font-size:0.68rem; color:#065f46;">
        🟢 <b>Yasal DAP Durumu (3194 Ek m.8/3):</b> Toplam inşaat alanı (emsal) artırılmadan yalnız <b>TAKS (${d.taks1} ➔ ${d.taks2})</b>/kütle düzeltmesi yapıldığından 6306 kapsamında <b>Değer Artış Payı (DAP) = 0 ₺ (TAM MUAF)!</b>
      </div>`;
    } else if (d.emsal2 > d.emsal1) {
      const muafSinirEmsal = +(d.emsal1 * 1.20).toFixed(2);
      const asanEmsal = Math.max(0, +(d.emsal2 - muafSinirEmsal).toFixed(2));
      dapHtml = `<div style="margin-top:6px; background:#eff6ff; border:1px solid #60a5fa; padding:5px 8px; border-radius:6px; font-size:0.68rem; color:#1e3a8a;">
        ⚖️ <b>22.11.2025 DAP Yönetmeliği (m.6–7):</b> Riskli yapılarda <b>ilk %20 emsal artışı (${d.emsal1} ➔ ${muafSinirEmsal} arası) DAP'tan MUAFTIR (0 ₺)!</b> ${asanEmsal > 0 ? `%20'yi aşan <b>+${asanEmsal} emsal farkı</b> için oluşan değer artışının %90'ı DAP olarak doğar ve <b>Ek-Uzman-3 ile Müteahhide üstlendirilir</b>.` : `Yeni emsal (${d.emsal2}) %20 sınırında kaldığı için DAP doğmaz!`}
      </div>`;
    }

    const hissedarBox = document.getElementById('ms_hissedarCompareBox');
    if (hissedarBox) {
      hissedarBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:4px; margin-bottom:6px; font-size:0.75rem;">
          <strong style="color:#0f172a;">👤 2. TEK HİSSEDARIN (1/${payda} PAY = ${hisseArsaM2.toFixed(1)} m² ARSA) DAİRE VE SERVET KAZANCI</strong>
          <span style="background:#0f172a; color:#fbbf24; padding:2px 8px; border-radius:4px; font-weight:700; font-size:0.68rem;">Rayiç: ${d.satisM2.toLocaleString('tr-TR')} ₺/m²</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:0.72rem;">
          <div style="background:#f8fafc; border:1.5px solid #93c5fd; border-radius:6px; padding:7px;">
            <div style="font-weight:800; color:#1e3a8a; margin-bottom:4px;">🟦 1. SÜTUN HİSSEDAR HAKKI:</div>
            <div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:5px; margin-bottom:5px;">
              <strong style="font-size:0.95rem; color:#1d4ed8;">${hIc1.toFixed(1)} m² Net İç</strong>
              <strong style="font-size:0.88rem; color:#0f172a;">${hDeger1.toLocaleString('tr-TR')} ₺</strong>
            </div>
            <div style="background:#fff; border:1px solid #e2e8f0; padding:5px 8px; border-radius:5px;">
              👉 <b>${bolunum} Adet × ${daireBasi1.toFixed(1)} m²</b> (${getDaireSinifEtiketi(daireBasi1)})<br>
              <small style="color:#64748b;">Daire Başı Değer: ${Math.round(hDeger1 / bolunum).toLocaleString('tr-TR')} ₺</small>
            </div>
          </div>

          <div style="background:#f0fdf4; border:1.5px solid #4ade80; border-radius:6px; padding:7px;">
            <div style="font-weight:800; color:#166534; margin-bottom:4px;">🟩 2. SÜTUN (TADİLATLI) HİSSEDAR HAKKI:</div>
            <div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid #86efac; padding:5px 8px; border-radius:5px; margin-bottom:5px;">
              <strong style="font-size:0.95rem; color:#15803d;">${hIc2.toFixed(1)} m² Net İç</strong>
              <strong style="font-size:0.88rem; color:#15803d;">${hDeger2.toLocaleString('tr-TR')} ₺</strong>
            </div>
            <div style="background:#fff; border:1px solid #bbf7d0; padding:5px 8px; border-radius:5px;">
              👉 <b>${bolunum} Adet × ${daireBasi2.toFixed(1)} m²</b> (${getDaireSinifEtiketi(daireBasi2)})<br>
              <small style="color:#166534;">Daire Başı Değer: ${Math.round(hDeger2 / bolunum).toLocaleString('tr-TR')} ₺</small>
            </div>
          </div>
        </div>

        <div style="margin-top:7px; background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%); border:1.5px solid #f59e0b; padding:7px 10px; border-radius:7px; font-size:0.72rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong style="color:#0f172a;">🎯 TEK HİSSEDAR (1/${payda} PAY) NET KAZANÇ FARKI:</strong>
            <div>
              <span style="background:#16a34a; color:#fff; padding:3px 9px; border-radius:5px; font-weight:900; font-size:0.82rem; margin-right:6px;">
                📐 ${hFarkIc >= 0 ? '+' : ''}${hFarkIc.toFixed(1)} m² Net Daire
              </span>
              <span style="background:#0f172a; color:#fbbf24; padding:3px 9px; border-radius:5px; font-weight:900; font-size:0.82rem;">
                💰 ${hFarkTL >= 0 ? '+' : ''}${hFarkTL.toLocaleString('tr-TR')} ₺ Parasal Servet Farkı
              </span>
            </div>
          </div>
          <div style="margin-top:4px; color:#334155; font-size:0.69rem;">
            💡 <b>Toplantı Özeti:</b> Plan tadilatıyla hissedarın ${bolunum} tam dairesi <b>${daireBasi1.toFixed(1)}'er m²</b>'den <b>${daireBasi2.toFixed(1)}'er m²</b>'ye büyür; toplam daire değeri <b>${hDeger1.toLocaleString('tr-TR')} ₺</b>'den <b>${hDeger2.toLocaleString('tr-TR')} ₺</b>'ye yükselir!
          </div>
        </div>
        ${dapHtml}
      `;
    }

    updateLeftWarnText(Math.round(sunumState.hedefKat));
  }

  window.msSelectAnimKat = function(yeniKat) {
    const k = Math.max(1, Math.min(15, parseInt(yeniKat) || 7));
    sunumState.hedefKat = k;
    const rng = document.getElementById('ms_rngAnimKat');
    if (rng && parseInt(rng.value) !== k) rng.value = String(k);
    const lbl = document.getElementById('ms_lblActiveKat');
    if (lbl) lbl.innerText = `${k} Kat`;
    updateLeftWarnText(k);
  };

  function getActiveSimParams() {
    const d = sunumState.aktifData;
    const isCol1 = (d.simSource === '1');
    return {
      arsaNet: d.arsaNet || 0,
      cks: d.cks || 1.70,
      verim: (d.verim || 80) / 100,
      taks: (isCol1 ? d.taks1 : d.taks2) || 0.30,
      otherTaks: (isCol1 ? d.taks2 : d.taks1) || 0.40,
      emsal: (isCol1 ? d.emsal1 : d.emsal2) || 0.80,
      imarKat: (isCol1 ? d.kat1 : d.kat2) || 5
    };
  }

  function updateLeftWarnText(seciliKat) {
    const box = document.getElementById('ms_leftWarnBox');
    if (!box) return;
    const p = getActiveSimParams();
    if (p.arsaNet <= 0 || p.emsal <= 0) {
      box.style.cssText = 'background:#fffbeb; border:1.5px solid #f59e0b; color:#92400e; padding:7px 10px; border-radius:7px; font-size:0.71rem;';
      box.innerHTML = 'ℹ️ <b>Veri Girişi Bekleniyor:</b> Üstteki <b>Net Arsa (m²)</b>, <b>TAKS</b> ve <b>Emsal</b> kutularına parsel değerlerini girdiğinizde simülasyon otomatik başlar.';
      return;
    }
    const toplamTia = p.arsaNet * p.emsal * p.cks;
    const maxTaksTaban = p.arsaNet * p.taks;
    const gerekenTaban = toplamTia / seciliKat;
    const fiiliTaban = Math.min(maxTaksTaban, gerekenTaban);
    const kalanBahce = Math.max(0, p.arsaNet - fiiliTaban);
    const kullanilanTia = Math.min(toplamTia, fiiliTaban * seciliKat);
    const yananTia = Math.max(0, toplamTia - kullanilanTia);
    const yananIc = yananTia * p.verim;

    if (gerekenTaban > maxTaksTaban + 2) {
      box.style.cssText = 'background:#fef2f2; border:1.5px solid #dc2626; color:#7f1d1d; padding:7px 10px; border-radius:7px; font-size:0.7rem;';
      box.innerHTML = `🚨 <b>TAKS SINIRI ENGELİ (Max Taban %${Math.round(p.taks * 100)} = ${Math.round(maxTaksTaban)} m²):</b> <b>${Math.round(toplamTia)} m² TİA</b> hakkı <b>${seciliKat} kata</b> bölündüğünde <b>${Math.round(gerekenTaban)} m²</b> taban gerekir; TAKS izin vermediği için <b>-${Math.round(yananTia)} m² TİA (~${Math.round(yananIc)} m² Net Daire) YANAR!</b> (Çözüm: Kat artışı veya TAKS Plan Tadilatı).`;
    } else if (seciliKat > p.imarKat) {
      box.style.cssText = 'background:#fff7ed; border:1.5px solid #ea580c; color:#7c2d12; padding:7px 10px; border-radius:7px; font-size:0.7rem;';
      box.innerHTML = `⛔ <b>İMAR GABARİ SINIRI (${p.imarKat} KAT) AŞILDI:</b> İmar planı en fazla <b>${p.imarKat} kata</b> izin veriyor. Kat arttıkça bina tabanı <b>${Math.round(fiiliTaban)} m²</b>'ye büzülür ve her katta asansör/merdiven şaftı tekrarlandığı için net daire alanı küçülür!`;
    } else {
      box.style.cssText = 'background:#f0fdf4; border:1.5px solid #16a34a; color:#14532d; padding:7px 10px; border-radius:7px; font-size:0.7rem;';
      box.innerHTML = `✅ <b>İDEAL MİMARİ DENGE (${seciliKat} Kat — Taban: ${Math.round(fiiliTaban)} m² | Bahçe: ${Math.round(kalanBahce)} m² | Yanan Hak: 0 m²):</b> <b>${Math.round(toplamTia)} m² TİA</b> hakkımızın tamamı 0 kayıpla kullanılıyor; kalan <b>${Math.round(kalanBahce)} m² (%${Math.round((kalanBahce / p.arsaNet) * 100)})</b> açık otopark ve peyzaj bahçemizdir.`;
    }
  }

  function renderAnimCanvas() {
    const canvas = document.getElementById('ms_animCanvas');
    if (!canvas) return;
    const dpr = Math.min(2.0, window.devicePixelRatio || 1.5);
    const W = 620, H = 285;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr; canvas.height = H * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const p = getActiveSimParams();
    const kat = sunumState.guncelKat;
    const toplamTia = p.arsaNet * p.emsal * p.cks;
    const toplamIc = toplamTia * p.verim;
    const maxTaksTaban = p.arsaNet * p.taks;
    const gerekenTaban = toplamTia / Math.max(1, kat);
    const taksAsildi = gerekenTaban > maxTaksTaban + 2;
    const gabariAsildi = Math.round(kat) > p.imarKat;
    const fiiliTaban = Math.min(maxTaksTaban, gerekenTaban);
    const kullanilanTia = Math.min(toplamTia, fiiliTaban * kat);
    const kullanilanIc = kullanilanTia * p.verim;
    const yananTia = Math.max(0, toplamTia - kullanilanTia);
    const yananIc = yananTia * p.verim;
    const kalanBahce = Math.max(0, p.arsaNet - fiiliTaban);

    // Üst 3'lü Sayaç Güncellemesi
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setTxt('ms_cntTopTia', `${Math.round(toplamTia).toLocaleString('tr-TR')} m² TİA`);
    setTxt('ms_cntTopIc', `(${Math.round(toplamIc).toLocaleString('tr-TR')} m² Net İç)`);
    const kulYuzde = toplamTia > 0 ? Math.round((kullanilanTia / toplamTia) * 100) : 0;
    setTxt('ms_cntUsedTia', `${Math.round(kullanilanTia).toLocaleString('tr-TR')} m² (%${kulYuzde})`);
    setTxt('ms_cntUsedIc', `(${Math.round(kullanilanIc).toLocaleString('tr-TR')} m² Net İç)`);

    const elYanTia = document.getElementById('ms_cntBurnedTia');
    const elYanIc = document.getElementById('ms_cntBurnedIc');
    const boxBurn = document.getElementById('ms_boxBurned');
    if (yananTia > 5) {
      if (boxBurn) boxBurn.style.background = 'rgba(185,28,28,0.92)';
      if (elYanTia) { elYanTia.style.color = '#fef08a'; elYanTia.innerText = `-${Math.round(yananTia).toLocaleString('tr-TR')} m² YANDI!`; }
      if (elYanIc) { elYanIc.style.color = '#fff'; elYanIc.innerText = `(-${Math.round(yananIc).toLocaleString('tr-TR')} m² Net Kayıp)`; }
    } else {
      if (boxBurn) boxBurn.style.background = 'rgba(20,83,45,0.65)';
      if (elYanTia) { elYanTia.style.color = '#4ade80'; elYanTia.innerText = '0 m² (Kayıp Yok ✓)'; }
      if (elYanIc) { elYanIc.style.color = '#bbf7d0'; elYanIc.innerText = '(%100 Kullanılıyor)'; }
    }

    // Arka Plan
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(0.52, '#1e293b'); bg.addColorStop(0.53, '#064e3b'); bg.addColorStop(1, '#022c22');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const zeminY = 136, birimKatH = 8.2;
    ctx.fillStyle = '#334155'; ctx.fillRect(40, zeminY, W - 80, 16);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🅿️ -1. BODRUM OTOPARK & SIĞINAK (±0.00 KIRMIZI KOT ALTI)', W / 2, zeminY + 11);

    const maxTaksW = 300;
    const taksSolX = (W - maxTaksW) / 2, taksSagX = taksSolX + maxTaksW;
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = taksAsildi ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(taksSolX, 12); ctx.lineTo(taksSolX, zeminY);
    ctx.moveTo(taksSagX, 12); ctx.lineTo(taksSagX, zeminY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#fde047'; ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'right'; ctx.fillText(`TAKS Sınırı (%${Math.round(p.taks * 100)}) ▶`, taksSolX - 5, 22);
    ctx.textAlign = 'left'; ctx.fillText(`◀ Max ${Math.round(maxTaksTaban)} m² Taban`, taksSagX + 5, 22);

    const gabariY = zeminY - (p.imarKat * birimKatH);
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = gabariAsildi ? '#ef4444' : '#38bdf8';
    ctx.beginPath(); ctx.moveTo(40, gabariY); ctx.lineTo(W - 40, gabariY); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#7dd3fc'; ctx.fillText(`⬆️ İmar Sınırı (${p.imarKat} Kat)`, 44, Math.max(11, gabariY - 3));

    const dolulukOrani = maxTaksTaban > 0 ? Math.min(1.0, fiiliTaban / maxTaksTaban) : 0.5;
    const binaW = Math.max(85, maxTaksW * dolulukOrani);
    const bx = (W - binaW) / 2;
    const katTam = Math.max(1, Math.round(kat));
    const binaH = kat * birimKatH;

    for (let k = 0; k < katTam; k++) {
      const ky = zeminY - ((k + 1) * birimKatH);
      const isOver = (k + 1) > p.imarKat;
      ctx.fillStyle = isOver ? '#ef4444' : (taksAsildi ? '#f59e0b' : (k === 0 ? '#d97706' : (k % 2 === 0 ? '#2563eb' : '#1d4ed8')));
      ctx.fillRect(bx, ky, binaW, birimKatH - 1);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.6; ctx.strokeRect(bx, ky, binaW, birimKatH - 1);
    }

    if (taksAsildi && yananTia > 5) {
      const tasanW = Math.min(75, Math.max(30, ((gerekenTaban - maxTaksTaban) / Math.max(1, maxTaksTaban)) * 120));
      ctx.fillStyle = 'rgba(220,38,38,0.42)';
      ctx.fillRect(taksSolX - tasanW, zeminY - binaH, tasanW, binaH);
      ctx.fillRect(taksSagX, zeminY - binaH, tasanW, binaH);
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center';
      ctx.fillText(`🔥 -${Math.round(yananTia / 2)}m²`, taksSolX - tasanW / 2, zeminY - binaH / 2);
      ctx.fillText(`🔥 -${Math.round(yananTia / 2)}m²`, taksSagX + tasanW / 2, zeminY - binaH / 2);
    }

    // Kuşbakışı Parsel
    const pX = 70, pY = 160, pW = W - 140, pH = 114;
    ctx.fillStyle = '#15803d'; ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.strokeRect(pX, pY, pW, pH);
    ctx.fillStyle = '#bbf7d0'; ctx.textAlign = 'left';
    ctx.fillText(`🌳 KUŞBAKIŞI PARSEL: ${Math.round(p.arsaNet)} m² (Açık Bahçe: ${Math.round(kalanBahce)} m²)`, pX + 8, pY + 13);

    const tBoxW = pW * 0.60, tBoxH = pH * 0.66;
    const tBoxX = pX + (pW - tBoxW) / 2, tBoxY = pY + 20;
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#fde047'; ctx.strokeRect(tBoxX, tBoxY, tBoxW, tBoxH); ctx.restore();

    const izOran = Math.sqrt(dolulukOrani);
    const izW = Math.max(60, tBoxW * izOran), izH = Math.max(32, tBoxH * izOran);
    const izX = pX + (pW - izW) / 2, izY = tBoxY + (tBoxH - izH) / 2;
    ctx.fillStyle = taksAsildi ? '#dc2626' : '#0f172a';
    ctx.fillRect(izX, izY, izW, izH);
    ctx.strokeStyle = '#fbbf24'; ctx.strokeRect(izX, izY, izW, izH);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`BİNA TABAN İZİ (TA): ${Math.round(fiiliTaban)} m²`, izX + izW / 2, izY + izH / 2 + 3);

    ctx.restore();
  }

  function startAnimLoop() {
    function step() {
      if (!sunumState.acik) return;
      const diff = sunumState.hedefKat - sunumState.guncelKat;
      if (Math.abs(diff) > 0.02) sunumState.guncelKat += diff * 0.14;
      else sunumState.guncelKat = sunumState.hedefKat;
      renderAnimCanvas();
      sunumState.rafId = requestAnimationFrame(step);
    }
    if (sunumState.rafId) cancelAnimationFrame(sunumState.rafId);
    sunumState.rafId = requestAnimationFrame(step);
  }

  function stopAutoPlay() {
    sunumState.otoOynat = false;
    if (sunumState.otoTimer) { clearInterval(sunumState.otoTimer); sunumState.otoTimer = null; }
    const btn = document.getElementById('ms_btnAutoPlay');
    if (btn) { btn.style.background = '#fbbf24'; btn.style.color = '#0f172a'; btn.innerText = '▶️ Otomatik Oynat'; }
  }

  window.msToggleAutoPlay = function() {
    if (sunumState.otoOynat) { stopAutoPlay(); return; }
    sunumState.otoOynat = true;
    const btn = document.getElementById('ms_btnAutoPlay');
    if (btn) { btn.style.background = '#dc2626'; btn.style.color = '#fff'; btn.innerText = '⏹️ Durdur'; }
    const p = getActiveSimParams();
    const seq = [3, 4, p.imarKat, Math.min(14, p.imarKat + 3), p.imarKat];
    let i = 0;
    msSelectAnimKat(seq[0]);
    sunumState.otoTimer = setInterval(() => {
      if (!sunumState.acik || !sunumState.otoOynat) { stopAutoPlay(); return; }
      i = (i + 1) % seq.length;
      msSelectAnimKat(seq[i]);
    }, 3200);
  };

  window.msSetViewMode = function(mode) {
    sunumState.gorunumModu = mode;
    const grid = document.getElementById('ms_mainGrid');
    const left = document.getElementById('ms_leftCol');
    const right = document.getElementById('ms_rightCol');
    if (!grid || !left || !right) return;

    if (mode === 'sol') {
      grid.style.gridTemplateColumns = '1fr';
      left.style.display = 'flex'; right.style.display = 'none';
    } else if (mode === 'sag') {
      grid.style.gridTemplateColumns = '1fr';
      left.style.display = 'none'; right.style.display = 'flex';
    } else {
      grid.style.gridTemplateColumns = '1fr 1fr';
      left.style.display = 'flex'; right.style.display = 'flex';
    }
    ['Ikili', 'Sol', 'Sag'].forEach(k => {
      const b = document.getElementById('ms_view' + k);
      if (b) {
        const active = (k.toLowerCase() === mode);
        b.style.background = active ? '#fbbf24' : 'transparent';
        b.style.color = active ? '#0f172a' : '#fff';
      }
    });
  };

  window.msToggleFullscreen = function() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(injectMalikSunumStylesAndButtons, 120);
  });
})();
// 18. SADE VİDEO OYNATICI MODÜLÜ (GITHUB YÜKLEMESİ GEREKTİRMEZ - BOYUT SINIRSIZ SÜRÜKLE/SEÇ OYNAT)
(function initPratikVideoOynatici() {
  const LOCAL_VIDEOS = [
    {
      id: 'vid_1',
      title: '🎬 1. Kentsel Dönüşüm Rehberi: Modeller ve Sözleşme Kalkanları (10:18)',
      src: 'videos/kentsel-donusum-rehberi.mp4'
    },
    {
      id: 'vid_2',
      title: '🧭 2. Kentsel Dönüşüm Yol Haritası: Plan Tadilatı, Toplantılar ve İskan (07:40)',
      src: 'videos/kentsel-donusum-yol-haritasi.mp4'
    }
  ];

  function injectVideoTriggerButtons() {
    const topActions = document.querySelector('.top-actions');
    if (topActions && !document.getElementById('topVideoRehberBtn')) {
      const btn = document.createElement('button');
      btn.id = 'topVideoRehberBtn';
      btn.className = 'action-pill';
      btn.style.cssText = 'background:linear-gradient(135deg,#ec4899 0%,#be185d 100%); color:#ffffff; border-color:#f472b6; font-weight:800;';
      btn.innerHTML = '🎥 Video Oynat';
      btn.onclick = () => window.openVideoKutuphaneModal();
      topActions.insertBefore(btn, topActions.firstChild);
    }

    const heroBtnBar = document.querySelector('.section-card button[onclick*="openSplitTools"]');
    if (heroBtnBar && heroBtnBar.parentElement && !document.getElementById('heroVideoRehberBtn')) {
      const hBtn = document.createElement('button');
      hBtn.id = 'heroVideoRehberBtn';
      hBtn.style.cssText = 'background:linear-gradient(135deg,#db2777 0%,#9d174d 100%); color:#fff; border:2px solid #fbcfe8; padding:9px 15px; border-radius:8px; font-weight:800; font-size:0.84rem; cursor:pointer; box-shadow:0 4px 12px rgba(219,39,119,0.35);';
      hBtn.innerHTML = '🎥 Video Sunum Oynatıcı';
      hBtn.onclick = () => window.openVideoKutuphaneModal();
      heroBtnBar.parentElement.insertBefore(hBtn, heroBtnBar);
    }
  }

  function buildVideoPlayerModal() {
    let modal = document.getElementById('kdVideoRehberModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'kdVideoRehberModal';
    modal.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; background:rgba(15,23,42,0.96); z-index:4300; display:none; flex-direction:column; overflow:hidden; font-family:"Segoe UI",system-ui,sans-serif;';

    modal.innerHTML = `
      <!-- ÜST KONTROL BARI -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#831843 100%); color:#fff; padding:10px 16px; border-bottom:2px solid #f472b6; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span style="background:#f472b6; color:#0f172a; font-weight:900; font-size:0.76rem; padding:4px 10px; border-radius:6px;">🎬 VİDEO OYNATICI</span>
          <select id="vk_videoSelect" onchange="vkPlayPreset(this.value)" style="height:32px; border-radius:6px; border:1.5px solid #f472b6; background:#1e293b; color:#fce7f3; font-weight:800; font-size:0.82rem; padding:0 10px; min-width:360px; cursor:pointer;">
            ${LOCAL_VIDEOS.map(v => `<option value="${v.src}">${v.title}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <label style="background:#fbbf24; color:#0f172a; padding:6px 14px; border-radius:6px; font-weight:900; font-size:0.78rem; cursor:pointer; box-shadow:0 2px 8px rgba(251,191,36,0.4);">
            📂 Bilgisayardan Video Seç ve Oynat (Boyut Sınırı Yok)
            <input type="file" id="vk_filePicker" accept="video/*" onchange="vkPlayLocalFile(this.files[0])" style="display:none;">
          </label>
          <button type="button" onclick="vkCloseModal()" style="background:#dc2626; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-weight:800; font-size:0.78rem; cursor:pointer;">✕ Kapat</button>
        </div>
      </div>

      <!-- VİDEO SAHNESİ (SÜRÜKLE-BIRAK DESTEKLİ) -->
      <div id="vk_dropZone" style="flex:1; display:flex; flex-direction:column; padding:12px; overflow:hidden; min-height:0;">
        <div style="flex:1; background:#000; border:2px solid #334155; border-radius:12px; position:relative; display:flex; align-items:center; justify-content:center; overflow:hidden;">
          <video id="vk_videoPlayer" controls preload="metadata" style="width:100%; height:100%; max-height:80vh; object-fit:contain; outline:none;"></video>

          <!-- GITHUB ÜZERİNDEYKEN DOSYA SEÇME / SÜRÜKLEME EKRANI -->
          <div id="vk_selectOverlay" style="display:none; position:absolute; inset:0; background:rgba(15,23,42,0.94); color:#fff; flex-direction:column; align-items:center; justify-content:center; padding:24px; text-align:center;">
            <div style="font-size:3rem; margin-bottom:10px;">🎬</div>
            <h3 style="margin:0 0 8px 0; color:#fbbf24; font-size:1.25rem;">Oynatmak İstediğiniz Videoyu Seçin veya Buraya Sürükleyin</h3>
            <p style="font-size:0.86rem; color:#cbd5e1; max-width:520px; line-height:1.5; margin-bottom:18px;">
              GitHub'ın 25 MB dosya sınırına takılmadan, bilgisayarınızdaki <b>54 MB+ yüksek kalitedeki videoları</b> doğrudan seçerek veya bu ekrana sürükleyip bırakarak anında oynatabilirsiniz.
            </p>
            <label style="background:linear-gradient(135deg,#fbbf24 0%,#f59e0b 100%); color:#0f172a; padding:12px 24px; border-radius:10px; font-weight:900; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 20px rgba(245,158,11,0.35);">
              📂 Videoyu Seç ve Hemen Oynat (.mp4 / .mov)
              <input type="file" accept="video/*" onchange="vkPlayLocalFile(this.files[0])" style="display:none;">
            </label>
          </div>
        </div>

        <!-- ALT HIZ VE TAM EKRAN BARI -->
        <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; color:#cbd5e1; font-size:0.78rem; padding:0 4px;">
          <div id="vk_statusText" style="font-weight:700; color:#94a3b8;">💡 Videoyu ekrana sürükleyip bırakarak da açabilirsiniz.</div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span>⚡ Hız:</span>
            <button type="button" onclick="vkSetSpeed(1.0)" style="background:#1e293b; color:#fff; border:1px solid #475569; padding:4px 10px; border-radius:5px; font-weight:700; cursor:pointer;">1x</button>
            <button type="button" onclick="vkSetSpeed(1.25)" style="background:#1e293b; color:#fde047; border:1px solid #475569; padding:4px 10px; border-radius:5px; font-weight:700; cursor:pointer;">1.25x</button>
            <button type="button" onclick="vkSetSpeed(1.5)" style="background:#1e293b; color:#4ade80; border:1px solid #475569; padding:4px 10px; border-radius:5px; font-weight:700; cursor:pointer;">1.5x</button>
            <button type="button" onclick="vkFullscreen()" style="background:#2563eb; color:#fff; border:none; padding:5px 12px; border-radius:5px; font-weight:800; cursor:pointer;">⛶ Tam Ekran</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const player = modal.querySelector('#vk_videoPlayer');
    const overlay = modal.querySelector('#vk_selectOverlay');
    const dropZone = modal.querySelector('#vk_dropZone');

    player.addEventListener('error', () => { overlay.style.display = 'flex'; });
    player.addEventListener('loadeddata', () => { overlay.style.display = 'none'; });

    // Sürükle-Bırak (Drag & Drop) ile Video Oynatma
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); });
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        window.vkPlayLocalFile(e.dataTransfer.files[0]);
      }
    });

    return modal;
  }

  window.openVideoKutuphaneModal = function() {
    const modal = buildVideoPlayerModal();
    modal.style.display = 'flex';
    const sel = document.getElementById('vk_videoSelect');
    if (sel) window.vkPlayPreset(sel.value);
  };

  window.vkCloseModal = function() {
    const modal = document.getElementById('kdVideoRehberModal');
    const player = document.getElementById('vk_videoPlayer');
    if (player) player.pause();
    if (modal) modal.style.display = 'none';
  };

  window.vkPlayPreset = function(srcPath) {
    const player = document.getElementById('vk_videoPlayer');
    const overlay = document.getElementById('vk_selectOverlay');
    const status = document.getElementById('vk_statusText');
    if (overlay) overlay.style.display = 'none';
    if (status) status.innerText = `🎬 Kaynak: ${srcPath}`;
    if (player) {
      player.src = srcPath;
      player.load();
    }
  };

  window.vkPlayLocalFile = function(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const player = document.getElementById('vk_videoPlayer');
    const overlay = document.getElementById('vk_selectOverlay');
    const status = document.getElementById('vk_statusText');
    if (overlay) overlay.style.display = 'none';
    if (status) status.innerText = `📂 Oynatılan Video: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`;
    if (player) {
      player.src = url;
      player.play().catch(() => {});
    }
  };

  window.vkSetSpeed = function(rate) {
    const player = document.getElementById('vk_videoPlayer');
    if (player) player.playbackRate = rate;
  };

  window.vkFullscreen = function() {
    const player = document.getElementById('vk_videoPlayer');
    if (player && player.requestFullscreen) player.requestFullscreen().catch(() => {});
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(injectVideoTriggerButtons, 150);
  });
})();
// 19. ANA SAYFA VURUCU TANITIM METNİ VE ORİJİNAL SVG ÇOKLU YAPI ŞEMASI (TAŞMASIZ & A-B-C YAPI UYUMLU)
(function initHeroTextAndOriginalSvgFix() {
  const YENI_ANA_SAYFA_METNI = "İmar ve emsal analizlerinden A'dan Z'ye dönüşüm yol haritasına, koruyucu sözleşme şablonlarından canlı fizibilite simülasyonlarına kadar tüm kentsel dönüşüm sürecini tek merkezde buluşturan interaktif uzmanlık ve saha rehberi.";

  function updateHeroDescriptionText() {
    document.querySelectorAll('p').forEach(p => {
      const txt = (p.textContent || '').trim();
      if (txt.includes('Belediye e-imar okuma') && txt.includes('interaktif saha uygulaması')) {
        p.textContent = YENI_ANA_SAYFA_METNI;
        p.style.fontSize = '0.95rem';
        p.style.lineHeight = '1.55';
        p.style.color = '#e2e8f0';
      }
    });
  }

  // Orijinal SVG görünümünü birebir koruyan, sağdan taşmayan ve A-B-C yapılarıyla %100 uyumlu SVG
  function getOriginalStyleFixedSvgHTML() {
    return `<svg viewBox="0 0 940 425" style="width:100%; height:auto; background:#f8fafc; border-radius:8px; border:1px solid #cbd5e1; font-family:'Segoe UI', system-ui, sans-serif;">
      <!-- SENARYO A -->
      <rect x="12" y="10" width="916" height="92" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
      <circle cx="26" cy="27" r="5.5" fill="#dc2626"/>
      <text x="37" y="31" fill="#991b1b" font-size="12" font-weight="800">SENARYO A — PARSELDEKİ BÜTÜN YAPILARIN RİSKLİ OLMASI (Yönetmelik Madde 15/6 &amp; Örnek A)</text>
      
      <rect x="22" y="42" width="102" height="38" rx="5" fill="#dc2626"/>
      <text x="73" y="59" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">A Yapısı (Riskli)</text>
      <text x="73" y="72" fill="#fecaca" font-size="9.5" font-weight="700" text-anchor="middle">Arsa Payı: %35</text>

      <rect x="130" y="42" width="102" height="38" rx="5" fill="#dc2626"/>
      <text x="181" y="59" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">B Yapısı (Riskli)</text>
      <text x="181" y="72" fill="#fecaca" font-size="9.5" font-weight="700" text-anchor="middle">Arsa Payı: %25</text>

      <rect x="238" y="42" width="102" height="38" rx="5" fill="#dc2626"/>
      <text x="289" y="59" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">C Yapısı (Riskli)</text>
      <text x="289" y="72" fill="#fecaca" font-size="9.5" font-weight="700" text-anchor="middle">Arsa Payı: %40</text>

      <text x="356" y="50" fill="#1e293b" font-size="11" font-weight="700">• Karar Kuralı: <tspan font-weight="400">Parseldeki tüm yapılar (A, B, C) riskli olduğundan</tspan> BÜTÜN PAYDAŞLARIN &gt;%50'si <tspan font-weight="400">aranır.</tspan></text>
      <text x="356" y="68" fill="#1e293b" font-size="11" font-weight="700">• Saha Örneği A: <tspan font-weight="400">A Yapısı (%35) + B Yapısı (%25) anlaşır ise</tspan> <tspan fill="#059669" font-weight="800">➔ A + B = %60 (&gt;%50)</tspan> <tspan font-weight="400">ile tüm parselde karar alınır.</tspan></text>
      <text x="356" y="86" fill="#334155" font-size="10.5">• Katılmayan C Yapısı (%40) maliklerine Ek-8 ile 15 gün süre verilir; katılmazlarsa m.15/A açık artırma satışı yapılır.</text>

      <!-- SENARYO B -->
      <rect x="12" y="114" width="916" height="96" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.8"/>
      <circle cx="26" cy="131" r="5.5" fill="#059669"/>
      <text x="37" y="135" fill="#065f46" font-size="12" font-weight="800">SENARYO B — YALNIZ BAZI YAPILARIN RİSKLİ OLMASI VE RESEN İFRAZ (Yönetmelik Madde 15/7 &amp; Örnek B)</text>

      <rect x="22" y="146" width="84" height="44" rx="5" fill="#dc2626"/>
      <text x="64" y="164" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">A (RİSKLİ)</text>
      <text x="64" y="179" fill="#fef08a" font-size="9.5" text-anchor="middle">Oy Kullanır</text>

      <rect x="112" y="146" width="84" height="44" rx="5" fill="#dc2626"/>
      <text x="154" y="164" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">B (RİSKLİ)</text>
      <text x="154" y="179" fill="#fef08a" font-size="9.5" text-anchor="middle">Oy Kullanır</text>

      <line x1="214" y1="142" x2="214" y2="194" stroke="#0284c7" stroke-width="2.2" stroke-dasharray="4,3"/>
      <text x="214" y="204" fill="#0369a1" font-size="9.5" font-weight="800" text-anchor="middle">✂️ Resen İfraz</text>

      <rect x="232" y="146" width="108" height="44" rx="5" fill="#059669"/>
      <text x="286" y="164" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">C (RİSKSİZ YAPI)</text>
      <text x="286" y="179" fill="#d1fae5" font-size="9.5" text-anchor="middle">Kapsam Dışı</text>

      <text x="356" y="154" fill="#1e293b" font-size="11" font-weight="700">• Karar Kuralı: <tspan font-weight="400">Yalnızca</tspan> RİSKLİ YAPI (A ve B) PAYDAŞLARININ <tspan font-weight="400">kendi içinde</tspan> &gt;%50 çoğunluğu <tspan font-weight="400">aranır.</tspan></text>
      <text x="356" y="172" fill="#1e293b" font-size="11" font-weight="700">• Tapu Şerhi &amp; İfraz: <tspan font-weight="400">Şerh yalnız A ve B adresine işlenir; ifraz mümkünse A ve B alanı</tspan> RESEN İFRAZ <tspan font-weight="400">edilir.</tspan></text>
      <text x="356" y="190" fill="#334155" font-size="10.5">• C yapısı yıkılmaz ve mülkiyeti korunur <tspan font-style="italic">(Örnek B: A ve B'deki maliklerin %40 + %35 = %75 &gt; %50 kararı geçerlidir).</tspan></text>

      <!-- SENARYO C -->
      <rect x="12" y="222" width="916" height="92" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
      <circle cx="26" cy="239" r="5.5" fill="#f59e0b"/>
      <text x="37" y="243" fill="#92400e" font-size="12" font-weight="800">SENARYO C — İFRAZ MÜMKÜN DEĞİLSE VE PARSELDE RUHSATSIZ (KAÇAK) YAPI VARSA (m.15/7-c &amp; PAİY m.55/12)</text>

      <rect x="22" y="254" width="150" height="44" rx="5" fill="#dc2626"/>
      <text x="97" y="272" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">A Yapısı (Riskli Yıkıldı)</text>
      <text x="97" y="287" fill="#fef08a" font-size="9.5" text-anchor="middle">Yeni Ruhsat İstiyor</text>

      <rect x="180" y="254" width="160" height="44" rx="5" fill="#b45309"/>
      <text x="260" y="272" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">C Yapısı (Ruhsatsız/Kaçak)</text>
      <text x="260" y="287" fill="#fde68a" font-size="9.5" text-anchor="middle">İfraz Edilemiyor</text>

      <text x="356" y="263" fill="#991b1b" font-size="11" font-weight="700">• Kritik Engel (PAİY m.55/12): <tspan fill="#1e293b" font-weight="600">Parseldeki C kaçak yapısı ruhsata bağlanmadan / yıkılmadan ruhsat verilmez!</tspan></text>
      <text x="356" y="281" fill="#1e293b" font-size="10.5"><tspan font-weight="700">• Çözüm Yolu:</tspan> Min. ifraz şartı (örn. 1.200 m²) sağlanamıyorsa C yapısı için de riskli yapı tespiti yaptırılır</text>
      <text x="364" y="297" fill="#334155" font-size="10.5">veya imar mevzuatına uygun hale getirilerek/yıktırılarak tüm parsel bütün olarak projelendirilir.</text>

      <!-- SENARYO D -->
      <rect x="12" y="326" width="916" height="88" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
      <circle cx="26" cy="343" r="5.5" fill="#2563eb"/>
      <text x="37" y="347" fill="#1e40af" font-size="12" font-weight="800">SENARYO D — KAT İRTİFAKI OLMAYAN HİSSELİ ARSADA FİİLİ GECEKONDU / 91 HİSSEDAR MODELİ (Madde 7/2-a)</text>

      <rect x="22" y="358" width="150" height="44" rx="5" fill="#1d4ed8"/>
      <text x="97" y="376" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">1. Tespit Başvurusu</text>
      <text x="97" y="391" fill="#bfdbfe" font-size="9.5" text-anchor="middle">Fiili Yapı Sahibi (m.7/2-a)</text>

      <rect x="180" y="358" width="160" height="44" rx="5" fill="#047857"/>
      <text x="260" y="376" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">2. Yıkım Sonrası Karar</text>
      <text x="260" y="391" fill="#a7f3d0" font-size="9.5" text-anchor="middle">Tüm Hissedarlar &gt;%50</text>

      <text x="356" y="368" fill="#1e293b" font-size="11" font-weight="700">• Tespit Aşaması (m.7/2-a): <tspan font-weight="400">Arsa paylı tapuda risk tespitini binanın</tspan> FİİLİ SAHİBİ <tspan font-weight="400">olan hissedar yaptırır.</tspan></text>
      <text x="356" y="386" fill="#1e293b" font-size="10.5"><tspan font-weight="700">• Sözleşme Aşaması (m.15/2):</tspan> Yapı yıkıldıktan/risk kesinleştikten sonra yeni yapılacak binanın sözleşmesi</text>
      <text x="364" y="402" fill="#334155" font-size="10.5">tapudaki <tspan font-weight="700">tüm arsa hissedarları</tspan> <tspan font-style="italic">(Örn: Sinan Mah. 539/90 parsel 91 hissedar)</tspan> hisseleri oranında <tspan font-weight="700">&gt;%50</tspan> ile imzalanır.</text>
    </svg>`;
  }

  function replaceWithOriginalFixedSvg(root) {
    const scope = root || document;
    scope.querySelectorAll('svg').forEach(svg => {
      const txt = svg.textContent || '';
      if (txt.includes('SENARYO A') && txt.includes('SENARYO B') && txt.includes('SENARYO D')) {
        const temp = document.createElement('div');
        temp.innerHTML = getOriginalStyleFixedSvgHTML();
        svg.parentNode.replaceChild(temp.firstElementChild, svg);
      }
    });
  }

  function patchSemaGalleryDataSvg() {
    if (typeof SEMA_GALLERY_DATA !== 'undefined' && Array.isArray(SEMA_GALLERY_DATA)) {
      SEMA_GALLERY_DATA.forEach(item => {
        if (item && item.svg && item.svg.includes('SENARYO A') && item.svg.includes('SENARYO D')) {
          item.svg = getOriginalStyleFixedSvgHTML();
        }
      });
    }
  }

  const _origOpenSemaModal = typeof window.openSemaGalleryModal === 'function' ? window.openSemaGalleryModal : null;
  if (_origOpenSemaModal) {
    window.openSemaGalleryModal = function(...args) {
      patchSemaGalleryDataSvg();
      const res = _origOpenSemaModal.apply(this, args);
      const modal = document.getElementById('semaGalleryModal');
      if (modal) replaceWithOriginalFixedSvg(modal);
      return res;
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      updateHeroDescriptionText();
      patchSemaGalleryDataSvg();
      replaceWithOriginalFixedSvg(document);
    }, 100);
  });
})();
// 20. ÜST KOMUTA VE GEZİNME BARI (CİLT 1-4 & HIZLI ARAÇLAR) KURUMSAL TASARIM DÜZENLEYİCİ
(function initTopNavigationPolisher() {
  function polishTopCommandBar() {
    const topActions = document.querySelector('.top-actions');
    if (!topActions || !topActions.parentElement) return;
    const headerWrap = topActions.parentElement;
    headerWrap.classList.add('kd-polished-header');

    Array.from(headerWrap.children).forEach(child => {
      if (child !== topActions) {
        child.classList.add('kd-polished-cilt-row');
      }
    });

    if (!document.getElementById('kdTopBarPolishStyles')) {
      const st = document.createElement('style');
      st.id = 'kdTopBarPolishStyles';
      st.textContent = `
        .kd-polished-header {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%) !important;
          border: 1.5px solid #cbd5e1 !important;
          border-top: 3px solid #0f172a !important;
          border-radius: 12px !important;
          padding: 8px 10px !important;
          margin-bottom: 14px !important;
          box-shadow: 0 4px 15px rgba(15, 23, 42, 0.06) !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }
        .kd-polished-cilt-row {
          display: flex !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          gap: 6px !important;
          width: 100% !important;
          overflow-x: auto !important;
          padding-bottom: 6px !important;
          border-bottom: 1px solid #e2e8f0 !important;
          scrollbar-width: none !important;
        }
        .kd-polished-cilt-row::-webkit-scrollbar { display: none !important; }
        .kd-polished-cilt-row > a,
        .kd-polished-cilt-row > button {
          height: 34px !important;
          padding: 0 11px !important;
          border-radius: 8px !important;
          font-size: 0.78rem !important;
          font-weight: 800 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 5px !important;
          white-space: nowrap !important;
          text-decoration: none !important;
          transition: all 0.15s ease !important;
          box-sizing: border-box !important;
          flex: 1 1 auto !important;
        }
        .kd-polished-cilt-row > *:first-child {
          flex: 0 0 auto !important;
          background: #0f172a !important;
          color: #fbbf24 !important;
          border: 1.5px solid #0f172a !important;
        }
        .kd-polished-cilt-row > a:not(.active) {
          background: #ffffff !important;
          color: #1e293b !important;
          border: 1.5px solid #cbd5e1 !important;
        }
        .kd-polished-cilt-row > a:not(.active):hover {
          background: #f1f5f9 !important;
          border-color: #64748b !important;
          transform: translateY(-1px) !important;
        }
        .kd-polished-cilt-row > a.active {
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%) !important;
          color: #ffffff !important;
          border: 1.5px solid #1e40af !important;
          box-shadow: 0 3px 10px rgba(30, 58, 138, 0.25) !important;
        }
        .kd-polished-header .top-actions {
          display: flex !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          gap: 6px !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow-x: auto !important;
          scrollbar-width: none !important;
        }
        .kd-polished-header .top-actions::-webkit-scrollbar { display: none !important; }
        .kd-polished-header .top-actions > button,
        .kd-polished-header .top-actions > a,
        .kd-polished-header .top-actions .action-pill {
          height: 31px !important;
          padding: 0 10px !important;
          border-radius: 7px !important;
          font-size: 0.74rem !important;
          font-weight: 800 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 4px !important;
          white-space: nowrap !important;
          cursor: pointer !important;
          transition: all 0.15s ease !important;
          flex: 1 1 auto !important;
          box-sizing: border-box !important;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05) !important;
        }
        @media (max-width: 1100px) {
          .kd-polished-cilt-row, .kd-polished-header .top-actions { flex-wrap: wrap !important; }
        }
      `;
      document.head.appendChild(st);
    }

    const btns = Array.from(topActions.children);
    const kilavuzBtn = btns.find(b => (b.textContent || '').includes('Kılavuz'));
    if (kilavuzBtn && topActions.lastElementChild !== kilavuzBtn) {
      topActions.appendChild(kilavuzBtn);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(polishTopCommandBar, 180);
  });
})();

// 21. CİLT 1, 2, 3, 4 BİRLEŞİK EĞİTMEN GÖRSEL ATLASI VE 3 KADEMELİ AĞAÇ FİHRİST MOTORU
(function initAllVolumesEducatorMasterSystem() {

  function registerAllNewLawAndFormEntries() {
    if (typeof LAW_DB !== 'undefined') {
      Object.assign(LAW_DB, {
        '7269-hasar': {
          title: '7269 Sayılı Afet Kanunu (Az/Orta/Ağır Hasar & m.13, m.29 Hak Sahipliği) vs. 6306 Riskli Yapı (Ek-2 25m/8 Kat)',
          ref: 'Cilt 2 • Hasan Kurt Sunumu Slayt 5–9 & 60 (7269 s.K. m.13, m.29 ve 6306 Yön. Ek-2)',
          body: `<p><strong>1) Riskli Yapı Esasları (Ek-2) 25 m / 8 Kat Sınırı (Slayt 5):</strong> 6306 Uygulama Yönetmeliği Ek-2 Esasları, sadece DBYBHY Tablo 7.7 "diğer binalar" kapsamındaki, yüksekliği <strong>Hn ≤ 25 m veya zemin döşemesi üstü 8 katı geçmeyen</strong> betonarme ve yığma binaların risk belirlemesi için kullanılır. Daha yüksek katlı binalar ile <strong>çelik ve prefabrike betonarme</strong> binalarda DBYBHY/TBDY yöntemleri kullanılır. Ek-2 yöntemleri bina deprem performans değerlendirmesi ve güçlendirme amacıyla kullanılamaz!</p>
          <p><strong>2) Hasar Tespiti (7269) ile Riskli Yapı (6306) Farkı (Slayt 7 & 60):</strong> Depremde orta/ağır hasar gören her bina otomatik olarak 6306 kapsamına girmez; 6306 haklarından yararlanmak için <strong>yıkılmadan önce 6306 kapsamında Riskli Yapı olarak tespit edilmiş olması şarttır!</strong> Hasar kaydına itiraz <strong>30 gün içinde</strong> ÇŞİDB'ye, reddi halinde İdare Mahkemesine yapılır (İYUK Geçici Madde uyarınca YD itirazı kapalıdır, istinaf süresi <strong>15 gündür</strong>).</p>
          <p><strong>3) 7269 s.K. m.13 & m.29 Hak Sahipliği 4 Kritik Engel (Slayt 7–9):</strong> Orta hasarlı binalar <strong>1 yıl içinde</strong> tamir ettirilmezse yıktırılır (m.13). 7269 m.29 uyarınca; <strong>1- Tüzel kişilere</strong>, <strong>2- O yerde kendisine veya eşine ait müstakil hasarsız başka konutu/işyeri olanlara</strong>, <strong>3- Başkasının arsasına veya yapı yasaklı yere ruhsatsız yapı yapanlara</strong> ve <strong>4- Zorunlu Deprem Sigortası (DASK) yaptırmamış olanlara</strong> devletçe konut kredisi ve bina yardımı verilmez!</p>`
        },
        'imark-m39': {
          title: '3194 Sayılı İmar Kanunu Madde 39 – Yıkılacak Derecede Tehlikeli Yapılar (10 Gün Tebligat ve +%20 Masraf)',
          ref: 'Cilt 2 • Hasan Kurt Sunumu Slayt 13 (3194 s. İmar Kanunu Madde 39)',
          body: `<p><strong>3194 Sayılı İmar Kanunu Madde 39:</strong> Bir kısmı veya tamamının yıkılacak derecede tehlikeli olduğu belediye veya valilik tarafından tespit edilen yapıların sahiplerine tehlike derecesine göre bunun izalesi için belediye veya valilikçe <strong>10 gün içinde tebligat</strong> yapılır. Yapı sahibinin bulunmaması halinde binanın içindekilere tebligat yapılır; onlar da bulunmazsa tebligat varakası tebliğ yerine kaim olmak üzere tehlikeli yapıya asılır ve keyfiyet muhtarla birlikte bir zabıtla tespit edilir.</p>
          <p><strong>+%20 Fazlasıyla Tahsil ve Derhal Tahliye:</strong> Tebligatı müteakip süresi içinde yapı sahibi tarafından tamir edilerek veya yıktırılarak tehlike ortadan kaldırılmazsa bu işler belediye veya valilikçe yapılır ve <strong>masrafı %20 fazlası ile yapı sahibinden tahsil edilir.</strong> Tehlike durumu o yapı ve civarının boşaltılmasını icap ettiriyorsa <strong>mahkeme kararına lüzum kalmaksızın zabıta marifetiyle derhal tahliye ettirilir.</strong></p>`
        },
        'resen-tescil-7410': {
          title: '7410 Sayılı Kanun (6306 s.K. m.6 & Yön. m.15/A-16) – Satış İptalinde Resen Tescil, Kanuni İpotek ve 15 Günde Fark Ödeme',
          ref: 'Cilt 2 • Hasan Kurt Sunumu Slayt 16 (10.06.2022 RG - 7410 s.K. & 6306 Yön. m.15/A-16)',
          body: `<p><strong>1) Satış Bedelinin Eksik Hesaplandığı Gerekçesi HARİÇ İptal Edilirse:</strong> Yargı kararı ile satışın iptali halinde, Başkanlığın ilgili tapu müdürlüğüne bildirmesi üzerine, satışı yapılan arsa veya arsa payı (üçüncü bir kişiye devredilmemiş veya eski malik adına tescilini hukuken/fiilen imkânsız hale getiren bir uygulamaya tabi tutulmamış ise) <strong>resen eski maliki adına tescil edilir</strong> ve satış bedelinin iadesi sağlanıncaya kadar <strong>satış bedeli tutarında alıcı lehine KANUNİ İPOTEK tesis ve tescil edilir!</strong></p>
          <p><strong>2) Satış Bedelinin EKSİK HESAPLANDIĞI Gerekçesiyle İptal Edilirse:</strong> İhale ve tapu tescili bozulmaz! Yargı kararı, satış bedeli ile yargı kararında belirtilen şekilde hesaplanacak bedel arasındaki farkın (ihale tarihinden itibaren işleyecek yasal faizi ile birlikte - m.15/A-16) <strong>hisseyi satın alan malik tarafından hissesi satılan eski malike (Başkanlık/İdare bildiriminden itibaren en geç 15 gün içinde) ödenmesi suretiyle</strong> uygulanır.</p>`
        },
        'harciade-4adim': {
          title: 'Muafiyet Kapsamında Fazla Ödenen Harç ve Ücretlerin 4 Adımlı Yasal Faiziyle İade Süreci (VUK m.124 & İYUK)',
          ref: 'Cilt 2 • Hasan Kurt & Av. Senem Kiraz Sunumu Slayt 38–41 (TKGM 2024/1 Genelgesi)',
          body: `<p><strong>1. Adım — İdari Başvuru (İYUK m.10, 11):</strong> Geriye dönük <strong>5 yıl içinde</strong> tahsil edilmiş tapu harçları ve noter harçları/damga vergisi için <em>İlgili Vergi Dairesine</em>; belediyelere ödenen otopark ücreti dahil harç ve ücretler için ödeme tarihinden itibaren <strong>30 gün içinde</strong> <em>İlgili Belediyeye</em> düzeltme/iade başvurusu yapılır.</p>
          <p><strong>2. Adım — Şikayet Başvurusu (VUK m.124):</strong> Vergi dairesince reddedilen/zımnen reddedilen harçlar için <em>Hazine ve Maliye Bakanlığı Gelir İdaresi Başkanlığına</em> şikayet başvurusu yapılır (mahkemelerin "idari merci tecavüzü" kararı vermemesi için kritik adımdır).</p>
          <p><strong>3. Adım — Vergi / İdare Mahkemesi Davası:</strong> Harçlar için <em>Vergi Mahkemesine</em>, ücretler için <em>İdare Mahkemesine</em> dava açılır (Ödeme sırasında <strong>İhtirazi Kayıt</strong> konulması ve avukat vekaletnamesine <strong>VUK m.95 yetkisi</strong> ekletilmesi süreci hızlandırır).</p>
          <p><strong>4. Adım — Kesinleşme Beklenmeden Yasal Faiziyle İade:</strong> Gerekçeli kararın tebliği ile (<strong>kesinleşme şartı aranmaksızın!</strong>) ilgili vergi dairesine başvurularak <strong>ödeme tarihinden itibaren işlemiş YASAL FAİZİ ile birlikte</strong> iade alınır.</p>`
        },
        'kd-davalar': {
          title: 'Kentsel Dönüşüm Kapsamındaki 7 Dava Türü, Görevli Mahkemeler, Arabuluculuk ve Kritik Dava Engelleri',
          ref: 'Cilt 2 • Hasan Kurt Sunumu Slayt 51–57 (KMK m.3, TBK m.113, TMK m.716, İYUK)',
          body: `<p><strong>1) Arsa Payı Düzeltme Davası (Sulh Hukuk - Arabuluculuk Şart):</strong> Kat irtifakı/mülkiyeti kurulumundan beri <strong>ilk elden malik olanların dava hakkı yoktur; bina yıkıldıktan sonra da açılamaz!</strong><br>
          <strong>2) Karar İptali Davaları:</strong> 6306 Bina Ortak Karar Protokolü iptali <strong>Asliye Hukuk Mahkemesinde</strong>; KMK genel kurul kararı iptali (arabuluculuk şartıyla) <strong>Sulh Hukuk Mahkemesinde</strong> açılır.<br>
          <strong>3) Sözleşme İptali / Uyarlanması (Asliye Hukuk):</strong> Yargıtay'a göre <strong>yalnızca sözleşmeyi imzalayanlar</strong> açabilir.<br>
          <strong>4) Nama İfaya İzin (TBK m.113 - Asliye Hukuk, Arabuluculuk Şart):</strong> Müteahhit temerrüde düşerse gideri müteahhide ait olmak üzere işin tamamlanması iznidir.<br>
          <strong>5) Tescile Zorlama / Ferağa İcbar (TMK m.716 - Asliye Hukuk, Arabuluculuk Şart):</strong> İnşaatı bitiren yükleniciye hisse devretmeyen malike karşı açılır.<br>
          <strong>6) Tapu İptal ve Tescil & Alacak/Tazminat (Asliye Hukuk):</strong> Edimini yerine getirmeyen yükleniciye devredilen tapuların iptali.<br>
          <strong>7) İdari Davalar (İdare/Vergi Mahkemesi - 30 Gün):</strong> Tebligatta özel süre yazmıyorsa Danıştay İBK (E:2021/2, K:2022/1) uyarınca <strong>60 günlük genel dava süresi</strong> uygulanır.</p>`
        },
        'r01-rapor-hesap': {
          title: 'Sunum 3.2: Açıklamalı R01 Riskli Yapı Tespit Raporu (8,50 MPa Karot Hesabı) ve 900001/1 Parsel (%60) Hazırun Kuralı',
          ref: 'Cilt 3 • Sunum 3.2 (36 Slayt + 28 Sayfa PDF/Word) • 6306 Yön. Ek-2 RYTEİE Bölüm 4',
          body: `<p><strong>1) Kurgusal Bina ve S01–S12 Rölövesi (Slayt 2, 13–14):</strong> Antalya Kepez Örnek Mah. 900001 ada 1 parsel (800 m² arsa), bodrumsuz Zemin + 3 normal kat (4 kat, 12 m yükseklik, 10×20 m = 200 m² kat oturumu, toplam 800 m², 8 daire). Zeminde 12 kolon (S01: 30×50 cm, S02: 30×60 cm), perde yok; statik proje temin edilemediği için sınırlı bilgi düzeyi.</p>
          <p><strong>2) 6 Karot Numunesi ve 8,50 MPa Mevcut Beton Dayanımı Hesabı (Slayt 15):</strong><br>
          • Karot Değerleri: <code>K01=9,2 | K02=10,5 | K03=11,1 | K04=9,8 | K05=10,3 | K06=9,1 MPa</code>.<br>
          • Aritmetik Ortalama: <code>(9,2 + 10,5 + 11,1 + 9,8 + 10,3 + 9,1) / 6 = 10,0 MPa</code>.<br>
          • RYTEİE Bölüm 4 Mevcut Beton Dayanımı: <code>0,85 × 10,0 =</code> <strong><code>8,50 MPa</code></strong>.</p>
          <p><strong>3) Hazırun ve Arsa Payı Hesap Cetveli (Slayt 3 & 23 - Örnek 08):</strong> Bütün paylar 100/100; toplantıda temsil 70/100 (%70); Kabul oyu <strong>60/100 (%60 - Ali 20 + Ayşe 15 + Mehmet 15 + Fatma 10)</strong>; Ret oyu 10/100 (Hasan); Katılmayan 30/100 (Zeynep, Murat, Elif). <strong>Payda toplantıya gelenlerin %70 payı değil, tüm parsel payıdır (100/100)!</strong></p>`
        },
        'urbannest-hesaplar': {
          title: 'Sunum 3.3 (UrbanNest 87 Slayt): 1.200 m² Alan Bütçesi (20 Daire), Şerefiye (±225.000 TL) ve 39 Milyon TL Finansman Açığı',
          ref: 'Cilt 3 • Sunum 3.3 (UrbanNest Kentsel Dönüşüm Eğitim Programı - 87 Slayt)',
          body: `<p><strong>1) 1.200 m² Eğitim Parseli Alan Bütçesi (Slayt 18–19):</strong> TAKS (0,40) = <strong>480 m²</strong>; KAKS (1,50) = <strong>1.800 m²</strong>; 5 kat × 450 m² = <strong>2.250 m²</strong> üst yapı (+450 m² emsal dışı). <code>2.250 − 450 m² ortak alan = 1.800 m²</code> daire brütü ➔ <code>1.800 ÷ 90 m² =</code> <strong><code>20 Bağımsız Bölüm</code></strong>.</p>
          <p><strong>2) Şerefiye ve Denkleştirme Hesabı (Slayt 45–46):</strong> Eşit haklı (hedef: 90 eşdeğer m²) 3 malik ve 50.000 TL/eşdeğer m² birim değerde:<br>
          • <strong>D1 (90 m² × 0,95 = 85,5 eşd. m²):</strong> Malik A'ya tahsis ➔ <code>4,5 × 50.000 =</code> <strong><code>225.000 TL Alacak</code></strong>.<br>
          • <strong>D2 (90 m² × 1,00 = 90,0 eşd. m²):</strong> Malik B'ye tahsis ➔ <strong><code>0 TL (Denge)</code></strong>.<br>
          • <strong>D3 (90 m² × 1,05 = 94,5 eşd. m²):</strong> Malik C'ye tahsis ➔ <code>4,5 × 50.000 =</code> <strong><code>225.000 TL Ödeme</code></strong>.</p>
          <p><strong>3) Kat Karşılığı Fizibilite ve 39 Milyon TL Finansman Açığı (Slayt 58–59 & 75–77):</strong><br>
          • <strong>Toplam Maliyet:</strong> İnşaat (3.000 m² × 25.000 TL = 75 mn) + Proje (5 mn) + Yıkım (2 mn) + Finansman (4 mn) + Beklenmeyen (9 mn) = <strong><code>95 Milyon TL</code></strong>.<br>
          • <strong>Yüklenici Geliri (%40 = 8 Daire):</strong> <code>8 daire × 7 mn TL =</code> <strong><code>56 Milyon TL</code></strong>.<br>
          • <strong>Kâr Öncesi Finansman Açığı:</strong> <code>95 − 56 =</code> <strong><code>39,0 Milyon TL</code></strong> (Eşit 12 malik için kişi başı <strong><code>3,25 Milyon TL / malik</code></strong> katkı).</p>`
        }
      });
    }

    if (typeof YON_EK_DB !== 'undefined') {
      Object.assign(YON_EK_DB, {
        'Ek-12-Tutanak': {
          title: 'EK-12 TUTANAK: Toplantının Yerinin, Tarihinin ve Saatinin Tüm Paydaşlara İlan Suretiyle Bildirildiğine Dair Resmi Tutanak',
          ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (06.02.2026 KDB Resmi Form Arşivi)',
          formText: `6306 Sayılı Kanun Kapsamındaki Riskli Yapıların Yerine Yapılacak Yeni Uygulamalara İlişkin Karar Alınmak Üzere Düzenlenecek Toplantının Yerinin, Tarihinin ve Saatinin Tüm Paydaşlara İlan Suretiyle Bildirildiğine Dair Tutanak (EK-12 TUTANAK)\n\n[ANTALYA] ili, [İLÇE] ilçesi, tapuda [MAHALLE] mahallesi, [ADA] ada ve [PARSEL] parselde kayıtlı ve [ANTALYA] ili, [İLÇE] ilçesi, [MAHALLE] mahallesi, [CADDE/SOKAK] No: [...] adresinde yer alan yapı, 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun kapsamında [YKN] Yapı Kimlik Numarası (YKN) ile "Riskli Yapı" olarak tespit edilmiştir.\n\n6306 sayılı Kanun kapsamındaki riskli yapıların yerine yapılacak yeni uygulamalara ilişkin karar alınmak üzere yapılacak olan toplantının yerinin ve zamanının maliklere bildirilmesi maksadıyla düzenlenen Ek-12 no.lu form, ...../...../2026 tarihinde on beş (15) gün süre ile ilan edilmek üzere teslim alınmıştır.\n\nMUHTAR (Ad Soyad / Mühür / İmza)                   BİLDİRİMİ YAPAN KİŞİ (Ad Soyad / İmza)\n\n*İşbu belge, bildirimi yapacak kişi tarafından Ek-12 no'lu formun muhtarlığa getirildiği gün ilgililerce imzalanarak, ilgili Müdürlük/İdareye teslim edilecektir.`
        },
        'Ek-12-Bilgi-Notu': {
          title: 'ARAAD TOPLANTI BİLGİLENDİRME NOTU: Toplantı Süreci ve Sonrasındaki İşlemlere İlişkin Resmi Bilgilendirme Notu',
          ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (Ek-12 İle Birlikte Tebliğ Edilmesi Zorunludur)',
          formText: `6306 SAYILI KANUN KAPSAMINDAKİ RİSKLİ YAPILARIN YERİNE YAPILACAK UYGULAMALARA YÖNELİK TOPLANTI SÜRECİ VE SONRASINDAKİ İŞLEMLERE İLİŞKİN BİLGİLENDİRME NOTU\n\n1- Yapının riskli olduğu kesinleştikten sonra, riskli yapının yıktırılıp yıktırılmadığına bakılmaksızın, yapılacak yeni uygulamalara ilişkin toplantı yapılır.\n2- Bu toplantı, yapının paydaşı olup olmadıkları gözetilmeksizin maliklerden birinin çağrısı üzerine düzenlenir. Toplantının yeri, tarihi ve saati tüm maliklere (noterle veya muhtarlıkta/bina kapısında 15 gün ilanla) bildirilir.\n3- Toplantıda oy birliği sağlanamazsa parselde hisseleri oranında tüm maliklerin SALT ÇOĞUNLUĞU (>%50) ile karar alınır ve imzalanarak tutanağa bağlanır.\n4- Alınan karar ve anlaşma şartlarını ihtiva eden teklif, karara katılmayanlara Ek-8 ile bildirilir; 15 günlük sürede kabul edilmezse katılmayanların hisseleri açık artırma usulü ile satılır.`
        }
      });
    }
  }

  function updateAllSidebarsTo3LevelTree() {
    const groups = document.querySelectorAll('#fihristList .cilt-group');
    if (groups.length < 4) return;

    // CİLT 1 FİHRİST AĞACI
    const ul1 = groups[0].querySelector('.cilt-links');
    if (ul1) {
      ul1.innerHTML = `
        <li><a href="cilt1.html#bolum-1" class="fihrist-ppt-title">📊 SUNUM 1.1: Belediye E-İmar Rehberi (30 Slayt)</a></li>
        <li><a href="cilt1.html#s1-b1" class="fihrist-bolum-title">📁 Bölüm 1: Ekran & İlk 60 Sn Kontrol</a></li>
        <li><a href="cilt1.html#s1-b1-1" class="fihrist-alt-title">↳ 1.1. 6 Beceri & 3 Bölümlü Ekran Şeması</a></li>
        <li><a href="cilt1.html#s1-b1-2" class="fihrist-alt-title">↳ 1.2. Kısaltmalar & 7 Adımda Okuma</a></li>
        <li><a href="cilt1.html#s1-b2" class="fihrist-bolum-title">📁 Bölüm 2: Ölçek, Sınırlar & Kodlar</a></li>
        <li><a href="cilt1.html#s1-b2-1" class="fihrist-alt-title">↳ 2.1. Ölçek Cetveli, 5 Sınır & Kadastro/Terk</a></li>
        <li><a href="cilt1.html#bolum-1-nizam" class="fihrist-alt-title">↳ 2.2. Nizam Kütleleri & 220m² Yapı Zarfı</a></li>
        <li><a href="cilt1.html#s1-b3" class="fihrist-bolum-title">📁 Bölüm 3: Doğrulama & 6 Kritik Hata</a></li>
        <li><a href="cilt1.html#bolum-1-hatalar" class="fihrist-alt-title">↳ 3.1. Üst Üste Semboller, Kronoloji & 12 Kontrol</a></li>
        <li><a href="cilt1.html#bolum-2" class="fihrist-ppt-title">📊 SUNUM 1.2: EK-1d Plan Gösterimleri (32 Slayt)</a></li>
        <li><a href="cilt1.html#s2-b1" class="fihrist-bolum-title">📁 Bölüm 1: 5 Bileşen & 12 Sınır Çizgisi Atlası</a></li>
        <li><a href="cilt1.html#s2-b2" class="fihrist-bolum-title">📁 Bölüm 2: Taramalı & RGB Arazi Kullanım Atlası</a></li>
        <li><a href="cilt1.html#s2-b3" class="fihrist-bolum-title">📁 Bölüm 3: Piktogramlar (Üçgen/Kare) & 7 Hüküm</a></li>
        <li><a href="cilt1.html#bolum-3" class="fihrist-ppt-title">📊 SUNUM 1.3: İnşaat Alanı & 1,70 Çıkma (7 Slayt)</a></li>
        <li><a href="cilt1.html#bolum-4" class="fihrist-ppt-title">📊 SUNUM 1.4 & 1.5: Antalya Saha Vakaları (3 Vaka)</a></li>
        <li><a href="cilt1.html#s4-vaka1" class="fihrist-bolum-title">📁 Vaka 1: Muratpaşa 1291/8 (435 m² - 15 Daire)</a></li>
        <li><a href="cilt1.html#bolum-4-kepez" class="fihrist-bolum-title">📁 Vaka 2: Kepez 27594/1 (16.250 m² - 12 Slayt)</a></li>
        <li><a href="cilt1.html#bolum-4-muratpasa-1272" class="fihrist-bolum-title">📁 Vaka 3: Muratpaşa 1272/26 (482 m² Kat Planları)</a></li>
        <li><a href="cilt1.html#bolum-5" class="fihrist-ppt-title">📎 Cilt 1 Ekler Arşivi (Ek-1A .. Ek-1G)</a></li>
        <li><a href="cilt1.html#bolum-6" class="fihrist-ppt-title">🎓 Cilt 1 Sınav & Vaka Değerlendirme Testi (10 Soru)</a></li>
      `;
    }

    // CİLT 2 FİHRİST AĞACI
    const ul2 = groups[1].querySelector('.cilt-links');
    if (ul2) {
      ul2.innerHTML = `
        <li><a href="cilt2.html#bolum-1" class="fihrist-ppt-title">📊 SUNUM 2.1: Süreç & Uygulama Sorunları (63 Slayt)</a></li>
        <li><a href="cilt2.html#s21-b1" class="fihrist-bolum-title">📁 Bölüm 1: Tanımlar, Ek-2 & 7269 Hasar (Slayt 1–9)</a></li>
        <li><a href="cilt2.html#bolum-2" class="fihrist-bolum-title">📁 Bölüm 2: Süreç, İmar m.39 & 7410 (Slayt 10–16)</a></li>
        <li><a href="cilt2.html#bolum-4" class="fihrist-bolum-title">📁 Bölüm 3 & 4: Değişiklikler & Sorunlar (Slayt 17–36)</a></li>
        <li><a href="cilt2.html#bolum-5" class="fihrist-bolum-title">📁 Bölüm 5: Muafiyet, Harç İadesi & KDV (Slayt 37–44)</a></li>
        <li><a href="cilt2.html#bolum-6" class="fihrist-bolum-title">📁 Bölüm 6–9: Fesih, 7 Dava, İmar K. & 8 SSS (Slayt 45–61)</a></li>
        <li><a href="cilt2.html#bolum-1-yolharitasi" class="fihrist-ppt-title">📊 SUNUM 2.2: 16 Ana Konu, 10 Aşama & 7 Adım (46 Slayt)</a></li>
        <li><a href="cilt2.html#bolum-3" class="fihrist-ppt-title">📊 SUNUM 2.3: 6306 Yönetmelik & Tevhit (16 Slayt)</a></li>
        <li><a href="cilt2.html#bolum-3-tevhit" class="fihrist-bolum-title">📁 İki Riskli Parsel Tevhidi (m.15/8) & Aktarım</a></li>
        <li><a href="cilt2.html#bolum-7" class="fihrist-ppt-title">📊 SUNUM 2.4: Çoklu Ruhsatsız Yapılar (15 Slayt)</a></li>
        <li><a href="cilt2.html#bolum-8" class="fihrist-ppt-title">📊 SUNUM 2.5: 91 Hissedar & 15 Dk Toplantı (50 Slayt)</a></li>
        <li><a href="cilt2.html#bolum-9" class="fihrist-ppt-title">📎 Cilt 2 Ekler: Kararlar, İlan & Ek-12/13 Formları</a></li>
        <li><a href="cilt2.html#bolum-10" class="fihrist-ppt-title">🎓 Cilt 2 Sınav & Vaka Değerlendirme Testi (12 Soru)</a></li>
      `;
    }

    // CİLT 3 FİHRİST AĞACI
    const ul3 = groups[2].querySelector('.cilt-links');
    if (ul3) {
      ul3.innerHTML = `
        <li><a href="cilt3.html#bolum-1" class="fihrist-ppt-title">📊 SUNUM 3.1: Örnek KD Dosyası (24 Slayt + Word)</a></li>
        <li><a href="cilt3.html#bolum-2" class="fihrist-bolum-title">📁 A1–H5 Evrak Kontrol & 10 Yüklenici Kriteri</a></li>
        <li><a href="cilt3.html#bolum-r01" class="fihrist-ppt-title">📊 SUNUM 3.2: 900001/1 Parsel & R01 Raporu (36 Slayt)</a></li>
        <li><a href="cilt3.html#s32-b2" class="fihrist-bolum-title">📁 R01 Teknik Raporu (8,50 MPa) & Örnek 01–16</a></li>
        <li><a href="cilt3.html#bolum-urbannest" class="fihrist-ppt-title">📊 SUNUM 3.3: UrbanNest Eğitim Programı (87 Slayt)</a></li>
        <li><a href="cilt3.html#s33-b2" class="fihrist-bolum-title">📁 Şerefiye (±225B ₺) & 39 mn TL Finansman Açığı</a></li>
        <li><a href="cilt3.html#bolum-5" class="fihrist-ppt-title">📊 SUNUM 3.4: Müteahhit (A–H), Vekalet & Şablonlar</a></li>
        <li><a href="cilt3.html#bolum-6" class="fihrist-bolum-title">📁 Ek-3L Vekaletname Analizi & %4+KDV Yer Gösterme</a></li>
        <li><a href="cilt3.html#bolum-8" class="fihrist-ppt-title">📎 Cilt 3 Ekler: 12 Dilekçe/Sözleşme (Ek-3A..3L)</a></li>
        <li><a href="cilt3.html#bolum-9" class="fihrist-ppt-title">🎓 Cilt 3 Sınav & Vaka Değerlendirme Testi (12 Soru)</a></li>
      `;
    }

    // CİLT 4 FİHRİST AĞACI
    const ul4 = groups[3].querySelector('.cilt-links');
    if (ul4) {
      ul4.innerHTML = `
        <li><a href="cilt4.html#bolum-2" class="fihrist-ppt-title">📊 MODÜL 4.1: 6306 Uygulama Yönetmeliği (26 Syf PDF)</a></li>
        <li><a href="cilt4.html#bolum-2-danistay" class="fihrist-bolum-title">📁 2026 Danıştay Kararları & Madde 1–22 Rehberi</a></li>
        <li><a href="cilt4.html#bolum-3" class="fihrist-ppt-title">📊 MODÜL 4.2: Antalya İmar Yönetmeliği (RG: 31996)</a></li>
        <li><a href="cilt4.html#bolum-4" class="fihrist-ppt-title">📊 MODÜL 4.3: Bakanlık 34 Soru-Cevap Rehberi</a></li>
        <li><a href="cilt4.html#bolum-5" class="fihrist-ppt-title">📊 MODÜL 4.4: Resmi Görüş Yazıları & Ek-1..13 Masası</a></li>
        <li><a href="cilt4.html#bolum-1" class="fihrist-ppt-title">📊 MODÜL 4.5 (En Sonda): Canlı Mevzuat & Kaynakça</a></li>
        <li><a href="cilt4.html#bolum-6" class="fihrist-ppt-title">🎓 Cilt 4 Sınav & Mevzuat Değerlendirme Testi (12 Soru)</a></li>
      `;
    }
  }

  function renderAllEducatorAtlases() {
    const cilt = document.body.getAttribute('data-cilt') || '1';

    // ================= CİLT 1 GÖRSEL ATLASLARI =================
    if (cilt === '1') {
      const elEkran = document.getElementById('atlas-eimar-ekran');
      if (elEkran) {
        elEkran.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🖥️ GÖRSEL REHBER 1.1A: Belediye E-İmar Ekranının 3 Bölümü ve "İlk 60 Saniye" Güncellik Kontrolü</span>
              <span class="edu-atlas-badge">Slayt 3, 4 ve 7</span>
            </div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="background:#0f172a;">
                  <svg viewBox="0 0 80 68" width="80" height="68">
                    <rect x="6" y="6" width="68" height="14" rx="3" fill="#0284c7"/>
                    <rect x="6" y="24" width="68" height="10" rx="2" fill="#1e293b" stroke="#64748b"/>
                    <rect x="6" y="38" width="68" height="10" rx="2" fill="#1e293b" stroke="#64748b"/>
                    <rect x="6" y="52" width="68" height="11" rx="3" fill="#10b981"/>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>1. Arama Paneli</span><span class="edu-rgb-tag">Sol Bölüm</span></div>
                  <div class="edu-card-desc">İlçe, mahalle ve ada/parsel seçilir. <strong>Dikkat:</strong> Tapu mahallesi ile adres (numarataj) mahallesi farklı olabilir; ada/parsel tapu kaydıyla doğrulanır.</div>
                </div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="background:#ecfdf5;">
                  <svg viewBox="0 0 80 68" width="80" height="68">
                    <rect x="6" y="6" width="68" height="42" fill="#fef08a" stroke="#d97706"/>
                    <rect x="16" y="12" width="48" height="30" fill="#67e8f9" fill-opacity="0.6" stroke="#0284c7" stroke-width="2"/>
                    <circle cx="40" cy="27" r="10" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
                    <text x="40" y="30" font-size="8" font-weight="bold" text-anchor="middle" fill="#dc2626">A-4</text>
                    <rect x="6" y="52" width="68" height="11" fill="#334155"/>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>2. Harita ve Plan Katmanı</span><span class="edu-rgb-tag">Orta Bölüm</span></div>
                  <div class="edu-card-desc">Seçili parselin sınırı, kullanım rengi, taraması, yapı yaklaşma (çekme) çizgisi, daire içi kodları ve imar yolu genişliği okunur.</div>
                </div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="background:#fffbeb;">
                  <svg viewBox="0 0 80 68" width="80" height="68">
                    <circle cx="40" cy="34" r="24" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
                    <line x1="40" y1="34" x2="40" y2="18" stroke="#dc2626" stroke-width="2.5"/>
                    <line x1="40" y1="34" x2="54" y2="34" stroke="#0f172a" stroke-width="2.5"/>
                    <text x="40" y="54" font-size="8" font-weight="bold" text-anchor="middle" fill="#92400e">60 SN</text>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>3. Bilgi Penceresi & İlk 60 Sn</span><span class="edu-rgb-tag">Sağ Bölüm</span></div>
                  <div class="edu-card-desc">İlk 60 saniyede <strong>1/1.000 Uygulama Planı</strong> açık mı, <strong>Onay Tarihi</strong>, <strong>PİN numarası</strong> ve son plan değişikliği güncel mi kontrol edilir.</div>
                </div>
              </div>
            </div>
          </div>`;
      }

      const elOlcek = document.getElementById('atlas-eimar-olcek');
      if (elOlcek) {
        elOlcek.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">📏 GÖRSEL REHBER 1.1B: Plan Ölçeği Hesabı (Slayt 8) ve Kadastro Parseli vs. İmar Planı Terk Kesişimi (Slayt 11 & 29)</span>
              <span class="edu-atlas-badge">Slayt 8, 11 ve 29</span>
            </div>
            <div class="edu-cards-grid-2">
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="width:110px; height:86px; background:#f8fafc;">
                  <svg viewBox="0 0 110 86" width="110" height="86">
                    <rect x="8" y="10" width="94" height="20" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="55" y="23" font-size="9" font-weight="bold" text-anchor="middle" fill="#1e3a8a">1/1.000 ➔ 1cm = 10m</text>
                    <rect x="8" y="34" width="94" height="20" rx="3" fill="#fef3c7" stroke="#d97706"/><text x="55" y="47" font-size="9" font-weight="bold" text-anchor="middle" fill="#92400e">1/5.000 ➔ 1cm = 50m</text>
                    <rect x="8" y="58" width="94" height="20" rx="3" fill="#f3e8ff" stroke="#7c3aed"/><text x="55" y="71" font-size="9" font-weight="bold" text-anchor="middle" fill="#6b21a8">1/25.000 ➔ 1cm = 250m</text>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>Kağıt Ölçeği vs. Ekran Görüntüsü</span><span class="kod-pill">Slayt 8</span></div>
                  <div class="edu-card-desc"><code>Gerçek Uzunluk = Plandaki Uzunluk × Ölçek Paydası</code>. (Örn: 1/1.000 paftada 3,6 cm yol = <strong>36 m</strong>). Yakınlaştırılan ekran görüntüsünden cetvelle ölçü alınmaz!</div>
                </div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="width:120px; height:86px; background:#fff;">
                  <svg viewBox="0 0 120 86" width="120" height="86">
                    <rect x="6" y="6" width="108" height="74" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
                    <rect x="6" y="6" width="108" height="22" fill="#cbd5e1" stroke="#dc2626" stroke-dasharray="3,2"/><text x="60" y="20" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#991b1b">18m YOL TERKİ</text>
                    <rect x="82" y="28" width="32" height="52" fill="#4ade80" stroke="#15803d" stroke-dasharray="3,2"/><text x="98" y="56" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#064e3b">PARK</text>
                    <text x="44" y="54" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">NET İMAR PARSELİ</text>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>Kadastro Parseli ≠ Net İmar Parseli</span><span class="kod-pill warn">Slayt 11 & 29</span></div>
                  <div class="edu-card-desc">Kadastro parselinin yola veya parka rastlayan kısmı terk/DOP ile ayrılır; <strong>TAKS ve KAKS daima kalan Net İmar Parseli üzerinden hesaplanır!</strong></div>
                </div>
              </div>
            </div>
          </div>`;
      }

      const elNizam = document.getElementById('atlas-eimar-nizam');
      if (elNizam) {
        elNizam.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🏢 GÖRSEL REHBER 1.1C: Yapı Nizamları (Ayrık, Blok, Bitişik - Slayt 13) ve TAKS (250 m²) vs. Yapı Zarfı (220 m² - Slayt 25–26)</span>
              <span class="edu-atlas-badge">Slayt 13, 15, 25–26</span>
            </div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card">
                <div class="edu-svg-box"><svg viewBox="0 0 84 70" width="84" height="70"><rect x="8" y="8" width="68" height="54" fill="#e2e8f0" stroke="#64748b" stroke-dasharray="3,2"/><rect x="22" y="18" width="40" height="34" fill="#2563eb" rx="2"/><text x="42" y="39" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff">A</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>Ayrık Nizam (A)</span><span class="kod-pill">A - 4</span></div><div class="edu-card-desc">Bina komşu parsel sınırlarına bitişmez; dört yönden bahçe çekme mesafesi bırakılır.</div></div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box"><svg viewBox="0 0 84 70" width="84" height="70"><rect x="8" y="8" width="68" height="54" fill="#e2e8f0" stroke="#64748b" stroke-dasharray="3,2"/><rect x="14" y="18" width="56" height="34" fill="#7c3aed" rx="2"/><text x="42" y="39" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff">BL</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>Blok Nizam (BL)</span><span class="kod-pill purple">BL - 5</span></div><div class="edu-card-desc">Planda cephe uzunluğu ve derinliği tanımlanan blok kütlesine göre yerleşim yapılır.</div></div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box"><svg viewBox="0 0 84 70" width="84" height="70"><rect x="8" y="8" width="68" height="54" fill="#e2e8f0" stroke="#64748b" stroke-dasharray="3,2"/><rect x="8" y="18" width="68" height="34" fill="#d97706"/><text x="42" y="39" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff">B</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>Bitişik Nizam (B)</span><span class="kod-pill amber">B - 4</span></div><div class="edu-card-desc">Binalar yan parsel sınırlarında komşuya bitişir; yalnız ön ve arka bahçe çekilir.</div></div>
              </div>
              <div class="edu-visual-card" style="border-color:#059669; background:#f0fdf4;">
                <div class="edu-svg-box" style="background:#0f172a;"><svg viewBox="0 0 84 70" width="84" height="70"><rect x="8" y="8" width="68" height="54" fill="none" stroke="#94a3b8" stroke-dasharray="3,2"/><rect x="20" y="16" width="44" height="36" fill="#10b981" stroke="#fff"/><text x="42" y="37" font-size="9" font-weight="bold" text-anchor="middle" fill="#022c22">220 m²</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>TAKS (250) vs Zarf (220)</span><span class="kod-pill green">Slayt 25–26</span></div><div class="edu-card-desc">TAKS 250 m² izin verse bile çekmeler sonrası yapı zarfı <strong>220 m²</strong> kalıyorsa fiilen <strong>220 m²</strong> belirleyici olur!</div></div>
              </div>
            </div>
          </div>`;
      }

      const elKesisim = document.getElementById('atlas-eimar-kesisim');
      if (elKesisim) {
        elKesisim.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🔄 GÖRSEL REHBER 1.1D: Üst Üste Gelen Semboller (Slayt 22) ve Plan Değişikliği Kronolojisi (Slayt 28)</span>
              <span class="edu-atlas-badge">Slayt 22 ve 28</span>
            </div>
            <div class="edu-cards-grid-2">
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="width:110px; height:82px;"><svg viewBox="0 0 110 82" width="110" height="82"><rect x="4" y="4" width="102" height="16" fill="#475569"/><text x="55" y="15" font-size="7.5" font-weight="bold" fill="#fff" text-anchor="middle">12 m YOL</text><rect x="4" y="22" width="64" height="56" fill="#fde047" stroke="#0f172a"/><rect x="68" y="22" width="38" height="56" fill="#22c55e" stroke="#0f172a"/><rect x="42" y="22" width="64" height="56" fill="#ef4444" fill-opacity="0.35" stroke="#dc2626" stroke-width="2" stroke-dasharray="3,2"/><text x="32" y="52" font-size="8" font-weight="bold" fill="#0f172a" text-anchor="middle">KONUT</text><text x="74" y="70" font-size="7.5" font-weight="bold" fill="#991b1b" text-anchor="middle">TAŞKIN</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>"Tek Renk = Tek Sonuç Değil"</span><span class="kod-pill warn">Slayt 22</span></div><div class="edu-card-desc">Aynı parselde <strong>Konut + Park Sınırı + 12 m Yol + Taşkın Bandı</strong> üst üste gelebilir. Alan hesabı yapmadan önce kesişimler ve kurum görüşü doğrulanır.</div></div>
              </div>
              <div class="edu-visual-card">
                <div class="edu-svg-box" style="width:110px; height:82px; background:#0f172a;"><svg viewBox="0 0 110 82" width="110" height="82"><rect x="8" y="10" width="42" height="26" rx="4" fill="#1e3a8a"/><text x="29" y="26" font-size="9" font-weight="bold" fill="#93c5fd" text-anchor="middle">2022</text><rect x="60" y="10" width="42" height="26" rx="4" fill="#065f46"/><text x="81" y="26" font-size="9" font-weight="bold" fill="#6ee7b7" text-anchor="middle">2024</text><rect x="8" y="46" width="42" height="26" rx="4" fill="#78350f"/><text x="29" y="62" font-size="9" font-weight="bold" fill="#fde047" text-anchor="middle">2025</text><rect x="60" y="46" width="42" height="26" rx="4" fill="#dc2626"/><text x="81" y="62" font-size="9" font-weight="bold" fill="#fff" text-anchor="middle">2026</text></svg></div>
                <div class="edu-card-body"><div class="edu-card-title"><span>Plan Değişikliği Kronolojisi</span><span class="kod-pill">Slayt 28</span></div><div class="edu-card-desc"><span class="kod-pill">2022 İlk Onay</span> ➔ <span class="kod-pill green">2024 Yol Tadili</span> ➔ <span class="kod-pill amber">2025 Askı/İtiraz</span> ➔ <span class="kod-pill warn">2026 Plan Notu Değişikliği</span>.</div></div>
              </div>
            </div>
          </div>`;
      }

      const elCizgi = document.getElementById('atlas-ek1d-cizgi');
      if (elCizgi) {
        const cizgiItems = [
          { title: '1. Köy Sınırı (3 Nokta)', tag: 'Sayfa 1', desc: 'Çizgiler arasında 3 adet nokta bulunur.', svg: `<line x1="6" y1="36" x2="28" y2="36" stroke="#0f172a" stroke-width="3"/><circle cx="36" cy="36" r="2.2" fill="#0f172a"/><circle cx="44" cy="36" r="2.2" fill="#0f172a"/><circle cx="52" cy="36" r="2.2" fill="#0f172a"/><line x1="60" y1="36" x2="82" y2="36" stroke="#0f172a" stroke-width="3"/>` },
          { title: '2. Mahalle Sınırı (4 Nokta)', tag: 'Sayfa 1', desc: 'Çizgiler arasında 4 adet nokta bulunur.', svg: `<line x1="6" y1="36" x2="24" y2="36" stroke="#0f172a" stroke-width="3"/><circle cx="31" cy="36" r="2" fill="#0f172a"/><circle cx="39" cy="36" r="2" fill="#0f172a"/><circle cx="47" cy="36" r="2" fill="#0f172a"/><circle cx="55" cy="36" r="2" fill="#0f172a"/><line x1="62" y1="36" x2="82" y2="36" stroke="#0f172a" stroke-width="3"/>` },
          { title: '3. Kentsel Tasarım Sınırı', tag: 'Sayfa 1', desc: 'Mavi düz hat üzerinde içi boş mavi çember dizisidir.', svg: `<line x1="6" y1="36" x2="82" y2="36" stroke="#0284c7" stroke-width="2"/><circle cx="22" cy="36" r="6" fill="#fff" stroke="#0284c7" stroke-width="2"/><circle cx="44" cy="36" r="6" fill="#fff" stroke="#0284c7" stroke-width="2"/><circle cx="66" cy="36" r="6" fill="#fff" stroke="#0284c7" stroke-width="2"/>` },
          { title: '4. İmar Hakkı Aktarım Sınırı', tag: 'Sayfa 1', desc: 'Kırmızı hat üzerinde iç içe çift kırmızı çember dizisidir.', svg: `<line x1="6" y1="36" x2="82" y2="36" stroke="#dc2626" stroke-width="2"/><circle cx="26" cy="36" r="7" fill="#fff" stroke="#dc2626" stroke-width="1.6"/><circle cx="26" cy="36" r="3.5" fill="none" stroke="#dc2626" stroke-width="1.3"/><circle cx="62" cy="36" r="7" fill="#fff" stroke="#dc2626" stroke-width="1.6"/><circle cx="62" cy="36" r="3.5" fill="none" stroke="#dc2626" stroke-width="1.3"/>` },
          { title: '5. Gecekondu Önleme & Toplu Konut', tag: 'Sayfa 2', desc: 'Gecekondu önleme (+ + +), Toplu Konut (⊕) dizisidir.', svg: `<text x="44" y="26" font-size="13" font-weight="bold" fill="#dc2626" text-anchor="middle">+  +  +  +</text><line x1="8" y1="36" x2="80" y2="36" stroke="#e2e8f0"/><circle cx="26" cy="52" r="7" fill="none" stroke="#dc2626" stroke-width="1.5"/><path d="M21,52 H31 M26,47 V57" stroke="#dc2626" stroke-width="1.5"/><circle cx="62" cy="52" r="7" fill="none" stroke="#dc2626" stroke-width="1.5"/><path d="M57,52 H67 M62,47 V57" stroke="#dc2626" stroke-width="1.5"/>` },
          { title: '6. Yapı Yaklaşma & İfraz Hattı', tag: 'Sayfa 4', desc: 'Noktalı-kesikli hat yapı yaklaşma sınırını; sık kesikli hat ifraz (bölünme) hattını gösterir.', svg: `<line x1="8" y1="22" x2="80" y2="22" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="10,4,2,4"/><line x1="8" y1="50" x2="80" y2="50" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4,4"/>` }
        ];
        elCizgi.innerHTML = `<div class="edu-atlas-wrap"><div class="edu-atlas-header"><span class="edu-atlas-title">〰️ GÖRSEL ATLAS 1.2A: EK-1d Katalog Sayfa 1–4 — Sınır, Yapı Yaklaşma ve İfraz Çizgileri</span><span class="edu-atlas-badge">Slayt 3, 4 ve 6</span></div><div class="edu-cards-grid">${cizgiItems.map(it => `<div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 72" width="88" height="72">${it.svg}</svg></div><div class="edu-card-body"><div class="edu-card-title"><span>${it.title}</span><span class="edu-rgb-tag">${it.tag}</span></div><div class="edu-card-desc">${it.desc}</div></div></div>`).join('')}</div></div>`;
      }

      const elTarama = document.getElementById('atlas-ek1d-tarama');
      if (elTarama) {
        elTarama.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🎨 GÖRSEL ATLAS 1.2B: EK-1d Katalog Sayfa 4–10 — Gerçek RGB Renkleri, Tarama Desenleri ve Kutu Kodları</span>
              <span class="edu-atlas-badge">Slayt 6 – 12</span>
            </div>
            <svg width="0" height="0" style="position:absolute;"><defs>
              <pattern id="eduGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#0f172a" stroke-width="1.4" opacity="0.7"/></pattern>
              <pattern id="eduCross" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 0 0 L 12 12 M 12 0 L 0 12" fill="none" stroke="#0f172a" stroke-width="1.2" opacity="0.65"/></pattern>
              <pattern id="eduDots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.3" fill="#0f172a" opacity="0.7"/></pattern>
              <pattern id="eduFlower" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="3.5" fill="none" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="2,1.5"/><circle cx="10" cy="10" r="1.2" fill="#0f172a"/></pattern>
              <pattern id="eduRings" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="3.2" fill="none" stroke="#1e293b" stroke-width="1.1"/></pattern>
              <pattern id="eduSlash" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 0 10 L 10 0" fill="none" stroke="#0f172a" stroke-width="1.8"/></pattern>
            </defs></svg>
            <div class="edu-cards-grid">
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect x="0" y="0" width="44" height="74" fill="rgb(140,84,26)"/><rect x="44" y="0" width="44" height="74" fill="rgb(255,250,38)"/><line x1="44" y1="0" x2="44" y2="74" stroke="#0f172a" stroke-width="2"/></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Konut Alanları (Düz Dolgu)</span><span class="edu-rgb-tag">Sayfa 4–5</span></div><div class="edu-card-desc">Kahverengi yerleşik konutu, sarı gelişme konutu gösterir.</div><div class="kod-pill-row"><span class="kod-pill amber">Yerleşik: 140/84/26</span><span class="kod-pill amber">Gelişme: 255/250/38</span></div></div></div>
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect width="88" height="74" fill="rgb(224,0,33)"/><rect width="88" height="74" fill="url(#eduGrid)"/><rect x="22" y="21" width="44" height="32" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="44" y="42" font-size="14" font-weight="900" text-anchor="middle" fill="#0f172a">T1</text></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Ticaret Alanları (Izgara)</span><span class="edu-rgb-tag">RGB: 224/0/33</span></div><div class="edu-card-desc">Canlı kırmızı zemin üzerinde <strong>kare ızgara tarama</strong> kullanılır.</div><div class="kod-pill-row"><span class="kod-pill warn">T1</span><span class="kod-pill warn">T2</span><span class="kod-pill warn">T3</span><span class="kod-pill warn">TT</span><span class="kod-pill warn">P (Pazar)</span></div></div></div>
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect x="0" y="0" width="44" height="74" fill="rgb(227,186,69)"/><rect x="44" y="0" width="44" height="74" fill="rgb(255,115,0)"/><rect width="88" height="74" fill="url(#eduGrid)"/><rect x="18" y="22" width="52" height="30" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="44" y="41" font-size="12" font-weight="900" text-anchor="middle" fill="#0f172a">TİCK</text></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Karma Kullanım (Izgara)</span><span class="edu-rgb-tag">Sayfa 5</span></div><div class="edu-card-desc">Altın sarısı veya turuncu zemin üzerinde <strong>kare ızgara tarama</strong> yer alır.</div><div class="kod-pill-row"><span class="kod-pill amber">TİCK (227/186/69)</span><span class="kod-pill amber">TİCT (255/115/0)</span><span class="kod-pill amber">İBT</span></div></div></div>
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect width="88" height="74" fill="rgb(102,153,205)"/><rect width="88" height="74" fill="url(#eduDots)"/><rect x="20" y="21" width="48" height="32" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="44" y="42" font-size="13" font-weight="900" text-anchor="middle" fill="#0f172a">BHA</text></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Hizmet & Kamu (Nokta)</span><span class="edu-rgb-tag">RGB: 102/153/205</span></div><div class="edu-card-desc">Mavi zemin + nokta tarama. BHA ve Resmî Kurumda tesis adı <strong>parantez içinde</strong> yazılır.</div><div class="kod-pill-row"><span class="kod-pill">BHA</span><span class="kod-pill">İHA</span><span class="kod-pill">Resmî Kurum</span></div></div></div>
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect x="0" y="0" width="44" height="74" fill="rgb(170,102,205)"/><rect x="44" y="0" width="44" height="74" fill="rgb(194,158,215)"/><rect width="88" height="74" fill="url(#eduCross)"/><rect x="20" y="21" width="48" height="32" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="44" y="42" font-size="13" font-weight="900" text-anchor="middle" fill="#0f172a">KSA</text></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Sanayi & Lojistik (Çapraz)</span><span class="edu-rgb-tag">Sayfa 6–7</span></div><div class="edu-card-desc">Mor tonları üzerinde <strong>çapraz kafes tarama</strong> kullanılır.</div><div class="kod-pill-row"><span class="kod-pill purple">SANAYİ</span><span class="kod-pill purple">KSA</span><span class="kod-pill purple">BS</span><span class="kod-pill purple">EGB</span><span class="kod-pill purple">D & LTA</span></div></div></div>
              <div class="edu-visual-card"><div class="edu-svg-box"><svg viewBox="0 0 88 74" width="88" height="74"><rect width="88" height="74" fill="rgb(255,115,0)"/><rect width="88" height="74" fill="url(#eduFlower)"/><rect x="18" y="21" width="52" height="32" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="44" y="41" font-size="11.5" font-weight="900" text-anchor="middle" fill="#0f172a">OTEL</text></svg></div><div class="edu-card-body"><div class="edu-card-title"><span>Turizm Tesisleri (Çiçek Doku)</span><span class="edu-rgb-tag">RGB: 255/115/0</span></div><div class="edu-card-desc">Turuncu zemin üzerinde <strong>çiçek/yıldız dokulu tarama</strong> yer alır.</div><div class="kod-pill-row"><span class="kod-pill amber">PA</span><span class="kod-pill amber">AO</span><span class="kod-pill amber">OTEL</span><span class="kod-pill amber">MOT</span><span class="kod-pill amber">HOS</span><span class="kod-pill amber">TKA</span><span class="kod-pill amber">SOTK</span><span class="kod-pill amber">TTA</span><span class="kod-pill amber">G</span></div></div></div>
            </div>
          </div>`;
      }

      const elSembol = document.getElementById('atlas-ek1d-sembol');
      if (elSembol) {
        elSembol.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🏛️ GÖRSEL ATLAS 1.2C: EK-1d Katalog Sayfa 11–25 — Sınav İçin Geometrik Sembol ve Piktogram Hafıza Anahtarı</span>
              <span class="edu-atlas-badge">Slayt 13 – 27</span>
            </div>
            <div class="edu-cards-grid-2">
              <div class="edu-visual-card" style="border-left:5px solid rgb(0,143,255);">
                <div class="edu-svg-box" style="width:124px; height:84px; background:rgb(0,143,255);">
                  <svg viewBox="0 0 124 84" width="124" height="84">
                    <rect x="6" y="8" width="34" height="44" rx="3" fill="#fff"/><polygon points="23,14 11,38 35,38" fill="none" stroke="#0f172a" stroke-width="1.8"/><text x="23" y="48" font-size="7.5" font-weight="900" text-anchor="middle" fill="#0f172a">İLK</text>
                    <rect x="45" y="8" width="34" height="44" rx="3" fill="#fff"/><polygon points="62,12 48,39 76,39" fill="none" stroke="#0f172a" stroke-width="1.5"/><polygon points="62,19 53,36 71,36" fill="none" stroke="#0f172a" stroke-width="1.3"/><text x="62" y="48" font-size="7.5" font-weight="900" text-anchor="middle" fill="#0f172a">ORTA</text>
                    <rect x="84" y="8" width="34" height="44" rx="3" fill="#fff"/><polygon points="101,14 89,38 113,38" fill="none" stroke="#0f172a" stroke-width="3.4"/><text x="101" y="48" font-size="7.5" font-weight="900" text-anchor="middle" fill="#0f172a">LİSE</text>
                    <rect x="14" y="56" width="96" height="22" rx="3" fill="#0f172a"/><text x="62" y="70" font-size="8" font-weight="bold" text-anchor="middle" fill="#fde047">Ü ve HEM = KARE KUTU</text>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>1. Eğitim Tesisleri (Üçgen Ailesi)</span><span class="edu-rgb-tag">RGB: 0/143/255</span></div>
                  <div class="edu-card-desc">İnce tek üçgen: <strong>ANA, İLK, Ö</strong> | Çift iç içe üçgen: <strong>ORTA</strong> | Kalın kenarlı üçgen: <strong>LİSE, MESLEK</strong> | Kare kutu: <strong>Ü, HEM</strong>.</div>
                </div>
              </div>
              <div class="edu-visual-card" style="border-left:5px solid rgb(0,169,230);">
                <div class="edu-svg-box" style="width:124px; height:84px; background:rgb(0,169,230);">
                  <svg viewBox="0 0 124 84" width="124" height="84">
                    <rect x="26" y="8" width="72" height="68" rx="5" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>
                    <rect x="40" y="14" width="44" height="32" fill="none" stroke="#0f172a" stroke-width="2"/>
                    <rect x="47" y="20" width="30" height="20" fill="none" stroke="#0f172a" stroke-width="1.5"/>
                    <text x="62" y="64" font-size="9.5" font-weight="900" text-anchor="middle" fill="#0369a1">HAST / ASM</text>
                  </svg>
                </div>
                <div class="edu-card-body">
                  <div class="edu-card-title"><span>2. Sağlık Tesisleri (İç İçe Çift Kare)</span><span class="edu-rgb-tag">RGB: 0/169/230</span></div>
                  <div class="edu-card-desc">Camgöbeği mavi zemin + nokta tarama. Eğitimden farkı <strong>iç içe çift kare</strong> sembolüdür: <strong>S, ÖZEL, HAST, ASM</strong>.</div>
                </div>
              </div>
            </div>
          </div>`;
      }

      const el1272 = document.getElementById('atlas-vaka-1272');
      if (el1272) {
        el1272.innerHTML = `
          <div class="edu-atlas-wrap" style="border-color:#7c3aed;">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">📐 GÖRSEL REHBER 1.4C: Muratpaşa 1272 Ada 26 Parsel (482 m²) — Zemin (192,80 m²) ve Normal Kat (327,76 m²) Kat Planları</span>
              <span class="edu-atlas-badge">Zemin Sabit + 3 Normal Kat × 1,70 = 1.176,08 m² (8 Konut)</span>
            </div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>1. Zemin Kat (192,80 m² • Çıkmasız)</span><span class="kod-pill">TAKS 0,40</span></div><div class="edu-card-desc"><code>482 × 0,40 = 192,80 m²</code> brüt: Ortada <strong>34,00 m²</strong> ortak merdiven/asansör çekirdeği + iki yanda <strong>2 Adet × 79,40 m²</strong> brüt 2+1 daire (+2,50 m subasman kotu).</div></div></div>
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>2. Normal Katlar (1., 2., 3. Kat • ×1,70)</span><span class="kod-pill green">327,76 m²/kat</span></div><div class="edu-card-desc"><code>192,80 × 1,70 = 327,76 m²</code> brüt/kat: Ortada <strong>34,00 m²</strong> ortak alan + iki yanda <strong>2 Adet × 146,88 m²</strong> brüt (ayrı mutfaklı ve balkonlu) 2+1 daire.</div></div></div>
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>3. Üst Yapı Toplamı (8 Konut)</span><span class="kod-pill purple">1.176,08 m²</span></div><div class="edu-card-desc"><strong>Zemin Sabit Model:</strong> <code>192,80 + (3 × 327,76) = 1.176,08 m²</code> (136 m² ortak + 1.040,08 m² daire). <strong>Tüm 4 Kat ×1,70 Modeli:</strong> <code>1.311,04 m²</code>.</div></div></div>
            </div>
          </div>`;
      }
    }

    // ================= CİLT 2 GÖRSEL ATLASLARI =================
    if (cilt === '2') {
      const elHasar = document.getElementById('atlas-cilt2-hasar');
      if (elHasar) {
        elHasar.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header">
              <span class="edu-atlas-title">🏛️ GÖRSEL ATLAS 2.1A: 6306 Riskli Yapı (Ek-2: 25m/8 Kat) vs. 7269 Hasar Tespiti (Az/Orta/Ağır) ve DASK Şartı</span>
              <span class="edu-atlas-badge">Slayt 5 – 9 & 60</span>
            </div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card" style="border-left:4px solid #2563eb;"><div class="edu-card-body"><div class="edu-card-title"><span>1. Ek-2 Risk Tespiti Sınırı</span><span class="kod-pill">≤25m / ≤8 Kat</span></div><div class="edu-card-desc">Ek-2 Esasları yalnız <strong>Hn ≤ 25 m veya 8 katı geçmeyen</strong> betonarme/yığma binalarda kullanılır; güçlendirme projesinde kullanılamaz.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #d97706;"><div class="edu-card-body"><div class="edu-card-title"><span>2. Hasarlı Bina ≠ Riskli Yapı</span><span class="kod-pill amber">Slayt 7 & 60</span></div><div class="edu-card-desc">Depremde hasar alıp yıkılan binanın 6306 haklarından yararlanması için <strong>yıkılmadan önce 6306 kapsamında Riskli Yapı tespit edilmiş olması şarttır!</strong></div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #dc2626;"><div class="edu-card-body"><div class="edu-card-title"><span>3. 7269 m.29 DASK & 4 Engel</span><span class="kod-pill warn">Slayt 9</span></div><div class="edu-card-desc">7269 Afet Kanunu'nda: <strong>1) DASK'ı olmayanlara, 2) Tüzel kişilere, 3) İkinci hasarsız konutu olanlara, 4) Başkasının arsasına kaçak yapanlara</strong> yardım verilmez!</div></div></div>
            </div>
          </div>`;
      }
      const elSurec = document.getElementById('atlas-cilt2-surec');
      if (elSurec) {
        elSurec.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header"><span class="edu-atlas-title">⚖️ GÖRSEL ATLAS 2.2A: İmar Kanunu m.39 (10 Gün / +%20 Masraf) ve 7410 s.K. Satış İptali (Resen Tescil / Kanuni İpotek)</span><span class="edu-atlas-badge">Slayt 13 ve 16</span></div>
            <div class="edu-cards-grid-2">
              <div class="edu-visual-card" style="border-left:4px solid #f59e0b;"><div class="edu-card-body"><div class="edu-card-title"><span>İmar Kanunu m.39 (Tehlikeli Yapı)</span><span class="kod-pill amber">10 Gün & +%20</span></div><div class="edu-card-desc">Belediye/Valilikçe <strong>10 gün içinde</strong> tebligat yapılır; yıkılmazsa idare yıkar ve masrafı <strong>%20 fazlasıyla</strong> tahsil eder.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #059669;"><div class="edu-card-body"><div class="edu-card-title"><span>7410 s.K. (6306 m.6) Satış İptali</span><span class="kod-pill green">İpotek / 15 Gün</span></div><div class="edu-card-desc"><strong>Usul İptali:</strong> Pay eski malike resen döner + alıcı lehine <strong>kanuni ipotek</strong> konur. <strong>Eksik Bedel İptali:</strong> Satış bozulmaz, fark <strong>15 günde</strong> ödenir!</div></div></div>
            </div>
          </div>`;
      }
      const elHarc = document.getElementById('atlas-cilt2-harciade');
      if (elHarc) {
        elHarc.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header"><span class="edu-atlas-title">💰 GÖRSEL ATLAS 2.5A: Fazla Ödenen Harçların 4 Adımlı Yasal Faiziyle İade Süreci</span><span class="edu-atlas-badge">Slayt 38 – 41</span></div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>1. İdari Başvuru</span><span class="kod-pill">İYUK m.10-11</span></div><div class="edu-card-desc">Tapu/noter harcı için <strong>5 yıl içinde Vergi Dairesine</strong>; belediye harcı için <strong>30 gün içinde Belediyeye</strong>.</div></div></div>
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>2. GİB Şikayet</span><span class="kod-pill amber">VUK m.124</span></div><div class="edu-card-desc">Gelir İdaresi Başkanlığına şikayet (İdari merci tecavüzü olmaması için).</div></div></div>
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>3. Mahkeme Davası</span><span class="kod-pill purple">Vergi / İdare</span></div><div class="edu-card-desc">Harçlar için Vergi Mahkemesi, ücretler için İdare Mahkemesi (VUK m.95 yetkisi).</div></div></div>
              <div class="edu-visual-card"><div class="edu-card-body"><div class="edu-card-title"><span>4. Yasal Faiziyle İade</span><span class="kod-pill green">Kesinleşme Şartsız</span></div><div class="edu-card-desc">Gerekçeli kararın tebliği ile <strong>kesinleşme beklenmeden yasal faiziyle</strong> iade alınır.</div></div></div>
            </div>
          </div>`;
      }
    }

    // ================= CİLT 3 GÖRSEL ATLASLARI =================
    if (cilt === '3') {
      const elR01 = document.getElementById('atlas-cilt3-r01');
      if (elR01) {
        elR01.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header"><span class="edu-atlas-title">🔬 GÖRSEL ATLAS 3.2A: R01 Raporu (S01–S12 Rölöve, 0,85 × 10,0 = 8,50 MPa Karot Hesabı) ve %60 Hazırun Kuralı</span><span class="edu-atlas-badge">Sunum 3.2 • Slayt 14, 15, 23</span></div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card" style="border-left:4px solid #0284c7;"><div class="edu-card-body"><div class="edu-card-title"><span>1. R01 Saha Rölövesi</span><span class="kod-pill">12 Kolon</span></div><div class="edu-card-desc"><code>10×20 m = 200 m²</code> oturum, 4 kat (12 m). Zeminde 12 kolon (S01–S12), perde yok; 6 donatı tespiti (3 sıyırma) ve 6 karot.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #d97706;"><div class="edu-card-body"><div class="edu-card-title"><span>2. Karot Hesabı: 8,50 MPa</span><span class="kod-pill amber">0,85 × 10,0</span></div><div class="edu-card-desc">6 karot (9,2; 10,5; 11,1; 9,8; 10,3; 9,1) ortalaması = <strong>10,0 MPa</strong> ➔ Mevcut dayanım: <code>0,85 × 10,0 = 8,50 MPa</code>.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #059669;"><div class="edu-card-body"><div class="edu-card-title"><span>3. Hazırun Payda Kuralı</span><span class="kod-pill green">60 / 100 = %60</span></div><div class="edu-card-desc">Toplantıda 70/100 temsil edilse de payda <strong>100 (tüm parsel payı)</strong> alınır; 60/100 = %60 ile salt çoğunluk sağlanır.</div></div></div>
            </div>
          </div>`;
      }
      const elSerefiye = document.getElementById('atlas-cilt3-serefiye');
      if (elSerefiye) {
        elSerefiye.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header"><span class="edu-atlas-title">⚖️ GÖRSEL ATLAS 3.3A: Şerefiye Denkleştirmesi (±225.000 TL - Slayt 45–46) & 39 Milyon TL Finansman Açığı (Slayt 58–59)</span><span class="edu-atlas-badge">UrbanNest 87 Slayt Özeti</span></div>
            <div class="edu-cards-grid-2">
              <div class="edu-visual-card" style="border-left:4px solid #2563eb;"><div class="edu-card-body"><div class="edu-card-title"><span>Şerefiye Denkleştirme Tablosu</span><span class="kod-pill">±225.000 TL</span></div><div class="edu-card-desc">Hedef 90 eşd. m² (50.000 TL/m²): <strong>D1 (85,5 m²):</strong> Malik A <strong>+225.000 TL Alacaklı</strong> | <strong>D2 (90 m²):</strong> Malik B <strong>0 TL</strong> | <strong>D3 (94,5 m²):</strong> Malik C <strong>225.000 TL Öder</strong>.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #059669;"><div class="edu-card-body"><div class="edu-card-title"><span>95 mn Maliyet − 56 mn Gelir = 39 mn Açık</span><span class="kod-pill green">3,25 mn TL/Malik</span></div><div class="edu-card-desc">Toplam maliyet <strong>95 mn TL</strong>; müteahhit geliri (8 daire × 7 mn) = <strong>56 mn TL</strong> ➔ Kâr öncesi açık: <strong>39,0 Milyon TL</strong> (12 malik için kişi başı <strong>3,25 mn TL</strong>).</div></div></div>
            </div>
          </div>`;
      }
    }

    // ================= CİLT 4 GÖRSEL ATLASLARI =================
    if (cilt === '4') {
      const slot = document.getElementById('cilt4TopMasterBannerSlot');
      const banner = document.getElementById('cilt4MasterBanner');
      if (slot && banner) slot.appendChild(banner);

      const el6306 = document.getElementById('atlas-cilt4-6306');
      if (el6306) {
        el6306.innerHTML = `
          <div class="edu-atlas-wrap">
            <div class="edu-atlas-header"><span class="edu-atlas-title">⚖️ GÖRSEL ATLAS 4.1A: 6306 Yönetmeliği Sayısal Eşikleri (%30 Rezerv, %65 Riskli Alan, %6 Teminat) ve 2026 Danıştay Kararları</span><span class="edu-atlas-badge">04.02.2026 RG: 33158</span></div>
            <div class="edu-cards-grid">
              <div class="edu-visual-card" style="border-left:4px solid #dc2626;"><div class="edu-card-body"><div class="edu-card-title"><span>1. 2026 Danıştay Kararları</span><span class="kod-pill warn">m.8/3-c & m.15/B</span></div><div class="edu-card-desc"><strong>m.8/3-c (12.02.2026 YD):</strong> Elektrik/su/gaz kesintisi durduruldu. <strong>m.15/B (02.06.2026 İptal):</strong> Danışmanlık şirketlerinin "uyuşmazlık çözümü" yetkisi iptal edildi.</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #2563eb;"><div class="edu-card-body"><div class="edu-card-title"><span>2. Rezerv (%30) & Riskli Alan (%65)</span><span class="kod-pill">m.4/3 & m.5/2-b</span></div><div class="edu-card-desc">Özel sektör rezerv alan talebinde <strong>%30 arsa m² devri/değeri</strong> şarttır (m.4/3). Yapıların <strong>en az %65'i</strong> imara aykırıysa Ek-4 ile riskli alan teklif edilir (m.5/2-b).</div></div></div>
              <div class="edu-visual-card" style="border-left:4px solid #059669;"><div class="edu-card-body"><div class="edu-card-title"><span>3. Geçici m.5 (%6) & Yıkım Şerhi</span><span class="kod-pill green">04.02.2026</span></div><div class="edu-card-desc"><strong>Geçici m.5:</strong> 1/1/2024 sonrası ruhsat teminatları talep üzerine <strong>%6'ya indirilir</strong>. <strong>m.8/9:</strong> Yıkım sonrası tapuya "6306 kapsamındadır" belirtmesi işlenir.</div></div></div>
            </div>
          </div>`;
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    registerAllNewLawAndFormEntries();
    setTimeout(() => {
      updateAllSidebarsTo3LevelTree();
      renderAllEducatorAtlases();
      if (typeof populateAllEkSelectDropdowns === 'function') populateAllEkSelectDropdowns();
    }, 220);
  });
})();
// 22. 25 ŞEMALI SELF-HEALING GALERİ, A'DAN Z'YE REHBER (4. SEKME + GÜNCEL AŞAMALAR), BETON DAYANIMI (14 SLAYT) VE SABİT FİHRİST MODÜLÜ
(function initMasterCompleteUpgradeV25() {

  // 1. HEDEF BAŞLIK HİZALAMA (SCROLL-MARGIN) VE AKTİF FİHRİST STİLLERİ
  function injectSmartScrollAndFihristStyles() {
    if (document.getElementById('kdSmartScrollStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdSmartScrollStyles';
    st.textContent = `
      section[id], div[id], h2[id], h3[id], tr[id] {
        scroll-margin-top: 118px !important;
      }
      .cilt-links li a.active-fihrist-item {
        background: linear-gradient(90deg, rgba(251,191,36,0.28) 0%, rgba(30,58,138,0.45) 100%) !important;
        color: #ffffff !important;
        border-left: 4px solid #fbbf24 !important;
        font-weight: 800 !important;
        box-shadow: inset 0 0 8px rgba(251,191,36,0.2);
      }
      @keyframes kdTargetPulse {
        0%   { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.75); outline: 3px solid #f59e0b; }
        70%  { box-shadow: 0 0 0 14px rgba(245, 158, 11, 0); outline: 3px solid #f59e0b; }
        100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); outline: 3px solid transparent; }
      }
      .kd-target-arrived {
        position: relative !important;
        animation: kdTargetPulse 2.8s ease-out !important;
        outline: 3px solid #f59e0b !important;
        border-radius: 8px !important;
        transition: outline 0.4s ease !important;
      }
      .kd-target-arrived::after {
        content: "📍 Seçilen Bölüm";
        position: absolute;
        top: -13px;
        right: 14px;
        background: #f59e0b;
        color: #0f172a;
        font-size: 0.72rem;
        font-weight: 900;
        padding: 2px 10px;
        border-radius: 99px;
        box-shadow: 0 3px 8px rgba(0,0,0,0.25);
        z-index: 20;
        pointer-events: none;
      }
    `;
    document.head.appendChild(st);
  }

  // 2. YENİ 11 ŞEMAYI (ŞEMA 15 – ŞEMA 25) TARGETSELECTOR İLE BİRLİKTE SAF SVG OLARAK TANIMLA
  const NEW_GALLERY_SCHEMAS = [
    {
      id: 'sema-15-eimar-ekran-olcek',
      cilt: '1',
      targetSelector: '#s1-b1, #bolum-1',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 15 • CİLT 1 (SUNUM 1.1 SLAYT 3, 4, 7 VE 8)',
      title: 'Belediye E-İmar Portalı 3 Bölümlü Ekran Mimarisi, İlk 60 Saniye PİN Kontrolü ve Plan Ölçeği Cetveli',
      desc: 'E-imar ekranının 3 ana bölümü (Arama, Harita Katmanı, Bilgi Penceresi), ilk 60 saniyede doğrulanacak plan kimliği ve 1/1.000 – 1/5.000 – 1/25.000 ölçek hesabı:',
      svgHtml: `<svg viewBox="0 0 860 220" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('paiy-m4')">
        <rect x="14" y="14" width="205" height="192" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
        <rect x="24" y="24" width="185" height="24" rx="4" fill="#0284c7"/><text x="116" y="40" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">1. ARAMA PANELİ (Slayt 3)</text>
        <rect x="24" y="56" width="185" height="22" rx="4" fill="#0f172a" stroke="#475569"/><text x="34" y="71" fill="#e2e8f0" font-size="9.5">• İlçe / Mahalle Seçimi</text>
        <rect x="24" y="84" width="185" height="22" rx="4" fill="#0f172a" stroke="#475569"/><text x="34" y="99" fill="#e2e8f0" font-size="9.5">• Ada / Parsel Sorgulama</text>
        <rect x="24" y="112" width="185" height="22" rx="4" fill="#10b981"/><text x="116" y="127" fill="#022c22" font-size="10" font-weight="bold" text-anchor="middle">🔍 PARSELİ SORGULA</text>
        <rect x="24" y="142" width="185" height="54" rx="5" fill="#0f172a" stroke="#f59e0b"/>
        <text x="116" y="160" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">⚠️ Saha Kontrol Notu:</text>
        <text x="116" y="175" fill="#cbd5e1" font-size="9" text-anchor="middle">Tapu mahallesi ile adres (numarataj)</text>
        <text x="116" y="188" fill="#cbd5e1" font-size="9" text-anchor="middle">mahallesi farklı olabilir!</text>
        <rect x="231" y="14" width="315" height="192" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
        <rect x="241" y="24" width="295" height="24" rx="4" fill="#d97706"/><text x="388" y="40" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">2. BİLGİ PENCERESİ &amp; İLK 60 SANİYE (Slayt 4 &amp; 7)</text>
        <text x="245" y="66" fill="#86efac" font-size="10" font-weight="bold">✓ Plan Adı ve Ölçeği: <tspan fill="#ffffff" font-weight="normal">1/1.000 Uygulama İmar Planı</tspan></text>
        <text x="245" y="86" fill="#86efac" font-size="10" font-weight="bold">✓ Pafta No ve PİN: <tspan fill="#ffffff" font-weight="normal">Koordinatlı Pafta &amp; Plan İşlem No</tspan></text>
        <text x="245" y="106" fill="#86efac" font-size="10" font-weight="bold">✓ Onay ve Revizyon: <tspan fill="#ffffff" font-weight="normal">Son plan değişikliği tarihi</tspan></text>
        <text x="245" y="126" fill="#93c5fd" font-size="10" font-weight="bold">✓ Yapı Koşulları: <tspan fill="#ffffff" font-weight="normal">Nizam, TAKS, KAKS/Emsal, Yençok</tspan></text>
        <text x="245" y="146" fill="#fca5a5" font-size="10" font-weight="bold">✓ Yüzölçümü Uyarısı: <tspan fill="#fecaca" font-weight="normal">"Tapu alanı değildir" (Net parsel!)</tspan></text>
        <rect x="243" y="160" width="291" height="34" rx="5" fill="#0f172a" stroke="#64748b"/><text x="388" y="181" fill="#fde047" font-size="9.5" font-weight="bold" text-anchor="middle">Boş satırlar (yan/arka bahçe) için Plan Notuna bakılır!</text>
        <rect x="558" y="14" width="288" height="192" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
        <rect x="568" y="24" width="268" height="24" rx="4" fill="#059669"/><text x="702" y="40" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">3. PLAN ÖLÇEĞİ CETVELİ (Slayt 8)</text>
        <rect x="570" y="58" width="264" height="32" rx="4" fill="#0f172a" stroke="#38bdf8"/><text x="702" y="78" fill="#38bdf8" font-size="10.5" font-weight="bold" text-anchor="middle">1 / 1.000 Planda: 1 cm = 10 Metre</text>
        <rect x="570" y="96" width="264" height="32" rx="4" fill="#0f172a" stroke="#fbbf24"/><text x="702" y="116" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">1 / 5.000 Planda: 1 cm = 50 Metre</text>
        <rect x="570" y="134" width="264" height="32" rx="4" fill="#0f172a" stroke="#c084fc"/><text x="702" y="154" fill="#c084fc" font-size="10.5" font-weight="bold" text-anchor="middle">1 / 25.000 Planda: 1 cm = 250 Metre</text>
        <text x="702" y="188" fill="#86efac" font-size="9.5" font-weight="bold" text-anchor="middle">Örnek: 1/1.000 paftada 3,6 cm yol = 36 Metre</text>
      </svg>`
    },
    {
      id: 'sema-16-yol-kesit-zarf',
      cilt: '1',
      targetSelector: '#s1-b2, #bolum-1',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 16 • CİLT 1 (SUNUM 1.1 SLAYT 13, 15, 19, 21, 25–26, 29)',
      title: '20 m İmar Yolu Enkesiti (Slayt 19), Yapı Nizamları (A / BL / B), Kadastro Terki ve 220 m² Yapı Zarfı Kuralı',
      desc: '20 m bölünmüş imar yolu kesiti, mahalle planı 6 gözlem sırası, kadastro parselinden yola/parka terk ve TAKS (250 m²) vs. Yapı Zarfı (220 m²) karşılaştırması:',
      svgHtml: `<svg viewBox="0 0 860 220" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('paiy-m4')">
        <rect x="14" y="14" width="415" height="192" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="221" y="34" fill="#0f172a" font-size="11.5" font-weight="bold" text-anchor="middle">🛣️ SLAYT 19: 20 m İMAR YOLU ENKESİTİ VE 4 KONTROL SORUSU</text>
        <rect x="28" y="46" width="58" height="40" fill="#cbd5e1" stroke="#475569"/><text x="57" y="70" fill="#0f172a" font-size="8.5" font-weight="bold" text-anchor="middle">KALDIRIM</text>
        <rect x="86" y="46" width="105" height="40" fill="#334155" stroke="#0f172a"/><text x="138" y="70" fill="#ffffff" font-size="9" font-weight="bold" text-anchor="middle">TAŞIT ŞERİDİ</text>
        <rect x="191" y="46" width="60" height="40" fill="#16a34a" stroke="#14532d"/><text x="221" y="64" fill="#ffffff" font-size="8.5" font-weight="bold" text-anchor="middle">ORTA</text><text x="221" y="76" fill="#ffffff" font-size="8.5" font-weight="bold" text-anchor="middle">REFÜJ</text>
        <rect x="251" y="46" width="105" height="40" fill="#334155" stroke="#0f172a"/><text x="303" y="70" fill="#ffffff" font-size="9" font-weight="bold" text-anchor="middle">TAŞIT ŞERİDİ</text>
        <rect x="356" y="46" width="58" height="40" fill="#cbd5e1" stroke="#475569"/><text x="385" y="70" fill="#0f172a" font-size="8.5" font-weight="bold" text-anchor="middle">KALDIRIM</text>
        <text x="30" y="108" fill="#1e3a8a" font-size="9.5" font-weight="bold">1) Genişlik: <tspan fill="#334155" font-weight="normal">Plan üzerinde yazan yol genişliği kaç metre? (Örn: 20 m)</tspan></text>
        <text x="30" y="126" fill="#1e3a8a" font-size="9.5" font-weight="bold">2) Cephe: <tspan fill="#334155" font-weight="normal">Parsel hangi yoldan cephe ve kot alıyor?</tspan></text>
        <text x="30" y="144" fill="#1e3a8a" font-size="9.5" font-weight="bold">3) Kavşak: <tspan fill="#334155" font-weight="normal">Köşe kırığı, kavşak görüşü veya giriş kısıtı var mı?</tspan></text>
        <text x="30" y="162" fill="#dc2626" font-size="9.5" font-weight="bold">4) Terk / Düzenleme: <tspan fill="#334155" font-weight="normal">Parselin plan yolunda kalan bölümü var mı?</tspan></text>
        <text x="30" y="186" fill="#047857" font-size="9" font-weight="bold">📌 Slayt 21 Gözlem Sırası: Ana/tali yol ➔ Konut ➔ Ticaret ➔ Park ➔ Eğitim</text>
        <rect x="441" y="14" width="405" height="192" rx="8" fill="#0f172a" stroke="#10b981" stroke-width="1.8"/>
        <text x="643" y="34" fill="#fbbf24" font-size="11.5" font-weight="bold" text-anchor="middle">📐 SLAYT 25–26: 1.000 m² PARSELDE TAKS vs. YAPI ZARFI</text>
        <rect x="456" y="48" width="175" height="140" rx="6" fill="#1e293b" stroke="#60a5fa"/>
        <text x="543" y="68" fill="#93c5fd" font-size="10" font-weight="bold" text-anchor="middle">TEORİK HESAP (TAKS 0,25)</text>
        <text x="543" y="96" fill="#ffffff" font-size="14" font-weight="bold" text-anchor="middle">250 m² Taban</text>
        <text x="543" y="118" fill="#cbd5e1" font-size="9.5" text-anchor="middle">KAKS (1,00) = 1.000 m²</text>
        <text x="543" y="138" fill="#cbd5e1" font-size="9.5" text-anchor="middle">4 Eşit Kat = 250 m²/kat</text>
        <text x="543" y="166" fill="#fde047" font-size="9" font-weight="bold" text-anchor="middle">Ön: 5 m | Yan: 3 m Çekme</text>
        <rect x="645" y="48" width="185" height="140" rx="6" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
        <text x="737" y="68" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle">FİİLİ BELİRLEYİCİ SINIR</text>
        <text x="737" y="96" fill="#ffffff" font-size="14" font-weight="bold" text-anchor="middle">220 m² Yapı Zarfı!</text>
        <text x="737" y="118" fill="#a7f3d0" font-size="9.5" text-anchor="middle">Çekmeler sonrası kalan zarf</text>
        <text x="737" y="134" fill="#a7f3d0" font-size="9.5" text-anchor="middle">220 m² ise TAKS 250 m²</text>
        <text x="737" y="150" fill="#fde047" font-size="9.5" font-weight="bold" text-anchor="middle">olsa bile 220 m² uygulanır!</text>
        <text x="737" y="172" fill="#ffffff" font-size="8.5" text-anchor="middle">(PAİY Madde 20/3 Kuralı)</text>
      </svg>`
    },
    {
      id: 'sema-17-ek1d-cizgi-tarama',
      cilt: '1',
      targetSelector: '#s2-b1, #bolum-2',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 17 • CİLT 1 (SUNUM 1.2 SLAYT 3 – 12 EK-1d KATALOĞU)',
      title: 'EK-1d Uygulama İmar Planı Gösterimleri: Sınır Çizgileri, RGB Renkler ve Tarama Desenleri Atlası',
      desc: 'Köy (3 nokta) ve mahalle (4 nokta) sınırı, kentsel tasarım/aktarım hatları ile Ticaret (ızgara), Sanayi (çapraz), Kamu (nokta), Turizm (çiçek) ve Tarım (halka) taramaları:',
      svgHtml: `<svg viewBox="0 0 860 215" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitEk('ek-1d-rgb')">
        <rect x="14" y="14" width="270" height="187" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="149" y="34" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">1. SINIR VE HAT ÇİZGİLERİ (Slayt 3–6)</text>
        <text x="26" y="56" fill="#ffffff" font-size="9.5">• Köy Sınırı: <tspan fill="#fde047" font-weight="bold">─── ••• ─── (3 Nokta)</tspan></text>
        <text x="26" y="75" fill="#ffffff" font-size="9.5">• Mahalle Sınırı: <tspan fill="#fde047" font-weight="bold">─── •••• ─── (4 Nokta)</tspan></text>
        <text x="26" y="94" fill="#38bdf8" font-size="9.5">• Kentsel Tasarım: <tspan font-weight="bold">─○─○─○─ (Mavi Halka)</tspan></text>
        <text x="26" y="113" fill="#f87171" font-size="9.5">• İmar Aktarımı: <tspan font-weight="bold">─◎─◎─◎─ (Kırmızı Çift)</tspan></text>
        <text x="26" y="132" fill="#fca5a5" font-size="9.5">• Gecekondu / TOKİ: <tspan font-weight="bold">+ + +  veya  ⊕ ⊕ ⊕</tspan></text>
        <text x="26" y="151" fill="#e2e8f0" font-size="9.5">• Yaklaşma Sınırı: <tspan font-weight="bold">─ ⋅ ─ ⋅ ─ (Noktalı Kesik)</tspan></text>
        <text x="26" y="170" fill="#cbd5e1" font-size="9.5">• İfraz Hattı: <tspan font-weight="bold">- - - - - (Kısa Kesik Çizgi)</tspan></text>
        <text x="26" y="189" fill="#86efac" font-size="9.5">• Kademe / Önerilen Cephe: <tspan font-weight="bold">────── (Düz)</tspan></text>
        <rect x="296" y="14" width="275" height="187" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
        <text x="433" y="34" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">2. TARAMA DESENLERİ ANAHTARI (Slayt 7–12)</text>
        <text x="308" y="58" fill="#fca5a5" font-size="9.5" font-weight="bold">■ Kare Izgara Tarama:</text>
        <text x="316" y="74" fill="#e2e8f0" font-size="9">Ticaret (T1, T2, T3, TT), TİCK, TİCT, Örtü Altı Tarım</text>
        <text x="308" y="96" fill="#d8b4fe" font-size="9.5" font-weight="bold">■ Çapraz Kafes Tarama:</text>
        <text x="316" y="112" fill="#e2e8f0" font-size="9">Sanayi, KSA, EGB, Beton (BS), Depolama (D, LTA), Pazar</text>
        <text x="308" y="134" fill="#93c5fd" font-size="9.5" font-weight="bold">■ Nokta Tarama:</text>
        <text x="316" y="150" fill="#e2e8f0" font-size="9">BHA, İHA, Resmî Kurum, Eğitim, Sağlık, Sosyal, İbadet</text>
        <text x="308" y="172" fill="#fed7aa" font-size="9.5" font-weight="bold">■ Çiçek Doku ve Halka Tarama:</text>
        <text x="316" y="188" fill="#e2e8f0" font-size="9">Turizm (PA, AO, OTEL, MOT, TKA, TTA) | Tarım/OTA</text>
        <rect x="583" y="14" width="263" height="187" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
        <text x="714" y="34" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">3. STANDART RGB KODLARI (Slayt 29)</text>
        <text x="595" y="56" fill="#fde68a" font-size="9.5">• Yerleşik / Gelişme Konut: <tspan fill="#ffffff" font-weight="bold">140/84/26 | 255/250/38</tspan></text>
        <text x="595" y="75" fill="#fca5a5" font-size="9.5">• Ticaret / TİCK: <tspan fill="#ffffff" font-weight="bold">224/0/33 | 227/186/69</tspan></text>
        <text x="595" y="94" fill="#fed7aa" font-size="9.5">• Turizm / Günübirlik: <tspan fill="#ffffff" font-weight="bold">255/115/0 | 255/173/0</tspan></text>
        <text x="595" y="113" fill="#93c5fd" font-size="9.5">• Kamu (BHA/İHA) / Eğitim: <tspan fill="#ffffff" font-weight="bold">102/153/205 | 0/143/255</tspan></text>
        <text x="595" y="132" fill="#67e8f9" font-size="9.5">• Sağlık / Sosyal-İbadet: <tspan fill="#ffffff" font-weight="bold">0/169/230 | 115/212/255</tspan></text>
        <text x="595" y="151" fill="#d8b4fe" font-size="9.5">• Sanayi / Depolama: <tspan fill="#ffffff" font-weight="bold">170/102/205 | 194/158/215</tspan></text>
        <text x="595" y="170" fill="#86efac" font-size="9.5">• Park / Pasif Yeşil: <tspan fill="#ffffff" font-weight="bold">36/156/34 | 99/186/82</tspan></text>
        <text x="595" y="189" fill="#f87171" font-size="9.5">• Koruma Kuşağı &amp; Taşkın: <tspan fill="#fde047" font-weight="bold">245/122/122 (Pembe)</tspan></text>
      </svg>`
    },
    {
      id: 'sema-18-ek1d-piktogram-7hukum',
      cilt: '1',
      targetSelector: '#s2-b3, #bolum-2',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 18 • CİLT 1 (SUNUM 1.2 SLAYT 13 – 30 PİKTOGRAMLAR VE 7 HÜKÜM)',
      title: 'EK-1d Geometrik Sembol Anahtarı (Eğitim Üçgenleri, Sağlık Kareleri, Kuşaklar) ve Katalog Sonu 7 Hüküm',
      desc: 'Eğitim kademelerini ayıran üçgen tipleri, sağlık çift karesi, 245/122/122 koruma kuşakları, ŞEFFAF katmanlar ve katalog sonundaki 7 resmi açıklama:',
      svgHtml: `<svg viewBox="0 0 860 215" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('paiy-m4')">
        <rect x="12" y="12" width="275" height="191" rx="7" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
        <text x="149" y="32" fill="#1e3a8a" font-size="11" font-weight="bold" text-anchor="middle">🎓 EĞİTİM &amp; SAĞLIK GEOMETRİSİ</text>
        <text x="24" y="54" fill="#0f172a" font-size="9.5" font-weight="bold">• İnce Tek Üçgen: <tspan font-weight="normal">ANA, İLK, Ö (Özel Eğitim)</tspan></text>
        <text x="24" y="73" fill="#0f172a" font-size="9.5" font-weight="bold">• İç İçe Çift Üçgen: <tspan font-weight="normal">ORTA (Ortaokul)</tspan></text>
        <text x="24" y="92" fill="#0f172a" font-size="9.5" font-weight="bold">• Kalın Kenarlı Üçgen: <tspan font-weight="normal">LİSE ve MESLEK</tspan></text>
        <text x="24" y="111" fill="#0f172a" font-size="9.5" font-weight="bold">• Tek Kare Kutu: <tspan font-weight="normal">Ü (Üniversite) ve HEM</tspan></text>
        <text x="24" y="132" fill="#0369a1" font-size="9.5" font-weight="bold">• İç İçe Çift Kare (0/169/230):</text>
        <text x="32" y="148" fill="#0f172a" font-size="9">Sağlık: S, ÖZEL, HAST (Hastane), ASM</text>
        <text x="24" y="168" fill="#1d4ed8" font-size="9.5" font-weight="bold">• Sosyal &amp; İbadet (115/212/255):</text>
        <text x="32" y="184" fill="#0f172a" font-size="9">KREŞ, KSM, YBA, ŞEA | Cami (Dolu Kubbe), Mescit</text>
        <rect x="298" y="12" width="275" height="191" rx="7" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
        <text x="435" y="32" fill="#991b1b" font-size="11" font-weight="bold" text-anchor="middle">🚨 KORUMA KUŞAKLARI &amp; ŞEFFAF KATMAN</text>
        <text x="310" y="54" fill="#7f1d1d" font-size="9.5" font-weight="bold">• Pembe Uyarı (245/122/122) + Çapraz Kutu:</text>
        <text x="318" y="70" fill="#0f172a" font-size="9">HKK (Havaalanı), YKK (Karayolu), BHK (Boru Hattı),</text>
        <text x="318" y="85" fill="#0f172a" font-size="9">SKK (Su Kanalı), İSK (İçme Suyu), YSK (Yeraltı Suyu),</text>
        <text x="318" y="100" fill="#0f172a" font-size="9">DKK (Demiryolu), YPK (Yanıcı/Patlayıcı), SKB (Sağlık),</text>
        <text x="318" y="115" fill="#0f172a" font-size="9">ENH (Enerji Nakil Hattı) ve TAŞKIN Alanı.</text>
        <text x="310" y="136" fill="#991b1b" font-size="9.5" font-weight="bold">• Renk Sütunu "ŞEFFAF" Olanlar:</text>
        <text x="318" y="152" fill="#0f172a" font-size="9">SEG (Sit Etkileşim), EB (Endemik Biyotop), Yöresel Mimari,</text>
        <text x="318" y="167" fill="#0f172a" font-size="9">Jeotermal Kuşak, YYA (Yapı Yasaklı) ve HA (Heyelan).</text>
        <text x="318" y="185" fill="#dc2626" font-size="8.5" font-weight="bold">*Şeffaf katman alttaki kullanım rengini kapatmaz!</text>
        <rect x="584" y="12" width="264" height="191" rx="7" fill="#f0fdf4" stroke="#059669" stroke-width="1.5"/>
        <text x="716" y="32" fill="#065f46" font-size="11" font-weight="bold" text-anchor="middle">📌 KATALOG SONU 7 AÇIKLAMA (Slayt 28)</text>
        <text x="596" y="54" fill="#0f172a" font-size="9"><tspan font-weight="bold">1) Net Nüfus Yoğunluğu:</tspan> 1 hektar (10.000 m²) net</text>
        <text x="604" y="68" fill="#334155" font-size="8.5">yapı adası/parsel alanına düşen nüfustur.</text>
        <text x="596" y="86" fill="#0f172a" font-size="9"><tspan font-weight="bold">2) Yoğunluk Gösterimi:</tspan> Birlikte veya ayrı kullanılır.</text>
        <text x="596" y="104" fill="#0f172a" font-size="9"><tspan font-weight="bold">3) Yn = Serbest İse:</tspan> KAKS belirtilmek zorundadır.</text>
        <text x="596" y="122" fill="#0f172a" font-size="9"><tspan font-weight="bold">4) Etüt Raporu:</tspan> Önlemli alan verisi plana işlenir.</text>
        <text x="596" y="140" fill="#0f172a" font-size="9"><tspan font-weight="bold">5) BHA:</tspan> Kullanım parantez içinde yazılır.</text>
        <text x="596" y="158" fill="#0f172a" font-size="9"><tspan font-weight="bold">6) Resmî Kurum:</tspan> Kurum adı parantez içinde yazılır.</text>
        <text x="596" y="176" fill="#0f172a" font-size="9"><tspan font-weight="bold">7) Özel Eğitim (Ö):</tspan> Tesisler birlikte/ayrı yapılabilir.</text>
      </svg>`
    },
    {
      id: 'sema-19-1700m2-denklem-pafta',
      cilt: '1',
      targetSelector: '#s3-b1, #bolum-3',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 19 • CİLT 1 (SUNUM 1.3 SLAYT 1 – 7 TOPLAM İNŞAAT ALANI HESABI)',
      title: '1.700 m² Arsa 1,70 Çıkma Kütle Denklemi (1.955 m² / 2.465 m²) ve 123 Ada 8 Parsel Örnek 1/1.000 Paftası',
      desc: 'Zemin kat TAKS (510 m²) + Çıkmalı üst katlar (850 × 1,70 = 1.445 m²) = 1.955 m² hesabı ve +510 m² bodrum/subasman etkisi:',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('ant-m41')">
        <rect x="14" y="14" width="520" height="167" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.8"/>
        <text x="274" y="34" fill="#fbbf24" font-size="11.5" font-weight="bold" text-anchor="middle">🧮 1.700 m² ARSA (TAKS: 0,30 • KAKS: 0,80 • ÇIKMA: 1,70) DENKLEMİ</text>
        <rect x="26" y="46" width="110" height="74" rx="5" fill="#1e3a8a"/><text x="81" y="68" fill="#93c5fd" font-size="9.5" font-weight="bold" text-anchor="middle">1. ZEMİN (TAKS)</text><text x="81" y="90" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">510 m²</text><text x="81" y="108" fill="#cbd5e1" font-size="8.5" text-anchor="middle">1.700 × 0,30</text>
        <text x="145" y="88" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle">+</text>
        <rect x="155" y="46" width="138" height="74" rx="5" fill="#78350f"/><text x="224" y="68" fill="#fde68a" font-size="9.5" font-weight="bold" text-anchor="middle">2. ÇIKMALI ÜST KAT</text><text x="224" y="90" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">1.445 m²</text><text x="224" y="108" fill="#34d399" font-size="8.5" font-weight="bold" text-anchor="middle">(1.360−510) × 1,70</text>
        <text x="302" y="88" fill="#fbbf24" font-size="18" font-weight="bold" text-anchor="middle">=</text>
        <rect x="312" y="46" width="95" height="74" rx="5" fill="#065f46"/><text x="359" y="68" fill="#a7f3d0" font-size="9" font-weight="bold" text-anchor="middle">ÜST TOPLAM</text><text x="359" y="90" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">1.955 m²</text><text x="359" y="108" fill="#d1fae5" font-size="8" text-anchor="middle">Subasman Hariç</text>
        <text x="415" y="88" fill="#38bdf8" font-size="16" font-weight="bold" text-anchor="middle">+</text>
        <rect x="424" y="46" width="96" height="74" rx="5" fill="#312e81"/><text x="472" y="68" fill="#c7d2fe" font-size="8.5" font-weight="bold" text-anchor="middle">+510m² BODRUM</text><text x="472" y="90" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">2.465 m²</text><text x="472" y="108" fill="#e0e7ff" font-size="8" text-anchor="middle">Fiziksel Toplam</text>
        <text x="274" y="145" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">Formül: [(KAKS − TAKS) × 1,70 + TAKS] × Parsel = [(0,80 − 0,30) × 1,70 + 0,30] × 1.700 = 1.955 m²</text>
        <text x="274" y="166" fill="#cbd5e1" font-size="9" text-anchor="middle">+2,50 m subasman kotu KAKS'ı artırmaz; bodrum kat yapılırsa fiziksel alan 2.465 m²'ye ulaşır.</text>
        <rect x="546" y="14" width="300" height="167" rx="8" fill="#1e293b" stroke="#60a5fa" stroke-width="1.8"/>
        <text x="696" y="34" fill="#93c5fd" font-size="11" font-weight="bold" text-anchor="middle">🗺️ SLAYT 7: 123 ADA 8 PARSEL PAFTASI</text>
        <text x="560" y="58" fill="#e2e8f0" font-size="9.5">• <tspan fill="#fbbf24" font-weight="bold">Nizam ve Kat:</tspan> A-4 (Ayrık Nizam, 4 Kat)</text>
        <text x="560" y="78" fill="#e2e8f0" font-size="9.5">• <tspan fill="#fbbf24" font-weight="bold">Yoğunluk:</tspan> TAKS 0,30 • KAKS 0,80</text>
        <text x="560" y="98" fill="#e2e8f0" font-size="9.5">• <tspan fill="#fbbf24" font-weight="bold">Yükseklik &amp; Çekme:</tspan> Yençok 15,50 m | Ön 5m, Yan 3m</text>
        <text x="560" y="118" fill="#e2e8f0" font-size="9.5">• <tspan fill="#34d399" font-weight="bold">Plan Notu:</tspan> Subasman +2,50 m • Çıkma K: 1,70</text>
        <text x="560" y="138" fill="#e2e8f0" font-size="9.5">• <tspan fill="#38bdf8" font-weight="bold">Çevre:</tspan> 12.00 m İmar Yolu, TİCK, Park ve Eğitim</text>
        <text x="696" y="166" fill="#fde047" font-size="9" font-weight="bold" text-anchor="middle">Mavi kesikli iç çerçeve = Yapı yaklaşma sınırıdır.</text>
      </svg>`
    },
    {
      id: 'sema-20-muratpasa-1272-26',
      cilt: '1',
      targetSelector: '#bolum-4-muratpasa-1272, #bolum-4',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 20 • CİLT 1 (VAKA 4.3 MURATPAŞA 1272 ADA 26 PARSEL - 482 m²)',
      title: 'Vaka 4.3: Muratpaşa 1272 Ada 26 Parsel (482 m² İBZT + Konut) Kat Planları ve 1.176,08 m² / 1.311,04 m² Modelleri',
      desc: 'Zemin kat (192,80 m² - 2×79,40 m² 2+1) ve Normal katlar (327,76 m² - 2×146,88 m² balkonlu 2+1) yerleşim şeması ile 4 kat + subasman kesiti:',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitEk('ek-1g-1272')">
        <rect x="14" y="14" width="268" height="167" rx="7" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
        <text x="148" y="34" fill="#0369a1" font-size="11" font-weight="bold" text-anchor="middle">1. ZEMİN KAT (192,80 m² • Çıkmasız)</text>
        <text x="26" y="58" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Varsayımsal TAKS (0,40):</tspan> 482 × 0,40 = 192,80 m²</text>
        <text x="26" y="78" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Ortak Çekirdek:</tspan> 34,00 m² (Merdiven + Asansör)</text>
        <text x="26" y="98" fill="#0369a1" font-size="9.5" font-weight="bold">• Bağımsız Bölüm: 2 Adet × 79,40 m² (2+1 Daire)</text>
        <text x="26" y="118" fill="#334155" font-size="9">• Salon + Ayrı Mutfak + 2 Oda + Banyo + Antre</text>
        <text x="26" y="138" fill="#047857" font-size="9" font-weight="bold">• Subasman Kotu: +2,50 m giriş düzlemi</text>
        <rect x="296" y="14" width="268" height="167" rx="7" fill="#ffffff" stroke="#059669" stroke-width="1.8"/>
        <text x="430" y="34" fill="#065f46" font-size="11" font-weight="bold" text-anchor="middle">2. NORMAL KATLAR (1, 2, 3. Kat • ×1,70)</text>
        <text x="308" y="58" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Kat Brüt Alanı:</tspan> 192,80 × 1,70 = 327,76 m²/kat</text>
        <text x="308" y="78" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Ortak Çekirdek:</tspan> 34,00 m² / kat</text>
        <text x="308" y="98" fill="#065f46" font-size="9.5" font-weight="bold">• Bağımsız Bölüm: 2 Adet × 146,88 m² (2+1 Daire)</text>
        <text x="308" y="118" fill="#334155" font-size="9">• Salon + Ayrı Mutfak + 2 Oda + Banyo + Balkon</text>
        <text x="308" y="138" fill="#b45309" font-size="9" font-weight="bold">• 3 Normal Kat Toplamı: 3 × 327,76 = 983,28 m²</text>
        <rect x="578" y="14" width="268" height="167" rx="7" fill="#0f172a" stroke="#c084fc" stroke-width="1.8"/>
        <text x="712" y="34" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">3. İKİ HESAP MODELİ KARŞILAŞTIRMASI</text>
        <rect x="592" y="48" width="240" height="54" rx="5" fill="#064e3b" stroke="#34d399"/>
        <text x="712" y="66" fill="#6ee7b7" font-size="9.5" font-weight="bold" text-anchor="middle">MODEL A (Zemin Sabit + 3 Kat × 1,70):</text>
        <text x="712" y="88" fill="#ffffff" font-size="13" font-weight="bold" text-anchor="middle">1.176,08 m² (8 Konut)</text>
        <rect x="592" y="110" width="240" height="54" rx="5" fill="#312e81" stroke="#a5b4fc"/>
        <text x="712" y="128" fill="#c7d2fe" font-size="9.5" font-weight="bold" text-anchor="middle">MODEL B (Tüm 4 Kat × 1,70 Alınırsa):</text>
        <text x="712" y="150" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">1.311,04 m²</text>
      </svg>`
    },
    {
      id: 'sema-21-cilt2-7269-m39-7410',
      cilt: '2',
      targetSelector: '#s21-b1-2, #bolum-1',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 21 • CİLT 2 (SUNUM 2.1 SLAYT 5–9, 13, 16)',
      title: '7269 Hasar Tespiti (DASK/Hak Sahipliği) vs. 6306 Riskli Yapı, İmar K. m.39 (+%20) ve 7410 Resen Tescil / Kanuni İpotek',
      desc: 'Hasan Kurt sunumundaki 3 kritik hukuki ayrım: 7269 m.29 DASK şartı, İmar K. m.39 tehlikeli yapı yıkımı ve 7410 s.K. satış iptali sonuçları:',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('7269-hasar')">
        <rect x="14" y="14" width="270" height="167" rx="7" fill="#1e293b" stroke="#f87171" stroke-width="1.8"/>
        <text x="149" y="34" fill="#fca5a5" font-size="10.5" font-weight="bold" text-anchor="middle">1. 7269 HASAR vs. 6306 RİSKLİ YAPI</text>
        <text x="24" y="56" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">Ek-2 Sınırı:</tspan> Hn ≤ 25 m veya ≤ 8 kat</text>
        <text x="24" y="75" fill="#fde047" font-size="9.5" font-weight="bold">• Hasarlı bina ≠ Otomatik 6306 Riskli Yapı!</text>
        <text x="24" y="92" fill="#cbd5e1" font-size="9">Yıkımdan önce 6306 risk tespiti şarttır.</text>
        <text x="24" y="112" fill="#f87171" font-size="9.5" font-weight="bold">• 7269 m.29 Yardım Alamayan 4 Grup:</text>
        <text x="30" y="128" fill="#ffffff" font-size="9">1) DASK poliçesi olmayanlar, 2) Tüzel kişiler,</text>
        <text x="30" y="143" fill="#ffffff" font-size="9">3) O yerde 2. hasarsız konutu/işyeri olanlar,</text>
        <text x="30" y="158" fill="#ffffff" font-size="9">4) Başkasının arsasına ruhsatsız yapanlar.</text>
        <rect x="296" y="14" width="268" height="167" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="430" y="34" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">2. İMAR KANUNU MADDE 39 (Slayt 13)</text>
        <text x="308" y="58" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">Kapsam:</tspan> Yıkılacak derecede tehlikeli yapı</text>
        <text x="308" y="78" fill="#fde047" font-size="9.5" font-weight="bold">• Tebligat Süresi: 10 Gün içinde tebligat</text>
        <text x="308" y="98" fill="#fca5a5" font-size="9.5" font-weight="bold">• Yıkım Masrafı: İdare yıkar, +%20 fazlasıyla</text>
        <text x="316" y="114" fill="#cbd5e1" font-size="9">yapı sahibinden tahsil eder (fakirlik hariç).</text>
        <text x="308" y="134" fill="#86efac" font-size="9.5" font-weight="bold">• Acil Tahliye: Mahkeme kararı aranmadan</text>
        <text x="316" y="150" fill="#cbd5e1" font-size="9">zabıta marifetiyle derhal boşaltılır.</text>
        <rect x="576" y="14" width="270" height="167" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
        <text x="711" y="34" fill="#34d399" font-size="10.5" font-weight="bold" text-anchor="middle">3. 7410 s.K. SATIŞ İPTALİ (Slayt 16)</text>
        <rect x="588" y="46" width="246" height="58" rx="5" fill="#0f172a" stroke="#60a5fa"/>
        <text x="711" y="64" fill="#93c5fd" font-size="9.5" font-weight="bold" text-anchor="middle">A) Eksik Bedel HARİÇ İptal Edilirse:</text>
        <text x="711" y="80" fill="#ffffff" font-size="9" text-anchor="middle">Pay eski malike RESEN TESCİL edilir +</text>
        <text x="711" y="94" fill="#fde047" font-size="9" font-weight="bold" text-anchor="middle">alıcı lehine KANUNİ İPOTEK konur!</text>
        <rect x="588" y="112" width="246" height="58" rx="5" fill="#064e3b" stroke="#34d399"/>
        <text x="711" y="130" fill="#6ee7b7" font-size="9.5" font-weight="bold" text-anchor="middle">B) EKSİK BEDEL Nedeniyle İptalde:</text>
        <text x="711" y="146" fill="#ffffff" font-size="9" text-anchor="middle">İhale bozulmaz! Alıcı malik bedel farkını</text>
        <text x="711" y="160" fill="#fde047" font-size="9" font-weight="bold" text-anchor="middle">15 GÜN içinde eski malike öder!</text>
      </svg>`
    },
    {
      id: 'sema-22-cilt2-harciade-davalar',
      cilt: '2',
      targetSelector: '#s21-b7-1, #bolum-6',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 22 • CİLT 2 (SUNUM 2.1 SLAYT 38–41, 51–57 & SUNUM 2.5)',
      title: '4 Adımlı Harç İadesi Akışı (VUK m.124), 7 Dava Türü Görevli Mahkeme Haritası ve 3 Hak Cetveli Modeli',
      desc: 'Fazla ödenen tapu/noter/belediye harçlarının faiziyle iade adımları, Sulh/Asliye/İdare mahkemesi ayrımı ve 91 hissedarlı parsel 3 cetvel kurgusu:',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('kd-davalar')">
        <rect x="12" y="12" width="272" height="171" rx="7" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
        <text x="148" y="32" fill="#1e3a8a" font-size="10.5" font-weight="bold" text-anchor="middle">💰 4 ADIMDA HARÇ İADESİ (Slayt 38–41)</text>
        <text x="22" y="54" fill="#0f172a" font-size="9.5"><tspan font-weight="bold">1) İdari Başvuru:</tspan> Tapu/noter harcı 5 yıl (Vergi</text>
        <text x="30" y="68" fill="#334155" font-size="9">Dairesi); Belediye harcı 30 gün (Belediye).</text>
        <text x="22" y="88" fill="#0f172a" font-size="9.5"><tspan font-weight="bold">2) Şikayet (VUK m.124):</tspan> Gelir İdaresi Bşk. (GİB)</text>
        <text x="30" y="102" fill="#dc2626" font-size="8.5" font-weight="bold">(İdari merci tecavüzü olmaması için şart!)</text>
        <text x="22" y="122" fill="#0f172a" font-size="9.5"><tspan font-weight="bold">3) Dava:</tspan> Vergi / İdare Mahkemesi (VUK m.95)</text>
        <text x="22" y="142" fill="#065f46" font-size="9.5" font-weight="bold">4) İade: Kesinleşme beklenmeden YASAL FAİZİYLE!</text>
        <rect x="296" y="12" width="272" height="171" rx="7" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.5"/>
        <text x="432" y="32" fill="#6b21a8" font-size="10.5" font-weight="bold" text-anchor="middle">⚖️ 7 DAVA VE GÖREVLİ MAHKEME (Slayt 51–57)</text>
        <text x="306" y="54" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Arsa Payı Düzeltme:</tspan> Sulh Hukuk (İlk elden</text>
        <text x="314" y="68" fill="#dc2626" font-size="8.5" font-weight="bold">malik açamaz; bina yıkıldıktan sonra açılamaz!)</text>
        <text x="306" y="86" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">6306 Karar Protokolü İptali:</tspan> Asliye Hukuk</text>
        <text x="306" y="104" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Sözleşme İptali/Uyarlama:</tspan> Asliye Hukuk</text>
        <text x="314" y="118" fill="#6b21a8" font-size="8.5" font-weight="bold">(Yalnız sözleşmeyi imzalayanlar açabilir!)</text>
        <text x="306" y="136" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Nama İfaya İzin &amp; Ferağa İcbar:</tspan> Asliye Hukuk</text>
        <text x="306" y="154" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">İdari Davalar (30/60 Gün):</tspan> İdare Mahkemesi</text>
        <rect x="580" y="12" width="268" height="171" rx="7" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
        <text x="714" y="32" fill="#065f46" font-size="10.5" font-weight="bold" text-anchor="middle">🏘️ 3 HAK CETVELİ &amp; 4 YAPI 5 PAYDAŞ</text>
        <text x="590" y="54" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Cetvel A:</tspan> Tapu Hissesi (&gt;%50 karar ölçüsü)</text>
        <text x="590" y="72" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Cetvel B:</tspan> Mevcut Kaçak Yapı / Muhdesat</text>
        <text x="590" y="90" fill="#0f172a" font-size="9.5">• <tspan font-weight="bold">Cetvel C:</tspan> Yeni Proje + Şerefiye + Denkleştirme</text>
        <line x1="590" y1="102" x2="836" y2="102" stroke="#a7f3d0"/>
        <text x="590" y="120" fill="#065f46" font-size="9.5" font-weight="bold">• 4 Yapı 5 Paydaş (Slayt 11):</text>
        <text x="596" y="136" fill="#047857" font-size="9" font-weight="bold">✓ A(%35) + B(%20) = %55 (2 kişiyle çoğunluk!)</text>
        <text x="596" y="152" fill="#dc2626" font-size="9" font-weight="bold">✕ B+C+D (3 ev sahibi) = %45 (Çoğunluk yok!)</text>
        <text x="596" y="168" fill="#1e3a8a" font-size="8.5" font-weight="bold">*Yapısı olmayan E'nin (%20) arsa payı korunur.</text>
      </svg>`
    },
    {
      id: 'sema-23-cilt3-r01-raporu',
      cilt: '3',
      targetSelector: '#s32-b2, #bolum-r01',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 23 • CİLT 3 (SUNUM 3.2 SLAYT 2, 14, 15, 23 R01 TEKNİK RAPORU)',
      title: '900001 Ada 1 Parsel R01 Riskli Yapı Raporu: S01–S12 Kolon Rölövesi, 8,50 MPa Karot Hesabı ve %60 Hazırun',
      desc: '12 kolonlu perdesiz inceleme katı rölövesi, 6 karot numunesinden 0,85 × 10,0 = 8,50 MPa mevcut beton dayanımı hesabı ve 100/100 payda kuralı:',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('r01-rapor-hesap')">
        <rect x="14" y="14" width="270" height="167" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
        <text x="149" y="34" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">1. S01–S12 RÖLÖVE (Slayt 14)</text>
        <text x="26" y="56" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">Bina:</tspan> 800 m² arsa, 10×20 m = 200 m² oturum</text>
        <text x="26" y="75" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">Kat:</tspan> Zemin + 3 normal kat (4 kat, 12 m)</text>
        <text x="26" y="94" fill="#fca5a5" font-size="9.5" font-weight="bold">• Taşıyıcı: Zeminde 12 Kolon, Perde Yok!</text>
        <text x="26" y="113" fill="#cbd5e1" font-size="9">• Kesitler: S01 (30×50 cm), S02 (30×60 cm)</text>
        <text x="26" y="132" fill="#fde047" font-size="9.5" font-weight="bold">• Deney: 12 kolonda tarama, 6'sında donatı</text>
        <text x="34" y="148" fill="#cbd5e1" font-size="9">tespiti (3'ünde sıyırma) ve 6 karot numunesi.</text>
        <rect x="296" y="14" width="270" height="167" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="431" y="34" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">2. KAROT HESABI: 8,50 MPa (Slayt 15)</text>
        <text x="308" y="56" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">6 Numune (MPa):</tspan> K01=9,2 | K02=10,5 |</text>
        <text x="316" y="72" fill="#e2e8f0" font-size="9.5">K03=11,1 | K04=9,8 | K05=10,3 | K06=9,1</text>
        <text x="308" y="94" fill="#93c5fd" font-size="10" font-weight="bold">• Aritmetik Ortalama = 10,0 MPa</text>
        <rect x="312" y="108" width="238" height="50" rx="5" fill="#065f46" stroke="#34d399"/>
        <text x="431" y="128" fill="#fde047" font-size="10" font-weight="bold" text-anchor="middle">RYTEİE Bölüm 4 Mevcut Dayanım:</text>
        <text x="431" y="148" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">0,85 × 10,0 = 8,50 MPa</text>
        <rect x="578" y="14" width="268" height="167" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
        <text x="712" y="34" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">3. HAZIRUN PAYDA KURALI (Slayt 23)</text>
        <text x="590" y="56" fill="#e2e8f0" font-size="9.5">• <tspan font-weight="bold">Bütün Paylar:</tspan> 100/100 (%100)</text>
        <text x="590" y="75" fill="#93c5fd" font-size="9.5">• <tspan font-weight="bold">Toplantıda Temsil:</tspan> 70/100 (%70)</text>
        <text x="590" y="94" fill="#86efac" font-size="9.5" font-weight="bold">• Kabul Oyu: 60/100 (%60 - İlk 4 Malik)</text>
        <text x="590" y="113" fill="#fca5a5" font-size="9.5">• Ret: 10/100 (Hasan) | Katılmayan: 30/100</text>
        <rect x="590" y="124" width="244" height="42" rx="5" fill="#0f172a" stroke="#fbbf24"/>
        <text x="712" y="141" fill="#fbbf24" font-size="9.5" font-weight="bold" text-anchor="middle">Payda 70 değil, 100 (tüm parsel) alınır!</text>
        <text x="712" y="157" fill="#ffffff" font-size="9" text-anchor="middle">60 / 100 = %60 &gt; %50 (Salt Çoğunluk Var)</text>
      </svg>`
    },
    {
      id: 'sema-24-cilt3-cilt4-serefiye-fizibilite-iskan',
      cilt: '3',
      targetSelector: '#s33-b2, #bolum-urbannest',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 24 • CİLT 3 & CİLT 4 (URBANNEST 87 SLAYT & 34 BAKANLIK GÖRÜŞÜ)',
      title: 'Şerefiye Denkleştirmesi (±225.000 TL), 39 Milyon TL Finansman Açığı ve Arsa Sahibi 3 İskân Kalkanı',
      desc: 'UrbanNest eğitim sunumundaki şerefiye terazisi (Slayt 45–46), 95 mn TL maliyet / 39 mn TL finansman açığı (Slayt 58–59) ve SGK borcunda kısmi iskân (İmar K. m.28/10):',
      svgHtml: `<svg viewBox="0 0 860 195" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('urbannest-hesaplar')">
        <rect x="14" y="14" width="272" height="167" rx="7" fill="#1e293b" stroke="#60a5fa" stroke-width="1.8"/>
        <text x="150" y="34" fill="#93c5fd" font-size="10.5" font-weight="bold" text-anchor="middle">1. ŞEREFİYE TERAZİSİ (Slayt 45–46)</text>
        <text x="24" y="56" fill="#cbd5e1" font-size="9">Hedef: 90 eşd. m² | Birim: 50.000 TL/m²</text>
        <text x="24" y="76" fill="#86efac" font-size="9.5" font-weight="bold">• D1 (90×0,95 = 85,5 m²):</text>
        <text x="32" y="90" fill="#ffffff" font-size="9">Malik A (-4,5 m²) ➔ +225.000 TL Alacaklı</text>
        <text x="24" y="110" fill="#93c5fd" font-size="9.5" font-weight="bold">• D2 (90×1,00 = 90,0 m²): Malik B ➔ 0 TL</text>
        <text x="24" y="130" fill="#fca5a5" font-size="9.5" font-weight="bold">• D3 (90×1,05 = 94,5 m²):</text>
        <text x="32" y="144" fill="#ffffff" font-size="9">Malik C (+4,5 m²) ➔ 225.000 TL Ödeme Yapar</text>
        <text x="150" y="168" fill="#fde047" font-size="8.5" font-weight="bold" text-anchor="middle">Alacak Toplamı = Ödeme Toplamı (225.000 TL)</text>
        <rect x="298" y="14" width="272" height="167" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="434" y="34" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">2. FİZİBİLİTE &amp; 39 MN TL AÇIK (Slayt 58–59)</text>
        <text x="308" y="56" fill="#fca5a5" font-size="9.5" font-weight="bold">• Toplam Maliyet = 95 Milyon TL</text>
        <text x="316" y="70" fill="#cbd5e1" font-size="8.5">(İnşaat 75 + Proje 5 + Yıkım 2 + Fin. 4 + Rezerv 9)</text>
        <text x="308" y="90" fill="#93c5fd" font-size="9.5" font-weight="bold">• Yüklenici Geliri (%40 = 8 Daire):</text>
        <text x="316" y="104" fill="#ffffff" font-size="9">8 Daire × 7 mn TL = 56 Milyon TL</text>
        <rect x="308" y="116" width="250" height="52" rx="5" fill="#7f1d1d" stroke="#f87171"/>
        <text x="433" y="135" fill="#fde047" font-size="10.5" font-weight="bold" text-anchor="middle">Kâr Öncesi Açık: 95 − 56 = 39 mn TL</text>
        <text x="433" y="153" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">12 Malik Katkısı: 3,25 Milyon TL / Kişi</text>
        <rect x="582" y="14" width="264" height="167" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
        <text x="714" y="34" fill="#34d399" font-size="10.5" font-weight="bold" text-anchor="middle">3. ÜÇ İSKÂN KALKANI (Cilt 4 Görüş 4.1–4.3)</text>
        <text x="594" y="58" fill="#86efac" font-size="9.5" font-weight="bold">✓ 1) Süresi Biten Ruhsat (PAİY m.54/7):</text>
        <text x="602" y="72" fill="#e2e8f0" font-size="8.5">5 yılda uygun bitmiş yapıya yeni ruhsatsız iskân.</text>
        <text x="594" y="94" fill="#86efac" font-size="9.5" font-weight="bold">✓ 2) İmzadan İmtina (PAİY m.64/12):</text>
        <text x="602" y="108" fill="#e2e8f0" font-size="8.5">Müteahhit imzalamazsa imzası olmadan iskân.</text>
        <text x="594" y="130" fill="#fde047" font-size="9.5" font-weight="bold">✓ 3) Müteahhit SGK Borcu (İmar K. m.28/10):</text>
        <text x="602" y="145" fill="#ffffff" font-size="8.5">Müteahhit daireleri hariç tutularak arsa</text>
        <text x="602" y="158" fill="#34d399" font-size="9" font-weight="bold">sahiplerine KISMİ İSKÂN düzenlenir!</text>
      </svg>`
    },
    {
      id: 'sema-25-beton-dayanimi-18mpa',
      cilt: '3',
      targetSelector: '#bolum-beton-mpa',
      badge: '📐 İNTERAKTİF TEKNİK ŞEMA 25 • CİLT 3 (SUNUM 3.2B BETON DAYANIMI VE KAROT OKUMA - 14 SLAYT)',
      title: 'Beton Dayanımı ve Riskli Yapı Tespiti: 18 MPa (183,5 kgf/cm²), 3 Dayanım Türü ve 18 × 0,85 = 15,30 MPa Kuralı',
      desc: 'MPa birim dönüşümü, Ham / Düzeltilmiş / Mevcut beton dayanımı farkı, RYTEİE 2019 md. 4.1.11 (%85 hesabı) ve 6306 Ek-2 vs TBDY 2018 Bölüm 15 karşılaştırması:',
      svgHtml: `<svg viewBox="0 0 860 215" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;" onclick="openSplitLaw('beton-mpa-18')">
        <rect x="14" y="14" width="272" height="187" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
        <text x="150" y="34" fill="#38bdf8" font-size="10.5" font-weight="bold" text-anchor="middle">1. MPa DÖNÜŞÜMÜ &amp; 3 DAYANIM DEĞERİ</text>
        <rect x="24" y="44" width="252" height="40" rx="5" fill="#0f172a" stroke="#475569"/>
        <text x="150" y="60" fill="#fde047" font-size="10" font-weight="bold" text-anchor="middle">1 MPa = 1 N/mm² ≈ 10,20 kgf/cm²</text>
        <text x="150" y="76" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">18 MPa ≈ 183,5 kgf/cm² (Basınç Gerilmesi)</text>
        <text x="24" y="104" fill="#93c5fd" font-size="9.5" font-weight="bold">• 1) Ham Karot: <tspan fill="#e2e8f0" font-weight="normal">Deneyde ölçülen değer</tspan></text>
        <text x="24" y="124" fill="#fbbf24" font-size="9.5" font-weight="bold">• 2) Düzeltilmiş Karot: <tspan fill="#e2e8f0" font-weight="normal">Boy/çap, nem ve</tspan></text>
        <text x="34" y="138" fill="#cbd5e1" font-size="9">örselenme katsayılarıyla uyarlanmış sonuç</text>
        <text x="24" y="158" fill="#34d399" font-size="9.5" font-weight="bold">• 3) Mevcut Beton Dayanımı: <tspan fill="#e2e8f0" font-weight="normal">Hesapta</tspan></text>
        <text x="34" y="172" fill="#cbd5e1" font-size="9">kullanılan nihai malzeme değeri (md. 4.1.11)</text>
        <rect x="298" y="14" width="272" height="187" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="434" y="34" fill="#fbbf24" font-size="10.5" font-weight="bold" text-anchor="middle">2. 18 MPa İÇİN İKİ FARKLI RAPOR OKUMASI</text>
        <rect x="310" y="46" width="248" height="58" rx="5" fill="#064e3b" stroke="#34d399"/>
        <text x="434" y="64" fill="#6ee7b7" font-size="9.5" font-weight="bold" text-anchor="middle">A) Düzeltilmiş Karot Ortalaması = 18 MPa İse:</text>
        <text x="434" y="82" fill="#ffffff" font-size="11.5" font-weight="bold" text-anchor="middle">18 × 0,85 = 15,30 MPa (Mevcut Dayanım)</text>
        <text x="434" y="96" fill="#fde047" font-size="8.5" text-anchor="middle">(RYTEİE 2019 md. 4.1.11 Kapsamında)</text>
        <rect x="310" y="112" width="248" height="52" rx="5" fill="#312e81" stroke="#a5b4fc"/>
        <text x="434" y="130" fill="#c7d2fe" font-size="9.5" font-weight="bold" text-anchor="middle">B) Mevcut Beton Dayanımı = 18 MPa Yazıyorsa:</text>
        <text x="434" y="146" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">%85 İndirgeme Tekrarlanmaz! (= 18 MPa)</text>
        <text x="434" y="184" fill="#fca5a5" font-size="8.5" font-weight="bold" text-anchor="middle">⚠️ Beton değerine otomatik 0,90 bilgi düzeyi çarpılmaz!</text>
        <rect x="582" y="14" width="264" height="187" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
        <text x="714" y="34" fill="#34d399" font-size="10.5" font-weight="bold" text-anchor="middle">3. YANILGILAR &amp; EK-2 vs. TBDY 2018</text>
        <text x="594" y="56" fill="#fca5a5" font-size="9" font-weight="bold">✕ "10 MPa altı otomatik risklidir" (Yanlış)</text>
        <text x="594" y="74" fill="#fca5a5" font-size="9" font-weight="bold">✕ "20 MPa üstü kesin güvenlidir" (Yanlış)</text>
        <text x="594" y="92" fill="#fca5a5" font-size="9" font-weight="bold">✕ "18 MPa = C18 beton sınıfıdır" (Eşitlenmez)</text>
        <line x1="594" y1="102" x2="834" y2="102" stroke="#475569"/>
        <text x="594" y="120" fill="#93c5fd" font-size="9.5" font-weight="bold">• 6306 Tespiti: <tspan fill="#ffffff" font-weight="normal">Ek-2 (RYTEİE) ➔ İdari Süreç</tspan></text>
        <text x="594" y="138" fill="#86efac" font-size="9.5" font-weight="bold">• Performans / Güçlendirme: <tspan fill="#ffffff" font-weight="normal">TBDY 2018 Böl. 15</tspan></text>
        <text x="594" y="158" fill="#fde047" font-size="9" font-weight="bold">• 1980 Yapımı (46 Yıllık) 5 Katlı Binada:</text>
        <text x="602" y="174" fill="#cbd5e1" font-size="8.5">Donatı, etriye, korozyon, yumuşak kat/perde</text>
        <text x="602" y="187" fill="#cbd5e1" font-size="8.5">ve zemin verisi olmadan karar verilemez!</text>
      </svg>`
    }
  ];

  if (typeof VISUAL_DIAGRAMS_DB !== 'undefined' && Array.isArray(VISUAL_DIAGRAMS_DB)) {
    NEW_GALLERY_SCHEMAS.forEach(item => {
      const idx = VISUAL_DIAGRAMS_DB.findIndex(x => x.id === item.id);
      if (idx >= 0) VISUAL_DIAGRAMS_DB[idx] = item;
      else VISUAL_DIAGRAMS_DB.push(item);
    });
  }

  // 3. KENDİ KENDİNİ ONARAN (SELF-HEALING) ŞEMA GALERİSİ AÇMA FONKSİYONU (HER KOŞULDA AÇILIR!)
  window.openSemaGalleryModal = function() {
    const totalCount = (typeof VISUAL_DIAGRAMS_DB !== 'undefined') ? VISUAL_DIAGRAMS_DB.length : 25;
    let modal = document.getElementById('semaGalleryModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'semaGalleryModal';
      modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.82); z-index:4500; align-items:center; justify-content:center; padding:16px; backdrop-filter:blur(3px);';
      modal.onclick = (e) => { if (e.target === modal) closeSemaGalleryModal(); };
      modal.innerHTML = `
        <div style="background:#f8fafc; max-width:1140px; width:94vw; max-height:90vh; border-radius:12px; border:2px solid #fbbf24; box-shadow:0 20px 50px rgba(0,0,0,0.5); display:flex; flex-direction:column; overflow:hidden;">
          <div style="background:#0f172a; color:#ffffff; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #fbbf24;">
            <strong style="font-size:1.02rem; color:#fbbf24;">📐 Kentsel Dönüşüm ve İmar Mevzuatı — İnteraktif Teknik Şema ve Vaka Galerisi (${totalCount} Şema)</strong>
            <button onclick="closeSemaGalleryModal()" style="background:#dc2626; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-weight:700; cursor:pointer; font-size:0.82rem;">✕ Kapat</button>
          </div>
          <div style="padding:16px 20px; overflow-y:auto; flex:1;" id="semaGalleryBody"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const bodyEl = document.getElementById('semaGalleryBody');
    if (bodyEl && typeof VISUAL_DIAGRAMS_DB !== 'undefined' && typeof createDiagramCardElement === 'function') {
      if (bodyEl.children.length !== VISUAL_DIAGRAMS_DB.length) {
        bodyEl.innerHTML = '';
        VISUAL_DIAGRAMS_DB.forEach(d => {
          bodyEl.appendChild(createDiagramCardElement(d));
        });
      }
    }
    modal.style.display = 'flex';
  };

  // 4. GENEL ARAMA MOTORU VE İKİZ EKRAN VERİTABANI GÜNCELLEMESİ (BETON DAYANIMI & TAM METİN FORMLAR)
  if (typeof GLOBAL_INDEX !== 'undefined' && Array.isArray(GLOBAL_INDEX)) {
    if (!GLOBAL_INDEX.some(x => x.keys && x.keys.includes('15.30 mpa'))) {
      GLOBAL_INDEX.unshift(
        {
          cilt: 'Cilt 3',
          title: '📊 SUNUM 3.2B: Beton Dayanımı ve Riskli Yapı Tespiti: MPa, Karot Düzeltmesi ve 18 × 0,85 = 15,30 MPa (14 Slayt)',
          url: 'cilt3.html#bolum-beton-mpa',
          keys: 'beton dayanımı ve riskli yapı tespiti mpa nedir 18 mpa 183.5 kgf/cm2 10.20 kgf 15.30 mpa 0.85 ryteie 2019 md 4.1.11 ham karot düzeltilmiş karot mevcut beton dayanımı 1980 yapımı 5 kat bilgi düzeyi 0.90 c18 tbdy 2018 bölüm 15'
        },
        {
          cilt: 'İkiz Ekran',
          title: '⚖️ RYTEİE 2019 m.4.1.11: Karot Dayanımı (18 MPa × 0,85 = 15,30 MPa) & TBDY 2018 Bölüm 15 Karşılaştırması',
          url: 'javascript:openSplitLaw("beton-mpa-18")',
          keys: 'beton dayanımı karot mpa 18 mpa 15.30 mpa ryteie 4.1.11 tbdy 2018 bölüm 15 performans analizi'
        }
      );
    }
  }

  if (typeof LAW_DB !== 'undefined') {
    LAW_DB['beton-mpa-18'] = {
      title: 'Beton Dayanımı ve Riskli Yapı Tespiti: MPa Dönüşümü, 3 Dayanım Değeri ve 18 × 0,85 = 15,30 MPa Kuralı (14 Slayt)',
      ref: 'Cilt 3 • Sunum 3.2B (14 Slayt) • RYTEİE 2019 Ek-2 md. 4.1.11 & TBDY 2018 Bölüm 15',
      body: `<p><strong>1) MPa Nedir ve Birim Dönüşümü (Slayt 2):</strong> <code>1 MPa = 1 N/mm²</code> (basınç gerilmesi). Yaklaşık dönüşüm: <strong><code>1 MPa ≈ 10,20 kgf/cm²</code></strong> ve <strong><code>18 MPa ≈ 183,5 kgf/cm²</code></strong>. Bu değer tek başına kolonun veya binanın taşıyabileceği toplam yükü vermez.</p>
      <p><strong>2) Raporda 3 Farklı Dayanım Değeri ve %85 Kuralı (Slayt 3, 5, 10):</strong><br>
      • <strong>Ham Karot Dayanımı:</strong> Deneyde ölçülen basınç dayanımı.<br>
      • <strong>Düzeltilmiş Karot Dayanımı:</strong> Boy/çap oranı, çap, nem durumu ve karot alma örselenmesi için uyarlanmış sonuç.<br>
      • <strong>Mevcut Beton Dayanımı (RYTEİE 2019 md. 4.1.11):</strong> Rapordaki <strong>18 MPa</strong> "düzeltilmiş karot ortalaması" ise <code>18 × 0,85 =</code> <strong><code>15,30 MPa</code></strong> mevcut beton dayanımı olur. Ancak raporda 18 MPa zaten "mevcut beton dayanımı" olarak yazılmışsa <strong>%85 indirgeme işlemi tekrarlanmaz!</strong> (Bilgi düzeyi ayrı bir konudur; beton değerine her durumda yeniden 0,90 uygulamak doğru bir genelleme değildir).</p>
      <p><strong>3) Yanlış Genellemeler ve 6306 Ek-2 vs. TBDY 2018 Bölüm 15 (Slayt 7–8):</strong> <em>"10 MPa altı otomatik risklidir"</em>, <em>"20 MPa üstü güvenlidir"</em> ve <em>"18 MPa = C18 sınıfıdır"</em> yorumları tek başına yeterli değildir. 6306 tespiti <strong>Ek-2 (RYTEİE)</strong> ile riskli yapıyı belirler; deprem performansı ve güçlendirme ise <strong>TBDY 2018 Bölüm 15</strong> ile değerlendirilir.</p>`
    };
  }

  // 5. A'DAN Z'YE REHBERİ (AZ_STAGES_DATA + 4. SEKME) SON EKLENEN TÜM SUNUM VERİLERİYLE ZENGİNLEŞTİR
  function upgradeMasterGuideWithNewKnowledge() {
    if (typeof AZ_STAGES_DATA !== 'undefined' && Array.isArray(AZ_STAGES_DATA) && AZ_STAGES_DATA.length >= 11) {
      // Aşama 1: 1 Temmuz 2026 İmar Yön. (%40 TAKS), 220m² Yapı Zarfı ve 5 Kayıtlı Envanter / 3 Hak Cetveli
      AZ_STAGES_DATA[1].what += `<br><strong>📌 Yeni Eklenen İmar &amp; Envanter Kuralları:</strong> 1) <em>1 Temmuz 2026 (RG: 33297) İmar Yön. Değişikliği:</em> Planda açık TAKS olmayan ayrık/blok nizamda <strong>%40 TAKS</strong> uygulanır; çekmeler sonrası kalan yapı zarfı TAKS'tan küçükse <strong>küçük olan yapı zarfı</strong> belirleyicidir. 2) <em>5 Kayıtlı Envanter &amp; 3 Cetvel:</em> Çok yapılı/hisseli parsellerde <strong>Cetvel A (Tapu Payı)</strong>, <strong>Cetvel B (Mevcut Yapı/Muhdesat)</strong> ve <strong>Cetvel C (Yeni Proje/Şerefiye)</strong> ayrı kurulur.`;

      // Aşama 2: 95 mn TL Maliyet / 39 mn TL Finansman Açığı, Şerefiye (±225.000 TL) ve 10 Yüklenici Kriteri
      AZ_STAGES_DATA[2].what += `<br><strong>📌 Yeni Fizibilite &amp; Şerefiye Kriterleri (UrbanNest 87 Slayt):</strong> 1) <em>10 Başlıklı Yüklenici Kontrolü:</em> Ticaret sicil, YAMBİS yetki sınıfı (H–A), mali güç/SGK borcu, iskânlı referanslar, şantiye yükü, iflas/dava kontrolü, %6 teminat, All-Risk sigorta, mahal listesi ve takvim doğrulanır. 2) <em>Fizibilite &amp; Şerefiye:</em> Toplam yapım maliyeti (örn. 95 mn TL) ile yüklenici daire geliri (örn. 56 mn TL) arasındaki <strong>finansman açığı (39 mn TL ➔ 3,25 mn TL/malik)</strong> ve eşdeğer m² şerefiye farkları (<code>D1:0,95</code> / <code>D2:1,00</code> / <code>D3:1,05</code> ➔ <code>±225.000 TL</code>) teklif aşamasında netleştirilir.`;

      // Aşama 3: Beton Dayanımı (MPa), 18 x 0,85 = 15,30 MPa (R01: 8,50 MPa) ve Ek-2 vs TBDY 2018 Bölüm 15
      AZ_STAGES_DATA[3].what += `<br><strong>🔬 Beton Dayanımı (MPa) ve Rapor Okuma Kuralı (14 Slayt &amp; R01):</strong> <code>1 MPa = 1 N/mm² ≈ 10,20 kgf/cm²</code> (<code>18 MPa ≈ 183,5 kgf/cm²</code>). Raporda <em>Ham Karot</em>, <em>Düzeltilmiş Karot</em> ve <em>Mevcut Beton Dayanımı</em> ayrıdır. Düzeltilmiş karot ortalamasına <strong>RYTEİE 2019 md. 4.1.11</strong> uyarınca <strong><code>× 0,85</code></strong> uygulanır (<code>18 × 0,85 = 15,30 MPa</code>; R01 örneğinde <code>10,0 × 0,85 = 8,50 MPa</code>; raporda zaten mevcut dayanım yazıyorsa %85 tekrarlanmaz). 6306 tespiti <strong>Ek-2 (Hn ≤ 25m / ≤ 8 Kat)</strong> ile, güçlendirme/performans ise <strong>TBDY 2018 Bölüm 15</strong> ile yapılır.`;

      // Aşama 6: Ek-12 + 19 Paragraflık ARAAD Bilgilendirme Notu + Ek-12 Muhtar Tutanak ve 100/100 Payda Kuralı
      AZ_STAGES_DATA[6].prepDocs = `• <strong>Çağrı Seti (06.02.2026 Zorunlu Üçlü Set):</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-12', event)">Ek-12</span> + <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Bilgi-Notu', event)">Ek-12-Bilgi-Notu</span> + <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Tutanak', event)">Ek-12-Tutanak</span><br>• <strong>Karar Tutanağı:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3F', event)">Ek-3F</span> (&gt;%50 Salt Çoğunluk Tutanağı ve Hazırun)`;
      AZ_STAGES_DATA[6].warn += `<br>📌 <strong>Hazırun Payda Kuralı (Örnek 08):</strong> Toplantıda 70/100 (%70) pay temsil edilse dahi kabul oranı hesaplanırken <strong>payda 70 değil, tüm parsel payı (100/100)</strong> alınır (<code>60/100 = %60 &gt; %50</code>). Tam %50 yeterli değildir!`;

      // Aşama 7 & 8: Aşamalı Tapu Devri (%0-%30-%60-%100), 6 Zorunlu Satış Eki ve 7410 Resen Tescil / Kanuni İpotek
      AZ_STAGES_DATA[7].what += `<br><strong>📌 Aşamalı Tapu Devir Kurgusu (Slayt 53):</strong> Müteahhide peşin tapu devri yapılmaz; <em>Ruhsat ve yer tesliminde %0</em>, <em>Taşıyıcı sistem bitiminde %30</em>, <em>Dış kabuk ve tesisatta %60</em>, <em>İskân ve eksiksiz teslimde %100</em> kümülatif devir takvimi sözleşmeye işlenir.`;
      AZ_STAGES_DATA[8].warn += `<br>⚖️ <strong>Ek-13 Gözlemci Kuralı &amp; 7410 Resen Tescil:</strong> Hissesi satılacak malik satışa yalnız gözlemci olarak katılabilir; idareye itiraz hakkı yoktur, satıştan sonra <strong>30 gün içinde İYUK idari dava</strong> açabilir. Satış mahkemece "eksik bedel hariç" iptal edilirse pay eski malike <strong>resen tescil edilir + alıcı lehine kanuni ipotek</strong> konur; "eksik bedel" nedeniyle iptalde ise ihale bozulmaz, fark <strong>15 gün içinde</strong> eski malike ödenir!`;

      // Aşama 9 & 10: 4 Adımlı Harç İadesi (VUK m.124) ve 3 İskân Kalkanı (PAİY m.54/7, m.64/12, İmar K. m.28/10)
      AZ_STAGES_DATA[9].warn += `<br>🔄 <strong>4 Adımda Yasal Faiziyle Harç İadesi:</strong> 1) İdari Başvuru (5 yıl Vergi Dairesi / 30 gün Belediye) ➔ 2) <strong>VUK m.124 Gelir İdaresi Başkanlığına Şikayet</strong> ➔ 3) Vergi/İdare Mahkemesi Davası (VUK m.95 yetkisiyle) ➔ 4) Gerekçeli karar tebliğiyle <strong>kesinleşme beklenmeden yasal faiziyle iade!</strong>`;
      AZ_STAGES_DATA[10].what += `<br><strong>🗂️ 5 Klasörlü Yönetici Dosya İndeksi &amp; Kontrol G:</strong> <code>01 Mülkiyet/Temsil</code> • <code>02 İmar/Teknik</code> • <code>03 Karar/Bildirim</code> • <code>04 Anlaşma/Finansman</code> • <code>05 Uygulama/Kapanış</code> klasörleri ve <code>Kontrol G Dosya Teslim Tutanağı</code> ile arşivlenir.`;
    }
  }

  // A'dan Z'ye Rehber Modalına 4. Sekmeyi (Teknik Rapor MPa, Fizibilite, Şerefiye & Dava/İade Matrisi) Ekle
  const _origBuildMasterGuide = typeof window.buildMasterGuideModalIfNeeded === 'function' ? window.buildMasterGuideModalIfNeeded : null;
  window.buildMasterGuideModalIfNeeded = function() {
    upgradeMasterGuideWithNewKnowledge();
    if (_origBuildMasterGuide) _origBuildMasterGuide();

    const modal = document.getElementById('masterGuideModal');
    if (!modal || document.getElementById('azTabBtn4')) return;

    const tabBar = document.getElementById('azTabBtn3')?.parentElement;
    if (tabBar) {
      const btn4 = document.createElement('button');
      btn4.id = 'azTabBtn4';
      btn4.setAttribute('onclick', 'switchMasterGuideTab(4)');
      btn4.style.cssText = 'background:#334155; color:#e2e8f0; border:none; padding:8px 14px; border-radius:7px; font-weight:700; font-size:0.82rem; cursor:pointer;';
      btn4.innerHTML = '🔬 4. Teknik Rapor (MPa), Fizibilite, Şerefiye &amp; Dava/İade Rehberi';
      tabBar.appendChild(btn4);
    }

    const bodyEl = document.getElementById('masterGuideBody');
    if (bodyEl) {
      const tab4 = document.createElement('div');
      tab4.id = 'azTabContent4';
      tab4.style.display = 'none';
      tab4.innerHTML = `
        <div class="edu-atlas-wrap" style="border-color:#0284c7; margin-top:0;">
          <div class="edu-atlas-header">
            <span class="edu-atlas-title">🔬 1. RİSKLİ YAPI TEKNİK RAPORU (R01) VE BETON DAYANIMI (MPa) OKUMA REHBERİ (14 SLAYT + 36 SLAYT ÖZETİ)</span>
            <span class="edu-atlas-badge">RYTEİE 2019 md. 4.1.11 &amp; TBDY 2018 Bölüm 15</span>
          </div>
          <div class="grid-3">
            <div class="mini-card" style="border-top:4px solid #0284c7;">
              <strong>MPa Dönüşümü ve 3 Dayanım Türü</strong>
              • <code>1 MPa = 1 N/mm² ≈ 10,20 kgf/cm²</code><br>
              • <strong><code>18 MPa ≈ 183,5 kgf/cm²</code></strong><br>
              • <strong>1) Ham Karot:</strong> Deneyde ölçülen değer.<br>
              • <strong>2) Düzeltilmiş Karot:</strong> Boy/çap, nem ve örselenme katsayılarıyla düzeltilmiş sonuç.<br>
              • <strong>3) Mevcut Beton Dayanımı:</strong> Analizde kullanılan nihai değer.
            </div>
            <div class="mini-card" style="border-top:4px solid #d97706;">
              <strong>%85 Hesabı (15,30 MPa &amp; 8,50 MPa)</strong>
              • <strong>18 MPa Düzeltilmiş Ortalama İse:</strong> RYTEİE md. 4.1.11 uyarınca <code>18 × 0,85 =</code> <strong><code>15,30 MPa</code></strong> mevcut dayanım olur.<br>
              • <strong>R01 Raporu (6 Karot Ort. 10,0 MPa):</strong> <code>10,0 × 0,85 =</code> <strong><code>8,50 MPa</code></strong>.<br>
              • Raporda değer zaten "Mevcut Beton Dayanımı" satırındaysa <strong>%85 tekrarlanmaz!</strong> (0,90 bilgi düzeyi otomatik çarpılmaz).
            </div>
            <div class="mini-card" style="border-top:4px solid #059669;">
              <strong>6306 Ek-2 vs. TBDY 2018 &amp; 7269 Hasar</strong>
              • <strong>6306 Ek-2 (RYTEİE):</strong> Hn ≤ 25 m veya ≤ 8 katlı binalarda riskli yapı tespiti içindir; güçlendirme projesinde kullanılamaz.<br>
              • <strong>TBDY 2018 Bölüm 15:</strong> Deprem performans ve güçlendirme analizi içindir.<br>
              • <strong>7269 Hasar Tespiti:</strong> DASK'ı olmayanlara, tüzel kişilere ve 2. konutu olanlara 7269 konut/kredisi verilmez (m.29).
            </div>
          </div>
        </div>

        <div class="edu-atlas-wrap" style="border-color:#d97706;">
          <div class="edu-atlas-header">
            <span class="edu-atlas-title">🧮 2. KAT KARŞILIĞI FİZİBİLİTE (95 MN TL / 39 MN TL AÇIK), ŞEREFİYE (±225.000 TL) VE AŞAMALI TAPU DEVRİ (87 SLAYT)</span>
            <span class="edu-atlas-badge">UrbanNest Modül 06 &amp; Modül 07</span>
          </div>
          <div class="grid-3">
            <div class="mini-card" style="border-top:4px solid #dc2626;">
              <strong>Fizibilite ve Finansman Açığı Denklemi</strong>
              • <strong>Toplam Maliyet:</strong> İnşaat (<code>3.000 m² × 25.000 = 75 mn</code>) + Proje (<code>5 mn</code>) + Yıkım (<code>2 mn</code>) + Finansman (<code>4 mn</code>) + Rezerv (<code>9 mn</code>) = <strong><code>95 Milyon TL</code></strong>.<br>
              • <strong>Yüklenici Geliri (%40 = 8 Daire):</strong> <code>8 × 7 mn TL =</code> <strong><code>56 Milyon TL</code></strong>.<br>
              • <strong>Kâr Öncesi Açık:</strong> <code>95 − 56 =</code> <strong><code>39,0 Milyon TL</code></strong> (12 malik için <strong><code>3,25 mn TL / malik</code></strong> katkı).
            </div>
            <div class="mini-card" style="border-top:4px solid #2563eb;">
              <strong>Şerefiye ve Eşdeğer m² Denkleştirmesi</strong>
              Hedef: <code>90 eşdeğer m²</code> (Birim değer: <code>50.000 TL/m²</code>):<br>
              • <strong>D1 (90 m² × 0,95 = 85,5 m²):</strong> Malik A (<code>-4,5 m²</code>) ➔ <strong><code>+225.000 TL Alacaklı</code></strong>.<br>
              • <strong>D2 (90 m² × 1,00 = 90,0 m²):</strong> Malik B ➔ <strong><code>0 TL (Tam Denge)</code></strong>.<br>
              • <strong>D3 (90 m² × 1,05 = 94,5 m²):</strong> Malik C (<code>+4,5 m²</code>) ➔ <strong><code>225.000 TL Ödeme Yapar</code></strong>.
            </div>
            <div class="mini-card" style="border-top:4px solid #059669;">
              <strong>Aşamalı Tapu Devir Takvimi (Slayt 53)</strong>
              • <strong>1. Ruhsat ve Yer Teslimi:</strong> <code>%0 Devir</code> (%6 teminat alınır)<br>
              • <strong>2. Taşıyıcı Sistem Bitimi:</strong> <code>%30 Kümülatif Devir</code><br>
              • <strong>3. Dış Kabuk ve Tesisat:</strong> <code>%60 Kümülatif Devir</code><br>
              • <strong>4. İskân ve Eksiksiz Teslim:</strong> <code>%100 Kümülatif Devir</code><br>
              <em>(İdare izniyle inşaat ilerlemesinin %10 altında satış - m.13/10).</em>
            </div>
          </div>
        </div>

        <div class="edu-atlas-wrap" style="border-color:#7c3aed;">
          <div class="edu-atlas-header">
            <span class="edu-atlas-title">⚖️ 3. DÖRT ADIMLI HARÇ İADESİ (VUK m.124), 7 TEMEL DAVA TÜRÜ VE 5 KLASÖRLÜ DOSYA İNDEKSİ</span>
            <span class="edu-atlas-badge">Hasan Kurt 63 Slayt &amp; UrbanNest Slayt 71–72</span>
          </div>
          <div class="grid-3">
            <div class="mini-card" style="border-top:4px solid #059669;">
              <strong>4 Adımda Yasal Faiziyle Harç İadesi</strong>
              <strong>1) İdari Başvuru:</strong> Tapu/noter harcı <strong>5 yıl</strong> (Vergi Dairesi); Belediye harcı <strong>30 gün</strong> (Belediye).<br>
              <strong>2) Şikayet:</strong> <strong>VUK m.124</strong> ile Gelir İdaresi Başkanlığına (GİB).<br>
              <strong>3) Dava:</strong> Vergi / İdare Mahkemesi (VUK m.95 yetkisiyle).<br>
              <strong>4) İade:</strong> Karar tebliğiyle <strong>kesinleşme beklenmeden yasal faiziyle</strong> tahsil!
            </div>
            <div class="mini-card" style="border-top:4px solid #7c3aed;">
              <strong>7 Dava Türü ve Görevli Mahkemeler</strong>
              • <strong>Sulh Hukuk:</strong> Arsa Payı Düzeltme (ilk elden malik açamaz, yıkımdan sonra açılamaz!) &amp; KMK Karar İptali.<br>
              • <strong>Asliye Hukuk:</strong> 6306 Karar Protokolü İptali, Sözleşme İptali/Uyarlama (yalnız imzalayanlar açar!), Nama İfaya İzin (TBK 113), Ferağa İcbar (TMK 716), Tapu İptal.<br>
              • <strong>İdare Mahkemesi:</strong> 30 gün (yazmıyorsa İBK uyarınca 60 gün).
            </div>
            <div class="mini-card" style="border-top:4px solid #1e293b;">
              <strong>5 Klasörlü Yönetici Dosya İndeksi</strong>
              • <strong>01. Mülkiyet ve Temsil:</strong> Tapu, pay cetveli, veraset, vekâlet.<br>
              • <strong>02. İmar ve Teknik:</strong> Plan, imar çapı, mevcut proje, R01 raporu.<br>
              • <strong>03. Karar ve Bildirim:</strong> Ek-12, tutanak, hazırun, teklif, Ek-8 tebligat.<br>
              • <strong>04. Anlaşma ve Finansman:</strong> Sözleşme, şartname, %6 teminat.<br>
              • <strong>05. Uygulama ve Kapanış:</strong> Ruhsat, kontroller, iskân ve teslim.
            </div>
          </div>
        </div>
      `;
      bodyEl.appendChild(tab4);
      if (typeof linkifyYonEkInElement === 'function') linkifyYonEkInElement(tab4);
    }
  };

  window.switchMasterGuideTab = function(tabNo) {
    [1, 2, 3, 4].forEach(n => {
      const content = document.getElementById('azTabContent' + n);
      const btn = document.getElementById('azTabBtn' + n);
      if (content) content.style.display = (n === tabNo) ? 'block' : 'none';
      if (btn) {
        btn.style.background = (n === tabNo) ? '#fbbf24' : '#334155';
        btn.style.color = (n === tabNo) ? '#0f172a' : '#e2e8f0';
      }
    });
  };

  // 6. RESMİ PDF FORMLARININ TAM METİNLERİ VE CİLT 1, 2, 3 EKSİKSİZ İÇERİK TAMAMLAMALARI
  function injectAllRemainingContentAndBetonSection() {
    if (typeof YON_EK_DB !== 'undefined') {
      YON_EK_DB['Ek-12-Tutanak'] = {
        title: 'EK-12 TUTANAK: Toplantının Yerinin, Tarihinin ve Saatinin Tüm Paydaşlara İlan Suretiyle Bildirildiğine Dair Resmi Tutanak',
        ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (06.02.2026 KDB Resmi PDF Tam Metin)',
        formText: `6306 Sayılı Kanun Kapsamındaki Riskli Yapıların Yerine Yapılacak Yeni Uygulamalara İlişkin Karar Alınmak Üzere Düzenlenecek Toplantının Yerinin, Tarihinin ve Saatinin Tüm Paydaşlara İlan Suretiyle Bildirildiğine Dair Tutanak\n\n.................... ili, .................... ilçesi, tapuda .................... mahallesi, ............ ada ve ............ parselde kayıtlı ve .................... ili, .................... ilçesi, .................... mahallesi, .................... C/S/B/M No: ........ adresinde yer alan yapı, 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun kapsamında .................... Yapı Kimlik Numarası (YKN) ile "Riskli Yapı" olarak tespit edilmiştir.\n\n6306 sayılı Kanun kapsamındaki riskli yapıların yerine yapılacak yeni uygulamalara ilişkin karar alınmak üzere yapılacak olan toplantının yerinin ve zamanının maliklere bildirilmesi maksadıyla düzenlenen Ek-12 no.lu form, ...../...../20... tarihinde on beş gün süre ile ilan edilmek üzere teslim alınmıştır.\n\nMuhtar (İmza)                                       Bildirimi yapan kişi (İmza)\n\n*İşbu belge, bildirimi yapacak kişi tarafından Ek 12 no'lu formun muhtarlığa getirildiği gün ilgililerce imzalanarak, ilgili Müdürlük/İdareye teslim edilecektir.`
      };
      YON_EK_DB['Ek-12-Bilgi-Notu'] = {
        title: 'ARAAD TOPLANTI BİLGİLENDİRME NOTU (19 Paragraf Resmi PDF Tam Metin)',
        ref: '6306 Uygulama Yönetmeliği • Madde 15/2 (Ek-12 İle Birlikte Tebliğ Edilmesi Zorunludur)',
        formText: `6306 Sayılı Kanun Kapsamındaki Riskli Yapıların Yerine Yapılacak Uygulamalara Yönelik Toplantı Süreci ve Sonrasındaki İşlemlere İlişkin Bilgilendirme Notu\n\n• Maliki olduğunuz yapı, 6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun kapsamında, "Riskli Yapı" olarak tespit edilmiştir.\n• 6306 sayılı Kanun kapsamındaki riskli yapıların bulunduğu parsellerin maliklerince değerlendirilmesi esastır. Bu çerçevede;\n• Yapının riskli olduğu kesinleştikten sonra, riskli yapının yıktırılıp yıktırılmadığına bakılmaksızın, yapılacak yeni uygulamalara ilişkin toplantı yapılır.\n• Bu toplantı, yapının paydaşı olup olmadıkları gözetilmeksizin maliklerden birinin çağrısı üzerine düzenlenir. Toplantının yeri, tarihi ve saati tüm maliklere bildirilir.\n• Bildirim, noter vasıtasıyla veya ilgili muhtarlıkta ilan edilmek suretiyle ya da riskli yapının henüz yıktırılmadığı durumda bina kapısına/duyuru panosuna asılarak on beş gün süre ile ilan edilmek suretiyle yapılır.\n• Toplantıya tüm maliklerin katılım sağlamaması ve oy birliği ile karar alınamaması durumunda, aynı toplantıda parselde hisseleri oranında tüm maliklerin salt çoğunluğu ile karar alınır.\n• Alınan karar taraflarca imzalanarak tutanağa bağlanır.\n• Bu karar ve anlaşma şartlarını ihtiva eden teklif, varsa, alınan karara katılmayanlara 6306 sayılı mevzuatta belirtilen usule göre bildirilir.\n• Anlaşmaya katılmayan maliklere yapılacak teklifin adil ve hakkaniyetli olması kentsel dönüşüm sürecinin sekteye uğramaması açısından önem arz etmektedir.\n• Kentsel Dönüşüm Başkanlığınca, malikler ile müteahhit arasında imzalanan sözleşmeler ile diğer iş ve işlemlere müdahale edilmesi mümkün olmayıp, yapılan sözleşmelerin mağduriyet ya da hak kaybı doğurduğu değerlendiriliyor ise maliklerce yargı yoluna başvurulması mümkündür.\n• Anlaşma iradesi gösteren maliklerin, belirtilen süre içerisinde, salt çoğunluk ile alınan karar doğrultusunda yapılan sözleşmeyi ve uygulamanın gerektirdiği diğer tüm belgeleri şartsız ve şerhsiz olarak imzalaması gerekmektedir.\n• 6306 sayılı mevzuatta belirtilen bildirimin yapıldığı/yapılmış sayıldığı süreyi takip eden, karar verme için tanınan süreler içinde, teklifin kabul edilmemesi halinde alınan karara katılmayanların hisseleri açık artırma usulü ile satılır.\n• Salt çoğunluğun talebine istinaden yeni uygulama için yapı ruhsatı düzenlenebilir. Ancak kat irtifakının/kat mülkiyetinin kurulması vb. işlemler tam muvafakat gerektirdiğinden, bu işlemlerin yapılabilmesi için alınan karara katılmayanların hisselerinin satışının yapılması gerekmektedir.\n• Satış işlemi, salt çoğunluğun talebine istinaden ilgili müdürlükçe/idarece gerçekleştirilir.\n• İlgili müdürlük/idare, satışın yapılacağı yeri ve zamanı 6306 sayılı mevzuatta belirtilen usule göre maliklere bildirir.\n• Açık artırma usulü ile satışa çıkarılacak arsa payının değeri, ilgili müdürlük/idare bünyesinde oluşturulacak "Bedel Tespiti Komisyonu ile Satış Komisyonu" tarafından tespit edilir.\n• Tespit edilen rayiç bedelden az olmamak üzere, en yüksek bedeli teklif eden katılımcıya satış gerçekleştirilir. Satış bedeli, ilgili müdürlükçe/idarece hissesi satılan malikler adına banka nezdinde açtırılacak vadeli hesaba yedi gün içerisinde yatırılır.\n• Satışı gerçekleştirilen arsa payı, ilgili müdürlüğün/idarenin talebi üzerine ilgili tapu müdürlüğünce arsa payını satın alan malik adına tescil edilir.\n• Böylece oy birliği sağlanarak riskli yapının yerine yeni uygulamanın yapılması suretiyle kentsel dönüşüm süreci tamamlanır.\n• Kentsel Dönüşüm Başkanlığınca, 6306 sayılı Kanun kapsamındaki yapılara ilişkin olarak kira yardımı, faiz desteği ile ilgili belediye, vergi dairesi, tapu müdürlükleri ve noterler nezdinde vergi, harç ve ücret muafiyeti gibi haklar verilmektedir.`
      };
    }

    const activeCilt = document.body.getAttribute('data-cilt') || '1';

    // CİLT 1 EKLEMELERİ
    if (activeCilt === '1') {
      const targetC1 = document.getElementById('bolum-1-nizam');
      if (targetC1 && !document.getElementById('cilt1-slayt19-21-box')) {
        const div = document.createElement('div');
        div.id = 'cilt1-slayt19-21-box';
        div.className = 'grid-2';
        div.style.marginTop = '12px';
        div.innerHTML = `
          <div class="mini-card" style="border-left:4px solid #0284c7;">
            <strong>🛣️ Yol Yazıları, 20 m Yol Enkesiti ve 4 Kontrol Sorusu (Slayt 19)</strong>
            <p style="font-size:0.83rem; margin-bottom:6px;">Bölünmüş bir imar yolu enkesiti; <strong><code>Kaldırım + Taşıt Şeridi + Orta Refüj + Taşıt Şeridi + Kaldırım</code></strong> bileşenlerinden oluşur:</p>
            <ul class="clean-list" style="margin-bottom:0; font-size:0.82rem;">
              <li><strong>1. Genişlik:</strong> Plan üzerinde yazan yol genişliği kaç metre? (Örn: 20 m).</li>
              <li><strong>2. Cephe:</strong> Parsel hangi yoldan cephe ve kot alıyor?</li>
              <li><strong>3. Kavşak:</strong> Köşe kırığı, kavşak görüşü veya otopark giriş kısıtı var mı?</li>
              <li><strong>4. Terk / Düzenleme:</strong> Parselin plan yolunda kalan bölümü bulunuyor mu?</li>
            </ul>
          </div>
          <div class="mini-card" style="border-left:4px solid #059669;">
            <strong>🗺️ Örnek E-İmar Mahalle Planı: 6 Gözlem Sırası (Slayt 21)</strong>
            <ul class="clean-list" style="margin-top:6px; margin-bottom:0; font-size:0.82rem;">
              <li><strong>1)</strong> Ana yollar ve tali yolların kademelenmesi, <strong>2)</strong> Konut alanlarının sürekliliği,</li>
              <li><strong>3)</strong> Ticaretin ana yol boyunca konumu, <strong>4)</strong> Merkezi park ve yaya bağlantıları,</li>
              <li><strong>5)</strong> Eğitim alanının erişimi, <strong>6)</strong> Plan dışı boş alanlarla sınır ilişkisi.</li>
            </ul>
          </div>
        `;
        targetC1.parentNode.insertBefore(div, targetC1);
      }
    }

    // CİLT 3 EKLEMELERİ: SUNUM 3.2B (BETON DAYANIMI 14 SLAYT), ORNEK 01-16 TAM METİNLERİ VE 87 SLAYT TABLOLARI
    if (activeCilt === '3') {
      const bolumR01 = document.getElementById('bolum-r01');
      if (bolumR01 && !document.getElementById('bolum-beton-mpa')) {
        const sec = document.createElement('section');
        sec.className = 'section-card';
        sec.id = 'bolum-beton-mpa';
        sec.style.border = '2px solid #0284c7';
        const sema25 = NEW_GALLERY_SCHEMAS.find(x => x.id === 'sema-25-beton-dayanimi-18mpa');
        sec.innerHTML = `
          <div class="ppt-module-banner" style="background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);">
            <div>
              <span class="ppt-tag">📊 SUNUM 3.2B • 14 SLAYT TAM AKIŞ • MPa, KAROT DÜZELTMESİ VE 18 × 0,85 = 15,30 MPa ANALİZİ</span>
              <h2>SUNUM 3.2B: Beton Dayanımı ve Riskli Yapı Tespiti — MPa ve Düzeltilmiş Karot Sonuçlarının Okunması (18 MPa / 1980 / 5 Kat Örneği)</h2>
            </div>
            <button class="law-link" onclick="openSplitLaw('beton-mpa-18')">⚖️ RYTEİE m.4.1.11 &amp; TBDY Karşılaştırması Aç</button>
          </div>
          <p>Kullanıcı tarafından bildirilen <strong><code>18 MPa ortalama düzeltilmiş dayanım</code></strong>, <strong><code>1980 yapım yılı</code> (2026 itibarıyla yaklaşık 46 yıllık yapı)</strong> ve <strong><code>5 kat</code></strong> verileri üzerinden bir riskli yapı tespit raporunda karot ve beton dayanımı sonuçlarının nasıl okunacağı 14 slaytta adım adım açıklanmaktadır:</p>
          ${sema25 ? sema25.svgHtml : ''}
          <div class="table-wrap" style="margin-top:12px;">
            <table>
              <thead>
                <tr><th>Raporda Yazan Değer Türü (Slayt 3 &amp; 10)</th><th>Tanımı ve Anlamı</th><th>18 MPa Örneğinde Hesap Yaklaşımı ve Sonuç</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>1. Ham Karot Dayanımı</strong></td><td>Laboratuvar deneyinde ölçülen ham basınç dayanımıdır (<code>1 MPa = 1 N/mm² ≈ 10,20 kgf/cm²</code>; <code>18 MPa ≈ 183,5 kgf/cm²</code>).</td><td>Boy/çap oranı, çap, nem durumu ve karot alma örselenmesi katsayılarıyla düzeltilmiş karot dayanımına geçilir.</td></tr>
                <tr style="background:#f0fdf4;"><td><strong>2. Düzeltilmiş Karot Ortalaması: 18 MPa</strong></td><td>Numune koşulları için uyarlanmış deney sonucudur.</td><td>RYTEİE 2019 md. 4.1.11 hükmü kapsamında <strong><code>18 × 0,85 = 15,30 MPa</code> mevcut beton dayanımı</strong> olarak hesaba alınır.</td></tr>
                <tr style="background:#eff6ff;"><td><strong>3. Mevcut Beton Dayanımı: 18 MPa</strong></td><td>İlgili değerlendirme yönteminde kullanılan nihai malzeme değeridir.</td><td>Raporda 18 MPa zaten "mevcut beton dayanımı" satırındaysa <strong>%85 indirgeme işlemi tekrarlanmaz (18 MPa kalır)</strong>.</td></tr>
              </tbody>
            </table>
          </div>
        `;
        bolumR01.parentNode.insertBefore(sec, bolumR01.nextSibling);
      }

      const haritaCards = document.querySelectorAll('.sunum-harita-card');
      if (haritaCards.length >= 2 && !document.getElementById('harita-link-beton')) {
        const a = document.createElement('a');
        a.id = 'harita-link-beton';
        a.className = 'bolum-item';
        a.href = '#bolum-beton-mpa';
        a.textContent = '📁 Sunum 3.2B: Beton Dayanımı, MPa & 18×0,85=15,30 MPa (14 Slayt)';
        haritaCards[1].appendChild(a);
      }
    }

    // Sol Fihrist Cilt 3 menüsüne Beton Dayanımı satırını ekle ve Şema Buton Sayaçlarını (25) yap
    const groups = document.querySelectorAll('#fihristList .cilt-group');
    if (groups.length >= 3) {
      const ul3 = groups[2].querySelector('.cilt-links');
      if (ul3 && !ul3.querySelector('a[href*="bolum-beton-mpa"]')) {
        const newLi = document.createElement('li');
        newLi.innerHTML = `<a href="cilt3.html#bolum-beton-mpa" class="fihrist-ppt-title">📊 SUNUM 3.2B: Beton Dayanımı & 18 MPa Karot (14 Slayt)</a>`;
        ul3.insertBefore(newLi, ul3.children[4] || null);
      }
    }

    const totalCount = (typeof VISUAL_DIAGRAMS_DB !== 'undefined') ? VISUAL_DIAGRAMS_DB.length : 25;
    document.querySelectorAll('button').forEach(btn => {
      if ((btn.textContent || '').includes('Şemalar (')) btn.innerHTML = `📐 Şemalar (${totalCount})`;
      else if ((btn.textContent || '').includes('Tüm Şemaları Gör (')) btn.innerHTML = `📐 Tüm Şemaları Gör (${totalCount})`;
    });
  }

  // 7. SOL FİHRİST KONUM KORUMA VE HEDEF BAŞLIĞI ÜST BARIN ALTINA TAM HİZALAMA MOTORU
  const SIDEBAR_SCROLL_KEY = 'kd_fihrist_scroll_top_v1';
  const SIDEBAR_ACTIVE_HREF_KEY = 'kd_fihrist_active_href_v1';

  function alignAndHighlightTargetElement(hashStr) {
    if (!hashStr || hashStr.length < 2) return;
    const targetId = decodeURIComponent(hashStr.replace(/^#/, ''));
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    const highlightBox = targetEl.querySelector('.ppt-module-banner, h2') || targetEl;
    document.querySelectorAll('.kd-target-arrived').forEach(el => el.classList.remove('kd-target-arrived'));

    const topNav = document.querySelector('.top-nav');
    const navOffset = (topNav ? topNav.offsetHeight : 96) + 18;
    const elementTop = targetEl.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({
      top: Math.max(0, elementTop - navOffset),
      behavior: 'smooth'
    });

    highlightBox.classList.add('kd-target-arrived');
    setTimeout(() => {
      highlightBox.classList.remove('kd-target-arrived');
    }, 3200);
  }

  function setupPersistentSidebarAndSmoothAnchorNavigation() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    const savedScroll = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
    if (savedScroll !== null) {
      sidebar.scrollTop = parseInt(savedScroll, 10) || 0;
    }

    sidebar.addEventListener('scroll', () => {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(sidebar.scrollTop));
    }, { passive: true });

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html');
    const currentHash = window.location.hash || '';
    const savedHref = sessionStorage.getItem(SIDEBAR_ACTIVE_HREF_KEY) || (currentFile + currentHash);

    const allFihristLinks = sidebar.querySelectorAll('.cilt-links li a');
    allFihristLinks.forEach(a => {
      const href = a.getAttribute('href') || '';
      if (href === savedHref || (currentHash && href.endsWith(currentHash) && href.includes(currentFile))) {
        a.classList.add('active-fihrist-item');
      }

      a.addEventListener('click', (e) => {
        sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(sidebar.scrollTop));
        sessionStorage.setItem(SIDEBAR_ACTIVE_HREF_KEY, href);

        allFihristLinks.forEach(x => x.classList.remove('active-fihrist-item'));
        a.classList.add('active-fihrist-item');

        const [targetPage, targetHash] = href.split('#');
        const isSamePage = (!targetPage || targetPage === currentFile);
        if (isSamePage && targetHash) {
          e.preventDefault();
          history.replaceState(null, '', '#' + targetHash);
          alignAndHighlightTargetElement('#' + targetHash);
        }
      });
    });

    document.querySelectorAll('.sunum-harita-card a').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('#')) {
          e.preventDefault();
          history.replaceState(null, '', href);
          alignAndHighlightTargetElement(href);
        }
      });
    });

    if (window.location.hash) {
      alignAndHighlightTargetElement(window.location.hash);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectSmartScrollAndFihristStyles();
    upgradeMasterGuideWithNewKnowledge();
    setTimeout(() => {
      injectAllRemainingContentAndBetonSection();
      setupPersistentSidebarAndSmoothAnchorNavigation();
    }, 280);
  });
})();
// 23. TAM EKRAN ŞEMA BÜYÜTME (LIGHTBOX & ZOOM) VE AYNI NOKTAYA GERİ DÖNÜŞ MODÜLÜ
(function initSchemaFullscreenZoomModule() {
  let fsCurrentScale = 1;
  let fsSavedScrollY = 0;
  let fsSourceElement = null;
  let fsCurrentGalleryIndex = -1;

  function injectFullscreenZoomStyles() {
    if (document.getElementById('kdSchemaFullscreenStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdSchemaFullscreenStyles';
    st.textContent = `
      .kd-fs-zoom-btn {
        background: linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%);
        color: #ffffff;
        border: 1px solid #38bdf8;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.74rem;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: all 0.15s ease;
        box-shadow: 0 2px 5px rgba(2,132,199,0.2);
      }
      .kd-fs-zoom-btn:hover {
        background: #0369a1;
        transform: translateY(-1px);
        box-shadow: 0 4px 10px rgba(2,132,199,0.35);
      }
      #kdSchemaFullscreenModal {
        display: none;
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(15, 23, 42, 0.96);
        z-index: 5200;
        flex-direction: column;
        overflow: hidden;
        backdrop-filter: blur(4px);
      }
      .kd-fs-topbar {
        background: #020617;
        color: #ffffff;
        padding: 10px 18px;
        border-bottom: 2px solid #fbbf24;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
      }
      .kd-fs-ctrl-btn {
        background: #1e293b;
        color: #f8fafc;
        border: 1px solid #475569;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        transition: 0.15s;
      }
      .kd-fs-ctrl-btn:hover {
        background: #334155;
        border-color: #94a3b8;
      }
      .kd-fs-viewport {
        flex: 1;
        overflow: auto;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 24px;
      }
      .kd-fs-stage {
        background: #ffffff;
        border: 2px solid #cbd5e1;
        border-radius: 12px;
        padding: 20px;
        width: 92vw;
        max-width: 1360px;
        transform-origin: top center;
        transition: transform 0.18s ease;
        box-shadow: 0 20px 50px rgba(0,0,0,0.5);
      }
      .kd-fs-stage svg {
        width: 100% !important;
        height: auto !important;
        max-height: none !important;
      }
    `;
    document.head.appendChild(st);
  }

  function buildFullscreenModalIfNeeded() {
    let modal = document.getElementById('kdSchemaFullscreenModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'kdSchemaFullscreenModal';
    modal.innerHTML = `
      <div class="kd-fs-topbar">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span id="kdFsBadge" style="background:#fbbf24; color:#0f172a; font-size:0.72rem; font-weight:900; padding:3px 9px; border-radius:5px;">🔍 TAM EKRAN ŞEMA İNCELEME</span>
          <strong id="kdFsTitle" style="font-size:0.98rem; color:#f8fafc;">Şema Başlığı</strong>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <button type="button" class="kd-fs-ctrl-btn" id="kdFsPrevBtn" onclick="kdStepFullscreenSchema(-1)" title="Önceki Şema">◀ Önceki</button>
          <button type="button" class="kd-fs-ctrl-btn" id="kdFsNextBtn" onclick="kdStepFullscreenSchema(1)" title="Sonraki Şema">Sonraki ▶</button>
          <span style="color:#475569;">|</span>
          <button type="button" class="kd-fs-ctrl-btn" onclick="kdZoomFullscreenSchema(-0.25)" title="Uzaklaştır">➖ Küçült</button>
          <span id="kdFsZoomLabel" style="background:#0f172a; color:#38bdf8; border:1px solid #334155; padding:5px 10px; border-radius:6px; font-size:0.78rem; font-weight:800; min-width:58px; text-align:center;">%100</span>
          <button type="button" class="kd-fs-ctrl-btn" onclick="kdZoomFullscreenSchema(0.25)" title="Yakınlaştır">➕ Büyüt</button>
          <button type="button" class="kd-fs-ctrl-btn" onclick="kdResetFullscreenZoom()" title="Varsayılan Boyuta Dön">↺ %100</button>
          <button type="button" class="kd-fs-ctrl-btn" style="background:#059669; border-color:#10b981;" onclick="kdPrintFullscreenSchema()">🖨️ Yazdır</button>
          <button type="button" class="kd-fs-ctrl-btn" style="background:#dc2626; border-color:#ef4444; padding:6px 14px;" onclick="closeSchemaFullscreen()">✕ Kapat ve Bulunduğum Yere Dön (ESC)</button>
        </div>
      </div>
      <div class="kd-fs-viewport" id="kdFsViewport" onclick="if(event.target===this) closeSchemaFullscreen()">
        <div class="kd-fs-stage" id="kdFsStage"></div>
      </div>
    `;
    document.body.appendChild(modal);

    // Şema içinden bir mevzuat veya Ek rozetine tıklanırsa tam ekranı otomatik kapatıp sağ ikiz ekranı göster
    modal.querySelector('#kdFsStage').addEventListener('click', (e) => {
      const clickable = e.target.closest('[onclick*="openSplitLaw"], [onclick*="openYonEk"], [onclick*="openSplitEk"]');
      if (clickable) {
        setTimeout(() => {
          closeSchemaFullscreen(true);
        }, 60);
      }
    });

    return modal;
  }

  // ŞEMA KARTINI TAM EKRANDA AÇ
  window.openSchemaFullscreenFromCard = function(cardEl, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!cardEl) return;

    const modal = buildFullscreenModalIfNeeded();
    fsSavedScrollY = window.scrollY || window.pageYOffset || 0;
    fsSourceElement = cardEl;
    fsCurrentScale = 1;

    // Başlık ve Rozet bilgisini al
    const titleEl = cardEl.querySelector('h3, .edu-atlas-title, .svg-lesson-title span');
    const badgeEl = cardEl.querySelector('.edu-atlas-badge, span[style*="font-weight:800"]');
    document.getElementById('kdFsTitle').textContent = titleEl ? titleEl.textContent.trim() : 'Teknik Şema ve Görsel Atlas Görünümü';
    document.getElementById('kdFsBadge').textContent = badgeEl ? badgeEl.textContent.trim() : '🔍 TAM EKRAN ŞEMA';

    // Eğer VISUAL_DIAGRAMS_DB içindeki bir şema ise indeksini bul (Önceki/Sonraki geçişi için)
    const cardId = cardEl.id || '';
    if (typeof VISUAL_DIAGRAMS_DB !== 'undefined' && Array.isArray(VISUAL_DIAGRAMS_DB)) {
      fsCurrentGalleryIndex = VISUAL_DIAGRAMS_DB.findIndex(x => x.id === cardId);
    } else {
      fsCurrentGalleryIndex = -1;
    }

    const stage = document.getElementById('kdFsStage');
    stage.innerHTML = cardEl.innerHTML;
    // Tam ekran sahnesinin içindeki gereksiz "Tam Ekran Büyüt" veya "Tüm Şemaları Gör" butonlarını gizle
    stage.querySelectorAll('.kd-fs-zoom-btn, button[onclick*="openSemaGalleryModal"]').forEach(b => b.style.display = 'none');

    kdApplyZoomTransform();
    modal.style.display = 'flex';
    document.getElementById('kdFsViewport').scrollTop = 0;
  };

  // TAM EKRANDA ÖNCEKİ / SONRAKİ ŞEMAYA GEÇİŞ
  window.kdStepFullscreenSchema = function(dir) {
    if (typeof VISUAL_DIAGRAMS_DB === 'undefined' || !Array.isArray(VISUAL_DIAGRAMS_DB) || VISUAL_DIAGRAMS_DB.length === 0) return;
    if (fsCurrentGalleryIndex < 0) fsCurrentGalleryIndex = 0;
    else fsCurrentGalleryIndex = (fsCurrentGalleryIndex + dir + VISUAL_DIAGRAMS_DB.length) % VISUAL_DIAGRAMS_DB.length;

    const d = VISUAL_DIAGRAMS_DB[fsCurrentGalleryIndex];
    if (!d) return;
    document.getElementById('kdFsBadge').textContent = d.badge || `📐 ŞEMA ${fsCurrentGalleryIndex + 1}`;
    document.getElementById('kdFsTitle').textContent = d.title || '';
    const stage = document.getElementById('kdFsStage');
    stage.innerHTML = `<p style="margin:0 0 12px 0; font-size:0.9rem; color:#475569;">${d.desc || ''}</p>${d.svgHtml || ''}`;
    fsCurrentScale = 1;
    kdApplyZoomTransform();
    document.getElementById('kdFsViewport').scrollTop = 0;
  };

  window.kdZoomFullscreenSchema = function(delta) {
    fsCurrentScale = Math.min(3.0, Math.max(0.6, +(fsCurrentScale + delta).toFixed(2)));
    kdApplyZoomTransform();
  };

  window.kdResetFullscreenZoom = function() {
    fsCurrentScale = 1;
    kdApplyZoomTransform();
  };

  function kdApplyZoomTransform() {
    const stage = document.getElementById('kdFsStage');
    const lbl = document.getElementById('kdFsZoomLabel');
    if (stage) stage.style.transform = `scale(${fsCurrentScale})`;
    if (lbl) lbl.textContent = `%${Math.round(fsCurrentScale * 100)}`;
  }

  // TAM EKRANI KAPAT VE BULUNDUĞU SAYFADA TAM AYNI YERE GERİ DÖN
  window.closeSchemaFullscreen = function(skipScrollRestore) {
    const modal = document.getElementById('kdSchemaFullscreenModal');
    if (!modal || modal.style.display === 'none') return;
    modal.style.display = 'none';

    if (!skipScrollRestore) {
      window.scrollTo({ top: fsSavedScrollY, behavior: 'instant' });
      if (fsSourceElement) {
        fsSourceElement.classList.add('kd-target-arrived');
        setTimeout(() => {
          if (fsSourceElement) fsSourceElement.classList.remove('kd-target-arrived');
        }, 2400);
      }
    }
  };

  window.kdPrintFullscreenSchema = function() {
    const title = document.getElementById('kdFsTitle')?.textContent || 'Teknik Şema';
    const content = document.getElementById('kdFsStage')?.innerHTML || '';
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>${title}</title>
      <style>body{font-family:'Segoe UI',sans-serif; padding:20px; color:#0f172a;} svg{width:100%; height:auto;}</style>
      </head><body><h2 style="margin-bottom:10px;">${title}</h2>${content}</body></html>
    `);
    win.document.close();
    win.print();
  };

  // SAYFADAKİ VE GALERİDEKİ TÜM ŞEMALARA OTOMATİK "🔍 TAM EKRAN BÜYÜT" BUTONU VE ÇİFT TIKLAMA EKLE
  function attachFullscreenButtonsToAllSchemas(rootEl) {
    const scope = rootEl || document;
    const boxes = scope.querySelectorAll('.visual-diagram-box, .edu-atlas-wrap, .svg-lesson-box');
    boxes.forEach(box => {
      if (box.dataset.fsAttached === '1') return;
      box.dataset.fsAttached = '1';

      // Çift tıklama ile tam ekran açma
      box.title = 'İpucu: Şemayı tam ekran büyütmek için sağ üstteki "🔍 Tam Ekran Büyüt" butonuna basabilir veya şemaya çift tıklayabilirsiniz.';
      box.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        openSchemaFullscreenFromCard(box, e);
      });

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kd-fs-zoom-btn';
      btn.innerHTML = '🔍 Tam Ekran Büyüt';
      btn.onclick = (e) => openSchemaFullscreenFromCard(box, e);

      const headerBar = box.querySelector('.edu-atlas-header, .svg-lesson-title') || box.firstElementChild;
      if (headerBar) {
        headerBar.appendChild(btn);
      } else {
        box.insertBefore(btn, box.firstChild);
      }
    });
  }

  // Galeri açıldığında galerideki kartlara da "🔍 Tam Ekran Büyüt" butonu ekle
  const _origOpenGallery = window.openSemaGalleryModal;
  if (typeof _origOpenGallery === 'function') {
    window.openSemaGalleryModal = function() {
      _origOpenGallery();
      const gModal = document.getElementById('semaGalleryModal');
      if (gModal) attachFullscreenButtonsToAllSchemas(gModal);
    };
  }

  // ESC tuşu ile tam ekranı kapatma
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const fsModal = document.getElementById('kdSchemaFullscreenModal');
      if (fsModal && fsModal.style.display === 'flex') {
        e.stopPropagation();
        closeSchemaFullscreen();
      }
    }
  }, true);

  window.addEventListener('DOMContentLoaded', () => {
    injectFullscreenZoomStyles();
    setTimeout(() => {
      attachFullscreenButtonsToAllSchemas(document);
    }, 450);
  });
})();
// 24. AŞAMA 0–10 GÖRSEL SÜREÇ HARİTASI (ŞEMA 26), MUHTARLIK ASKI TESLİM TUTANAKLARI VE KİRA/TAŞINMA YARDIMI PROSEDÜRÜ TAM ENTEGRASYONU
(function initAsama0to10MasterVisualRoadmapAndProcedures() {

  // 1. MUHTARLIK EK-8 TESLİM TUTANAĞI VE KİRA/TAŞINMA YARDIMI PROSEDÜR ŞABLONLARINI YON_EK_DB'YE EKLE
  function registerMuhtarAndKiraTemplates() {
    if (typeof YON_EK_DB === 'undefined') return;

    Object.assign(YON_EK_DB, {
      'Ek-8-Muhtar-Teslim': {
        title: 'EK-8 MUHTARLIK TESLİM TUTANAĞI: Salt Çoğunluk Kararı, Anlaşma Teklifi (Ek-8) ve Sözleşme Eklerinin 15 Gün İlan İçin Muhtarlığa Teslim Tutanağı',
        ref: '6306 Uygulama Yönetmeliği • Madde 15/2 & Örnek 11 (Muhtarlık Askı İlanı ve İndirme Kaydı)',
        formText: `6306 SAYILI KANUN KAPSAMINDA RİSKLİ YAPILARDA ALINAN SALT ÇOĞUNLUK (>%50) KARARININ VE ANLAŞMA ŞARTLARINI İHTİVA EDEN TEKLİFİN (EK-8) KARARA KATILMAYAN MALİKLERE İLAN SURETİYLE BİLDİRİLMESİNE İLİŞKİN MUHTARLIK TESLİM VE ASKI TUTANAĞI

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
ADA / PARSEL NO ve YAPI KİMLİK NO   : [ADA] Ada, [PARSEL] Parsel — YKN: [YKN]
SALT ÇOĞUNLUK KARAR TARİHİ VE ORANI : [../../2026] — Kabul Oranı: % [ > 50,00 ]
BİLDİRİM YAPILAN (KATILMAYAN) MALİKLER: [AD SOYAD VE BAĞIMSIZ BÖLÜM / HİSSE LİSTESİ]

1. TESLİM ALINAN BELGELER (Yönetmelik m.15/2 & Örnek 11):
Yukarıda bilgileri yazılı taşınmazda 6306 sayılı Kanun kapsamında hisseleri oranında paydaşların salt çoğunluğu (>%50) ile alınan yeniden yapım/uygulama kararının ve anlaşma şartlarını içeren teklifin karara katılmayan maliklere bildirilmesi amacıyla;
a) Doldurulmuş ve imzalanmış Ek-8 Bildirim Formu,
b) Anlaşan maliklerce imzalı Salt Çoğunluk Karar Tutanağı (ve Hazırun Cetveli) örneği,
c) Kesinleştirilmiş Anlaşma Teklifi / Kat Karşılığı İnşaat Sözleşmesi Taslağı, Bağımsız Bölüm Paylaşım Cetveli ve Teknik Şartname örnekleri (veya bu belgelerin il sınırları içinde incelenebileceği açık adres kaydı),
...../...../2026 tarihinde muhtarlığımız ilan panosunda ON BEŞ (15) GÜN süre ile ilan edilmek ve karara katılmayan maliklerce incelenmek üzere teslim alınmıştır.

ASKIYA ÇIKARMA (TESLİM) TARİHİ : ...../...../2026
ASKIDAN İNDİRME (TEBLİĞ) TARİHİ: ...../...../2026 (15. Günün Sonu = Resmi Tebliğ Tarihi)
15 GÜNLÜK KABUL SÜRESİ SON GÜNÜ: ...../...../2026 (Tebliğ tarihinden itibaren +15. gün)

TESLİM ALAN MUHTAR                                 TESLİM EDEN MALİK / YETKİLİ TEMSİLCİ
Ad Soyad / Mühür / İmza                            Ad Soyad / T.C. No / İmza

*İşbu tutanak, Ek-8 formu ve anlaşma eklerinin muhtarlığa teslim edildiği gün ile 15 günlük askı süresinin sonunda imzalanarak m.15/A pay satışı başvuru dosyasına (Örnek 12 - Ek 4) konulmak üzere Müdürlüğe/İdareye sunulur.`
      },

      'Kira-Tasınma-Prosedur': {
        title: 'KİRA VE TAŞINMA YARDIMI KILAVUZU: 6306 Sayılı Kanun Kapsamında Malik Kira Yardımı (18/48 Ay) ve Kiracı/İntifa/Kapıcı Defaten Taşınma Yardımı Başvuru Prosedürü',
        ref: '6306 Uygulama Yönetmeliği • Madde 16/1–8, UrbanNest Slayt 61–63 ve Örnek 16',
        formText: `6306 SAYILI KANUN KAPSAMINDA KİRA YARDIMI VE TAŞINMA YARDIMI BAŞVURU PROSEDÜRÜ (YÖNETMELİK MADDE 16)

1. HAK SAHİPLERİNE GÖRE YARDIM SÜRESİ VE MİKTARI (Madde 16/1–5):
• MALİKLER (Konut / İşyeri): Riskli alan dışındaki riskli yapılarda 18 AY; riskli ve rezerv yapı alanlarında 48 AYA KADAR aylık kira yardımı ödenir. (Dönüşüm projeleri özel hesabının finansman durumu gözetilerek 1 yıla kadar olan kısmı PEŞİN ödenebilir - m.16/5).
• KİRACILAR (İkamet Eden veya İşyeri İşleten): Aylık kira bedelinin 2 KATI KADAR DEFATEN (tek seferde) taşınma/kira yardımı ödenir (m.16/3).
• SINIRLI AYNİ HAK SAHİPLERİ (İntifa / Oturma Hakkı) VE KAPICILAR (Kapıcı Dairesinde İkamet Eden): Aylık kira bedelinin 5 KATI KADAR DEFATEN kira yardımı ödenir (m.16/3).
• GECEKONDU SAHİPLERİ (2016/8663 BKK - m.16/2-b): Riskli yapılarda aylık kira bedelinin 2 katı kadar; riskli/rezerv alanlarda hak sahipleri için belirlenen süre ve miktarın 2/3'ünü geçmemek üzere kira yardımı yapılabilir.
• 6/A UYGULAMALARI (m.16/5): Maliklere, kiracılara ve ikamet eden sınırlı ayni hak sahiplerine aylık kira bedelinin 3 KATI KADAR DEFATEN taşınma yardımı yapılabilir.

2. HAK DÜŞÜRÜCÜ BAŞVURU SÜRESİ VE BAŞVURU KANALLARI (Madde 16/4, 6, 7):
• KİRA / TAŞINMA YARDIMI SÜRESİ: Tahliye tarihinden veya riskli yapının yıktırıldığı tarihten itibaren EN GEÇ 1 YIL (365 GÜN) İÇİNDE başvurulması şarttır!
• FAİZ DESTEKLİ KREDİ SÜRESİ: Tahliye veya yıkım tarihinden itibaren EN GEÇ 3 YIL İÇİNDE Bakanlıkla protokol imzalamış bankalara başvurulmalıdır.
• SEÇİMLİK HAK KURALI (m.16/7): Aynı kişiye hem kira yardımı hem de kredi faiz desteği birlikte yapılamaz (biri seçilir).
• BAŞVURU YERİ: e-Devlet Kapısı ("6306 Sayılı Kanun Kapsamında Riskli Yapı Kira Yardımı Başvurusu"), Kentsel Dönüşüm Müdürlüğü veya yetki devri yapılmış Belediye Başkanlığı.

3. BAŞVURU DOSYASINA EKLENECEK ZORUNLU EVRAKLAR (G1–G4 & Örnek 16):
A) MALİK BAŞVURUSU İÇİN:
1- Kira Yardımı Başvuru Dilekçesi (Ek-3I / Örnek 16),
2- T.C. Kimlik Belgesi fotokopisi,
3- Riskli yapıdaki bağımsız bölüme ait Güncel Tapu Senedi / Tapu Kaydı (Hisseli ise kira yardımı tapu hissesi oranında ödenir),
4- Riskli Yapı Tespit Raporu Kesinleşme Yazısı ve Yıkım/Tahliye Belgesi (Ek-7/A, Bağımsız Bölüm Tahliye Teslim Tutanağı - Örnek 14 veya Yanan ve Yıkılan Yapılar Formu),
5- Nüfus Müdürlüğünden veya e-Devlet'ten alınan, eski (riskli) adresten yeni adrese taşındığını ve tahliye tarihini gösteren barkodlu "TARİHÇELİ YERLEŞİM YERİ VE DİĞER ADRES BİLGİLERİ RAPORU" (İkamet şartı aranıyorsa veya abonelik kapatma/son fatura belgesi),
6- Başvuru sahibi malik adına açılmış Kamu Bankası (Ziraat Bankası / Halkbank) Vadesiz TL hesabına ait IBAN belgesi.

B) KİRACI / SINIRLI AYNİ HAK SAHİBİ / KAPICI BAŞVURUSU İÇİN:
1- Defaten Kira/Taşınma Yardımı Başvuru Dilekçesi (Ek-3I / Örnek 16),
2- T.C. Kimlik Belgesi fotokopisi,
3- Riskli yapı tespit/tebligat tarihi itibarıyla riskli yapıda ikamet ettiğini kanıtlayan barkodlu "TARİHÇELİ YERLEŞİM YERİ BİLGİLERİ RAPORU" VE yeni taşındığı adresi gösteren yerleşim yeri belgesi,
4- Riskli yapı dönemine ait kiracı adına kayıtlı Elektrik / Su / Doğalgaz faturası (İşyeri kiracısı ise kira sözleşmesi + vergi levhası/oda kaydı; Kapıcı ise SGK hizmet dökümü ve apartman karar defteri örneği),
5- Hak sahibi adına açılmış Kamu Bankası Vadesiz TL IBAN belgesi.`
      }
    });
  }

  // 2. AŞAMA 0–10 GÖRSEL SÜREÇ HARİTASI (ŞEMA 26) — HEM A'DAN Z'YE REHBERİN ÜSTÜNDE HEM ŞEMA GALERİSİNDE ÇALIŞIR
  const SEMA_26_ASAMA_0_10 = {
    id: 'sema-26-asama-0-10-master-harita',
    cilt: '4',
    targetSelector: '#cilt4TopMasterBannerSlot',
    badge: '📐 İNTERAKTİF MASTER SÜREÇ HARİTASI 26 • AŞAMA 0 – AŞAMA 10 (ÜZERİNE TIKLAYARak AŞAMAYA GİDEBİLİRSİNİZ)',
    title: "A'dan Z'ye Kentsel Dönüşüm 11 Aşamalı Görsel Süreç Haritası (Plan Tadilatı/DAP, Muhtarlık Askı Tutanakları ve Kira Yardımı Dahil)",
    desc: 'Aşama 0 (Plan Tadilatı/DAP) ile başlayan ve Aşama 10 (İskân/Kat Mülkiyeti) ile tamamlanan 11 aşamalı görsel akış şeması. Herhangi bir aşama kutusuna tıklayarak o aşamanın detaylı evrak ve kurum kartına inebilirsiniz:',
    svgHtml: `<svg viewBox="0 0 920 365" style="width:100%; height:auto; background:#0f172a; border-radius:10px; font-family:'Segoe UI',sans-serif;">
      <text x="460" y="24" fill="#fbbf24" font-size="12" font-weight="bold" text-anchor="middle">🧭 AŞAMA 0 – AŞAMA 10 BAŞTAN SONA KENTSEL DÖNÜŞÜM GÖRSEL SÜREÇ VE EVRAK HARİTASI (KUTULARA TIKLAYIN)</text>

      <!-- 1. SATIR: AŞAMA 0, 1, 2, 3 -->
      <g onclick="if(document.getElementById('az-stage-card-0')) document.getElementById('az-stage-card-0').scrollIntoView({behavior:'smooth',block:'center'}); else openSplitLaw('imark-ek8-dap');" style="cursor:pointer;">
        <rect x="12" y="36" width="212" height="94" rx="7" fill="#1e1b4b" stroke="#a855f7" stroke-width="2"/>
        <rect x="20" y="43" width="196" height="18" rx="4" fill="#7c3aed"/><text x="118" y="56" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 0: PLAN TADİLATI &amp; DAP</text>
        <text x="22" y="74" fill="#e9d5ff" font-size="8.5" font-weight="bold">• Karot (ARAAD) Öncesi! (%100 İmza)</text>
        <text x="22" y="88" fill="#fde047" font-size="8.5" font-weight="bold">• İlk %20 Emsal Artışı DAP Muaf!</text>
        <text x="22" y="102" fill="#cbd5e1" font-size="8">• Aşan kısım %90 DAP (Ek-Uzman-3)</text>
        <text x="22" y="118" fill="#86efac" font-size="8" font-weight="bold">• 2 Tabela + Muhtarlıkta 30 Gün Askı</text>
      </g>
      <text x="231" y="86" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-1')) document.getElementById('az-stage-card-1').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-Uzman-1', event);" style="cursor:pointer;">
        <rect x="240" y="36" width="212" height="94" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
        <rect x="248" y="43" width="196" height="18" rx="4" fill="#0284c7"/><text x="346" y="56" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 1: İMAR CHECK-UP &amp; YETKİ</text>
        <text x="250" y="74" fill="#93c5fd" font-size="8.5" font-weight="bold">• İlk 60 Sn E-İmar &amp; Yapı Zarfı Kontrolü</text>
        <text x="250" y="88" fill="#e2e8f0" font-size="8">• 5 Kayıtlı Envanter &amp; 3 Hak Cetveli</text>
        <text x="250" y="102" fill="#fde047" font-size="8.5" font-weight="bold">• 1. Toplantı: Ek-Uzman-1 &amp; Ek-3A</text>
        <text x="250" y="118" fill="#86efac" font-size="8">• Örnek 03 Sınırlı Takip Yetkisi</text>
      </g>
      <text x="459" y="86" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-2')) document.getElementById('az-stage-card-2').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-Uzman-2', event);" style="cursor:pointer;">
        <rect x="468" y="36" width="212" height="94" rx="7" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
        <rect x="476" y="43" width="196" height="18" rx="4" fill="#059669"/><text x="574" y="56" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 2: YER GÖSTERME &amp; TEKLİF</text>
        <text x="478" y="74" fill="#6ee7b7" font-size="8.5" font-weight="bold">• Ada/Parselden Önce Ek-Uzman-2 (%4)</text>
        <text x="478" y="88" fill="#e2e8f0" font-size="8">• 10 Yüklenici Kriteri (YAMBİS H–A)</text>
        <text x="478" y="102" fill="#fde047" font-size="8.5" font-weight="bold">• Şerefiye (±225B ₺) &amp; Finansman Açığı</text>
        <text x="478" y="118" fill="#86efac" font-size="8">• 2. Toplantı: Ek-Uzman-3 Kıyaslama</text>
      </g>
      <text x="687" y="86" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-3')) document.getElementById('az-stage-card-3').scrollIntoView({behavior:'smooth',block:'center'}); else openSplitLaw('beton-mpa-18');" style="cursor:pointer;">
        <rect x="696" y="36" width="212" height="94" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
        <rect x="704" y="43" width="196" height="18" rx="4" fill="#d97706"/><text x="802" y="56" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 3: ARAAD KAROT &amp; R01 (MPa)</text>
        <text x="706" y="74" fill="#fde047" font-size="8.5" font-weight="bold">• Tek Malik Başvurusu (Örnek 01–02)</text>
        <text x="706" y="88" fill="#e2e8f0" font-size="8">• 1 MPa ≈ 10,20 kgf/cm² (Ek-2 ≤8 Kat)</text>
        <text x="706" y="102" fill="#86efac" font-size="8.5" font-weight="bold">• Düzeltilmiş Karot × 0,85 (md. 4.1.11)</text>
        <text x="706" y="118" fill="#fca5a5" font-size="8">• Engellemede Mülki Amir/Kolluk (Ek-3C)</text>
      </g>

      <!-- 2. SATIR: AŞAMA 4, 5, 6, 7 -->
      <g onclick="if(document.getElementById('az-stage-card-4')) document.getElementById('az-stage-card-4').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-6', event);" style="cursor:pointer;">
        <rect x="12" y="144" width="212" height="98" rx="7" fill="#1e293b" stroke="#f87171" stroke-width="2"/>
        <rect x="20" y="151" width="196" height="18" rx="4" fill="#dc2626"/><text x="118" y="164" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 4: EK-6 ASKI &amp; İTİRAZ (15G)</text>
        <text x="22" y="182" fill="#fca5a5" font-size="8.5" font-weight="bold">• 10 İş Günü Tapu Beyanı (Yön. m.7/4)</text>
        <text x="22" y="196" fill="#fde047" font-size="8.5" font-weight="bold">• Ek-6 Bina Askısı + Muhtarlık 15 Gün</text>
        <text x="22" y="210" fill="#e2e8f0" font-size="8">• 15. Gün = Tebliğ | +15 Gün İtiraz (Ek-3D)</text>
        <text x="22" y="224" fill="#cbd5e1" font-size="8">• 7 Üyeli Teknik Heyet (Tek İnceleme!)</text>
      </g>
      <text x="231" y="194" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-5')) document.getElementById('az-stage-card-5').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-7/A', event);" style="cursor:pointer;">
        <rect x="240" y="144" width="212" height="98" rx="7" fill="#1e293b" stroke="#ef4444" stroke-width="2"/>
        <rect x="248" y="151" width="196" height="18" rx="4" fill="#b91c1c"/><text x="346" y="164" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 5: TAHLİYE &amp; YIKIM (90 GÜN)</text>
        <text x="250" y="182" fill="#fde047" font-size="8.5" font-weight="bold">• Ek-7/A 15G Askı ➔ Max 90 Gün Süre</text>
        <text x="250" y="196" fill="#e2e8f0" font-size="8">• Her Daire Ayrı Teslim Tutanağı (Örn.14)</text>
        <text x="250" y="210" fill="#86efac" font-size="8.5" font-weight="bold">• 6 İş Günü Yıkım Ruhsatı (&gt;21.5m Mesul)</text>
        <text x="250" y="224" fill="#93c5fd" font-size="8" font-weight="bold">• Yıkım Sonrası "6306 Kapsam" Şerhi (m.8/9)</text>
      </g>
      <text x="459" y="194" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-6')) document.getElementById('az-stage-card-6').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-12-Tutanak', event);" style="cursor:pointer;">
        <rect x="468" y="144" width="212" height="98" rx="7" fill="#2e1065" stroke="#c084fc" stroke-width="2.2"/>
        <rect x="476" y="151" width="196" height="18" rx="4" fill="#9333ea"/><text x="574" y="164" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 6: EK-12 ÇAĞRI &amp; &gt;%50 KARAR</text>
        <text x="478" y="182" fill="#fde047" font-size="8.5" font-weight="bold">• Ek-12 + ARAAD Bilgi Notu (15G İlan)</text>
        <text x="478" y="196" fill="#86efac" font-size="8.5" font-weight="bold">• Muhtar Teslimde: EK-12 TUTANAK İmzası!</text>
        <text x="478" y="210" fill="#ffffff" font-size="8">• 3. Toplantı: Salt Çoğunluk (&gt;%50) Kararı</text>
        <text x="478" y="224" fill="#e9d5ff" font-size="8" font-weight="bold">• Payda = 100/100 Tüm Parsel (Örnek 08)</text>
      </g>
      <text x="687" y="194" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-7')) document.getElementById('az-stage-card-7').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-8-Muhtar-Teslim', event);" style="cursor:pointer;">
        <rect x="696" y="144" width="212" height="98" rx="7" fill="#172554" stroke="#60a5fa" stroke-width="2.2"/>
        <rect x="704" y="151" width="196" height="18" rx="4" fill="#2563eb"/><text x="802" y="164" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 7: SÖZLEŞME &amp; EK-8 TEKLİF</text>
        <text x="706" y="182" fill="#93c5fd" font-size="8.5" font-weight="bold">• Noter Sözleşmesi &amp; Ek-3L Sınırlı Vekalet</text>
        <text x="706" y="196" fill="#e2e8f0" font-size="8">• Aşamalı Devir (%0 ➔ %30 ➔ %60 ➔ %100)</text>
        <text x="706" y="210" fill="#fde047" font-size="8.5" font-weight="bold">• Katılmayana Ek-8 + Sözleşme (15 Gün)</text>
        <text x="706" y="224" fill="#86efac" font-size="8" font-weight="bold">• Muhtar Teslimde: EK-8 TESLİM TUTANAĞI!</text>
      </g>

      <!-- 3. SATIR: AŞAMA 8, 9, 10 -->
      <g onclick="if(document.getElementById('az-stage-card-8')) document.getElementById('az-stage-card-8').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Ek-13', event);" style="cursor:pointer;">
        <rect x="12" y="256" width="284" height="96" rx="7" fill="#1e293b" stroke="#f97316" stroke-width="2"/>
        <rect x="20" y="263" width="268" height="18" rx="4" fill="#ea580c"/><text x="154" y="276" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 8: SPK DEĞERLEME &amp; m.15/A PAY SATIŞI</text>
        <text x="22" y="294" fill="#fde047" font-size="8.5" font-weight="bold">• Ruhsat Öncesi m.15/4 Satış Başvurusu &amp; Ön İnceleme Yazısı</text>
        <text x="22" y="308" fill="#e2e8f0" font-size="8">• 6 Zorunlu Ek (Örnek 12) + SPK Raporu | İlk Satış: Ek-9 (Paydaşlar)</text>
        <text x="22" y="322" fill="#86efac" font-size="8.5" font-weight="bold">• 2. Satış: Ek-13 (3. Şahıslar %10 Nakit Teminat • 7 Günde Ödeme)</text>
        <text x="22" y="336" fill="#fca5a5" font-size="8">• Satılan malik yalnız gözlemcidir (30 gün İYUK dava • 7410 İpotek)</text>
      </g>
      <text x="305" y="306" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-9')) document.getElementById('az-stage-card-9').scrollIntoView({behavior:'smooth',block:'center'}); else openYonEk('Kira-Tasınma-Prosedur', event);" style="cursor:pointer;">
        <rect x="316" y="256" width="288" height="96" rx="7" fill="#042f2e" stroke="#2dd4bf" stroke-width="2.2"/>
        <rect x="324" y="263" width="272" height="18" rx="4" fill="#0d9488"/><text x="460" y="276" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 9: KİRA/TAŞINMA YARDIMI, %6 TEMİNAT &amp; RUHSAT</text>
        <text x="326" y="294" fill="#fde047" font-size="8.5" font-weight="bold">• Kira Yardımı (1 Yıl İçinde Başvuru): Malik 18/48 Ay (1 Yıl Peşin)</text>
        <text x="326" y="308" fill="#86efac" font-size="8.5" font-weight="bold">• Defaten Yardım: Kiracı 2 Kat | İntifa ve Kapıcı 5 Kat | 6/A: 3 Kat</text>
        <text x="326" y="322" fill="#ffffff" font-size="8">• Evrak: Tarihçeli Adres Raporu + Fatura/Tahliye + Kamu IBAN (Ek-3I)</text>
        <text x="326" y="336" fill="#93c5fd" font-size="8" font-weight="bold">• %6 Teminat (m.13/9) + 1,5 Kat Harç Muafiyeti + 4 Adımlı Harç İadesi</text>
      </g>
      <text x="613" y="306" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">➔</text>

      <g onclick="if(document.getElementById('az-stage-card-10')) document.getElementById('az-stage-card-10').scrollIntoView({behavior:'smooth',block:'center'}); else openSplitLaw('imark-m28');" style="cursor:pointer;">
        <rect x="624" y="256" width="284" height="96" rx="7" fill="#1e293b" stroke="#4ade80" stroke-width="2"/>
        <rect x="632" y="263" width="268" height="18" rx="4" fill="#16a34a"/><text x="766" y="276" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">AŞAMA 10: YAPIM, %10 SATIŞ, İDARİ FESİH &amp; İSKÂN</text>
        <text x="634" y="294" fill="#86efac" font-size="8.5" font-weight="bold">• Müteahhit Payı Satışı: İlerleme Oranının %10 Altı (m.13/10)</text>
        <text x="634" y="308" fill="#fca5a5" font-size="8.5" font-weight="bold">• İdari Fesih (m.13/11): 1 Yıl Başlamama / 6 Ay Durma + 30G İhtar</text>
        <text x="634" y="322" fill="#fde047" font-size="8.5" font-weight="bold">• 3 İskân Kalkanı: m.54/7, m.64/12 ve İmar K. m.28/10 (SGK Borcu)</text>
        <text x="634" y="336" fill="#e2e8f0" font-size="8">• 5 Klasörlü Yönetici İndeksi &amp; Kontrol G Dosya Teslim Tutanağı</text>
      </g>
    </svg>`
  };

  if (typeof VISUAL_DIAGRAMS_DB !== 'undefined' && Array.isArray(VISUAL_DIAGRAMS_DB)) {
    const idx = VISUAL_DIAGRAMS_DB.findIndex(x => x.id === SEMA_26_ASAMA_0_10.id);
    if (idx >= 0) VISUAL_DIAGRAMS_DB[idx] = SEMA_26_ASAMA_0_10;
    else VISUAL_DIAGRAMS_DB.push(SEMA_26_ASAMA_0_10);
  }

  // 3. AZ_STAGES_DATA (AŞAMA 0–10 KARTLARI) İÇİNDEKİ TÜM EVRAK, TUTANAK VE KİRA/TAŞINMA PROSEDÜRLERİNİ EKSİKSİZ GÜNCELLE
  function enrichAll11StagesInAZData() {
    if (typeof AZ_STAGES_DATA === 'undefined' || !Array.isArray(AZ_STAGES_DATA) || AZ_STAGES_DATA.length < 11) return;

    // AŞAMA 4: Ek-6 Muhtarlık Askı İlanı
    AZ_STAGES_DATA[4].prepDocs = `• <strong>İdare / Belediye &amp; Muhtarlık (Resen):</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-6', event)">Ek-6</span> (Riskli Yapı Tespiti Bina Askı ve Muhtarlık 15 Günlük İlan Tutanağı)<br>• <strong>Malik / Temsilci:</strong> Örnek 05 (Tebligat, Muhtarlık Askı Başlangıç/Bitiş ve Kesinleşme Takip Formu)<br>• <strong>İtiraz Eden Malik Varsa:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3D', event)">Ek-3D</span> (15 Gün İçinde Teknik Heyet İtiraz Dilekçesi)`;

    // AŞAMA 5: Tahliye, Bölüm Teslim Tutanağı (Örnek 14) ve Yıkım Sonrası Tapu Beyanı (Örnek 15)
    AZ_STAGES_DATA[5].prepDocs = `• <strong>İdare / Belediye:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-7/A', event)">Ek-7/A</span> (Tahliye/Yıkım Askı Tutanağı - En Çok 90 Gün) <em>[Alan ise <span class="yon-ek-chip" onclick="openYonEk('Ek-7/B', event)">Ek-7/B</span>]</em><br>• <strong>Her Bağımsız Bölüm Maliki / Kiracısı:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3G', event)">Ek-3G</span> / Örnek 14 (Bağımsız Bölüm Tahliye ve Anahtar Teslim Tutanağı)<br>• <strong>Yıkım Ruhsatı &amp; Tapu Terkini:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3E', event)">Ek-3E</span> (Örnek 13 Yıkım İzni ve Örnek 15 Tapu m.8/9 Beyan Dilekçesi)`;
    AZ_STAGES_DATA[5].what = `Kesinleşme sonrası <span class="yon-ek-chip" onclick="openYonEk('Ek-7/A', event)">Ek-7/A</span> tutanağı yapıya asılır, e-Devlet'ten bildirilir ve muhtarlıkta 15 gün ilan edilir; tebliğden itibaren tek seferde <strong>EN ÇOK 90 GÜN</strong> tahliye ve yıkım süresi verilir.<br>• <strong>Bölüm Teslim Tutanağı (Örnek 14):</strong> Tahliye edilen her daire için ayrı insan/eşya, anahtar adedi, sayaç işlem numarası ve fotoğraf içeren teslim tutanağı tutulur (8 dairenin tamamı + ortak alan kontrolü birleştirilmeden bina yıkıma hazır sayılmaz).<br>• <strong>6 İş Gününde Yıkım Ruhsatı &amp; Tapu Beyanı (m.8/9):</strong> Abonelikler kesilince (&gt;21,50 m binada statik fenni mesul ile) malik muvafakati aranmadan 6 iş gününde yıkım ruhsatı verilir. Yıkım sonrası riskli yapı şerhi terkin edilerek tapuya <strong>"6306 sayılı Kanun kapsamında olduğuna dair belirtme"</strong> işlenir (Örnek 15).`;

    // AŞAMA 6: Ek-12 + ARAAD Bilgilendirme Notu + Muhtarlığa Teslimde İmzalanan Ek-12 Tutanak (Örnek 06 & 07)
    AZ_STAGES_DATA[6].title = 'Üçlü Resmi Çağrı Seti (Ek-12 + Bilgilendirme Notu + Muhtarlık Teslim Tutanağı) ve >%50 Salt Çoğunluk Kararı (m.15/2)';
    AZ_STAGES_DATA[6].prepDocs = `• <strong>1) Toplantı Çağrı Formu:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-12', event)">Ek-12</span> (Toplantı Yeri/Tarihi/Saati Bildirim Formu - Örnek 06)<br>• <strong>2) Zorunlu Çağrı Eki:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Bilgi-Notu', event)">Ek-12-Bilgi-Notu</span> (ARAAD 19 Paragraflık Resmi Bilgilendirme Notu)<br>• <strong>3) Muhtarlık Teslim Kanıtı:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Tutanak', event)">Ek-12-Tutanak</span> (Muhtarlığa Teslim Gününde Muhtar ve Malikçe İmzalanan Resmi Tutanak - Örnek 07)<br>• <strong>4) Karar Seti:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3F', event)">Ek-3F</span> (Hazırun Cetveli Örnek 08, Salt Çoğunluk Karar Tutanağı Örnek 09 ve Kesin Teklif Örnek 10)`;
    AZ_STAGES_DATA[6].receivedDocs = `📥 <strong>1)</strong> Evrakın muhtarlığa verildiği gün Muhtar ve Bildirimi Yapan Malik tarafından ıslak imzalı/mühürlü <strong><span class="yon-ek-chip" onclick="openYonEk('Ek-12-Tutanak', event)">Ek-12-Tutanak</span> (Teslim Tutanağı)</strong> ve 15. günün sonundaki <strong>Askı İndirme / İlan Bitiş Kaydı</strong>,<br>📥 <strong>2)</strong> Tüm parsel payı (<code>100/100</code>) üzerinden en az <strong>&gt;%50 (%50,01+)</strong> hisseyle imzalanmış Hazırun Cetveli (Örnek 08), Karar Tutanağı (Örnek 09) ve kesinleştirilmiş Teklif/Paylaşım Ekleri (Örnek 10).`;
    AZ_STAGES_DATA[6].what = `<strong>📋 Muhtarlığa Askı Teslim Prosedürü (04.02.2026 RG: 33158 &amp; 06.02.2026 KDB Duyurusu):</strong><br>1) Binanın yıkılmış olması şartı aranmaksızın maliklerden birinin istemiyle bütün malikler toplantıya çağrılır.<br>2) Çağrıyı yapan malik; doldurduğu <span class="yon-ek-chip" onclick="openYonEk('Ek-12', event)">Ek-12</span> formunu ve ARAAD sisteminden indirdiği <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Bilgi-Notu', event)">Ek-12-Bilgi-Notu</span> belgesini muhtarlığa (veya bina yıkılmamışsa bina kapısı/panosuna) götürür.<br>3) <strong>Teslim Gününde Tutanak İmzası:</strong> Formun muhtarlığa getirildiği gün <strong>Muhtar</strong> ve <strong>Bildirimi Yapan Kişi</strong> tarafından <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Tutanak', event)">Ek-12-Tutanak</span> imzalanır. 15 günlük ilanın son günü tüm paydaşlara tebliğ edilmiş sayılır ve imzalı tutanak Müdürlüğe/İdareye teslim edilir.<br>4) <strong>Hazırun Payda Kuralı (Örnek 08):</strong> Toplantıda <code>70/100</code> pay temsil edilse bile kabul oranı hesaplanırken payda 70 değil, <strong>tüm parsel payı (<code>100/100</code>)</strong> alınır (Örn: <code>60/100 = %60 &gt; %50</code>).`;

    // AŞAMA 7: Noter Sözleşmesi, Aşamalı Devir ve Karara Katılmayanlara Ek-8 + Muhtarlık Teslim Tutanağı (Örnek 11)
    AZ_STAGES_DATA[7].title = 'Noter Kat Karşılığı Sözleşmesi, Aşamalı Tapu Devri ve Katılmayanlara 15 Günlük Teklif Bildirimi + Muhtarlık Teslim Tutanağı (Ek-8)';
    AZ_STAGES_DATA[7].prepDocs = `• <strong>Anlaşan (&gt;%50) Malikler &amp; Müteahhit:</strong> Noter Düzenleme Şeklinde Kat Karşılığı İnşaat Sözleşmesi + <span class="yon-ek-chip" onclick="openYonEk('Ek-3L', event)">Ek-3L</span> (Sınırlı Vekaletname)<br>• <strong>Katılmayan Maliklere Bildirim Seti:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-8', event)">Ek-8</span> (Teklif Bildirim Formu - Alan ise <span class="yon-ek-chip" onclick="openYonEk('Ek-10', event)">Ek-10</span>) + <span class="yon-ek-chip" onclick="openYonEk('Ek-3G', event)">Ek-3G</span> (Noter İhtarnamesi)<br>• <strong>Muhtarlık Askı Teslim Kanıtı:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-8-Muhtar-Teslim', event)">Ek-8-Muhtar-Teslim</span> (Ek-8 Formu, İmzalı Karar ve Kesin Sözleşme/Paylaşım Teklifinin Muhtarlığa Teslim ve Askı İndirme Tutanağı)`;
    AZ_STAGES_DATA[7].receivedDocs = `📥 <strong>1)</strong> Noter Düzenleme Şeklinde Kat Karşılığı İnşaat Sözleşmesi, Teknik Şartname, Bağımsız Bölüm Paylaşım Cetveli ve Aşamalı Devir Takvimi,<br>📥 <strong>2)</strong> Katılmayan her malik için ayrı <strong>e-Tebligat (5. gün) / Noter Tebliğ Şerhi VEYA Muhtarlık Mühürlü <span class="yon-ek-chip" onclick="openYonEk('Ek-8-Muhtar-Teslim', event)">Ek-8-Muhtar-Teslim</span> Askı Başlangıç ve İndirme (15. Gün Tebliğ) Tutanağı</strong> ve +15 günlük kabul süresinin dolduğunu gösteren kayıt (Örnek 11).`;
    AZ_STAGES_DATA[7].what = `<strong>📋 Karara Katılmayanlara Ek-8 Bildirimi ve Muhtarlık Teslim Prosedürü (Yönetmelik m.15/2 &amp; Örnek 11):</strong><br>1) <strong>Bildirim Kanalları:</strong> Tapuya e-tebligat adresi bildirenlere e-tebligat üzerinden (ulaştığı tarihi izleyen <strong>5. günün sonunda</strong> tebliğ sayılır); bildirmeyenlere ise noter vasıtasıyla VEYA <span class="yon-ek-chip" onclick="openYonEk('Ek-8', event)">Ek-8</span> formuyla <strong>ilgili muhtarlıkta 15 gün süre ile ilan edilmek suretiyle</strong> (ilanın <strong>son günü</strong> tebliğ sayılır) bildirilir.<br>2) <strong>Muhtarlığa Teslim Tutanağı (<span class="yon-ek-chip" onclick="openYonEk('Ek-8-Muhtar-Teslim', event)">Ek-8-Muhtar-Teslim</span>):</strong> Muhtarlıkta ilan usulünde; <span class="yon-ek-chip" onclick="openYonEk('Ek-8', event)">Ek-8</span> formu ile birlikte <strong>anlaşan maliklerce imzalı karar tutanağı + anlaşma şartlarını içeren kesin teklif/sözleşme ve paylaşım ekleri</strong> muhtarlığa tutanakla teslim edilir (veya il sınırları içinde incelenebileceği açık adres formda gösterilir).<br>3) <strong>15 Günlük Kabul Süresi:</strong> Tebliğ sayıldığı tarihten itibaren katılmayan maliklere sözleşmeyi ve belgeleri <strong>şartsız ve şerhsiz imzalamaları için 15 gün</strong> süre verilir.`;

    // AŞAMA 8: SPK Değerleme, 6 Zorunlu Ek İle Satış Başvurusu (Örnek 12), Ön İnceleme Yazısı (m.15/4) ve Ek-9 / Ek-13 Satış
    AZ_STAGES_DATA[8].prepDocs = `• <strong>Anlaşan (&gt;%50) Malikler / Vekili:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3H', event)">Ek-3H</span> (Örnek 12 - 6 Zorunlu Ekli Pay Satışı Başvuru Dilekçesi) + SPK Lisanslı Değerleme Raporu<br>• <strong>Satış Komisyonu İlan Formları:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-9', event)">Ek-9</span> (İlk Satış İlanı - Paydaşlara) ve <span class="yon-ek-chip" onclick="openYonEk('Ek-13', event)">Ek-13</span> (İlk Satışta Satılamayan Hisselerin 3. Şahıslara Yeniden Satış İlan Formu - %10 Nakit Teminatlı)`;
    AZ_STAGES_DATA[8].what = `<strong>1) 6 Zorunlu Ek İle Satış Başvurusu (Örnek 12 &amp; m.15/A-1):</strong> 1- Güncel tapu/pay listesi ve kesinleşme kaydı, 2- <span class="yon-ek-chip" onclick="openYonEk('Ek-12', event)">Ek-12</span>, <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Bilgi-Notu', event)">Ek-12-Bilgi-Notu</span> ve <span class="yon-ek-chip" onclick="openYonEk('Ek-12-Tutanak', event)">Ek-12-Tutanak</span> çağrı delilleri, 3- Hazırun, imzalı karar ve kesin teklif/sözleşme ekleri, 4- Her katılmayan malik için <span class="yon-ek-chip" onclick="openYonEk('Ek-8', event)">Ek-8</span> / <span class="yon-ek-chip" onclick="openYonEk('Ek-8-Muhtar-Teslim', event)">Ek-8-Muhtar-Teslim</span> tebliğ ve 15 günlük kabul süresinin dolduğu kanıtı, 5- <strong>SPK Değerleme Raporu</strong>, 6- Kimlik/temsil belgeleri.<br><strong>2) Ruhsat Öncesi Ön İnceleme Yazısı (m.15/4):</strong> Müdürlük/İdare satış dosyasını inceleyerek salt çoğunluğun ve tebligatların tamamlandığına dair <strong>"Ön İnceleme Yazısını"</strong> yapı ruhsatı birimine gönderir.<br><strong>3) İlk Satış (<span class="yon-ek-chip" onclick="openYonEk('Ek-9', event)">Ek-9</span>) ve 3. Şahıslara Satış (<span class="yon-ek-chip" onclick="openYonEk('Ek-13', event)">Ek-13</span>):</strong> İlk satışa yalnız anlaşan paydaşlar katılır; alınmazsa sonraki satışlar <span class="yon-ek-chip" onclick="openYonEk('Ek-13', event)">Ek-13</span> ile 15 gün ilan edilir ve rayiç değerin <strong>%10'u nakit teminat</strong> yatıran 3. şahıslar katılır (7 gün içinde satış bedeli vadeli banka hesabına yatırılıp sözleşme imzalanır).`;

    // AŞAMA 9: Kira Yardımı ve Taşınma Yardımı Başvuru Prosedürü (m.16 & Örnek 16), %6 Teminat, 1,5 Kat Muafiyet ve 4 Adımlı Harç İadesi
    AZ_STAGES_DATA[9].title = 'Kira Yardımı (18/48 Ay) & Taşınma Yardımı (2/3/5 Kat) Başvuru Prosedürü, %6 Teminat, 1,5 Kat Muafiyet ve Yapı Ruhsatı';
    AZ_STAGES_DATA[9].prepDocs = `• <strong>Kira ve Taşınma Yardımı Seti:</strong> <span class="yon-ek-chip" onclick="openYonEk('Kira-Tasınma-Prosedur', event)">Kira-Tasınma-Prosedur</span> (Kapsamlı Başvuru Kılavuzu) + <span class="yon-ek-chip" onclick="openYonEk('Ek-3I', event)">Ek-3I</span> (Örnek 16 Kira/Taşınma Yardımı Dilekçesi) + Tarihçeli Yerleşim Yeri Raporu + Kamu Bankası IBAN<br>• <strong>Harç Muafiyeti ve İade Seti:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3J', event)">Ek-3J</span> (Muafiyet ve 5 Yıllık Fazla Harç İadesi Dilekçesi)<br>• <strong>Müteahhit &amp; Ruhsat:</strong> %6 Kesin Teminat (m.13/9 &amp; Geçici m.5) + m.15/4 Ön İnceleme Yazısı + Uygulama Projeleri`;
    AZ_STAGES_DATA[9].applyTo = `🏛️ <strong>e-Devlet / Kentsel Dönüşüm Md. / Yetkili Belediye</strong> (Kira ve Taşınma Yardımı İçin - 1 Yıl İçinde) &amp; <strong>Anlaşmalı Bankalar</strong> (Faiz Destekli Kredi İçin - 3 Yıl İçinde) &amp; <strong>Belediye İmar Md. / Tapu Md. / Vergi Dairesi</strong>`;
    AZ_STAGES_DATA[9].receivedDocs = `📥 <strong>1)</strong> <strong>Malik Kira Yardımı Onayı</strong> (Riskli yapıda <strong>18 Ay</strong>, Alanda <strong>48 Ay</strong>; 1 yıla kadar peşin imkânı) VEYA <strong>Defaten Taşınma/Kira Yardımı Onayı</strong> (Kiracıya <strong>2 Aylık</strong>, İntifa hakkı sahibi ve Kapıcıya <strong>5 Aylık</strong>, 6/A'da <strong>3 Aylık</strong> defaten ödeme),<br>📥 <strong>2)</strong> 1,5 Kat Belediye Harç Muafiyetli <strong>Onaylı Yapı Ruhsatı</strong> ve Malik İmzası Aranmadan Kurulan <strong>Kat İrtifakı Tapuları</strong> (m.15/12).`;
    AZ_STAGES_DATA[9].what = `<strong>💰 Kira Yardımı ve Defaten Taşınma Yardımı Başvuru Prosedürü (<span class="yon-ek-chip" onclick="openYonEk('Kira-Tasınma-Prosedur', event)">Kira-Tasınma-Prosedur</span> — Yön. m.16 &amp; Örnek 16):</strong><br>1) <strong>Başvuru Süresi:</strong> Tahliye veya yıkım tarihinden itibaren <strong>en geç 1 YIL içinde</strong> e-Devlet, Müdürlük veya yetkili Belediyeye başvurulur (Faiz destekli kredi süresi <strong>3 yıldır</strong>; kira yardımı ile kredi faiz desteği <strong>birlikte alınamaz</strong> - m.16/7).<br>2) <strong>Malik Evrakları:</strong> <span class="yon-ek-chip" onclick="openYonEk('Ek-3I', event)">Ek-3I</span> dilekçe, Kimlik, Tapu (hisseli ise hisse oranında ödenir), Riskli yapı kesinleşme ve Tahliye/Yıkım belgesi (Örnek 14 / Yanan ve Yıkılan Yapılar Formu), e-Devlet/Nüfus Md. <strong>"Tarihçeli Yerleşim Yeri ve Diğer Adres Bilgileri Raporu"</strong> ve Kamu Bankası (Ziraat/Halkbank) Vadesiz TL IBAN belgesi.<br>3) <strong>Kiracı (2 Kat) / Sınırlı Ayni Hak Sahibi &amp; Kapıcı (5 Kat) Evrakları:</strong> Tespit/tebligat tarihinde yapıda oturduğunu ve yeni taşındığı adresi gösteren <strong>Tarihçeli Adres Raporu</strong> + adına kayıtlı elektrik/su/doğalgaz faturası (işyeriyse vergi levhası; kapıcıysa SGK dökümü/karar defteri) + Kamu Bankası IBAN belgesi.`;
  }

  // 4. EK_TOKEN_REGEX GENİŞLETMESİ VE A'DAN Z'YE REHBER MODALINI YENİ HARİTAYLA GÜNCELLEME
  function upgradeMasterGuideDOMWithSema26() {
    enrichAll11StagesInAZData();
    const existingModal = document.getElementById('masterGuideModal');
    if (existingModal) {
      existingModal.remove();
    }
  }

  const _origOpenMasterGuide = typeof window.openMasterGuideModal === 'function' ? window.openMasterGuideModal : null;
  window.openMasterGuideModal = function(tabNo) {
    enrichAll11StagesInAZData();
    if (_origOpenMasterGuide) _origOpenMasterGuide(tabNo);

    const tab1 = document.getElementById('azTabContent1');
    if (tab1 && !document.getElementById('azMasterSema26Box')) {
      const box = document.createElement('div');
      box.id = 'azMasterSema26Box';
      box.className = 'visual-diagram-box';
      box.style.cssText = 'background:#ffffff; border:2px solid #059669; border-radius:10px; padding:12px 14px; margin-bottom:16px;';
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span style="font-size:0.74rem; font-weight:800; color:#065f46; background:#d1fae5; padding:3px 9px; border-radius:5px;">${SEMA_26_ASAMA_0_10.badge}</span>
        </div>
        <h3 style="margin:2px 0 6px 0; font-size:0.96rem; color:#0f172a;">${SEMA_26_ASAMA_0_10.title}</h3>
        <p style="margin:0 0 8px 0; font-size:0.8rem; color:#475569;">${SEMA_26_ASAMA_0_10.desc}</p>
        ${SEMA_26_ASAMA_0_10.svgHtml}
      `;
      tab1.insertBefore(box, tab1.firstChild);
    }

    // Yeni eklenen rozetleri tıklanabilir hale getir
    const modal = document.getElementById('masterGuideModal');
    if (modal) {
      modal.querySelectorAll('.yon-ek-chip').forEach(chip => {
        if (!chip.getAttribute('onclick')) {
          const code = chip.textContent.trim();
          chip.setAttribute('onclick', `openYonEk('${code}', event)`);
        }
      });
    }
  };

  // Sağ ikiz ekran hızlı form seçicisine yeni şablonları ekle ve şema sayısını (26) yap
  function updateDropdownsAndSchemaCounter() {
    const quickEkSel = document.getElementById('quickEkSelect');
    if (quickEkSel && !quickEkSel.querySelector('option[value="Kira-Tasınma-Prosedur"]')) {
      const grpExtra = document.createElement('optgroup');
      grpExtra.label = '📌 Muhtarlık Teslim Tutanakları & Kira Yardımı Prosedürü';
      [
        { val: 'Ek-12-Tutanak', txt: 'Ek-12 Tutanak: Toplantı Çağrısı Muhtarlık Teslim Tutanağı' },
        { val: 'Ek-12-Bilgi-Notu', txt: 'ARAAD Bilgilendirme Notu: 19 Paragraf Resmi Toplantı Notu' },
        { val: 'Ek-8-Muhtar-Teslim', txt: 'Ek-8 Teslim Tutanağı: Katılmayanlara Teklif Muhtarlık Tutanağı' },
        { val: 'Kira-Tasınma-Prosedur', txt: 'Kira & Taşınma Yardımı Başvuru Prosedürü ve Evrak Listesi' }
      ].forEach(it => {
        const opt = document.createElement('option');
        opt.value = it.val;
        opt.textContent = it.txt;
        grpExtra.appendChild(opt);
      });
      quickEkSel.insertBefore(grpExtra, quickEkSel.options[1] || null);
    }

    const totalCount = (typeof VISUAL_DIAGRAMS_DB !== 'undefined') ? VISUAL_DIAGRAMS_DB.length : 26;
    document.querySelectorAll('button').forEach(btn => {
      if ((btn.textContent || '').includes('Şemalar (')) btn.innerHTML = `📐 Şemalar (${totalCount})`;
      else if ((btn.textContent || '').includes('Tüm Şemaları Gör (')) btn.innerHTML = `📐 Tüm Şemaları Gör (${totalCount})`;
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    registerMuhtarAndKiraTemplates();
    upgradeMasterGuideDOMWithSema26();
    setTimeout(() => {
      updateDropdownsAndSchemaCounter();
    }, 360);
  });
})();
// 25. İKİZ EKRANLA BİREBİR 2 SATIR SİMETRİK ÜST KOMUTA BARI + AÇILIR/KAPANIR ARAÇ ÇEKMECESİ VE 4x2 ANA MERKEZ GRİDİ
(function initSymmetricTwoRowCommandBar() {

  function injectExecutiveUIStyles() {
    let st = document.getElementById('kdExecutiveUIStyles');
    if (!st) {
      st = document.createElement('style');
      st.id = 'kdExecutiveUIStyles';
      document.head.appendChild(st);
    }
    st.textContent = `
      /* 1. SOL ÜST KOMUTA BARI KAPSAYICISI */
      .top-nav.kd-exec-topnav {
        background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%) !important;
        border: 1.5px solid #334155 !important;
        border-bottom: 3px solid #f59e0b !important;
        border-radius: 0 0 12px 12px !important;
        padding: 8px 12px !important;
        margin-bottom: 14px !important;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.22) !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 7px !important;
      }

      /* SAĞ İKİZ EKRAN BAŞLIĞINI DA SOL ÜST BARLA BİREBİR AYNI 2 SATIR YÜKSEKLİĞİNE HİZALA */
      .split-header {
        background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%) !important;
        border-bottom: 3px solid #f59e0b !important;
        padding: 8px 12px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 7px !important;
      }
      .split-header .split-tabs {
        display: grid !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: 6px !important;
        width: 100% !important;
        padding-bottom: 7px !important;
        border-bottom: 1px solid rgba(148, 163, 184, 0.22) !important;
      }
      .split-header .split-tab-btn {
        height: 33px !important;
        margin: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 0.74rem !important;
        font-weight: 800 !important;
        border-radius: 7px !important;
      }
      .split-header .split-controls {
        display: grid !important;
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: 6px !important;
        width: 100% !important;
      }
      .split-header .split-ctrl-btn {
        height: 31px !important;
        margin: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 0.73rem !important;
        font-weight: 800 !important;
        border-radius: 7px !important;
      }

      /* SOL BAR 1. SATIR: CİLT SEKMELERİ (HER ZAMAN TEK SATIR) */
      .kd-exec-cilt-row {
        display: grid !important;
        grid-template-columns: auto auto repeat(4, minmax(0, 1fr)) auto !important;
        gap: 6px !important;
        width: 100% !important;
        padding-bottom: 7px !important;
        border-bottom: 1px solid rgba(148, 163, 184, 0.22) !important;
        align-items: center !important;
      }
      body.kd-top-collapsed .kd-exec-cilt-row {
        padding-bottom: 0 !important;
        border-bottom: none !important;
      }

      .kd-exec-cilt-btn {
        height: 33px !important;
        padding: 0 9px !important;
        border-radius: 7px !important;
        font-size: 0.74rem !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        gap: 4px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-decoration: none !important;
        cursor: pointer !important;
        transition: all 0.16s ease !important;
        border: 1.5px solid #475569 !important;
        background: rgba(30, 41, 59, 0.95) !important;
        color: #f1f5f9 !important;
        box-sizing: border-box !important;
      }
      .kd-exec-cilt-btn:hover {
        filter: brightness(1.12) !important;
        border-color: #cbd5e1 !important;
      }

      .kd-exec-cilt-btn.fihrist-btn {
        background: #020617 !important;
        color: #fbbf24 !important;
        border-color: #f59e0b !important;
        padding: 0 11px !important;
      }
      .kd-exec-cilt-btn.home-btn {
        border-left: 4px solid #38bdf8 !important;
        padding: 0 11px !important;
      }
      .kd-exec-cilt-btn.c1-btn { border-left: 4px solid #f59e0b !important; }
      .kd-exec-cilt-btn.c2-btn { border-left: 4px solid #10b981 !important; }
      .kd-exec-cilt-btn.c3-btn { border-left: 4px solid #3b82f6 !important; }
      .kd-exec-cilt-btn.c4-btn { border-left: 4px solid #a855f7 !important; }

      .kd-exec-cilt-btn.drawer-toggle-btn {
        background: #334155 !important;
        color: #fde047 !important;
        border-color: #64748b !important;
        padding: 0 9px !important;
        font-size: 0.71rem !important;
      }

      .kd-exec-cilt-btn.active.home-btn { background: linear-gradient(135deg, #0284c7 0%, #1e3a8a 100%) !important; color: #fff !important; border-color: #7dd3fc !important; }
      .kd-exec-cilt-btn.active.c1-btn   { background: linear-gradient(135deg, #d97706 0%, #92400e 100%) !important; color: #fff !important; border-color: #fde68a !important; }
      .kd-exec-cilt-btn.active.c2-btn   { background: linear-gradient(135deg, #059669 0%, #065f46 100%) !important; color: #fff !important; border-color: #6ee7b7 !important; }
      .kd-exec-cilt-btn.active.c3-btn   { background: linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%) !important; color: #fff !important; border-color: #93c5fd !important; }
      .kd-exec-cilt-btn.active.c4-btn   { background: linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%) !important; color: #fff !important; border-color: #ddd6fe !important; }

      /* SOL BAR 2. SATIR: HIZLI ARAÇLAR BARI */
      .kd-exec-actions-row {
        display: grid !important;
        grid-template-columns: repeat(9, minmax(0, 1fr)) !important;
        gap: 5px !important;
        width: 100% !important;
      }
      body.kd-top-collapsed .kd-exec-actions-row,
      body.kd-top-collapsed .kd-exec-extra-drawer {
        display: none !important;
      }

      /* İkiz Ekran açıkken kullanılan "+5 Araç Aç" butonu normal tam ekranda gizlidir */
      .kd-split-more-btn {
        display: none !important;
      }

      /* ========================================================================= */
      /* İKİZ EKRAN (body.split-open) DURUMUNDA KESİN 2 SATIR SİMETRİ MODU          */
      /* ========================================================================= */
      body.split-open .kd-exec-cilt-row {
        grid-template-columns: auto auto repeat(4, minmax(0, 1fr)) auto !important;
        gap: 4px !important;
      }
      body.split-open .kd-exec-cilt-btn {
        padding: 0 6px !important;
        font-size: 0.71rem !important;
      }
      body.split-open .kd-exec-cilt-btn .cilt-long-sub {
        display: none !important;
      }

      /* İkiz Ekranda 2. Satır: 4 Ana Modül + 1 "🔽 +5 Araç" Aç/Kapat Butonu = Tek Satır! */
      body.split-open .kd-exec-actions-row {
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        gap: 5px !important;
      }
      body.split-open .kd-exec-pill.split-extra-item {
        display: none !important;
      }
      body.split-open .kd-split-more-btn {
        display: inline-flex !important;
      }

      /* İkiz Ekranda "🔽 +5 Araç" Tıklandığında Açılan 3. Satır Çekmecesi */
      body.split-open.kd-split-drawer-open .kd-exec-actions-row {
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
      }
      body.split-open.kd-split-drawer-open .kd-exec-pill.split-extra-item {
        display: inline-flex !important;
      }

      .kd-exec-pill {
        height: 31px !important;
        padding: 0 6px !important;
        border-radius: 7px !important;
        font-size: 0.71rem !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        gap: 3px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.22) !important;
        box-sizing: border-box !important;
      }
      .kd-exec-pill:hover {
        filter: brightness(1.1) !important;
      }

      .kd-exec-pill.p-az     { background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%) !important; color: #ffffff !important; border: 1px solid #c4b5fd !important; }
      .kd-exec-pill.p-sema   { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important; color: #0f172a !important; border: 1px solid #fef08a !important; }
      .kd-exec-pill.p-sunum  { background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%) !important; color: #0f172a !important; border: 1px solid #fef9c3 !important; }
      .kd-exec-pill.p-arac   { background: linear-gradient(135deg, #10b981 0%, #047857 100%) !important; color: #ffffff !important; border: 1px solid #6ee7b7 !important; }
      .kd-exec-pill.p-mevz   { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important; color: #ffffff !important; border: 1px solid #93c5fd !important; }
      .kd-exec-pill.p-form   { background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%) !important; color: #ffffff !important; border: 1px solid #5eead4 !important; }
      .kd-exec-pill.p-video  { background: linear-gradient(135deg, #ec4899 0%, #be185d 100%) !important; color: #ffffff !important; border: 1px solid #fbcfe8 !important; }
      .kd-exec-pill.p-not    { background: linear-gradient(135deg, #334155 0%, #0f172a 100%) !important; color: #fbbf24 !important; border: 1px solid #fbbf24 !important; }
      .kd-exec-pill.p-kilavuz{ background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%) !important; color: #ffffff !important; border: 1px solid #7dd3fc !important; }
      .kd-exec-pill.p-more   { background: linear-gradient(135deg, #475569 0%, #1e293b 100%) !important; color: #fde047 !important; border: 1px solid #fbbf24 !important; }

      /* 3. ANA KOMUTA MERKEZİ (HERO BANNER) 4x2 SİMETRİK EŞİT BOYUTLU BUTON GRİDİ */
      .kd-hero-command-grid {
        margin-top: 20px !important;
        padding-top: 18px !important;
        border-top: 1px solid rgba(255, 255, 255, 0.18) !important;
        display: grid !important;
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: 10px !important;
        width: 100% !important;
        align-items: stretch !important;
      }
      body.split-open .kd-hero-command-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }

      .kd-hero-cmd-btn {
        min-height: 64px !important;
        height: 100% !important;
        padding: 10px 11px !important;
        border-radius: 10px !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        gap: 9px !important;
        text-align: left !important;
        transition: all 0.18s ease !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28) !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .kd-hero-cmd-btn:hover {
        transform: translateY(-2px) !important;
        filter: brightness(1.08) !important;
      }
      .kd-hero-cmd-icon {
        font-size: 1.25rem !important;
        line-height: 1 !important;
        flex-shrink: 0 !important;
        width: 32px !important;
        height: 32px !important;
        border-radius: 8px !important;
        background: rgba(255, 255, 255, 0.2) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .kd-hero-cmd-text {
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        min-width: 0 !important;
        flex: 1 !important;
      }
      .kd-hero-cmd-title {
        font-size: 0.8rem !important;
        font-weight: 900 !important;
        line-height: 1.22 !important;
        white-space: normal !important;
      }
      .kd-hero-cmd-sub {
        font-size: 0.69rem !important;
        font-weight: 600 !important;
        line-height: 1.25 !important;
        opacity: 0.94 !important;
        margin-top: 2px !important;
        white-space: normal !important;
      }
    `;
  }

  // İkiz ekranda "+5 Araç Aç / Daralt" çekmece anahtarı
  window.kdToggleSplitToolsDrawer = function() {
    const isOpen = document.body.classList.toggle('kd-split-drawer-open');
    const btn = document.getElementById('kdSplitMoreBtn');
    if (btn) {
      btn.innerHTML = isOpen ? '🔼 Daralt (2 Satır)' : '🔽 +5 Araç Aç';
    }
  };

  // Üst barın 2. satırını tamamen gizleme / açma anahtarı
  window.kdToggleTopActionsRow = function() {
    const isCollapsed = document.body.classList.toggle('kd-top-collapsed');
    const btn = document.getElementById('kdTopRowCollapseBtn');
    if (btn) {
      btn.innerHTML = isCollapsed ? '▾ Araçlar' : '▴ Gizle';
      btn.title = isCollapsed ? 'Hızlı Araçlar Satırını Aç' : 'Hızlı Araçlar Satırını Gizle (Tek Satır Modu)';
    }
  };

  function rebuildTopCommandBarAndHeroGrid() {
    const activeCilt = document.body.getAttribute('data-cilt') || '0';
    const totalSchemas = (typeof VISUAL_DIAGRAMS_DB !== 'undefined') ? VISUAL_DIAGRAMS_DB.length : 26;
    const savedNotesCount = (typeof getSavedNotes === 'function') ? getSavedNotes().length : 0;

    const topNav = document.querySelector('.top-nav');
    if (topNav) {
      topNav.className = 'top-nav kd-exec-topnav';
      topNav.innerHTML = `
        <div class="kd-exec-cilt-row">
          <button type="button" class="kd-exec-cilt-btn fihrist-btn" onclick="toggleSidebar()" title="Sol Fihristi Aç / Kapat (Cmd+B)">☰ Fihrist</button>
          <a href="index.html" class="kd-exec-cilt-btn home-btn ${activeCilt==='0'?'active':''}">🏠 Ana<span class="cilt-long-sub">&nbsp;Merkez</span></a>
          <a href="cilt1.html" class="kd-exec-cilt-btn c1-btn ${activeCilt==='1'?'active':''}">📘 CİLT 1<span class="cilt-long-sub">: İmar &amp; Hesap</span></a>
          <a href="cilt2.html" class="kd-exec-cilt-btn c2-btn ${activeCilt==='2'?'active':''}">📗 CİLT 2<span class="cilt-long-sub">: 6306 &amp; Tevhit</span></a>
          <a href="cilt3.html" class="kd-exec-cilt-btn c3-btn ${activeCilt==='3'?'active':''}">📙 CİLT 3<span class="cilt-long-sub">: Dosya &amp; Rapor</span></a>
          <a href="cilt4.html" class="kd-exec-cilt-btn c4-btn ${activeCilt==='4'?'active':''}">⚖️ CİLT 4<span class="cilt-long-sub">: Mevzuat &amp; Görüş</span></a>
          <button type="button" id="kdTopRowCollapseBtn" class="kd-exec-cilt-btn drawer-toggle-btn" onclick="kdToggleTopActionsRow()" title="Hızlı Araçlar Satırını Gizle / Aç">▴ Gizle</button>
        </div>
        <div class="kd-exec-actions-row top-actions">
          <button type="button" class="kd-exec-pill p-az" onclick="openMasterGuideModal()">🧭 A-Z Rehber</button>
          <button type="button" class="kd-exec-pill p-sema" onclick="openSemaGalleryModal()">📐 Şemalar (${totalSchemas})</button>
          <button type="button" class="kd-exec-pill p-sunum" onclick="openMalikSunumModal()">🎬 Malik Sunum</button>
          <button type="button" class="kd-exec-pill p-video" onclick="openVideoKutuphaneModal()">🎥 Videolar</button>
          <button type="button" id="kdSplitMoreBtn" class="kd-exec-pill p-more kd-split-more-btn" onclick="kdToggleSplitToolsDrawer()">🔽 +5 Araç Aç</button>
          <button type="button" class="kd-exec-pill p-arac split-extra-item" onclick="openSplitTools()">⚡ Araç &amp; Süre</button>
          <button type="button" class="kd-exec-pill p-mevz split-extra-item" onclick="openSplitLaw('yon-m15-8')">⚖️ İkiz Mevzuat</button>
          <button type="button" class="kd-exec-pill p-form split-extra-item" onclick="openYonEk('Ek-12')">📋 Ek Formlar</button>
          <button type="button" class="kd-exec-pill p-not split-extra-item" onclick="openSplitNotes()">📝 Notlar (<span id="noteCountBadge">${savedNotesCount}</span>)</button>
          <button type="button" class="kd-exec-pill p-kilavuz split-extra-item" onclick="openKilavuzModal()">❓ Kılavuz</button>
        </div>
      `;
    }

    if (activeCilt === '0') {
      const heroCard = document.querySelector('.container > .section-card:first-child');
      if (heroCard) {
        const existingKBtn = document.getElementById('heroTopKilavuzBtn');
        if (existingKBtn) {
          existingKBtn.innerHTML = '💡 Sistem Kullanım Kılavuzu';
          existingKBtn.style.cssText = 'background:linear-gradient(135deg,#0284c7 0%,#1e3a8a 100%); color:#ffffff; border:1.5px solid #7dd3fc; padding:5px 14px; border-radius:99px; font-size:0.75rem; font-weight:800; cursor:pointer; box-shadow:0 3px 10px rgba(2,132,199,0.35);';
        } else {
          const badgeEl = heroCard.querySelector('.section-badge');
          if (badgeEl) {
            const badgeRow = document.createElement('div');
            badgeRow.style.cssText = 'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;';
            badgeEl.parentNode.insertBefore(badgeRow, badgeEl);
            badgeRow.appendChild(badgeEl);
            badgeEl.style.marginBottom = '0';

            const kBtn = document.createElement('button');
            kBtn.id = 'heroTopKilavuzBtn';
            kBtn.type = 'button';
            kBtn.onclick = () => openKilavuzModal();
            kBtn.style.cssText = 'background:linear-gradient(135deg,#0284c7 0%,#1e3a8a 100%); color:#ffffff; border:1.5px solid #7dd3fc; padding:5px 14px; border-radius:99px; font-size:0.75rem; font-weight:800; cursor:pointer; box-shadow:0 3px 10px rgba(2,132,199,0.35);';
            kBtn.innerHTML = '💡 Sistem Kullanım Kılavuzu';
            badgeRow.appendChild(kBtn);
          }
        }

        const gridBox = heroCard.querySelector('.kd-hero-command-grid') || heroCard.querySelector('div[style*="border-top"]') || heroCard.lastElementChild;
        if (gridBox) {
          gridBox.className = 'kd-hero-command-grid';
          gridBox.removeAttribute('style');
          gridBox.innerHTML = `
            <button type="button" class="kd-hero-cmd-btn" onclick="openMasterGuideModal()" style="background:linear-gradient(135deg,#f59e0b 0%,#b45309 100%); color:#ffffff; border:1.5px solid #fde68a;">
              <div class="kd-hero-cmd-icon">🧭</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">1. A'dan Z'ye Rehber</span>
                <span class="kd-hero-cmd-sub">Aşama 0–10 &amp; Plan Tadilatı</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openSemaGalleryModal()" style="background:linear-gradient(135deg,#0284c7 0%,#1e3a8a 100%); color:#ffffff; border:1.5px solid #7dd3fc;">
              <div class="kd-hero-cmd-icon">📐</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">2. Şema Galerisi (${totalSchemas})</span>
                <span class="kd-hero-cmd-sub">Tam Ekran İmar &amp; Kat Planı</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openMalikSunumModal()" style="background:linear-gradient(135deg,#eab308 0%,#a16207 100%); color:#0f172a; border:1.5px solid #fef9c3;">
              <div class="kd-hero-cmd-icon" style="background:rgba(15,23,42,0.18);">🎬</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">3. Malik Sunum Modu</span>
                <span class="kd-hero-cmd-sub" style="color:#1e293b;">TAKS, Kat &amp; Emsal Simülatörü</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openSplitTools()" style="background:linear-gradient(135deg,#10b981 0%,#065f46 100%); color:#ffffff; border:1.5px solid #6ee7b7;">
              <div class="kd-hero-cmd-icon">⚡</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">4. Hesap &amp; Süre Motoru</span>
                <span class="kd-hero-cmd-sub">Takvim, Paylaşım &amp; 10 Oylama</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openSplitLaw('yon-m15-8')" style="background:linear-gradient(135deg,#7c3aed 0%,#4c1d95 100%); color:#ffffff; border:1.5px solid #ddd6fe;">
              <div class="kd-hero-cmd-icon">⚖️</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">5. İkiz Ekran Mevzuat</span>
                <span class="kd-hero-cmd-sub">6306, İmar Yön. &amp; 34 Görüş</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openYonEk('Ek-12')" style="background:linear-gradient(135deg,#2563eb 0%,#1e40af 100%); color:#ffffff; border:1.5px solid #93c5fd;">
              <div class="kd-hero-cmd-icon">📋</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">6. Resmi Form &amp; Tutanak</span>
                <span class="kd-hero-cmd-sub">Ek-1..13, Muhtar &amp; Kira Seti</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openVideoKutuphaneModal()" style="background:linear-gradient(135deg,#db2777 0%,#831843 100%); color:#ffffff; border:1.5px solid #fbcfe8;">
              <div class="kd-hero-cmd-icon">🎥</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">7. Video Sunum Oynatıcı</span>
                <span class="kd-hero-cmd-sub">Boyut Sınırsız Eğitim Videoları</span>
              </div>
            </button>

            <button type="button" class="kd-hero-cmd-btn" onclick="openSplitNotes()" style="background:linear-gradient(135deg,#334155 0%,#0f172a 100%); color:#fbbf24; border:1.5px solid #fbbf24;">
              <div class="kd-hero-cmd-icon">📝</div>
              <div class="kd-hero-cmd-text">
                <span class="kd-hero-cmd-title">8. Saha Notlarım (${savedNotesCount})</span>
                <span class="kd-hero-cmd-sub" style="color:#e2e8f0;">Kayıtlı Notlar, .TXT &amp; Yazıcı</span>
              </div>
            </button>
          `;
        }
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectExecutiveUIStyles();
    setTimeout(rebuildTopCommandBarAndHeroGrid, 420);
  });
})();
// 26. BİRLEŞİK SÖZLÜK (100 TERİM), AKILLI TÜRKÇE/FUZZY ARAMA VE TÜM EKRANLARDA (HIZLI MADDE SEÇ / İKİZ EKRAN DAHİL) ALTI ÇİZGİLİ BALONCUK MOTORU
(function initUnifiedGlossaryAndSplitScreenUnderlineEngine() {

  // 1. TAM SÖZLÜK VERİTABANI (PDF'TEKİ TÜM TERİMLER + CİLT 1-4 VE MADDE METİNLERİNDEKİ TÜM ÇEKİMLİ KALIPLAR)
  const KD_GLOSSARY_DB = [
    // --- BÖLÜM 1: TAPU SİCİL İŞLEMLERİ VE MÜLKİYET KAVRAMLARI ---
    {
      id: 'tescil',
      term: 'Tescil',
      cat: 'Tapu & Mülkiyet',
      patterns: ['tescil', 'tescili', 'tesciline', 'tescilinde', 'tescilini'],
      def: 'Bir ayni hakkın (mülkiyet, ipotek, irtifak hakkı vb.) hukuken kazanılması ve kurulması için tapu kütüğüne kaydedilmesi işlemidir.'
    },
    {
      id: 'terkin',
      term: 'Terkin',
      cat: 'Tapu & Mülkiyet',
      patterns: ['terkin', 'terkini', 'terkinine', 'terkininden'],
      def: 'Tapu kütüğünde kayıtlı bulunan bir hakkın, şerhin veya beyanın silinerek hukuki varlığının sona erdirilmesidir. Örneğin; riskli yapının yıktırılmasından sonra arsa haline gelmiş taşınmazın tapu kütüğündeki "riskli yapı" şerhinin ilgililerin talebi veya idarenin bildirimi ile kayıttan düşürülmesi (6306 Yön. m.8/9) bir terkin işlemidir.'
    },
    {
      id: 'ferag',
      term: 'Ferağ (Ferağ Beyanı)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['ferağ beyanı', 'ferağ takrirlerini', 'ferağ', 'ferağı', 'ferağa'],
      def: 'Taşınmaz malikinin, mülkiyet hakkını devretmek veya üzerinde bir hak tesis etmek amacıyla Tapu Müdürlüğü (ya da kanunen yetkili kılınan Kentsel Dönüşüm Başkanlığı gibi idareler - Ek-5 Tutanağı) huzurunda verdiği resmi devir iradesi ve imzasıdır.'
    },
    {
      id: 'resen-tescil',
      term: "Re'sen Tescil / Terkin",
      cat: 'Tapu & Mülkiyet',
      patterns: ['resen tescil', "re'sen tescil", 'resen terkin', 'resen ifraz', 'resen'],
      def: 'Maliklerin tapuya gidip talepte bulunmasına gerek kalmaksızın; doğrudan kanun hükmü, kesinleşmiş mahkeme kararı veya yetkili idarenin (Kentsel Dönüşüm Başkanlığı, Belediye, İcra Müdürlüğü) resmi yazısı üzerine Tapu Müdürlüğünce kendiliğinden yapılan kayıt veya silme işlemidir.'
    },
    {
      id: 'cins-tashihi',
      term: 'Cins Tashihi (Cins Değişikliği)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['cins tashihi', 'cins değişikliği', 'cins değişikliğine'],
      def: 'Taşınmazın tapu kütüğünde kayıtlı niteliğinin değiştirilmesidir. Üzerindeki bina yıkılan taşınmazın "kargir apartman" vasfından "arsa" vasfına döndürülmesi veya inşaat bitip iskân alındığında "arsa" vasfının "bina"ya çevrilmesi cins tashihidir.'
    },
    {
      id: 'ifraz',
      term: 'İfraz (Ayırma)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['ifraz', 'ifrazı', 'ifrazında', 'ifrazla', 'ifrazına', 'ifraz포'],
      def: 'Tek bir parselin imar planına uygun olarak birden fazla parsele bölünmesidir. Bir parselde yalnız bazı yapılar riskli ise riskli yapıların bulunduğu alanın risksiz yapılardan ayrılması için resen ifraz yapılabilir (6306 Yön. m.15/7-ç).'
    },
    {
      id: 'tevhit',
      term: 'Tevhit (Birleştirme)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['tevhit', 'tevhidi', 'tevhidinde', 'tevhide', 'tevhitten', 'birleştirilmesi'],
      def: 'Bitişik birden fazla parselin imar uygulaması veya maliklerin talebiyle tek bir parsel haline getirilmesidir. Üzerindeki yapıların tamamı riskli olan parsellerde her parselde ayrı ayrı >%50 salt çoğunlukla tevhit kararı alınabilir (6306 Yön. m.15/8).'
    },
    {
      id: 'trampa',
      term: 'Trampa (Takas)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['trampa', 'trampaya'],
      def: 'Bir taşınmazın, bedel olarak para ödenmeksizin başka bir mal veya taşınmazla birebir takas (değiş-tokuş) edilmesidir. Kentsel dönüşüm uygulamalarında hak sahiplerine mevcut arsaları karşılığında başka projeden konut verilmesi trampa hükmündedir (6306 Yön. m.13/7).'
    },
    {
      id: 'intikal',
      term: 'İntikal ve Veraset İlamı',
      cat: 'Tapu & Mülkiyet',
      patterns: ['intikal', 'intikali', 'veraset ilamı', 'veraset ilamları', 'mirasçılık belgesi'],
      def: 'Vefat eden kişinin (murisin) tapuda kayıtlı taşınmazlarının, noter veya sulh hukuk mahkemesinden alınan veraset ilamına (mirasçılık belgesine) dayanılarak mirasçıları adına tescil edilmesidir.'
    },
    {
      id: 'elbirligi-mulkiyet',
      term: 'Elbirliği (İştirak Halinde) Mülkiyet',
      cat: 'Tapu & Mülkiyet',
      patterns: ['elbirliği mülkiyet', 'elbirliği mülkiyeti', 'elbirliği', 'iştirak halinde mülkiyet'],
      def: 'Genellikle miras yoluyla oluşan, ortakların taşınmaz üzerinde belirlenmiş matematiksel pay oranlarının bulunmadığı ve satış, kira, inşaat sözleşmesi gibi işlemlerde tüm ortakların oybirliği ile hareket etmesinin zorunlu olduğu mülkiyet türüdür.'
    },
    {
      id: 'payli-mulkiyet',
      term: 'Paylı (Müşterek) Mülkiyet ve Paydaş (Hissedar)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['paylı mülkiyet', 'paylı mülkiyette', 'müşterek mülkiyet', 'paydaşların', 'paydaşlara', 'paydaş', 'hissedarların', 'hissedar'],
      def: 'Birden fazla kişinin (paydaşın/hissedarın) bir taşınmaza belirli matematiksel hisselerle (örneğin 1/4, 20/100) sahip olduğu mülkiyet türüdür. 6306 sayılı Kanun uygulamalarında kararlar kişi sayısına göre değil, paydaşların tapudaki hisse/arsa payı oranına göre (>%50 salt çoğunlukla) alınır.'
    },
    {
      id: 'ihdas',
      term: 'İhdas',
      cat: 'Tapu & Mülkiyet',
      patterns: ['ihdas', 'ihdası'],
      def: 'İmar planı uygulaması sonucunda kapanan yol, meydan veya yeşil alan gibi kamuya ait yerlerin imar parseli haline getirilerek tapu kütüğüne tescil edilmesi işlemidir.'
    },
    {
      id: 'yola-terk',
      term: 'Terk (Yola / Yeşil Alana Terk)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['yola terk', 'bedelsiz terk', 'terk işlemi', 'terk edilmesi', 'terke', 'terk'],
      def: 'Kadastro parselinin uygulama imar planında yol, park veya yeşil alan gibi kamu hizmetlerine ayrılan kısımlarının tapu kütüğünden düşülerek kamuya bırakılması işlemidir. TAKS ve KAKS her zaman terk sonrası kalan Net İmar Parseli üzerinden hesaplanır.'
    },
    {
      id: 'suyulandirma',
      term: 'Şuyulandırma (İmar Kanunu 18. Madde)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['şuyulandırma', 'şuyulandırılması', '18. madde uygulaması'],
      def: 'Belediye veya valiliklerce imar sınırları içindeki binalı veya binasız arsa ve arazilerin maliklerin rızası aranmaksızın birbirleriyle, yol fazlalarıyla veya kamu yerleriyle birleştirilip imar planına uygun yeni parsellere ayrılması ve DOP kesintisi sonrası hak sahiplerine dağıtılması işlemidir.'
    },
    {
      id: 'oybirligi',
      term: 'Oybirliği (%100 Tam Muvafakat)',
      cat: 'Tapu & Mülkiyet',
      patterns: ['oybirliği', 'oy birliği', 'tam muvafakat'],
      def: 'Taşınmazdaki tüm maliklerin (%100 hissenin tamamının) aynı yönde karar almasıdır. 6306 Yön. m.15/8 uyarınca iki riskli yapı parselinin tevhidinde her parselde >%50 salt çoğunluk yeterli iken, aradaki veya bitişikteki yapılaşmamış BOŞ parselin tevhide dahil edilebilmesi için boş parseldeki bütün maliklerin oybirliği (%100) ile karar alması gerekir.'
    },

    // --- BÖLÜM 2: TAPUDAKİ KISITLAMALAR, ŞERHLER VE HAKLAR (TAKYİDATLAR) ---
    {
      id: 'takyidat',
      term: 'Takyidat',
      cat: 'Takyidatlar & Haklar',
      patterns: ['takyidat', 'takyidatlar', 'takyidatı', 'takyidatları'],
      def: 'Bir taşınmazın mülkiyet hakkını kısıtlayan tüm şerh, beyan, ipotek, haciz, ihtiyati tedbir ve irtifak haklarının genel adıdır.'
    },
    {
      id: 'serh',
      term: 'Şerh',
      cat: 'Takyidatlar & Haklar',
      patterns: ['şerh', 'şerhi', 'şerhler', 'şerhin', 'şerhlerin'],
      def: 'Sözleşmeden doğan kişisel hakların (kat karşılığı inşaat, satış vaadi, kira, önalım) üçüncü kişilere karşı da ileri sürülebilmesi veya malikin tasarruf yetkisinin kısıtlanması (ihtiyati tedbir, aile konutu, kamu haczi) amacıyla tapu kütüğüne işlenen kayıttır.'
    },
    {
      id: 'beyanlar-hanesi',
      term: 'Beyanlar Hanesi',
      cat: 'Takyidatlar & Haklar',
      patterns: ['beyanlar hanesi', 'beyanlar hanesinde', 'beyanlar hanesine'],
      def: 'Taşınmazla ilgili özel hukuki veya fiili durumları alıcılara ve ilgililere aleniyet sağlamak üzere bildiren bölümdür. "Riskli Yapı", "6306 sayılı Kanun kapsamındadır (m.8/9)", "Yönetim Planı" veya "Muhdesat" kayıtları bu hanede yer alır.'
    },
    {
      id: 'muhdesat',
      term: 'Muhdesat Kaydı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['muhdesat kaydı', 'muhdesat', 'muhdesatın', 'muhdesatları'],
      def: 'Bir arsa veya arazi üzerinde bulunan kalıcı yapıların (bina, ev, depo) ya da dikili bitkilerin (meyve ağaçları, zeytinlik), arsa sahiplerinin tamamına değil; hissedarlardan sadece birine veya üçüncü bir kişiye ait olduğunu göstermek üzere tapunun beyanlar hanesine işlenen kayıttır.'
    },
    {
      id: 'ipotek',
      term: 'İpotek',
      cat: 'Takyidatlar & Haklar',
      patterns: ['ipotek', 'ipoteği', 'ipoteğin'],
      def: 'Mevcut veya ileride doğacak bir borcun teminatı olarak taşınmaz üzerine konulan rehin kaydıdır. 6306 kapsamında satılan pay üzerindeki ipotekler satış sonrasında satış bedeli üzerinde devam eder ve tapudan resen terkin edilir (m.15/A-5).'
    },
    {
      id: 'ipotek-fekki',
      term: 'İpotek Fekki (Fek)',
      cat: 'Takyidatlar & Haklar',
      patterns: ['ipotek fekki', 'ipoteğin fekki', 'fek takrirleri', 'fek edilir'],
      def: 'Borç ödendiğinde veya sözleşmedeki teminat/inşaat aşaması şartı gerçekleştiğinde alacaklının (veya arsa sahibinin) onayıyla ipoteğin tapu kütüğünden silinmesi (kaldırılması) işlemidir.'
    },
    {
      id: 'kanuni-ipotek',
      term: 'Kanuni İpotek (7410 s.K. / 6306 m.6)',
      cat: 'Takyidatlar & Haklar',
      patterns: ['kanuni ipotek', 'kanuni ipoteği'],
      def: '6306 sayılı Kanun kapsamında yapılan açık artırma pay satışının mahkemece (eksik bedel gerekçesi hariç) iptal edilmesi halinde; payın eski maliki adına resen tescil edilmesiyle eşzamanlı olarak, alıcının ödediği satış bedelinin iadesi sağlanıncaya kadar satış bedeli tutarında alıcı lehine tapuya resen tescil edilen yasal güvence ipoteğidir.'
    },
    {
      id: 'intifa-hakki',
      term: 'İntifa Hakkı (Kullanım ve Yararlanma Hakkı)',
      cat: 'Takyidatlar & Haklar',
      patterns: ['intifa hakkı', 'intifa hakkının', 'intifa', 'sınırlı ayni hak'],
      def: 'Hak sahibine o taşınmazı ömür boyu veya belirli bir süre kullanma, kiraya verme ve semerelerinden yararlanma yetkisi veren sınırlı ayni haktır. 6306 kira yardımında sınırlı ayni hak sahibi olarak ikamet edenlere aylık kira bedelinin 5 katı kadar defaten yardım ödenir (Yön. m.16/3).'
    },
    {
      id: 'ciplak-mulkiyet',
      term: 'Çıplak (Kuru) Mülkiyet',
      cat: 'Takyidatlar & Haklar',
      patterns: ['çıplak mülkiyet', 'kuru mülkiyet'],
      def: 'İntifa (kullanım ve yararlanma) hakkı başkasına verilmiş olan taşınmazın sadece kuru tapu sahipliğidir; intifa hakkı sona erdiğinde (veya intifa sahibi vefat ettiğinde) kendiliğinden tam mülkiyete dönüşür.'
    },
    {
      id: 'sukna-hakki',
      term: 'Sükna (Oturma) Hakkı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['sükna hakkı', 'sükna', 'oturma hakkı', 'oturma hakkının'],
      def: 'Bir binadan veya daireden yalnızca "konut olarak oturma" amacıyla yararlanma hakkıdır (TMK). İntifa hakkından farklı olarak başkasına devredilemez, mirasçılara geçmez ve kiraya verilemez. 6306 Yön. m.13/13 uyarınca borçlanma bedelini ödeyemeyen dar gelirli hak sahibine ve eşine tanınır.'
    },
    {
      id: 'ust-hakki',
      term: 'Üst (İnşaat) Hakkı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['üst hakkı', 'inşaat hakkı'],
      def: 'Başkasına ait bir arsanın altında veya üstünde belirli bir süre (örneğin 30 veya 49 yıl) yapı yapma ve bu yapının maliki olma yetkisi veren, bağımsız ve sürekli nitelikte kurulduğunda tapuda ayrı bir sayfaya kaydedilip alınıp satılabilen irtifak hakkıdır.'
    },
    {
      id: 'sufa-hakki',
      term: 'Şufa (Önalım) Hakkı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['şufa hakkı', 'şufa', 'önalım hakkı', 'ön alım hakkı'],
      def: 'Paylı mülkiyette bir hissedarın payını üçüncü bir kişiye satması halinde, diğer hissedarlara o payı aynı bedel ve şartlar üzerinden öncelikle satın alma yetkisi veren yasal (TMK m.732-734) veya sözleşmesel haktır. 6306 Yön. m.13/12 uyarınca uygulama alanlarında Başkanlığın da ön alım hakkı vardır.'
    },
    {
      id: 'vefa-hakki',
      term: 'Vefa (Geri Alım) Hakkı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['vefa hakkı', 'geri alım hakkı'],
      def: 'Taşınmazını satan kişinin, sözleşmede kararlaştırılan bedelle taşınmazı tek taraflı irade beyanıyla geri satın alma hakkıdır (Tapuya şerh edildiğinde üçüncü kişilere karşı en fazla 10 yıl ileri sürülebilir).'
    },
    {
      id: 'istira-hakki',
      term: 'İştira (Alım) Hakkı',
      cat: 'Takyidatlar & Haklar',
      patterns: ['iştira hakkı', 'alım hakkı'],
      def: 'Bir kişiye taşınmazı belirli bir süre içinde tek taraflı irade beyanıyla satın alma yetkisi tanıyan ve tapuya şerh edilebilen (şerh etkisi en fazla 10 yıl olan) kişisel haktır.'
    },

    // --- BÖLÜM 3: İMAR, İNŞAAT VE KENTSEL DÖNÜŞÜM TERİMLERİ ---
    {
      id: 'riskli-yapi',
      term: 'Riskli Yapı (6306 Sayılı Kanun)',
      cat: 'İmar & 6306',
      patterns: ['riskli yapı', 'riskli yapılar', 'riskli yapıların', 'riskli yapının', 'riskli yapılarda'],
      def: 'Riskli alan içinde veya dışında olup ekonomik ömrünü tamamlamış olan ya da yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere (Ek-2 RYTEİE esaslarına) dayanılarak lisanslı kuruluşlarca tespit edilen yapıdır. Tespiti için tek bir malikin başvurusu yeterlidir; ruhsatsız binalar da riskli yapı tespitine konu olabilir (inşaat halindeki ikamet edilmeyen veya metruk yapılar hariç - Yön. m.7/1).'
    },
    {
      id: 'kat-irtifaki',
      term: 'Kat İrtifakı',
      cat: 'İmar & 6306',
      patterns: ['kat irtifakı', 'kat irtifakının', 'kat irtifakını', 'kat irtifakında', 'kat irtifakına', 'kat irtifaklı'],
      def: 'Arsa üzerinde yapılmakta veya ileride yapılacak olan bir inşaatın, onaylı mimari projesine göre bağımsız bölümlerinin (daire, dükkan) ve bunlara düşen arsa paylarının henüz inşaat aşamasındayken tapu kütüğüne kaydedilmesidir. 6306 Yön. m.15/12 uyarınca kat karşılığı sözleşmeye dayalı yeni yapıda kat irtifakı kurulurken mimari proje ve yönetim planında malik imzası aranmaz!'
    },
    {
      id: 'kat-mulkiyeti',
      term: 'Kat Mülkiyeti',
      cat: 'İmar & 6306',
      patterns: ['kat mülkiyeti', 'kat mülkiyetinin', 'kat mülkiyetine', 'kat mülkiyetinde', 'kat mülkiyetini', 'kat mülkiyetli'],
      def: 'İnşaat tamamlanıp belediyeden Yapı Kullanma İzin Belgesi (İskân) alındıktan sonra, bağımsız bölümlerin (daire, işyeri) kat irtifakından tam ve bağımsız mülkiyete geçirilmiş nihai tapu aşamasıdır (634 sayılı Kat Mülkiyeti Kanunu).'
    },
    {
      id: 'iskan-belgesi',
      term: 'İskân (Yapı Kullanma İzin Belgesi)',
      cat: 'İmar & 6306',
      patterns: ['yapı kullanma izin belgesi', 'yapı kullanma izni', 'kısmi iskân', 'iskân', 'iskan', 'iskânı', 'iskanı', 'iskânda', 'iskânlı', 'iskanlı'],
      def: 'İnşaatı tamamlanan binanın ruhsat ve onaylı projelerine uygun yapıldığını gösteren belediye onay belgesidir. Arsa Sahiplerinin 3 İskân Kalkanı: 1) 5 yıllık ruhsat süresi içinde uygun bitmiş yapıya yeniden ruhsat alınmadan iskân verilir (PAİY m.54/7), 2) Müteahhit haksız yere imzadan kaçınırsa imzası olmadan iskân verilir (PAİY m.64/12), 3) Müteahhidin SGK/vergi borcu varsa müteahhit daireleri hariç tutularak arsa sahiplerinin dairelerine kısmi iskân verilir (İmar K. m.28/10)!'
    },
    {
      id: 'bagimsiz-bolum',
      term: 'Bağımsız Bölüm',
      cat: 'İmar & 6306',
      patterns: ['bağımsız bölüm', 'bağımsız bölümler', 'bağımsız bölümlerin', 'bağımsız birimlerin'],
      def: 'Ana gayrimenkulün ayrı ve başlı başına kullanılmaya elverişli olup, 634 sayılı Kat Mülkiyeti Kanunu hükümlerine göre bağımsız mülkiyete konu olan bölümleridir (konut, daire, büro, dükkân, mağaza, depo vb.).'
    },
    {
      id: 'arsa-payi',
      term: 'Arsa Payı',
      cat: 'İmar & 6306',
      patterns: ['arsa payı', 'arsa payları', 'arsa payının', 'arsa payına', 'arsa paylarını'],
      def: 'Kat irtifakı veya kat mülkiyeti kurulurken, bağımsız bölümlerin konum, cephe, kat ve büyüklüklerine göre hesaplanan değerleriyle orantılı olarak her bir bağımsız bölüme tahsis edilen ortak arsa hissesidir. Kentsel dönüşümde söz hakkı (>%50 salt çoğunluk) ve yeni paylaşım doğrudan arsa payına göre belirlenir.'
    },
    {
      id: 'salt-cogunluk',
      term: 'Salt Çoğunluk (%50+1)',
      cat: 'İmar & 6306',
      patterns: ['salt çoğunluk', 'salt çoğunluğu', 'salt çoğunlukla', 'salt çoğunluğun'],
      def: '09.11.2023 tarihli (7471 sayılı) 6306 sayılı Kanun değişikliği uyarınca; riskli yapılarda binanın yıktırılarak yeniden yaptırılması, müteahhit seçimi, tevhit ve kat karşılığı inşaat sözleşmesi şartlarının belirlenmesi için gereken arsa payı çoğunluğudur. Toplam parsel payının (100/100) yarısından fazlasıdır (>%50); tam %50 yeterli değildir.'
    },
    {
      id: 'acik-artirma-rayic',
      term: 'Açık Artırma Usulü Pay Satışı (m.15/A) ve Rayiç Değer',
      cat: 'İmar & 6306',
      patterns: ['açık artırma', 'rayiç değer', 'rayiç değerden', 'rayiç bedel'],
      def: '6306 kapsamında >%50 salt çoğunlukla alınan karara ve anlaşma teklifine 15 günlük sürede katılmayan maliklerin arsa paylarının, SPK lisanslı değerleme raporu da gözetilerek Bedel Tespiti Komisyonunca belirlenen rayiç değerden az olmamak üzere ilk satışta (Ek-9) anlaşan paydaşlara, alınmazsa sonraki satışlarda (Ek-13 ile %10 nakit teminat yatıran) 3. şahıslara ihale yoluyla satılmasıdır.'
    },
    {
      id: 'dbybhy',
      term: 'DBYBHY (1998 / 2007 Deprem Yönetmeliği)',
      cat: 'İmar & 6306',
      patterns: ['dbybhy'],
      def: '1998 ve 2007 yıllarında yürürlüğe giren "Deprem Bölgelerinde Yapılacak Binalar Hakkında Yönetmelik" kısaltmasıdır. 2019 öncesi binaların deprem performans ve ekspertiz incelemelerinde referans alınır.'
    },
    {
      id: 'tbdy-2018',
      term: 'TBDY-2018 (Türkiye Bina Deprem Yönetmeliği)',
      cat: 'İmar & 6306',
      patterns: ['tbdy-2018', 'tbdy 2018', 'tbdy'],
      def: '1 Ocak 2019\'da DBYBHY\'nin yerini alan yürürlükteki "Türkiye Bina Deprem Yönetmeliği"dir. Özellikle Bölüm 15 hükümleri, mevcut binaların kapsamlı deprem performans değerlendirmesi ve güçlendirme projelerinde uygulanır.'
    },
    {
      id: 'fenni-mesul',
      term: 'Fenni Mesul (TUS - Teknik Uygulama Sorumlusu)',
      cat: 'İmar & 6306',
      patterns: ['statik fenni mesul', 'fenni mesul', 'fenni mesulün', 'teknik uygulama sorumlusu', 'tus'],
      def: 'Bir yapının inşa edilmesi veya yıkılması sürecinde, yapılan işlemlerin kanuna, imar planına, ruhsata, onaylı projelere ve teknik standartlara uygunluğunu ilgili belediye/idare adına denetleyen yetkili mimar veya mühendistir. Bina yüksekliği >21,50 m olan riskli yapı yıkımlarında yıkım sorumlusu olarak statik fenni mesul belirlenmesi zorunludur (6306 Yön. m.8/3-b).'
    },
    {
      id: 'riskli-alan',
      term: 'Riskli Alan',
      cat: 'İmar & 6306',
      patterns: ['riskli alan', 'riskli alanlar', 'riskli alanda'],
      def: 'Zemin yapısı veya üzerindeki yapılaşma (üzerindeki toplam yapı sayısının en az %65\'inin imar mevzuatına aykırı olması - Ek-4) sebebiyle can ve mal kaybına yol açma riski taşıyan ve Cumhurbaşkanı kararıyla belirlenen alandır (6306 Yön. m.5).'
    },
    {
      id: 'rezerv-yapi-alani',
      term: 'Rezerv Yapı Alanı',
      cat: 'İmar & 6306',
      patterns: ['rezerv yapı alanı', 'rezerv yapı alanları', 'rezerv alan'],
      def: '6306 sayılı Kanun uyarınca gerçekleştirilecek uygulamalarda kullanılmak üzere Kentsel Dönüşüm Başkanlığının teklifi üzerine Bakanlıkça belirlenen alanlardır. Gerçek veya özel hukuk tüzel kişilerinin talebinde yapılaşmaya esas arsa m²\'sinin %30\'unun mülkiyetinin Başkanlığa devrine muvafakat edilmesi (veya değerinin verilmesi) şarttır (Yön. m.4/3).'
    },
    {
      id: 'dop',
      term: 'DOP (Düzenleme Ortaklık Payı)',
      cat: 'İmar & 6306',
      patterns: ['düzenleme ortaklık payı', 'dop kesintisi', 'dop'],
      def: '3194 sayılı İmar Kanunu\'nun 18. maddesi (şuyulandırma) uyarınca, imar uygulaması gören arsalardan yol, park, meydan, okul, yeşil alan gibi kamu hizmetleri için maliklerden bedelsiz olarak kesilen (en fazla %45 oranındaki) paydır.'
    },
    {
      id: 'dap',
      term: 'DAP (Değer Artış Payı - İmar Kanunu Ek Madde 8)',
      cat: 'İmar & 6306',
      patterns: ['değer artış payı', 'dap muafiyeti', 'dap'],
      def: 'Parsel veya ada bazında maliklerin tamamının (%100) talebiyle yapılan uygulama imar planı değişiklikleri sonucunda taşınmazda oluşan değer artışının kamuya ödenen %90\'lık payıdır. Riskli yapı şerhi işlenmeden önce yapılan plan tadilatlarında ilk %20\'ye kadar olan emsal artışları DAP\'tan muaftır!'
    },
    {
      id: 'ek5-tutanagi',
      term: 'EK-5 Satın Alma / Trampa Tutanağı',
      cat: 'İmar & 6306',
      patterns: ['ek-5 tutanağı', 'ek-5', 'satın alma tutanağı'],
      def: '6306 sayılı Kanun (m.6/5-b) ve Uygulama Yönetmeliği (m.13/7) uyarınca; kentsel dönüşüm kapsamındaki taşınmazın Kentsel Dönüşüm Başkanlığınca anlaşma yoluyla satın alınması veya trampa edilmesi halinde imzalanan tutanaktır. Tapuda ferağ beyanı ve resen tescilin hukuki sebebi sayılır.'
    },
    {
      id: 'taks',
      term: 'TAKS (Taban Alanı Kat Sayısı)',
      cat: 'İmar & 6306',
      patterns: ['taks', 'taban alanı kat sayısı', 'taban alanı'],
      def: 'Binanın zemin üzerinde oturduğu taban alanının net imar parseli alanına oranıdır (Azami Taban Alanı = Net İmar Parseli × TAKS). Planda açık TAKS bulunmayan ayrık/blok nizam parsellerde TAKS %40\'ı aşamaz; çekme mesafelerinin oluşturduğu yapı zarfı daha küçükse küçük olan zarf uygulanır.'
    },
    {
      id: 'kaks-emsal',
      term: 'KAKS (Katlar Alanı Kat Sayısı) / Emsal',
      cat: 'İmar & 6306',
      patterns: ['kaks', 'emsale esas alan', 'katlar alanı', 'emsal'],
      def: 'Yapının bütün katlarındaki emsale dahil alanlar toplamının net imar parseli alanına oranıdır (Emsale Esas Alan = Net İmar Parseli × KAKS). Planlı Alanlar İmar Yönetmeliği m.22 kapsamındaki emsal harici alanlar toplamı emsalin %30\'unu aşamaz.'
    },
    {
      id: 'yapi-zarfi',
      term: 'Yapı Yaklaşma Sınırı (Çekme Mesafesi) ve Yapı Zarfı',
      cat: 'İmar & 6306',
      patterns: ['yapı zarfı', 'yapı yaklaşma sınırı', 'çekme mesafesi', 'çekme mesafeleri'],
      def: 'Yapı Yaklaşma Sınırı: Binanın yoldan (ön bahçe) ve komşu parsellerden (yan ve arka bahçe) çekilmesi gereken minimum mesafeyi gösteren sınır hattıdır. Yapı Zarfı: Çekme mesafeleri düşüldükten sonra parsel içinde binanın oturabileceği azami geometrik alandır (TAKS daha büyük izin verse bile yapı zarfı aşılamaz).'
    },
    {
      id: 'subasman-kotu',
      term: 'Subasman Kotu',
      cat: 'İmar & 6306',
      patterns: ['subasman kotu', 'subasman'],
      def: 'Zemin kat taban döşemesinin üst seviyesinin referans yol/tretuvar kotuna göre yüksekliğidir (Antalya plan notlarında genellikle +2,50 m uygulanır; tahvilde +1,20 m esas alınır). Subasman kotu tek başına KAKS (emsal) hakkını artırmaz; altında açığa çıkan hacim otopark/bodrum olarak değerlendirilir.'
    },
    {
      id: 'gabari-yencok',
      term: 'Gabari ve Yençok (Azami Yapı Yüksekliği)',
      cat: 'İmar & 6306',
      patterns: ['gabari', 'yençok', 'hmax'],
      def: 'Binanın kot aldığı noktadan saçak seviyesine kadar olan azami yüksekliğini (metre veya kat adedi cinsinden) ifade eder. 7221 sayılı Kanun (İmar K. m.8) uyarınca imar planlarında "Serbest" yükseklik bırakılamaz, Yençok değerinin belirlenmesi zorunludur.'
    },
    {
      id: 'imar-hakki-aktarimi',
      term: 'İmar Hakkı Aktarımı (Transferi - m.15/10)',
      cat: 'İmar & 6306',
      patterns: ['imar hakkı aktarımı', 'imar hakkı transferi', 'imar aktarımı'],
      def: 'Zemin, afet riski veya mevzuat kısıtı nedeniyle mevcut parselinde yeniden yapı yapılamayan riskli yapıların yapılaşma hakkının başka bir parsele taşınmasıdır (6306 Yön. m.15/10). Harç muafiyeti, riskli parsel alanının yeni parsel alanına oranı nispetinde uygulanır (m.16/11).'
    },
    {
      id: 'mania-siniri',
      term: 'Havaalanı Mânia Sınırı',
      cat: 'İmar & 6306',
      patterns: ['mânia sınırı', 'mania sınırı', 'mânia'],
      def: 'Uçuş güvenliğini sağlamak amacıyla havalimanı çevresindeki yapıların (çatı, baca, asansör kulesi ve anten dahil) deniz seviyesine göre aşamayacağı en üst kot sınırıdır (Örn: Antalya Kepez Güneş Mah. 27594/1 parselde 157 m).'
    },
    {
      id: 'aplikasyon-cap',
      term: 'Aplikasyon Krokisi ve İmar Çapı',
      cat: 'İmar & 6306',
      patterns: ['aplikasyon krokisi', 'aplikasyon', 'imar çapı', 'röperli kroki'],
      def: 'Aplikasyon Krokisi: Parselin köşe koordinatlarının ve sınırlarının LİHKAB / Kadastro tarafından arazide gösterildiği resmi belgedir. İmar Çapı (İmar Durum Belgesi): Belediyenin parseldeki nizam, kat, TAKS, KAKS ve çekme mesafelerini resmi olarak verdiği belgedir.'
    },
    {
      id: 'ibzt-tick-bha',
      term: 'İBZT, TİCK ve BHA (İmar Lejant Kısaltmaları)',
      cat: 'İmar & 6306',
      patterns: ['ibzt', 'tick', 'bha'],
      def: 'İBZT (İBT): İsteğe Bağlı Zemin Ticaret (Konut + isteğe bağlı ticaret). TİCK: Ticaret + Konut karma kullanım alanı (EK-1d RGB: 227/186/69 + kare ızgara tarama). BHA: Belediye Hizmet Alanı (RGB: 102/153/205 + nokta tarama; kullanım amacı parantez içinde yazılır).'
    },

    // --- BÖLÜM 4: KAT KARŞILIĞI İNŞAAT SÖZLEŞMESİ (APKİS) TERİMLERİ ---
    {
      id: 'apkis',
      term: 'Arsa Payı (Kat) Karşılığı İnşaat Sözleşmesi (APKİS)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['arsa payı karşılığı inşaat sözleşmesi', 'kat karşılığı inşaat sözleşmesi', 'kat karşılığı sözleşme', 'kat karşılığı'],
      def: 'Arsa sahibinin belirli arsa paylarını müteahhide devretmeyi, müteahhidin ise bunun karşılığında kendi finansmanıyla arsa üzerinde bina inşa ederek arsa sahibine düşen bağımsız bölümleri (anahtar teslim ve iskânlı olarak) teslim etmeyi üstlendiği çifte tipli karma sözleşmedir. Geçerliliği Noterde Düzenleme Şeklinde yapılmasına bağlıdır.'
    },
    {
      id: 'kademeli-tapu-devri',
      term: 'Kademeli (Aşamalı) Tapu Devri',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['kademeli tapu devri', 'aşamalı tapu devri', 'aşamalı devir', 'kademeli satış'],
      def: 'Arsa sahiplerini korumak amacıyla, müteahhidin hak edeceği daire tapularının sözleşme başında peşinen devredilmeyip; inşaatın belirli fiziki aşamaları (Ruhsatta %0 ➔ Taşıyıcı sistemde %30 ➔ Dış kabuk/tesisatta %60 ➔ İskânda %100) tamamlandıkça parça parça devredilmesi usulüdür. Ayrıca 6306 Yön. m.13/10 uyarınca İdare, inşaat ilerleme oranının %10 altındaki oranda müteahhit payı satışına izin verir.'
    },
    {
      id: 'avans-tapu-devri',
      term: 'Avans Tapu Devri',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['avans tapu devri', 'avans tapu'],
      def: 'Müteahhidin inşaatı finanse edebilmesi için henüz inşaat başlamadan veya ilgili imalat aşaması tamamlanmadan arsa sahiplerince müteahhide yapılan erken tapu devridir. Müteahhit inşaatı tamamlamazsa bu tapular "sebepsiz zenginleşme" teşkil eder ve iptal edilerek arsa sahibine döner.'
    },
    {
      id: 'insaat-teminat-ipotegi',
      term: 'İnşaat Teminat İpoteği',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['inşaat teminat ipoteği', 'teminat ipoteği'],
      def: 'Tapuların işin başında müteahhide devredildiği sözleşmelerde, müteahhidin inşaatı yarım bırakması veya daireleri satıp kaçması riskine karşı müteahhide düşen daireler üzerine arsa sahipleri lehine konulan 1. derece ipotektir. İnşaat ilerledikçe arsa sahiplerinin onayıyla kademeli olarak fek edilir.'
    },
    {
      id: 'cezai-sart',
      term: 'Cezai Şart (İfaya Eklenen ve Seçimlik Cezai Şart)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['cezai şart', 'ceza-i şart', 'ifaya eklenen cezai şart', 'seçimlik cezai şart'],
      def: 'TBK m.179 uyarınca; müteahhidin inşaatı hiç veya gereği gibi yapmaması, teknik şartnameye aykırı imalat yapması ya da teslim süresini aşması halinde, arsa sahibinin hiçbir zararını ispat etmek zorunda kalmaksızın talep edebileceği sözleşmesel ceza tutarıdır. İfaya Eklenen: Hem teslim hem ceza birlikte istenir. Seçimlik: İfa yerine talep edilir.'
    },
    {
      id: 'gecikme-tazminati',
      term: 'Gecikme Tazminatı (Kira Tazminatı)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['gecikme tazminatı', 'kira tazminatı', 'gecikme bedeli'],
      def: 'Müteahhidin inşaatı sözleşmede belirlenen sürede (örneğin ruhsattan itibaren 18 ay + 3 ay ek süre) tamamlayıp iskânlı olarak teslim edememesi halinde, gecikilen her ay için arsa sahiplerine ödemek zorunda olduğu kira mahrumiyeti karşılığı tazminattır. Cezai şarttan ayrı olarak talep edilebilir.'
    },
    {
      id: 'nama-ifa',
      term: 'Nama İfa İzni (TBK m.113)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['nama ifa', 'nama ifaya izin'],
      def: 'Müteahhidin inşaatın büyük bölümünü (genellikle %85–%90 ve üzerini) tamamlamasına rağmen kalan imalatları, çevre düzenlemesini veya iskân alımını terk etmesi halinde; arsa sahiplerinin Asliye Hukuk Mahkemesinden (arabuluculuk şartıyla) "Nama İfa Yetkisi" alarak kalan eksiklikleri masrafı müteahhide ait olmak üzere tamamlaması ve müteahhide kalan daireyi mahkeme kararıyla sattırmasıdır.'
    },
    {
      id: 'geriye-etkili-fesih',
      term: 'Geriye Etkili Fesih (Sözleşmeden Dönme)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['geriye etkili fesih', 'sözleşmeden dönme'],
      def: 'İnşaat seviyesinin %90\'ın altında kaldığı ve müteahhidin temerrüde düştüğü durumlarda sözleşmenin mahkeme kararıyla baştan itibaren ortadan kaldırılmasıdır. Bu durumda müteahhitten daire satın alan üçüncü kişilerin "iyiniyet" iddiası dinlenmez ve tüm tapular arsa sahiplerine geri döner.'
    },
    {
      id: 'ileriye-etkili-fesih',
      term: 'İleriye Etkili Fesih',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['ileriye etkili fesih'],
      def: 'Müteahhidin inşaatı %90 ve üzerinde bir seviyeye getirdiği ancak tamamlayamadığı durumlarda uygulanan fesih türüdür. Müteahhit yaptığı imalat oranında tapu payına hak kazanır, kalan eksik işlerin bedeli ise müteahhidin payından düşülerek arsa sahiplerine verilir.'
    },
    {
      id: 'alacagin-temliki',
      term: 'Alacağın Temliki (Adi Yazılı / Maketten Daire Satışı)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['alacağın temliki', 'maketten satış', 'temlik sözleşmesi'],
      def: 'Müteahhidin sözleşme gereği ileride hak kazanacağı daireleri, henüz tapuları kendi üzerine geçmeden üçüncü kişilere yazılı sözleşmeyle devretmesidir. Yargıtay içtihatlarına göre bu işlem "alacağın temliki" hükmündedir; müteahhit sözleşmedeki borcunu tam yerine getirmezse alıcılar arsa sahibinden tapu talep edemez.'
    },
    {
      id: 'eksik-ifa',
      term: 'Eksik İfa',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['eksik ifa', 'eksik işler'],
      def: 'Sözleşmede, teknik şartnamede veya onaylı projede yapılması kararlaştırılan bir işin hiç yapılmamış olmasıdır. Ayıplı ifadan farklı olarak muayene ve ihbar külfetine tabi olmaksızın 5 yıllık zamanaşımı süresi içinde her zaman talep edilebilir.'
    },
    {
      id: 'ayipli-ifa',
      term: 'Ayıplı İfa',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['ayıplı ifa', 'ayıplı işler', 'gizli ayıp'],
      def: 'Yapılan imalatın teknik şartnameye, onaylı projeye veya fen kurallarına aykırı/kusurlu olmasıdır. Açık ayıplarda teslimden itibaren makul sürede muayene ve ihbar şartına tabidir; gizli ayıplarda ise ayıp ortaya çıktığında derhal yükleniciye ihbar edilmelidir.'
    },
    {
      id: 'menfi-zarar',
      term: 'Menfi (Olumsuz) Zarar',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['menfi zarar'],
      def: 'Sözleşmenin geriye etkili feshedilmesi (sözleşmeden dönülmesi) halinde, arsa sahibinin sözleşmeye güvenerek yaptığı masraflar (noter, harç, yıkım giderleri) ve kaçırdığı diğer sözleşme fırsatlarından doğan zararıdır.'
    },
    {
      id: 'muspet-zarar',
      term: 'Müspet (Olumlu) Zarar',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['müspet zarar'],
      def: 'Sözleşme feshedilmeyip ayakta tutulduğunda (veya ileriye etkili fesihte), inşaatın zamanında ve eksiksiz teslim edilmemesinden doğan zarardır (gecikme kira kaybı, eksik ve ayıplı işler bedeli).'
    },
    {
      id: 'teknik-sartname',
      term: 'Teknik Şartname (Mahal Listesi)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['teknik şartname', 'teknik şartnamesi', 'mahal listesi'],
      def: 'İnşaatta kullanılacak beton, demir, dış cephe, yalıtım, asansör, mutfak, kombi, doğrama ve vitrifiye malzemelerinin marka, sınıf ve kalite standartlarını tek tek belirleyen zorunlu sözleşme ekidir.'
    },
    {
      id: 'paylasim-cetveli',
      term: 'Bağımsız Bölüm Paylaşım (Dağıtım) Cetveli',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['bağımsız bölüm paylaşım cetveli', 'paylaşım cetveli', 'dağıtım cetveli', 'dağılım cetveli'],
      def: 'Yeni projedeki hangi blok, kat, cephe ve numaralı dairenin/dükkanın hangi arsa sahibine ve müteahhide düşeceğini gösteren sözleşme ekidir. 6306 Yön. m.15/12 uyarınca kat irtifakı kurulabilmesi için hak sahiplerine düşen bağımsız bölümlerin sözleşmede belirlenmiş olması şarttır.'
    },
    {
      id: 'idari-fesih-6306',
      term: '6306 S.K. Kapsamında İdari Fesih (Yön. m.13/11)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['idari fesih', 'resen fesih', 'sözleşmenin feshi', 'sözleşmelerin feshi'],
      def: 'Kentsel dönüşüm kapsamındaki yapılarda müteahhitten kaynaklanan sebeplerle 1 yıl içinde işe başlanmaması veya inşaatın en az 6 ay durdurulması halinde; maliklerin >%50 salt çoğunluk kararıyla Kentsel Dönüşüm Müdürlüğüne başvurması, müteahhide 15 gün savunma ve 30 gün işe başlama ihtarı çekilmesi ve işe başlanmazsa sözleşmelerin mahkemeye gitmeden resen feshedilmesi prosedürüdür (Feshe kadar ödenen kiralar geri istenemez).'
    },
    {
      id: 'serefiye',
      term: 'Şerefiye ve Eşdeğer Alan Denkleştirmesi',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['şerefiye', 'eşdeğer alan', 'denkleştirme bedeli'],
      def: 'Aynı binadaki bağımsız bölümlerin kat, cephe, manzara, güneşlenme ve konum avantajlarına göre sahip olduğu değer farkı katsayısıdır. Hak sahiplerinin hedef eşdeğer m² hakları ile tahsis edilen dairenin eşdeğer m²\'si arasındaki fark, birim m² değeriyle çarpılarak nakdi denkleştirme (alacak/ödeme) yapılır.'
    },
    {
      id: 'bina-tamamlama-teminat',
      term: 'Bina Tamamlama Sigortası ve %6 Müteahhit Teminatı (m.13/9)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['bina tamamlama sigortası', '%6 teminat', 'kesin teminat', 'teminat mektubu'],
      def: '6306 Yön. m.13/9-c ve Geçici Madde 5 uyarınca riskli yapı parsellerinde yapı ruhsatı alınmadan önce müteahhidin yapı yaklaşık maliyet bedelinin %6\'sı oranında İdareye vermesi zorunlu olan teminattır (1/1/2024 sonrası ruhsatlardaki eski %10 teminatlar da talep üzerine %6\'ya indirilir). Bina tamamlama sigortası yaptırılırsa ayrıca %6 teminat aranmaz.'
    },
    {
      id: 'yambis',
      term: 'YAMBİS (Yapı Müteahhitliği Yetki Belgesi Sınıfları A–H)',
      cat: 'Kat Karşılığı Sözleşme',
      patterns: ['yambis', 'müteahhitlik yetki belgesi', 'yetki belgesi grubu'],
      def: 'ÇŞİDB tarafından yapı müteahhitlerinin mali, ekonomik ve teknik yeterliliklerine göre H grubundan A grubuna kadar sınıflandırıldığı elektronik sistemdir. Müteahhidin üstlenebileceği azami inşaat alanı ve kat sayısı yetki belgesi grubuna uygun olmalıdır.'
    },

    // --- BÖLÜM 5: GAYRİMENKUL DAVALARI VE YARGILAMA USULÜ TERİMLERİ ---
    {
      id: 'izalei-suyu',
      term: 'İzale-i Şuyu (Ortaklığın Giderilmesi) Davası ve 6306 İlişkisi',
      cat: 'Gayrimenkul Davaları',
      patterns: ['izale-i şuyu', 'ortaklığın giderilmesi'],
      def: 'Paylı veya elbirliği mülkiyetine konu bir taşınmazda, hissedarlar arasındaki ortaklığın Sulh Hukuk Mahkemesi kararıyla (aynen bölüştürülerek veya açık artırmayla satılarak) sona erdirilmesi davasıdır. 6306 s.K. m.6/16 ve Yön. m.15/1 uyarınca ortaklığın giderilmesi davası açılmış olması, 6306 kapsamında >%50 salt çoğunlukla karar alınmasına ve katılmayan payların satışına engel teşkil etmez!'
    },
    {
      id: 'aynen-taksim',
      term: 'Taksim ve Aynen Taksim',
      cat: 'Gayrimenkul Davaları',
      patterns: ['aynen taksim', 'taksim'],
      def: 'Müşterek (paylı) veya elbirliği mülkiyetindeki bir taşınmazın hissedarlar arasında parsel veya bağımsız bölüm olarak fiilen bölüştürülmesi (paylaştırılması) işlemidir. Ortaklığın giderilmesi davasında taşınmazın satılmadan aynen bölüştürülmesine "aynen taksim" denir.'
    },
    {
      id: 'muhdesatin-aidiyeti',
      term: 'Muhdesatın Aidiyetinin Tespiti Davası',
      cat: 'Gayrimenkul Davaları',
      patterns: ['muhdesatın aidiyetinin tespiti', 'muhdesatın aidiyeti'],
      def: 'Ortaklığın giderilmesi veya kamulaştırma sürecinde, hisseli arsa üzerindeki bina veya ağaçları kendi parasıyla meydana getiren hissedarın, satış bedelinden bu yapının değerini ayrıca alabilmek için diğer hissedarlara karşı Asliye Hukuk Mahkemesinde açtığı tespit davasıdır.'
    },
    {
      id: 'tapu-iptal-tescil',
      term: 'Tapu İptal ve Tescil Davası',
      cat: 'Gayrimenkul Davaları',
      patterns: ['tapu iptal ve tescil', 'tapu iptal'],
      def: 'Yolsuz tescil (hukuki sebebin geçersizliği), vekalet görevinin kötüye kullanılması, ehliyetsizlik, hile veya kat karşılığı inşaat sözleşmesinin geriye etkili feshi gibi nedenlerle hukuka aykırı hale gelen tapu kaydının iptal edilerek gerçek hak sahibi adına tescil edilmesi için Asliye Hukuk Mahkemesinde açılan davadır.'
    },
    {
      id: 'feraga-icbar',
      term: 'Ferağa İcbar (Tescile Zorlama) Davası (TMK m.716)',
      cat: 'Gayrimenkul Davaları',
      patterns: ['ferağa icbar', 'tescile zorlama'],
      def: 'Geçerli bir kat karşılığı inşaat sözleşmesi veya satış vaadi sözleşmesi uyarınca edimini yerine getiren tarafın (örneğin inşaatı tamamlayan müteahhidin veya daire alıcısının), tapu devrini yapmaktan kaçınan karşı tarafa karşı Asliye Hukuk Mahkemesinde (arabuluculuk şartıyla) açtığı tescil davasıdır.'
    },
    {
      id: 'muris-muvazaasi',
      term: 'Muris Muvazaası (Mirastan Mal Kaçırma)',
      cat: 'Gayrimenkul Davaları',
      patterns: ['muris muvazaası', 'mirastan mal kaçırma', 'muvazaa'],
      def: 'Miras bırakanın (murisin), diğer mirasçılarını miras hakkından mahrum bırakmak amacıyla gerçekte bağışlamak istediği taşınmazı, tapuda "satış" veya "ölünceye kadar bakma sözleşmesi" gibi göstererek devretmesi ve buna karşı açılan tapu iptal davasıdır.'
    },
    {
      id: 'elatmanin-onlenmesi',
      term: "Elatmanın Önlenmesi (Müdahalenin Men'i) ve Kal (Yıkım)",
      cat: 'Gayrimenkul Davaları',
      patterns: ['elatmanın önlenmesi', "müdahalenin men'i", 'müdahalenin meni'],
      def: 'Taşınmazı geçerli bir hukuki sebep olmaksızın işgal eden, kullanan veya komşu parsele taşkın yapı yapan kişinin bu haksız müdahalesinin mahkeme kararıyla sonlandırılması ve (talep varsa) kaçak yapının kal\'i (yıkımı) davasıdır.'
    },
    {
      id: 'ecrimisil',
      term: 'Ecrimisil (Haksız İşgal Tazminatı)',
      cat: 'Gayrimenkul Davaları',
      patterns: ['ecrimisil', 'haksız işgal tazminatı'],
      def: 'Bir taşınmazı malikin (veya paylı mülkiyette intifadan men koşulu gerçekleşmişse diğer hissedarların) rızası olmadan kötü niyetli olarak kullanan kişiden, geriye dönük en fazla 5 yıllık süre için talep edilen haksız kullanım tazminatıdır.'
    },
    {
      id: 'arsa-payi-duzeltme',
      term: 'Arsa Payının Düzeltilmesi Davası (KMK m.3)',
      cat: 'Gayrimenkul Davaları',
      patterns: ['arsa payının düzeltilmesi', 'arsa payı düzeltme davası', 'arsa payı düzeltme'],
      def: 'Kat irtifakı veya kat mülkiyeti kurulurken bağımsız bölümlerin o tarihteki değerleriyle orantısız (hatalı) dağıtıldığı iddia edilen arsa paylarının yeniden hesaplanıp tapuda düzeltilmesi için Sulh Hukuk Mahkemesinde (arabuluculuk şartıyla) açılan davadır. Dikkat: Kurulumdan beri ilk elden malik olanlar açamaz ve bina yıkıldıktan sonra açılamaz!'
    },
    {
      id: 'ihtiyati-tedbir',
      term: 'İhtiyati Tedbir',
      cat: 'Gayrimenkul Davaları',
      patterns: ['ihtiyati tedbir', 'ihtiyati haciz'],
      def: 'Dava devam ederken davalının taşınmazı üçüncü kişilere devrederek mal kaçırmasını ve iyiniyetli üçüncü kişi iddialarını önlemek amacıyla mahkemece tapu kaydına konulan geçici satış ve devir yasağıdır.'
    },
    {
      id: 'bekletici-mesele',
      term: 'Bekletici Mesele',
      cat: 'Gayrimenkul Davaları',
      patterns: ['bekletici mesele'],
      def: 'Bir mahkemenin, baktığı davada hüküm kurabilmek için başka bir mahkemede (örneğin Asliye Hukuk Mahkemesindeki muhdesatın aidiyetinin tespiti davası) veya idari makamda (örneğin 6306 sayılı Kanun kapsamındaki idari pay satışı) yürüyen işlemin kesinleşmesini beklemesi kararıdır.'
    },
    {
      id: 'kesif-bilirkisi',
      term: 'Keşif ve Bilirkişi Raporu',
      cat: 'Gayrimenkul Davaları',
      patterns: ['keşif ve bilirkişi', 'bilirkişi raporu', 'bilirkişi heyeti'],
      def: 'Hâkimin; harita mühendisi, inşaat mühendisi ve SPK lisanslı gayrimenkul değerleme uzmanından oluşan bilirkişi heyetiyle taşınmaz başında yaptığı yerinde inceleme (keşif) ve heyetin taşınmazın sınırlarını, inşaat fiziki gerçekleşme seviyesini ve rayiç değerini hesapladığı teknik rapordur.'
    },
    {
      id: 'ihtirazi-kayit-vuk124',
      term: 'İhtirazi Kayıt ve VUK m.124 Şikayet Başvurusu',
      cat: 'Gayrimenkul Davaları',
      patterns: ['ihtirazi kayıt', 'vuk m.124', 'idari merci tecavüzü'],
      def: '6306 sayılı Kanun kapsamındaki harç ve ücret muafiyetlerine rağmen tahsil edilen tapu/noter/belediye harçlarının iadesinde; ödeme sırasında "İhtirazi Kayıt" konulması ve vergi dairesi reddi sonrasında Vergi Mahkemesinde dava açmadan önce VUK m.124 uyarınca Gelir İdaresi Başkanlığına şikayet başvurusu yapılması (mahkemenin idari merci tecavüzü kararı vermemesi için) prosedürüdür.'
    },

    // --- BÖLÜM 6: TEKNİK RAPOR, VEKALET VE USUL TERİMLERİ ---
    {
      id: 'araad-ykn',
      term: 'ARAAD ve YKN (Yapı Kimlik Numarası)',
      cat: 'Teknik Rapor & Usul',
      patterns: ['araad', 'ykn', 'yapı kimlik numarası'],
      def: 'ARAAD: Kentsel Dönüşüm Başkanlığının Afet Riski Altındaki Alanların Dönüştürülmesi elektronik yazılım sistemidir. YKN (Yapı Kimlik Numarası): Riskli yapı tespiti başvurusu açıldığında sistem tarafından o binaya verilen benzersiz takip numarasıdır.'
    },
    {
      id: 'ryteie',
      term: 'RYTEİE (6306 Yönetmeliği Ek-2 Esasları)',
      cat: 'Teknik Rapor & Usul',
      patterns: ['ryteie', 'ek-2 esasları'],
      def: '6306 sayılı Kanunun Uygulama Yönetmeliği Ek-2\'de yer alan "Riskli Yapıların Tespit Edilmesine İlişkin Esaslar"dır. Yüksekliği Hn ≤ 25 m veya zemin üstü 8 katı geçmeyen betonarme ve yığma binaların risk tespitinde kullanılır; güçlendirme projelerinde kullanılamaz.'
    },
    {
      id: 'karot-mpa',
      term: 'Karot Numunesi ve Mevcut Beton Dayanımı (MPa / 0,85 Kuralı)',
      cat: 'Teknik Rapor & Usul',
      patterns: ['karot numunesi', 'mevcut beton dayanımı', 'düzeltilmiş karot', 'karot'],
      def: 'Binanın kolon/perdelerinden alınan silindirik beton örneğidir. 1 MPa = 1 N/mm² ≈ 10,20 kgf/cm² (18 MPa ≈ 183,5 kgf/cm²). Boy/çap, nem ve örselenme katsayılarıyla elde edilen "Düzeltilmiş Karot Ortalaması"na RYTEİE 2019 md. 4.1.11 uyarınca × 0,85 uygulanarak "Mevcut Beton Dayanımı" bulunur (Örn: 18 × 0,85 = 15,30 MPa; 10 × 0,85 = 8,50 MPa).'
    },
    {
      id: 'ahzu-kabz-tevkil',
      term: 'Ahzu Kabz, Tevkil ve Sulh-İbra (Vekaletname Terimleri)',
      cat: 'Teknik Rapor & Usul',
      patterns: ['ahzu kabz', 'ahzu kabza', 'tevkil', 'sulh ve ibra', 'ibraya', 'vekaletname', 'vekâletname'],
      def: 'Ahzu Kabz: Vekilin müvekkil adına para, bedel veya harç iadesi tahsil etme yetkisidir. Tevkil: Vekilin kendi yetkilerini başka bir vekile (alt vekile) devredebilme yetkisidir. Sulh ve İbra: Vekilin uyuşmazlığı anlaşmayla sonlandırma ve karşı tarafı borçtan kurtarma yetkisidir (Sınırlı dönüşüm vekaletnamesinde bu üç yetki sınırlandırılmalıdır!).'
    },
    {
      id: 'uets-aski-tebligat',
      term: 'UETS (Elektronik Tebligat) ve Muhtarlık 15 Günlük Askı Tebligatı',
      cat: 'Teknik Rapor & Usul',
      patterns: ['uets', 'elektronik tebligat', 'muhtarlık ilanı'],
      def: '6306 süreçlerinde (m.7, m.8, m.15, m.15/A) tapuya UETS (Ulusal Elektronik Tebligat Sistemi) adresi bildirenlere yapılan tebligat ulaştığı tarihi izleyen 5. günün sonunda; muhtarlıkta 15 gün askı ilanı suretiyle yapılan tebligatlar ise 15 günlük ilanın son günü tebliğ edilmiş sayılır.'
    }
  ];

  window.KD_GLOSSARY_DB = KD_GLOSSARY_DB;

  // 2. ŞAPKALI HARF (Â/Î/Û), TÜRKÇE KARAKTER VE YANLIŞ YAZIM (FUZZY / FONETİK) ARAMA MOTORU
  function normalizeCircumflexTR(str) {
    if (!str) return '';
    return String(str)
      .toLocaleLowerCase('tr-TR')
      .replace(/[âáàäã]/g, 'a')
      .replace(/[îíìï]/g, 'i')
      .replace(/[ûúù]/g, 'u')
      .replace(/[êéèë]/g, 'e')
      .replace(/[ôóòõ]/g, 'o')
      .replace(/['’´`\-_/.,;:()[\]{}]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeAsciiTR(str) {
    return normalizeCircumflexTR(str)
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u');
  }

  function normalizePhoneticTR(str) {
    let s = normalizeAsciiTR(str);
    const commonTypos = [
      [/muhtesat/g, 'muhdesat'],
      [/takyitat/g, 'takyidat'],
      [/tevhid/g, 'tevhit'],
      [/tesbit/g, 'tespit'],
      [/roleve/g, 'rolove'],
      [/subazman/g, 'subasman'],
      [/mutahit|muteahit/g, 'muteahhit'],
      [/ecrimisal|ecrimisli/g, 'ecrimisil'],
      [/izalei\s*suyu|izale\s*suyu/g, 'izale i suyu'],
      [/katirtifak/g, 'kat irtifak'],
      [/katmulkiyet/g, 'kat mulkiyet'],
      [/ferag\s*icbar/g, 'feraga icbar'],
      [/ipotege|ipotegin/g, 'ipotek'],
      [/serefyie|serefye/g, 'serefiye'],
      [/musbet/g, 'muspet'],
      [/menfii/g, 'menfi']
    ];
    commonTypos.forEach(([rgx, rep]) => { s = s.replace(rgx, rep); });
    return s.replace(/([a-z])\1+/g, '$1').replace(/d\b/g, 't').replace(/b\b/g, 'p').replace(/g\b/g, 'k');
  }

  function levenshteinDistance(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        const cost = b.charAt(i - 1) === a.charAt(j - 1) ? 0 : 1;
        matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && b.charAt(i - 1) === a.charAt(j - 2) && b.charAt(i - 2) === a.charAt(j - 1)) {
          matrix[i][j] = Math.min(matrix[i][j], matrix[i - 2][j - 2] + cost);
        }
      }
    }
    return matrix[b.length][a.length];
  }

  function computeSmartMatchScore(queryRaw, targetTitle, targetFullText) {
    const qNorm = normalizeCircumflexTR(queryRaw);
    if (!qNorm) return 100;
    const qAscii = normalizeAsciiTR(queryRaw);
    const qPhon = normalizePhoneticTR(queryRaw);
    const tNorm = normalizeCircumflexTR(targetTitle);
    const tAscii = normalizeAsciiTR(targetTitle);
    const tPhon = normalizePhoneticTR(targetTitle);
    const fNorm = normalizeCircumflexTR(targetFullText);
    const fAscii = normalizeAsciiTR(targetFullText);
    const fPhon = normalizePhoneticTR(targetFullText);

    if (tNorm.includes(qNorm) || tAscii.includes(qAscii)) return 100;
    if (tPhon.includes(qPhon)) return 90;
    if (fNorm.includes(qNorm) || fAscii.includes(qAscii)) return 80;
    if (fPhon.includes(qPhon)) return 70;

    const qWords = qAscii.split(' ').filter(w => w.length >= 2);
    if (qWords.length === 0) return 0;
    const targetTokens = (tAscii + ' ' + fAscii).split(' ').filter(w => w.length >= 3);
    let matchedWords = 0;

    for (const qw of qWords) {
      if (fAscii.includes(qw) || fPhon.includes(normalizePhoneticTR(qw))) {
        matchedWords++;
        continue;
      }
      if (qw.length < 3) continue;
      const maxAllowedDist = qw.length <= 5 ? 1 : 2;
      let wordFuzzyMatched = false;
      for (const tok of targetTokens) {
        const subTok = tok.length > qw.length + 1 ? tok.slice(0, qw.length + 1) : tok;
        if (Math.abs(subTok.length - qw.length) <= maxAllowedDist && levenshteinDistance(qw, subTok) <= maxAllowedDist) {
          wordFuzzyMatched = true;
          break;
        }
      }
      if (wordFuzzyMatched) matchedWords++;
    }
    return matchedWords === qWords.length ? 45 : 0;
  }

  // 3. GENEL ARAMA MOTORUNA VE LAW_DB'YE SÖZLÜK TERİMLERİNİ KAYDET
  function registerGlossaryInGlobalSearchAndLawDB() {
    if (typeof LAW_DB !== 'undefined') {
      KD_GLOSSARY_DB.forEach(item => {
        LAW_DB['sozluk-' + item.id] = {
          title: `📖 Sözlük Terimi: ${item.term}`,
          ref: `Gayrimenkul, Tapu, Kentsel Dönüşüm ve İnşaat Hukuku Terimler Sözlüğü • Kategori: ${item.cat}`,
          body: `<p style="font-size:0.95rem; line-height:1.65;"><strong>Tanımı ve Uygulamadaki Hukuki/Teknik Karşılığı:</strong><br>${item.def}</p>
                 <div style="margin-top:12px; padding-top:10px; border-top:1px dashed #cbd5e1; display:flex; justify-content:space-between; align-items:center;">
                   <span style="font-size:0.78rem; color:#64748b;">Kategori: <strong>${item.cat}</strong></span>
                   <button type="button" class="ek-link" onclick="openGlossaryModal('${item.id}')">📖 Tüm Sözlüğü Aç (${KD_GLOSSARY_DB.length} Terim)</button>
                 </div>`
        };
      });
    }

    if (typeof GLOBAL_INDEX !== 'undefined' && Array.isArray(GLOBAL_INDEX)) {
      KD_GLOSSARY_DB.forEach(item => {
        const urlStr = `javascript:openGlossaryModal("${item.id}")`;
        if (!GLOBAL_INDEX.some(x => x.url === urlStr)) {
          GLOBAL_INDEX.push({
            cilt: '📖 Sözlük',
            title: `📖 ${item.term} (${item.cat})`,
            url: urlStr,
            keys: `${item.term.toLowerCase()} ${item.cat.toLowerCase()} ${item.def.toLowerCase()}`
          });
        }
      });
    }
  }

  // 4. STİLLER (ALTI ÇİZGİLİ TERİMLER, HOVER BALONCUK, SÖZLÜK MODALI VE SAĞ ÜST 4 SEKME SİMETRİSİ)
  function injectGlossaryStyles() {
    if (document.getElementById('kdGlossarySystemStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdGlossarySystemStyles';
    st.textContent = `
      /* Satır içi altı çizgili sözlük kelimeleri (Hem beyaz kartlarda hem sağ ikiz ekranda net görünür) */
      body:not(.kd-inline-glossary-off) .kd-glossary-term {
        border-bottom: 2px dashed #0284c7 !important;
        color: #0369a1;
        font-weight: 600;
        background-color: rgba(2, 132, 199, 0.07);
        padding: 0 3px;
        border-radius: 3px;
        cursor: help;
        transition: all 0.15s ease;
      }
      /* Koyu arka planlı kartların (Hero kartı vb.) içindeki altı çizili terimler altın sarısı görünür */
      body:not(.kd-inline-glossary-off) .section-card[style*="gradient"] .kd-glossary-term {
        border-bottom: 2px dashed #fbbf24 !important;
        color: #fde047 !important;
        background-color: rgba(251, 191, 36, 0.15);
      }
      body:not(.kd-inline-glossary-off) .kd-glossary-term:hover {
        background-color: #fef08a !important;
        color: #0f172a !important;
        border-bottom: 2px solid #d97706 !important;
      }
      body.kd-inline-glossary-off .kd-glossary-term {
        border-bottom: none !important;
        color: inherit !important;
        background: transparent !important;
        padding: 0 !important;
        font-weight: inherit !important;
        cursor: inherit !important;
      }

      /* Sağ İkiz Ekran Üst Sekme Çubuğu 4 Buton Tek Satır Hizalaması */
      .split-header .split-tabs {
        display: grid !important;
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: 5px !important;
        width: 100% !important;
      }
      .split-header .split-tab-btn {
        padding: 0 6px !important;
        font-size: 0.72rem !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }

      /* Hover Açıklama Baloncuğu */
      #kdGlossaryHoverTooltip {
        display: none;
        position: fixed;
        z-index: 6500;
        width: 380px;
        max-width: 92vw;
        background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
        color: #f8fafc;
        border: 1.5px solid #fbbf24;
        border-radius: 10px;
        padding: 12px 14px;
        box-shadow: 0 14px 34px rgba(15, 23, 42, 0.6);
        pointer-events: none;
        font-family: 'Segoe UI', system-ui, sans-serif;
        line-height: 1.48;
      }
      #kdGlossaryHoverTooltip .tt-cat {
        display: inline-block;
        background: #fbbf24;
        color: #0f172a;
        font-size: 0.68rem;
        font-weight: 900;
        padding: 2px 8px;
        border-radius: 99px;
        margin-bottom: 5px;
        text-transform: uppercase;
      }
      #kdGlossaryHoverTooltip .tt-title {
        display: block;
        font-size: 0.94rem;
        font-weight: 800;
        color: #38bdf8;
        margin-bottom: 5px;
        padding-bottom: 4px;
        border-bottom: 1px solid rgba(148,163,184,0.25);
      }
      #kdGlossaryHoverTooltip .tt-def {
        font-size: 0.8rem;
        color: #e2e8f0;
      }
      #kdGlossaryHoverTooltip .tt-hint {
        display: block;
        margin-top: 7px;
        padding-top: 5px;
        border-top: 1px dashed rgba(148,163,184,0.25);
        font-size: 0.7rem;
        color: #fde047;
        font-weight: 700;
      }

      /* Sözlük Modalı */
      #kdGlossaryModal {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.84);
        z-index: 5000;
        align-items: center;
        justify-content: center;
        padding: 16px;
        backdrop-filter: blur(3px);
      }
      .kd-gl-cat-btn {
        background: #e2e8f0;
        color: #1e293b;
        border: 1px solid #cbd5e1;
        padding: 5px 11px;
        border-radius: 99px;
        font-size: 0.75rem;
        font-weight: 800;
        cursor: pointer;
        transition: 0.15s;
      }
      .kd-gl-cat-btn.active, .kd-gl-cat-btn:hover {
        background: #0f172a;
        color: #fbbf24;
        border-color: #0f172a;
      }
      .kd-gl-item-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-left: 5px solid #0284c7;
        border-radius: 9px;
        padding: 11px 14px;
        margin-bottom: 9px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .kd-gl-item-card:hover {
        border-color: #2563eb;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
      }
      .kd-gl-item-card.expanded {
        border-left-color: #d97706;
        background: #fffbeb;
      }
      .kd-exec-pill.p-sozluk {
        background: linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%) !important;
        color: #ffffff !important;
        border: 1px solid #7dd3fc !important;
      }
    `;
    document.head.appendChild(st);
  }

  // 5. İNTERAKTİF SÖZLÜK MODALI
  let currentGlossaryCat = 'Tümü';

  function buildGlossaryModalIfNeeded() {
    let modal = document.getElementById('kdGlossaryModal');
    if (modal) return modal;

    const categories = ['Tümü', 'Tapu & Mülkiyet', 'Takyidatlar & Haklar', 'İmar & 6306', 'Kat Karşılığı Sözleşme', 'Gayrimenkul Davaları', 'Teknik Rapor & Usul'];
    const isInlineOff = localStorage.getItem('kd_inline_glossary_off') === '1';
    if (isInlineOff) document.body.classList.add('kd-inline-glossary-off');

    modal = document.createElement('div');
    modal.id = 'kdGlossaryModal';
    modal.onclick = (e) => { if (e.target === modal) closeGlossaryModal(); };
    modal.innerHTML = `
      <div style="background:#f8fafc; max-width:1040px; width:94vw; max-height:90vh; border-radius:12px; border:2px solid #38bdf8; box-shadow:0 20px 50px rgba(0,0,0,0.5); display:flex; flex-direction:column; overflow:hidden;">
        <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%); color:#ffffff; padding:13px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:2px solid #fbbf24;">
          <div>
            <span style="background:#fbbf24; color:#0f172a; font-size:0.7rem; font-weight:900; padding:2px 8px; border-radius:4px;">UYGULAMALI BAŞVURU REHBERİ VE MEVZUAT SÖZLÜĞÜ</span>
            <h3 style="color:#ffffff; margin:4px 0 0 0; font-size:1.05rem;">📖 Gayrimenkul, Tapu, Kentsel Dönüşüm ve İnşaat Hukuku Terimler Sözlüğü (${KD_GLOSSARY_DB.length} Terim)</h3>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <button type="button" id="kdInlineGlossaryToggleBtn" onclick="toggleInlineGlossaryUnderlines()" style="background:${isInlineOff?'#475569':'#059669'}; color:#fff; border:1px solid #94a3b8; padding:6px 11px; border-radius:6px; font-size:0.76rem; font-weight:800; cursor:pointer;">
              💬 Satır İçi Çizgiler: ${isInlineOff ? 'KAPALI' : 'AÇIK'}
            </button>
            <button type="button" onclick="closeGlossaryModal()" style="background:#dc2626; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-weight:800; cursor:pointer; font-size:0.82rem;">✕ Kapat</button>
          </div>
        </div>

        <div style="background:#ffffff; padding:12px 18px; border-bottom:1px solid #e2e8f0;">
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:10px;">
            <input type="text" id="kdGlossarySearchInput" placeholder="🔍 Terim veya açıklama ara (Şapka/yazım hatası duyarsız: örn. iskan, kat irtifaki, muhtesat, sufa, ferag, tevhid)..." oninput="renderGlossaryList()" style="flex:1; min-width:260px; padding:9px 13px; border:2px solid #93c5fd; border-radius:8px; font-size:0.88rem; outline:none; font-weight:600; color:#0f172a;">
            <button type="button" onclick="document.getElementById('kdGlossarySearchInput').value=''; renderGlossaryList();" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; padding:8px 12px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer;">Temizle</button>
            <span id="kdGlossaryCountBadge" style="background:#0f172a; color:#38bdf8; padding:6px 12px; border-radius:99px; font-size:0.78rem; font-weight:800;">${KD_GLOSSARY_DB.length} Terim</span>
          </div>
          <div id="kdGlossaryCatBar" style="display:flex; gap:6px; flex-wrap:wrap;">
            ${categories.map(c => `<button type="button" class="kd-gl-cat-btn ${c==='Tümü'?'active':''}" data-cat="${c}" onclick="setGlossaryCategory('${c}')">${c}</button>`).join('')}
          </div>
        </div>

        <div id="kdGlossaryListBody" style="padding:14px 18px; overflow-y:auto; flex:1;"></div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  window.setGlossaryCategory = function(cat) {
    currentGlossaryCat = cat;
    document.querySelectorAll('#kdGlossaryCatBar .kd-gl-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
    });
    renderGlossaryList();
  };

  window.renderGlossaryList = function(highlightId) {
    const listEl = document.getElementById('kdGlossaryListBody');
    const searchEl = document.getElementById('kdGlossarySearchInput');
    const countEl = document.getElementById('kdGlossaryCountBadge');
    if (!listEl) return;

    const qRaw = (searchEl ? searchEl.value : '').trim();
    const scored = [];
    let hasFuzzyMatch = false;

    KD_GLOSSARY_DB.forEach(item => {
      if (currentGlossaryCat !== 'Tümü' && item.cat !== currentGlossaryCat) return;
      if (!qRaw) {
        scored.push({ item, score: 100 });
        return;
      }
      const score = computeSmartMatchScore(qRaw, item.term, `${item.term} ${item.cat} ${item.def} ${(item.patterns || []).join(' ')}`);
      if (score > 0) {
        if (score < 60) hasFuzzyMatch = true;
        scored.push({ item, score });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    if (countEl) countEl.textContent = `${scored.length} Terim`;

    if (scored.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:30px; color:#64748b; font-size:0.9rem;">Aradığınız ifadeye uygun terim bulunamadı.</div>`;
      return;
    }

    const fuzzyBanner = (qRaw && hasFuzzyMatch && scored[0].score < 65)
      ? `<div style="background:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:7px 12px; border-radius:7px; font-size:0.8rem; font-weight:700; margin-bottom:10px;">💡 Yazım farkı / şapkalı harf toleransıyla en yakın eşleşmeler gösteriliyor:</div>`
      : '';

    listEl.innerHTML = fuzzyBanner + scored.map(({ item }) => {
      const isExpanded = (highlightId && item.id === highlightId) || qRaw.length > 0 || scored.length <= 15;
      return `
        <div class="kd-gl-item-card ${isExpanded ? 'expanded' : ''}" id="gl-card-${item.id}" onclick="this.classList.toggle('expanded'); const d=this.querySelector('.gl-card-detail'); if(d) d.style.display=this.classList.contains('expanded')?'block':'none';">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.94rem; color:#0f172a;">📘 ${item.term}</strong>
            <div style="display:flex; gap:6px; align-items:center;">
              <span style="font-size:0.71rem; font-weight:800; background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:99px;">${item.cat}</span>
              <span style="font-size:0.72rem; color:#64748b; font-weight:700;">▾ Açıklamayı Gör</span>
            </div>
          </div>
          <div class="gl-card-detail" style="display:${isExpanded ? 'block' : 'none'}; margin-top:8px; padding-top:8px; border-top:1px dashed #cbd5e1; font-size:0.86rem; color:#1e293b; line-height:1.58;">
            ${item.def}
            <div style="margin-top:8px; display:flex; gap:8px; justify-content:flex-end;" onclick="event.stopPropagation();">
              <button type="button" class="ek-link" onclick="closeGlossaryModal(); openSplitLaw('sozluk-${item.id}');">◫ Sağ İkiz Ekranda Sabitle</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (highlightId) {
      const targetCard = document.getElementById('gl-card-' + highlightId);
      if (targetCard) setTimeout(() => targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
  };

  window.openGlossaryModal = function(termId) {
    const modal = buildGlossaryModalIfNeeded();
    currentGlossaryCat = 'Tümü';
    document.querySelectorAll('#kdGlossaryCatBar .kd-gl-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === 'Tümü');
    });
    const searchEl = document.getElementById('kdGlossarySearchInput');
    if (searchEl) searchEl.value = '';
    renderGlossaryList(termId);
    modal.style.display = 'flex';
    if (searchEl && !termId) setTimeout(() => searchEl.focus(), 100);
  };

  window.closeGlossaryModal = function() {
    const modal = document.getElementById('kdGlossaryModal');
    if (modal) modal.style.display = 'none';
  };

  window.toggleInlineGlossaryUnderlines = function() {
    const isNowOff = document.body.classList.toggle('kd-inline-glossary-off');
    localStorage.setItem('kd_inline_glossary_off', isNowOff ? '1' : '0');
    const btn = document.getElementById('kdInlineGlossaryToggleBtn');
    if (btn) {
      btn.style.background = isNowOff ? '#475569' : '#059669';
      btn.innerHTML = `💬 Satır İçi Çizgiler: ${isNowOff ? 'KAPALI' : 'AÇIK'}`;
    }
  };

  // 6. HOVER AÇIKLAMA BALONCUĞU (TOOLTIP) VE TÜM PANELLERDE (SAĞ İKİZ EKRAN DAHİL) ALTI ÇİZİLİ İŞARETLEYİCİ
  let tooltipEl = null;
  let masterPatternMap = null;
  let masterRegex = null;

  function buildMasterRegex() {
    if (masterRegex && masterPatternMap) return;
    masterPatternMap = new Map();
    const allPatterns = [];
    KD_GLOSSARY_DB.forEach(item => {
      (item.patterns || []).forEach(p => {
        const key = p.toLocaleLowerCase('tr-TR');
        if (!masterPatternMap.has(key)) {
          masterPatternMap.set(key, item.id);
          allPatterns.push(p);
        }
      });
    });
    allPatterns.sort((a, b) => b.length - a.length);
    const escaped = allPatterns.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    masterRegex = new RegExp(`(?<![a-zA-Z0-9çğıöşüÇĞİÖŞÜ])(${escaped.join('|')})(?![a-zA-Z0-9çğıöşüÇĞİÖŞÜ])`, 'gi');
  }

  function ensureHoverTooltipElement() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.id = 'kdGlossaryHoverTooltip';
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showGlossaryTooltip(targetSpan) {
    if (document.body.classList.contains('kd-inline-glossary-off')) return;
    const termId = targetSpan.getAttribute('data-gl-id');
    const item = KD_GLOSSARY_DB.find(x => x.id === termId);
    if (!item) return;

    const inSplit = !!targetSpan.closest('.split-panel');
    const tt = ensureHoverTooltipElement();
    tt.innerHTML = `
      <span class="tt-cat">${item.cat}</span>
      <strong class="tt-title">📖 ${item.term}</strong>
      <div class="tt-def">${item.def}</div>
      <span class="tt-hint">${inSplit ? '💡 Sözlükte açmak için kelimeye tıklayın' : '💡 Sağ ikiz ekranda sabitlemek için kelimeye tıklayın'}</span>
    `;
    tt.style.display = 'block';

    const rect = targetSpan.getBoundingClientRect();
    const ttRect = tt.getBoundingClientRect();
    const pad = 10;
    let top = rect.top - ttRect.height - 8;
    if (top < pad) top = rect.bottom + 8;
    let left = rect.left + (rect.width / 2) - (ttRect.width / 2);
    if (left < pad) left = pad;
    if (left + ttRect.width > window.innerWidth - pad) left = window.innerWidth - ttRect.width - pad;

    tt.style.top = `${Math.round(top)}px`;
    tt.style.left = `${Math.round(left)}px`;
  }

  function hideGlossaryTooltip() {
    if (tooltipEl) tooltipEl.style.display = 'none';
  }

  // Verilen bir kök eleman (ana sayfa kartı, sağ ikiz ekran .split-body veya rehber modalı) içindeki metinlerin altını çizer
  function underlineGlossaryInRoot(rootEl) {
    if (!rootEl) return;
    buildMasterRegex();

    const skipTags = new Set(['A', 'BUTTON', 'H1', 'H2', 'H3', 'H4', 'SCRIPT', 'STYLE', 'SVG', 'CODE', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'SUMMARY']);

    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.trim().length < 3) return NodeFilter.FILTER_REJECT;
        let p = node.parentElement;
        while (p && p !== rootEl) {
          if (skipTags.has(p.tagName) ||
              p.classList.contains('kd-glossary-term') ||
              p.classList.contains('yon-ek-chip') ||
              p.classList.contains('ek-link') ||
              p.classList.contains('law-link') ||
              p.classList.contains('live-link') ||
              p.classList.contains('template-box') ||
              p.classList.contains('ppt-module-banner') ||
              p.classList.contains('split-header')) {
            return NodeFilter.FILTER_REJECT;
          }
          p = p.parentElement;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) textNodes.push(current);

    // Her paragraf/liste satırında (p, li, td) aynı terimi en fazla 1 kez çizerek okunaklılığı koru
    const blockSeenMap = new WeakMap();

    textNodes.forEach(textNode => {
      const text = textNode.nodeValue;
      masterRegex.lastIndex = 0;
      if (!masterRegex.test(text)) return;

      const blockEl = textNode.parentElement.closest('p, li, td, blockquote, div') || rootEl;
      let seenInBlock = blockSeenMap.get(blockEl);
      if (!seenInBlock) {
        seenInBlock = new Set();
        blockSeenMap.set(blockEl, seenInBlock);
      }

      masterRegex.lastIndex = 0;
      let lastIdx = 0;
      let match;
      let changed = false;
      const frag = document.createDocumentFragment();

      while ((match = masterRegex.exec(text)) !== null) {
        const matchedWord = match[0];
        const normKey = matchedWord.toLocaleLowerCase('tr-TR');
        const termId = masterPatternMap.get(normKey);

        if (termId && !seenInBlock.has(termId)) {
          seenInBlock.add(termId);
          changed = true;
          if (match.index > lastIdx) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
          }
          const span = document.createElement('span');
          span.className = 'kd-glossary-term';
          span.setAttribute('data-gl-id', termId);
          span.textContent = matchedWord;
          frag.appendChild(span);
          lastIdx = masterRegex.lastIndex;
        }
      }

      if (changed) {
        if (lastIdx < text.length) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        }
        textNode.parentNode.replaceChild(frag, textNode);
      }
    });
  }

  // 7. ANA SAYFA VE SAĞ İKİZ EKRAN ("HIZLI MADDE / FORM SEÇ") CANLI İZLEME VE EVENT BAĞLANTILARI
  function setupLiveGlossaryUnderliningEverywhere() {
    if (localStorage.getItem('kd_inline_glossary_off') === '1') {
      document.body.classList.add('kd-inline-glossary-off');
    }

    // 1) Ana sayfadaki tüm kartları (.section-card) tara
    document.querySelectorAll('.section-card').forEach(sec => underlineGlossaryInRoot(sec));

    // 2) Sağ İkiz Ekran (.split-body ve .split-panel) içini hemen tara ve her madde değişiminde otomatik tara!
    const splitBody = document.querySelector('.split-panel .split-body') || document.querySelector('.split-panel');
    if (splitBody) {
      underlineGlossaryInRoot(splitBody);

      if (!splitBody.dataset.glObserverAttached) {
        splitBody.dataset.glObserverAttached = '1';
        let timer = null;
        const obs = new MutationObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            obs.disconnect();
            underlineGlossaryInRoot(splitBody);
            obs.observe(splitBody, { childList: true, subtree: true });
          }, 35);
        });
        obs.observe(splitBody, { childList: true, subtree: true });
      }
    }

    // 3) openSplitLaw, openYonEk ve openSplitEk çağrıldığında da sağ ikiz ekranı garantili olarak çiz
    ['openSplitLaw', 'openYonEk', 'openSplitEk'].forEach(fnName => {
      const origFn = window[fnName];
      if (typeof origFn === 'function' && !origFn._glWrapped) {
        const wrapped = function(...args) {
          const res = origFn.apply(this, args);
          setTimeout(() => {
            const sb = document.querySelector('.split-panel .split-body') || document.querySelector('.split-panel');
            if (sb) underlineGlossaryInRoot(sb);
          }, 50);
          return res;
        };
        wrapped._glWrapped = true;
        window[fnName] = wrapped;
      }
    });

    // 4) Hover ve Tıklama Dinleyicileri
    if (!document.body.dataset.glEventsAttached) {
      document.body.dataset.glEventsAttached = '1';
      document.addEventListener('mouseover', (e) => {
        const span = e.target.closest('.kd-glossary-term');
        if (span) showGlossaryTooltip(span);
      });
      document.addEventListener('mouseout', (e) => {
        const span = e.target.closest('.kd-glossary-term');
        if (span) hideGlossaryTooltip();
      });
      document.addEventListener('click', (e) => {
        const span = e.target.closest('.kd-glossary-term');
        if (span && !document.body.classList.contains('kd-inline-glossary-off')) {
          e.stopPropagation();
          const termId = span.getAttribute('data-gl-id');
          hideGlossaryTooltip();
          if (span.closest('.split-panel')) {
            openGlossaryModal(termId);
          } else if (typeof openSplitLaw === 'function') {
            openSplitLaw('sozluk-' + termId);
          }
        }
      });
      window.addEventListener('scroll', hideGlossaryTooltip, { passive: true });
    }
  }

  // 8. ÜST BARA, İKİZ EKRANA VE SOL GENEL ARAMA KUTUSUNA ENTEGRASYON
  function injectGlossaryButtonsAndUpgradeSidebarSearch() {
    const actionsRow = document.querySelector('.kd-exec-actions-row, .top-actions');
    if (actionsRow && !document.getElementById('kdTopGlossaryBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'kdTopGlossaryBtn';
      btn.className = 'kd-exec-pill p-sozluk';
      btn.onclick = () => openGlossaryModal();
      btn.innerHTML = `📖 Sözlük (${KD_GLOSSARY_DB.length})`;
      const semaBtn = actionsRow.querySelector('.p-sema');
      if (semaBtn && semaBtn.nextSibling) actionsRow.insertBefore(btn, semaBtn.nextSibling);
      else actionsRow.appendChild(btn);

      const st = document.createElement('style');
      st.textContent = `
        .kd-exec-actions-row { grid-template-columns: repeat(10, minmax(0, 1fr)) !important; }
        body.split-open .kd-exec-actions-row { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }
        body.split-open .kd-exec-pill.p-video { display: none !important; }
        body.split-open.kd-split-drawer-open .kd-exec-pill.p-video { display: inline-flex !important; }
      `;
      document.head.appendChild(st);
      const moreBtn = document.getElementById('kdSplitMoreBtn');
      if (moreBtn) moreBtn.innerHTML = '🔽 +6 Araç Aç';
    } else {
      const topBtn = document.getElementById('kdTopGlossaryBtn');
      if (topBtn) topBtn.innerHTML = `📖 Sözlük (${KD_GLOSSARY_DB.length})`;
    }

    const splitTabs = document.querySelector('.split-panel .split-tabs');
    if (splitTabs) {
      let sBtn = document.getElementById('splitTabGlossaryBtn');
      if (!sBtn) {
        sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.id = 'splitTabGlossaryBtn';
        sBtn.className = 'split-tab-btn';
        sBtn.onclick = () => openGlossaryModal();
        splitTabs.appendChild(sBtn);
      }
      sBtn.innerHTML = `📖 Sözlük (${KD_GLOSSARY_DB.length})`;
    }

    const heroKBtn = document.getElementById('heroTopKilavuzBtn');
    if (heroKBtn) {
      let gBtn = document.getElementById('heroTopGlossaryBtn');
      if (!gBtn) {
        gBtn = document.createElement('button');
        gBtn.id = 'heroTopGlossaryBtn';
        gBtn.type = 'button';
        gBtn.onclick = () => openGlossaryModal();
        gBtn.style.cssText = 'background:linear-gradient(135deg,#f59e0b 0%,#b45309 100%); color:#ffffff; border:1.5px solid #fde68a; padding:5px 14px; border-radius:99px; font-size:0.75rem; font-weight:800; cursor:pointer; box-shadow:0 3px 10px rgba(245,158,11,0.35); margin-right:6px;';
        heroKBtn.parentNode.insertBefore(gBtn, heroKBtn);
      }
      gBtn.innerHTML = `📖 Hukuk & İmar Terimler Sözlüğü (${KD_GLOSSARY_DB.length} Terim)`;
    }

    // Sol Fihrist Genel Arama Kutusunu Şapkasız ve Fuzzy Duyarlı Yap
    const searchInput = document.getElementById('fihristSearch');
    if (searchInput && !searchInput.dataset.fuzzyUpgraded) {
      searchInput.dataset.fuzzyUpgraded = '1';
      searchInput.addEventListener('input', function() {
        const qRaw = this.value.trim();
        const globalResBox = document.getElementById('globalSearchResults');
        if (!globalResBox || qRaw.length < 2) return;

        if (typeof GLOBAL_INDEX !== 'undefined' && Array.isArray(GLOBAL_INDEX)) {
          const matches = [];
          GLOBAL_INDEX.forEach(item => {
            const score = computeSmartMatchScore(qRaw, item.title, `${item.title} ${item.keys || ''}`);
            if (score > 0) matches.push({ item, score });
          });
          matches.sort((a, b) => b.score - a.score);
          if (matches.length > 0) {
            globalResBox.style.display = 'block';
            globalResBox.innerHTML = `<div style="font-size:0.71rem; color:#fbbf24; font-weight:700; padding:4px 6px; border-bottom:1px solid #334155; margin-bottom:4px;">🌐 Akıllı Arama Sonuçları (${matches.length})</div>` +
              matches.slice(0, 18).map(({ item }) => `
                <a href="${item.url}" style="display:block; padding:6px 8px; color:#f1f5f9; text-decoration:none; font-size:0.76rem; border-radius:5px; margin-bottom:3px; background:#0f172a; border-left:3px solid #fbbf24;">
                  <strong style="color:#38bdf8;">[${item.cilt}]</strong> ${item.title}
                </a>
              `).join('');
          }
        }
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectGlossaryStyles();
    registerGlossaryInGlobalSearchAndLawDB();
    setTimeout(() => {
      injectGlossaryButtonsAndUpgradeSidebarSearch();
      setupLiveGlossaryUnderliningEverywhere();
    }, 550);
  });
})();
// 27. ŞEMA 26 (AŞAMA 0–10 KUTULARI) TIKLAMA YÖNLENDİRİCİSİ VE SVG İÇİ SÖZLÜK ÇAKIŞMASI KORUMASI
(function initSema26BoxClickFixAndSvgProtection() {

  // 1. AŞAMA 0–10 KUTULARINA TIKLANDIĞINDA REHBERİ AÇIP İLGİLİ AŞAMA KARTINA İNEN MERKEZİ FONKSİYON
  window.goToAzStageCard = function(stageIdx, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();

    // Tam Ekran Şema veya Şema Galerisi açıksa önce onları kapat
    if (typeof closeSchemaFullscreen === 'function') closeSchemaFullscreen(true);
    if (typeof closeSemaGalleryModal === 'function') closeSemaGalleryModal();

    // A'dan Z'ye Rehber penceresini 1. Sekmede aç
    if (typeof openMasterGuideModal === 'function') {
      openMasterGuideModal(1);
    }

    // Hedef Aşama (0–10) kartını bul, kaydır ve altın çerçeveyle vurgula
    setTimeout(() => {
      const targetCard = document.getElementById('az-stage-card-' + stageIdx);
      const guideBody = document.getElementById('masterGuideBody');
      if (!targetCard) return;

      document.querySelectorAll('.kd-target-arrived').forEach(el => el.classList.remove('kd-target-arrived'));
      targetCard.classList.add('kd-target-arrived');

      if (guideBody) {
        const bodyRect = guideBody.getBoundingClientRect();
        const cardRect = targetCard.getBoundingClientRect();
        const scrollTarget = guideBody.scrollTop + (cardRect.top - bodyRect.top) - 18;
        guideBody.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' });
      } else {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      setTimeout(() => {
        targetCard.classList.remove('kd-target-arrived');
      }, 3200);
    }, 90);
  };

  // 2. SVG ŞEMALARININ İÇİNDEKİ METİNLERE YANLIŞLIKLA EKLENEN SÖZLÜK SPAN'LARINI TEMİZLE
  function cleanGlossarySpansInsideAllSvgs(rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll('svg .kd-glossary-term').forEach(span => {
      const parent = span.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(span.textContent), span);
        parent.normalize();
      }
    });
  }

  // 3. ŞEMA 26 İÇİNDEKİ 11 KUTUNUN (AŞAMA 0..10) ONCLICK BAĞLANTILARINI GÜNCELLE
  function rebindSema26StageBoxes(rootEl) {
    const scope = rootEl || document;
    cleanGlossarySpansInsideAllSvgs(scope);

    // Veri tabanındaki Şema 26 metnini de güncelle (Galeri ve Tam Ekran için)
    if (typeof VISUAL_DIAGRAMS_DB !== 'undefined' && Array.isArray(VISUAL_DIAGRAMS_DB)) {
      const s26 = VISUAL_DIAGRAMS_DB.find(x => x.id === 'sema-26-asama-0-10-master-harita');
      if (s26 && s26.svgHtml) {
        s26.svgHtml = s26.svgHtml.replace(
          /onclick="if\(document\.getElementById\('az-stage-card-(\d+)'\)\)[^"]+"/g,
          'onclick="goToAzStageCard($1, event)"'
        );
      }
    }

    // Sayfada, Rehberde, Galeride veya Tam Ekranda çizilmiş olan tüm Şema 26 kutularını bağla
    scope.querySelectorAll('svg g[onclick*="az-stage-card-"], svg g[onclick*="goToAzStageCard"]').forEach(g => {
      const attr = g.getAttribute('onclick') || '';
      const match = attr.match(/(?:az-stage-card-|goToAzStageCard\()(\d+)/);
      if (match) {
        const idx = parseInt(match[1], 10);
        g.setAttribute('onclick', `goToAzStageCard(${idx}, event)`);
        g.style.cursor = 'pointer';
      }
    });
  }

  // Rehber, Şema Galerisi veya Tam Ekran açıldığında da kutuları otomatik bağla
  ['openMasterGuideModal', 'openSemaGalleryModal', 'openSchemaFullscreenFromCard'].forEach(fnName => {
    const orig = window[fnName];
    if (typeof orig === 'function' && !orig._s26Bound) {
      const wrapped = function(...args) {
        const res = orig.apply(this, args);
        setTimeout(() => rebindSema26StageBoxes(document), 60);
        return res;
      };
      wrapped._s26Bound = true;
      window[fnName] = wrapped;
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => rebindSema26StageBoxes(document), 620);
  });
})();
// 28. GELİŞMİŞ NOT YÖNETİM MERKEZİ (AKORDEON LİSTE, DÜZENLEME, VAZGEÇ/SIFIRLA, FİLTRE/ARAMA, SEÇİLİ PDF YAZDIRMA) VE DIŞARIDAN KOPYALA-YAPIŞTIR SEMBOLLERİNİ TEMİZLEME MOTORU
(function initAdvancedNotesManagerAndPasteCleaner() {

  let editingNoteId = null;
  let activeNoteFilterCat = 'Tümü';
  let selectedNoteIds = new Set();
  let expandedNoteIds = new Set();
  let allNotesExpanded = false;

  // 1. DIŞARIDAN KOPYALA-YAPIŞTIR BOZUK SEMBOL, PDF FONTU VE TÜRKÇE KODLAMA TEMİZLEYİCİ
  function cleanExternalCopiedText(rawStr) {
    if (!rawStr) return '';
    let s = String(rawStr);

    // a) macOS NFD parçalanmış Türkçe karakterleri (i + nokta, s + çengel vb.) tek harfe (NFC) birleştir
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFC');
    }

    // b) Bozuk UTF-8 / Windows-1254 (Mojibake) Türkçe karakter dizilerini düzelt
    const mojibakeMap = [
      [/Ä±/g, 'ı'], [/Ä°/g, 'İ'], [/ÅŸ/g, 'ş'], [/Åž/g, 'Ş'],
      [/ÄŸ/g, 'ğ'], [/Äž/g, 'Ğ'], [/Ã§/g, 'ç'], [/Ã‡/g, 'Ç'],
      [/Ã¶/g, 'ö'], [/Ã–/g, 'Ö'], [/Ã¼/g, 'ü'], [/Ãœ/g, 'Ü'],
      [/Ã¢/g, 'â'], [/Ã‚/g, 'Â'], [/Ã®/g, 'î'], [/Ã»/g, 'û'],
      [/â€œ|â€\u009d|â€ž/g, '"'], [/â€™|â€˜/g, "'"],
      [/â€“/g, '–'], [/â€”/g, '—'], [/â€¢/g, '•'], [/â€¦/g, '...'],
      [/Â /g, ' '], [/Â/g, '']
    ];
    mojibakeMap.forEach(([rgx, rep]) => { s = s.replace(rgx, rep); });

    // c) PDF birleşik harflerini (Ligatürler: ﬁ, ﬂ, ﬀ, ﬃ, ﬄ) normal harflere dönüştür
    s = s
      .replace(/\uFB00/g, 'ff')
      .replace(/\uFB01/g, 'fi')
      .replace(/\uFB02/g, 'fl')
      .replace(/\uFB03/g, 'ffi')
      .replace(/\uFB04/g, 'ffl');

    // d) Word / PDF Wingdings & Symbol özel alan (PUA \uE000-\uF8FF) madde işaretlerini temiz '• ' yap
    s = s
      .replace(/[\uF0B7\uF0A7\uF076\uF0D8\uF0FC\uF0E8\uF0A8\u25AA\u25CF\u25CB\u25A0\u25C6]/g, '• ')
      .replace(/[\uE000-\uF8FF]/g, '') // Kalan tüm özel PDF font sembollerini sil
      .replace(/\uFFFD/g, '');         // Bozuk karakter () sembollerini sil

    // e) Ortadan bölünmüş yalnız (yetim) UTF-16 vekil karakterlerini (broken surrogates) temizle
    s = s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');

    // f) Görünmez kontrol karakterlerini, sıfır genişlikli boşlukları ve PDF satır sonu gizli tirelerini temizle
    s = s
      .replace(/\u00AD\s*\n\s*/g, '') // PDF satır sonu kelime bölme tiresini birleştir
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u2028\u2029\uFEFF]/g, '')
      .replace(/\u00A0/g, ' ');       // Bölünmez boşlukları normal boşluk yap

    // g) Varsa LaTeX kalıntılarını temizle ve aşırı boşlukları dengele
    if (typeof cleanLatexString === 'function') {
      s = cleanLatexString(s);
    }
    s = s
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return s;
  }

  window.cleanExternalCopiedText = cleanExternalCopiedText;

  // Mevcut kayıtlı notlarda daha önceden oluşmuş bozuk semboller varsa açılışta otomatik onar
  function sanitizeExistingSavedNotesInStorage() {
    if (typeof getSavedNotes !== 'function') return;
    const notes = getSavedNotes();
    if (!Array.isArray(notes) || notes.length === 0) return;
    let changed = false;
    notes.forEach(n => {
      const cCat = cleanExternalCopiedText(n.cat || '📌 Önemli');
      const cSrc = cleanExternalCopiedText(n.src || 'Çalışma Notu');
      const cQuote = cleanExternalCopiedText(n.quote || '');
      const cText = cleanExternalCopiedText(n.text || '');
      if (cCat !== n.cat || cSrc !== n.src || cQuote !== n.quote || cText !== n.text) {
        n.cat = cCat; n.src = cSrc; n.quote = cQuote; n.text = cText;
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    }
  }

  // 2. GELİŞMİŞ NOTLAR BÖLÜMÜ STİLLERİ
  function injectAdvancedNotesStyles() {
    if (document.getElementById('kdAdvancedNotesStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdAdvancedNotesStyles';
    st.textContent = `
      .kd-note-drawer-header {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        color: #ffffff;
        padding: 9px 13px;
        border-radius: 8px;
        font-size: 0.82rem;
        font-weight: 800;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        margin-bottom: 8px;
        border: 1px solid #3b82f6;
        user-select: none;
      }
      .kd-note-drawer-header.edit-mode {
        background: linear-gradient(135deg, #b45309 0%, #78350f 100%);
        border-color: #fbbf24;
      }
      .kd-note-filter-bar {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 9px 10px;
        margin-bottom: 10px;
      }
      .kd-note-cat-pill {
        background: #f1f5f9;
        color: #334155;
        border: 1px solid #cbd5e1;
        padding: 3px 9px;
        border-radius: 99px;
        font-size: 0.71rem;
        font-weight: 800;
        cursor: pointer;
        transition: 0.15s;
      }
      .kd-note-cat-pill.active, .kd-note-cat-pill:hover {
        background: #0f172a;
        color: #fbbf24;
        border-color: #0f172a;
      }
      /* Kompakt Tek Satırlık Akordeon Not Kartı */
      .kd-acc-note-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-left: 5px solid #d97706;
        border-radius: 8px;
        margin-bottom: 7px;
        overflow: hidden;
        transition: box-shadow 0.15s ease, border-color 0.15s ease;
      }
      .kd-acc-note-card:hover {
        border-color: #94a3b8;
        box-shadow: 0 3px 10px rgba(15,23,42,0.07);
      }
      .kd-acc-note-card.pinned {
        border-left-color: #eab308;
        background: #fefce8;
      }
      .kd-acc-note-card.cat-onemli { border-left-color: #dc2626; }
      .kd-acc-note-card.cat-sinav  { border-left-color: #2563eb; }
      .kd-acc-note-card.cat-saha   { border-left-color: #059669; }
      .kd-acc-note-card.cat-risk   { border-left-color: #7c3aed; }

      .kd-acc-note-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 8px 10px;
        cursor: pointer;
        user-select: none;
      }
      .kd-acc-note-left {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        flex: 1;
      }
      .kd-acc-cat-badge {
        font-size: 0.69rem;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 5px;
        white-space: nowrap;
        flex-shrink: 0;
        background: #f1f5f9;
        color: #0f172a;
        border: 1px solid #cbd5e1;
      }
      .kd-acc-title-text {
        font-size: 0.81rem;
        font-weight: 800;
        color: #0f172a;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1;
      }
      .kd-acc-note-right {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .kd-acc-icon-btn {
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        color: #334155;
        border-radius: 5px;
        padding: 2px 6px;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.15s;
      }
      .kd-acc-icon-btn:hover {
        background: #e2e8f0;
        color: #0f172a;
      }
      .kd-acc-note-body {
        display: none;
        padding: 9px 12px 11px 12px;
        border-top: 1px dashed #cbd5e1;
        background: #ffffff;
        font-size: 0.83rem;
        line-height: 1.55;
      }
      .kd-acc-note-card.open .kd-acc-note-body {
        display: block;
      }
    `;
    document.head.appendChild(st);
  }

  // 3. SAĞ İKİZ EKRANDAKİ NOTLAR GÖRÜNÜMÜNÜ (#splitNotesView) YENİ MİMARİYE DÖNÜŞTÜR
  function upgradeSplitNotesViewDOM() {
    const notesView = document.getElementById('splitNotesView');
    if (!notesView || notesView.dataset.upgradedNotes === '1') return;
    notesView.dataset.upgradedNotes = '1';

    const activeCilt = document.body.getAttribute('data-cilt') || '1';
    const defaultSrc = activeCilt === '0' ? 'Ana Sayfa / Genel Not' : `Cilt ${activeCilt} Notu`;

    notesView.innerHTML = `
      <!-- AÇILIR/KAPANIR YENİ NOT EKLEME & DÜZENLEME BAŞLIĞI -->
      <div id="kdNoteDrawerHeader" class="kd-note-drawer-header" onclick="toggleNoteFormDrawer()">
        <span id="kdNoteDrawerTitle">➕ Yeni Not Ekle / Metin Yapıştır</span>
        <span id="kdNoteDrawerArrow" style="font-size:0.74rem; color:#fde047;">▾ Formu Gizle / Aç</span>
      </div>

      <!-- NOT GİRİŞ / DÜZENLEME FORMU -->
      <div class="note-form" id="kdNoteFormBox" style="display:block; margin-bottom:10px; padding:10px; border:1.5px solid #93c5fd; border-radius:8px; background:#f8fafc;">
        <div style="display:grid; grid-template-columns: 145px 1fr; gap:7px; margin-bottom:7px;">
          <select id="noteCat" style="margin:0; font-weight:700;">
            <option value="📌 Önemli">📌 Önemli</option>
            <option value="🎓 Sınav / Ders">🎓 Sınav / Ders</option>
            <option value="🏗️ Saha / Parsel">🏗️ Saha / Parsel</option>
            <option value="⚠️ Mevzuat / Risk">⚠️ Mevzuat / Risk</option>
          </select>
          <input type="text" id="noteSource" value="${defaultSrc}" data-default-src="${defaultSrc}" placeholder="Konu Başlığı / Kaynak (Örn: FİZİBİLİTEYE DAHİL ET, Madde 15/8 vb.)" style="margin:0; font-weight:700;">
        </div>
        <textarea id="noteQuote" rows="2" placeholder="Seçilen metin veya dışarıdan yapıştırılan alıntı (Bozuk PDF/Word sembolleri otomatik temizlenir)..." style="background:#fefce8; margin-bottom:6px; resize:vertical;"></textarea>
        <textarea id="noteText" rows="3" placeholder="Kendi notunuzu, açıklamanızı veya değerlendirmenizi buraya yazın..." style="margin-bottom:8px; resize:vertical;"></textarea>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" id="kdSaveNoteBtn" onclick="saveUserNote()" style="background:#059669; color:#fff; border:none; padding:7px 14px; border-radius:6px; font-weight:800; font-size:0.8rem; cursor:pointer; flex:2;">➕ Notu Kaydet</button>
          <button type="button" onclick="cleanCurrentNoteFormFields()" style="background:#0284c7; color:#fff; border:none; padding:7px 10px; border-radius:6px; font-weight:700; font-size:0.75rem; cursor:pointer;" title="Yapıştırılan metindeki bozuk sembolleri ve fazla boşlukları temizle">🧹 Metni Temizle</button>
          <button type="button" id="kdCancelNoteBtn" onclick="cancelAndResetNoteForm()" style="background:#dc2626; color:#fff; border:none; padding:7px 12px; border-radius:6px; font-weight:800; font-size:0.78rem; cursor:pointer; flex:1;" title="Yazılanları iptal et ve kutu boyutlarını varsayılana döndür">✕ Vazgeç / Sıfırla</button>
        </div>
      </div>

      <!-- ARAMA, SINIF FİLTRESİ VE TOPLU İŞLEM BARI -->
      <div class="kd-note-filter-bar">
        <div style="display:flex; gap:6px; align-items:center; margin-bottom:7px;">
          <input type="text" id="kdNoteSearchInput" placeholder="🔍 Notlarımda kelime veya konu ara (Örn: fizibilite, tevhit, TAKS)..." oninput="renderUserNotes()" style="flex:1; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:6px; font-size:0.8rem; outline:none;">
          <button type="button" onclick="document.getElementById('kdNoteSearchInput').value=''; renderUserNotes();" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:0.73rem; font-weight:700; cursor:pointer;">Temizle</button>
        </div>

        <!-- Kategori Sekmeleri -->
        <div id="kdNoteCatFilterBar" style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px; padding-bottom:7px; border-bottom:1px solid #f1f5f9;">
          <button type="button" class="kd-note-cat-pill active" data-cat="Tümü" onclick="setNoteFilterCat('Tümü')">Tümü</button>
          <button type="button" class="kd-note-cat-pill" data-cat="⭐ Sabit" onclick="setNoteFilterCat('⭐ Sabit')">⭐ Sabitlenenler</button>
          <button type="button" class="kd-note-cat-pill" data-cat="📌 Önemli" onclick="setNoteFilterCat('📌 Önemli')">📌 Önemli</button>
          <button type="button" class="kd-note-cat-pill" data-cat="🎓 Sınav / Ders" onclick="setNoteFilterCat('🎓 Sınav / Ders')">🎓 Sınav / Ders</button>
          <button type="button" class="kd-note-cat-pill" data-cat="🏗️ Saha / Parsel" onclick="setNoteFilterCat('🏗️ Saha / Parsel')">🏗️ Saha / Parsel</button>
          <button type="button" class="kd-note-cat-pill" data-cat="⚠️ Mevzuat / Risk" onclick="setNoteFilterCat('⚠️ Mevzuat / Risk')">⚠️ Mevzuat / Risk</button>
        </div>

        <!-- Seçim, PDF Yazdırma, Kopyalama ve Tümünü Aç/Kapat Barı -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.75rem;">
          <div style="display:flex; align-items:center; gap:6px;">
            <button type="button" onclick="toggleSelectAllNotes()" style="background:#f8fafc; color:#0f172a; border:1px solid #94a3b8; padding:4px 8px; border-radius:5px; font-size:0.72rem; font-weight:800; cursor:pointer;">☑️ Tümünü Seç / Kaldır</button>
            <button type="button" id="kdExpandAllNotesBtn" onclick="toggleExpandAllNotes()" style="background:#f8fafc; color:#0f172a; border:1px solid #94a3b8; padding:4px 8px; border-radius:5px; font-size:0.72rem; font-weight:700; cursor:pointer;">▾ Tümünü Aç</button>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            <button type="button" id="kdPrintSelectedPdfBtn" onclick="printSelectedUserNotesPDF()" style="background:#2563eb; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-size:0.73rem; font-weight:800; cursor:pointer;">🖨️ Seçilileri PDF Yazdır</button>
            <button type="button" onclick="copySelectedNotesToClipboard(this)" style="background:#059669; color:#fff; border:none; padding:5px 9px; border-radius:5px; font-size:0.73rem; font-weight:700; cursor:pointer;" title="Seçili notları panoya kopyala">📋 Kopyala</button>
            <button type="button" onclick="exportNotesTxt()" style="background:#1e293b; color:#fff; border:none; padding:5px 8px; border-radius:5px; font-size:0.72rem; cursor:pointer;">💾 .TXT</button>
            <button type="button" onclick="clearAllNotes()" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; padding:4px 7px; border-radius:5px; font-size:0.71rem; font-weight:700; cursor:pointer;" title="Tüm notları sil">🗑️</button>
          </div>
        </div>
      </div>

      <!-- KAYITLI NOTLAR KOMPAKT AKORDEON LİSTESİ -->
      <div id="notesListContainer"></div>
    `;

    // Form içindeki kutulara dışarıdan yapıştırma (paste) yapıldığında anında bozuk sembolleri temizle!
    ['noteSource', 'noteQuote', 'noteText'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('paste', function(e) {
        const clip = e.clipboardData || window.clipboardData;
        if (!clip) return;
        const pastedText = clip.getData('text/plain');
        if (!pastedText) return;
        e.preventDefault();
        const cleaned = cleanExternalCopiedText(pastedText);
        const start = this.selectionStart || 0;
        const end = this.selectionEnd || 0;
        const val = this.value || '';
        this.value = val.slice(0, start) + cleaned + val.slice(end);
        this.selectionStart = this.selectionEnd = start + cleaned.length;
      });
    });
  }

  // 4. FORM AÇ/KAPAT, VAZGEÇ/SIFIRLA, METİN TEMİZLE VE DÜZENLEME FONKSİYONLARI
  window.toggleNoteFormDrawer = function(forceOpen) {
    const box = document.getElementById('kdNoteFormBox');
    const arrow = document.getElementById('kdNoteDrawerArrow');
    if (!box) return;
    const willOpen = (typeof forceOpen === 'boolean') ? forceOpen : (box.style.display === 'none');
    box.style.display = willOpen ? 'block' : 'none';
    if (arrow) arrow.textContent = willOpen ? '▴ Formu Gizle' : '▾ Formu Aç';
  };

  window.cleanCurrentNoteFormFields = function() {
    ['noteSource', 'noteQuote', 'noteText'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.value) el.value = cleanExternalCopiedText(el.value);
    });
  };

  // VAZGEÇ / SIFIRLA: Alanları temizler, düzenleme modundan çıkar ve büyütülmüş textarea boyutlarını varsayılana döndürür
  window.cancelAndResetNoteForm = function() {
    editingNoteId = null;
    const catEl = document.getElementById('noteCat');
    const srcEl = document.getElementById('noteSource');
    const quoteEl = document.getElementById('noteQuote');
    const textEl = document.getElementById('noteText');
    const headerEl = document.getElementById('kdNoteDrawerHeader');
    const titleEl = document.getElementById('kdNoteDrawerTitle');
    const saveBtn = document.getElementById('kdSaveNoteBtn');

    if (catEl) catEl.value = '📌 Önemli';
    if (srcEl) srcEl.value = srcEl.getAttribute('data-default-src') || 'Çalışma Notu';
    if (quoteEl) {
      quoteEl.value = '';
      quoteEl.style.height = ''; // Elle büyütülmüş pencere boyutunu varsayılana sıfırlar
      quoteEl.rows = 2;
    }
    if (textEl) {
      textEl.value = '';
      textEl.style.height = '';  // Elle büyütülmüş pencere boyutunu varsayılana sıfırlar
      textEl.rows = 3;
    }
    if (headerEl) headerEl.classList.remove('edit-mode');
    if (titleEl) titleEl.textContent = '➕ Yeni Not Ekle / Metin Yapıştır';
    if (saveBtn) {
      saveBtn.textContent = '➕ Notu Kaydet';
      saveBtn.style.background = '#059669';
    }
  };

  window.startEditUserNote = function(noteId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const notes = getSavedNotes();
    const target = notes.find(n => n.id === noteId);
    if (!target) return;

    editingNoteId = noteId;
    toggleNoteFormDrawer(true);

    const catEl = document.getElementById('noteCat');
    const srcEl = document.getElementById('noteSource');
    const quoteEl = document.getElementById('noteQuote');
    const textEl = document.getElementById('noteText');
    const headerEl = document.getElementById('kdNoteDrawerHeader');
    const titleEl = document.getElementById('kdNoteDrawerTitle');
    const saveBtn = document.getElementById('kdSaveNoteBtn');

    if (catEl) catEl.value = target.cat || '📌 Önemli';
    if (srcEl) srcEl.value = target.src || '';
    if (quoteEl) {
      quoteEl.value = target.quote || '';
      quoteEl.style.height = '';
    }
    if (textEl) {
      textEl.value = target.text || '';
      textEl.style.height = '';
    }
    if (headerEl) headerEl.classList.add('edit-mode');
    if (titleEl) titleEl.textContent = '✏️ Kayıtlı Notu Düzenliyorsunuz';
    if (saveBtn) {
      saveBtn.textContent = '💾 Değişiklikleri Güncelle';
      saveBtn.style.background = '#d97706';
    }

    const splitBody = document.querySelector('.split-body');
    if (splitBody) splitBody.scrollTo({ top: 0, behavior: 'smooth' });
    if (textEl) textEl.focus();
  };

  window.togglePinUserNote = function(noteId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const notes = getSavedNotes();
    const target = notes.find(n => n.id === noteId);
    if (!target) return;
    target.pinned = !target.pinned;
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    renderUserNotes();
  };

  // KAYDET VEYA GÜNCELLE
  window.saveUserNote = function() {
    const cat = cleanExternalCopiedText(document.getElementById('noteCat')?.value || '📌 Önemli');
    const src = cleanExternalCopiedText(document.getElementById('noteSource')?.value || 'Çalışma Notu') || 'Çalışma Notu';
    const quote = cleanExternalCopiedText(document.getElementById('noteQuote')?.value || '');
    const text = cleanExternalCopiedText(document.getElementById('noteText')?.value || '');

    if (!quote && !text) {
      alert('Lütfen bir metin seçin veya not alanına açıklama yazın.');
      return;
    }

    const notes = getSavedNotes();
    if (editingNoteId !== null) {
      const idx = notes.findIndex(n => n.id === editingNoteId);
      if (idx >= 0) {
        notes[idx] = {
          ...notes[idx],
          cat,
          src,
          quote,
          text,
          updatedAt: new Date().toLocaleString('tr-TR')
        };
        expandedNoteIds.add(editingNoteId);
      }
    } else {
      const newId = Date.now();
      notes.unshift({
        id: newId,
        date: new Date().toLocaleString('tr-TR'),
        cat,
        src,
        quote,
        text,
        pinned: false
      });
      expandedNoteIds.add(newId);
    }

    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    cancelAndResetNoteForm();
    renderUserNotes();
  };

  // 5. AKORDEON LİSTE, FİLTRELEME VE SEÇİM YÖNETİMİ
  window.setNoteFilterCat = function(cat) {
    activeNoteFilterCat = cat;
    document.querySelectorAll('#kdNoteCatFilterBar .kd-note-cat-pill').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
    });
    renderUserNotes();
  };

  window.toggleNoteAccordionItem = function(noteId) {
    if (expandedNoteIds.has(noteId)) expandedNoteIds.delete(noteId);
    else expandedNoteIds.add(noteId);
    const card = document.getElementById('kd-note-card-' + noteId);
    if (card) card.classList.toggle('open', expandedNoteIds.has(noteId));
  };

  window.toggleExpandAllNotes = function() {
    const filtered = getFilteredNotesList();
    allNotesExpanded = !allNotesExpanded;
    if (allNotesExpanded) {
      filtered.forEach(n => expandedNoteIds.add(n.id));
    } else {
      expandedNoteIds.clear();
    }
    const btn = document.getElementById('kdExpandAllNotesBtn');
    if (btn) btn.textContent = allNotesExpanded ? '▴ Tümünü Kapat' : '▾ Tümünü Aç';
    renderUserNotes();
  };

  window.toggleSelectSingleNote = function(noteId, cbEl, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (cbEl.checked) selectedNoteIds.add(noteId);
    else selectedNoteIds.delete(noteId);
    updateSelectedPdfButtonLabel();
  };

  window.toggleSelectAllNotes = function() {
    const filtered = getFilteredNotesList();
    const allSelected = filtered.length > 0 && filtered.every(n => selectedNoteIds.has(n.id));
    if (allSelected) {
      filtered.forEach(n => selectedNoteIds.delete(n.id));
    } else {
      filtered.forEach(n => selectedNoteIds.add(n.id));
    }
    renderUserNotes();
  };

  function updateSelectedPdfButtonLabel() {
    const btn = document.getElementById('kdPrintSelectedPdfBtn');
    if (!btn) return;
    const count = selectedNoteIds.size;
    btn.textContent = count > 0 ? `🖨️ Seçilileri PDF Yazdır (${count})` : '🖨️ Tümünü PDF Yazdır';
  }

  function normSearchTR(s) {
    return String(s || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/[âá]/g, 'a').replace(/[îí]/g, 'i').replace(/[ûú]/g, 'u')
      .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
      .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');
  }

  function getFilteredNotesList() {
    const notes = getSavedNotes();
    const qRaw = (document.getElementById('kdNoteSearchInput')?.value || '').trim();
    const qNorm = normSearchTR(qRaw);

    // Sabitlenenleri (pinned) en üste sırala
    const sorted = [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    return sorted.filter(n => {
      if (activeNoteFilterCat === '⭐ Sabit' && !n.pinned) return false;
      if (activeNoteFilterCat !== 'Tümü' && activeNoteFilterCat !== '⭐ Sabit' && n.cat !== activeNoteFilterCat) return false;
      if (!qNorm) return true;
      const hay = normSearchTR(`${n.cat} ${n.src} ${n.quote || ''} ${n.text || ''}`);
      return hay.includes(qNorm);
    });
  }

  function getCatColorClass(cat) {
    if (!cat) return '';
    if (cat.includes('Önemli')) return 'cat-onemli';
    if (cat.includes('Sınav')) return 'cat-sinav';
    if (cat.includes('Saha')) return 'cat-saha';
    if (cat.includes('Mevzuat') || cat.includes('Risk')) return 'cat-risk';
    return '';
  }

  function escapeHtmlSafe(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // KOMPAKT AKORDEON LİSTE RENDER MOTORU
  window.renderUserNotes = function() {
    upgradeSplitNotesViewDOM();
    const allNotes = getSavedNotes();
    const b1 = document.getElementById('noteCountBadge');
    const b2 = document.getElementById('splitNoteCount');
    if (b1) b1.textContent = allNotes.length;
    if (b2) b2.textContent = allNotes.length;

    const container = document.getElementById('notesListContainer');
    if (!container) return;

    const filtered = getFilteredNotesList();
    updateSelectedPdfButtonLabel();

    if (allNotes.length === 0) {
      container.innerHTML = `<div style="text-align:center; padding:18px; color:#64748b; font-size:0.82rem; background:#fff; border-radius:8px; border:1px dashed #cbd5e1;">Henüz kayıtlı notunuz yok. Sol ekrandan bir metni fareyle seçip ekleyebilir veya yukarıdan yazabilirsiniz.</div>`;
      return;
    }

    if (filtered.length === 0) {
      container.innerHTML = `<div style="text-align:center; padding:18px; color:#64748b; font-size:0.82rem; background:#fff; border-radius:8px; border:1px dashed #cbd5e1;">Seçili sınıf veya arama kelimesine uygun not bulunamadı.</div>`;
      return;
    }

    container.innerHTML = filtered.map(n => {
      const isOpen = expandedNoteIds.has(n.id);
      const isChecked = selectedNoteIds.has(n.id);
      const catClass = getCatColorClass(n.cat);
      const shortPreview = cleanExternalCopiedText(n.src || n.text || n.quote || 'Not');
      const shortDate = (n.date || '').split(' ')[0] || n.date || '';

      return `
        <div class="kd-acc-note-card ${catClass} ${n.pinned ? 'pinned' : ''} ${isOpen ? 'open' : ''}" id="kd-note-card-${n.id}">
          <div class="kd-acc-note-head" onclick="toggleNoteAccordionItem(${n.id})">
            <div class="kd-acc-note-left">
              <input type="checkbox" ${isChecked ? 'checked' : ''} onclick="toggleSelectSingleNote(${n.id}, this, event)" title="PDF yazdırma veya kopyalama için seç" style="width:15px; height:15px; cursor:pointer; flex-shrink:0;">
              <span class="kd-acc-cat-badge">${escapeHtmlSafe(n.cat)}</span>
              <span class="kd-acc-title-text" title="${escapeHtmlSafe(shortPreview)}">${n.pinned ? '⭐ ' : ''}${escapeHtmlSafe(shortPreview)}</span>
            </div>
            <div class="kd-acc-note-right">
              <span style="font-size:0.68rem; color:#64748b; margin-right:2px;">${escapeHtmlSafe(shortDate)}</span>
              <button type="button" class="kd-acc-icon-btn" onclick="togglePinUserNote(${n.id}, event)" title="En üste sabitle / kaldır">${n.pinned ? '⭐' : '☆'}</button>
              <button type="button" class="kd-acc-icon-btn" style="color:#0284c7; border-color:#7dd3fc;" onclick="startEditUserNote(${n.id}, event)" title="Bu notu düzenle">✏️ Düzenle</button>
              <button type="button" class="kd-acc-icon-btn" style="color:#dc2626; border-color:#fecaca;" onclick="event.stopPropagation(); deleteUserNote(${n.id})" title="Notu sil">✕</button>
            </div>
          </div>
          <div class="kd-acc-note-body">
            <div style="font-size:0.72rem; color:#64748b; margin-bottom:6px; display:flex; justify-content:space-between;">
              <span>📂 <strong>Konu / Kaynak:</strong> ${escapeHtmlSafe(n.src)}</span>
              <span>🕒 ${escapeHtmlSafe(n.date)}${n.updatedAt ? ' (Güncellendi: ' + escapeHtmlSafe(n.updatedAt) + ')' : ''}</span>
            </div>
            ${n.quote ? `<div class="note-quote" style="margin-bottom:7px; white-space:pre-wrap;">"${escapeHtmlSafe(n.quote)}"</div>` : ''}
            ${n.text ? `<div style="color:#0f172a; white-space:pre-wrap; font-weight:500;">${escapeHtmlSafe(n.text)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');
  };

  // 6. SEÇİLİ NOTLARI KURUMSAL PDF OLARAK YAZDIRMA VE PANOYA KOPYALAMA
  function getNotesForExportAction() {
    const filtered = getFilteredNotesList();
    if (selectedNoteIds.size > 0) {
      return filtered.filter(n => selectedNoteIds.has(n.id));
    }
    return filtered;
  }

  window.printSelectedUserNotesPDF = function() {
    const list = getNotesForExportAction();
    if (list.length === 0) {
      alert('Yazdırılacak not bulunamadı.');
      return;
    }
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>Kentsel Dönüşüm Kütüphanesi - Seçili Çalışma Notları (PDF)</title>
      <style>
        @page { size: A4; margin: 16mm; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; line-height: 1.55; margin: 0; padding: 0; }
        .pdf-header { border-bottom: 3px solid #0f172a; padding-bottom: 10px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
        .pdf-header h1 { font-size: 1.2rem; margin: 0; color: #0f172a; }
        .pdf-meta { font-size: 0.78rem; color: #475569; }
        .pdf-note-card { border: 1.5px solid #cbd5e1; border-left: 5px solid #0284c7; border-radius: 8px; padding: 11px 14px; margin-bottom: 12px; page-break-inside: avoid; background: #ffffff; }
        .pdf-note-top { display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 800; color: #1e3a8a; margin-bottom: 6px; border-bottom: 1px solid #f1f5f9; padding-bottom: 4px; }
        .pdf-quote { background: #fef9c3; border-left: 3px solid #eab308; padding: 7px 10px; font-style: italic; font-size: 0.82rem; margin-bottom: 7px; border-radius: 4px; white-space: pre-wrap; }
        .pdf-text { font-size: 0.86rem; color: #0f172a; white-space: pre-wrap; }
      </style></head><body>
      <div class="pdf-header">
        <div>
          <h1>📚 Kentsel Dönüşüm ve İmar Mevzuatı — Çalışma ve Saha Notları Raporu</h1>
          <div class="pdf-meta">Kategori Filtresi: <b>${escapeHtmlSafe(activeNoteFilterCat)}</b> • Toplam Basılan Not: <b>${list.length} Adet</b></div>
        </div>
        <div class="pdf-meta">Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}</div>
      </div>
      ${list.map((n, i) => `
        <div class="pdf-note-card">
          <div class="pdf-note-top">
            <span>${i + 1}. [${escapeHtmlSafe(n.cat)}] — ${escapeHtmlSafe(n.src)}</span>
            <span style="color:#64748b; font-weight:600;">${escapeHtmlSafe(n.date)}</span>
          </div>
          ${n.quote ? `<div class="pdf-quote">"${escapeHtmlSafe(n.quote)}"</div>` : ''}
          ${n.text ? `<div class="pdf-text">${escapeHtmlSafe(n.text)}</div>` : ''}
        </div>
      `).join('')}
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 150);
  };

  window.printUserNotes = window.printSelectedUserNotesPDF;

  window.copySelectedNotesToClipboard = function(btnEl) {
    const list = getNotesForExportAction();
    if (list.length === 0) {
      alert('Kopyalanacak not bulunamadı.');
      return;
    }
    const textOut = list.map((n, i) => {
      let block = `${i + 1}. [${n.cat}] ${n.src} (${n.date})`;
      if (n.quote) block += `\n   Alıntı: "${n.quote}"`;
      if (n.text) block += `\n   Not: ${n.text}`;
      return block;
    }).join('\n----------------------------------------\n');

    navigator.clipboard.writeText(textOut).then(() => {
      if (btnEl) {
        const orig = btnEl.innerHTML;
        btnEl.innerHTML = '✅ Kopyalandı!';
        setTimeout(() => { btnEl.innerHTML = orig; }, 1800);
      }
    });
  };

  // Sol ekrandan metin seçilip "Seçimi Notlarıma Ekle" dendiğinde de metni temizleyerek ekle ve formu aç
  const _origAddSelected = window.addSelectedTextToNotes;
  if (typeof _origAddSelected === 'function') {
    window.addSelectedTextToNotes = function(e) {
      if (typeof selectedQuoteBuffer === 'string') {
        selectedQuoteBuffer = cleanExternalCopiedText(selectedQuoteBuffer);
      }
      _origAddSelected(e);
      toggleNoteFormDrawer(true);
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectAdvancedNotesStyles();
    sanitizeExistingSavedNotesInStorage();
    setTimeout(() => {
      upgradeSplitNotesViewDOM();
      renderUserNotes();
    }, 640);
  });
})();
// 29. SEÇİLİ NOTLARI GÜVENLİ SİLME (TÜMÜNÜ SİL KORUMASI), KART İÇİ DOĞRUDAN DÜZENLE/KAYDET VE BİLGİSAYARA YEDEK KAYDETME MODÜLÜ
(function initSafeDeleteSelectedAndInlineSaveNotes() {

  let inlineEditingNoteId = null;

  // 1. ARAÇ ÇUBUĞUNU GÜNCELLE: "TÜMÜNÜ SİL" YERİNE "🗑️ SEÇİLİLERİ SİL" VE "💾 YEDEK KAYDET / AÇ" EKLE
  function upgradeNotesToolbarButtons() {
    const printBtn = document.getElementById('kdPrintSelectedPdfBtn');
    if (!printBtn || !printBtn.parentElement) return;
    const actionGroup = printBtn.parentElement;
    if (actionGroup.dataset.safeToolbarUpgraded === '1') return;
    actionGroup.dataset.safeToolbarUpgraded = '1';

    actionGroup.innerHTML = `
      <button type="button" id="kdPrintSelectedPdfBtn" onclick="printSelectedUserNotesPDF()" style="background:#2563eb; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-size:0.73rem; font-weight:800; cursor:pointer;" title="Seçili notları A4 PDF olarak yazdır veya kaydet">🖨️ PDF Yazdır / Kaydet</button>
      <button type="button" onclick="copySelectedNotesToClipboard(this)" style="background:#059669; color:#fff; border:none; padding:5px 9px; border-radius:5px; font-size:0.73rem; font-weight:800; cursor:pointer;" title="Seçili notları panoya kopyala">📋 Kopyala</button>
      <button type="button" onclick="exportNotesTxt()" style="background:#1e293b; color:#fff; border:none; padding:5px 9px; border-radius:5px; font-size:0.72rem; font-weight:800; cursor:pointer;" title="Notları .TXT metin belgesi olarak bilgisayara kaydet">💾 .TXT Kaydet</button>
      <button type="button" onclick="backupNotesToJsonFile()" style="background:#0d9488; color:#fff; border:none; padding:5px 9px; border-radius:5px; font-size:0.72rem; font-weight:800; cursor:pointer;" title="Tüm notları bilgisayara yedek dosyası (.json) olarak kaydet">📦 Yedek Kaydet</button>
      <label style="background:#475569; color:#fff; padding:5px 8px; border-radius:5px; font-size:0.72rem; font-weight:800; cursor:pointer; display:inline-flex; align-items:center;" title="Bilgisayardaki yedek not dosyasını (.json) geri yükle">
        📂 Yedek Aç
        <input type="file" accept=".json" onchange="restoreNotesFromJsonFile(this.files[0]); this.value='';" style="display:none;">
      </label>
      <button type="button" id="kdDeleteSelectedNotesBtn" onclick="deleteSelectedUserNotes()" style="background:#fef2f2; color:#dc2626; border:1.5px solid #f87171; padding:4px 9px; border-radius:5px; font-size:0.72rem; font-weight:800; cursor:pointer;" title="Yalnızca solundaki kutucuğu işaretlediğiniz seçili notları siler (Tüm notları silmez)">🗑️ Seçilileri Sil (0)</button>
    `;
  }

  // 2. SEÇİLİ OLANLARI SİL FONKSİYONU (YANLIŞLIKLA TÜM NOTLARIN SİLİNMESİNİ ENGELLER)
  window.deleteSelectedUserNotes = function() {
    const checkedBoxes = Array.from(document.querySelectorAll('#notesListContainer input.kd-note-select-cb:checked'));
    const idsToDelete = checkedBoxes.map(cb => Number(cb.getAttribute('data-note-id')));

    if (idsToDelete.length === 0) {
      alert('⚠️ Silmek için seçili not bulunamadı!\n\nYanlışlıkla tüm notlarınızın silinmemesi için lütfen önce silmek istediğiniz notların solundaki onay kutucuğunu (☑️) işaretleyin.');
      return;
    }

    if (!confirm(`İşaretlediğiniz ${idsToDelete.length} adet notu silmek istediğinize emin misiniz?\n(İşaretlenmeyen diğer notlarınız korunacaktır.)`)) {
      return;
    }

    const idSet = new Set(idsToDelete);
    const remaining = (typeof getSavedNotes === 'function' ? getSavedNotes() : []).filter(n => !idSet.has(Number(n.id)));
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(remaining));

    // Seçim setini güncelle ve yeniden çiz
    document.querySelectorAll('#notesListContainer input.kd-note-select-cb').forEach(cb => { cb.checked = false; });
    if (typeof renderUserNotes === 'function') renderUserNotes();
    refreshSelectionCounters();
  };

  // Eski clearAllNotes fonksiyonunu da güvenli seçili silmeye yönlendir
  window.clearAllNotes = window.deleteSelectedUserNotes;

  // 3. BİLGİSAYARA YEDEK KAYDETME (.JSON) VE GERİ YÜKLEME
  window.backupNotesToJsonFile = function() {
    const notes = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
    if (notes.length === 0) {
      alert('Yedeklenecek kayıtlı not bulunamadı.');
      return;
    }
    const dataStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = URL.createObjectURL(blob);
    a.download = `Kentsel_Donusum_Notlar_Yedek_${dateStr}.json`;
    a.click();
  };

  window.restoreNotesFromJsonFile = function(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error('Geçersiz format');
        const current = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
        const existingIds = new Set(current.map(n => n.id));
        let added = 0;
        imported.forEach(item => {
          if (item && (item.text || item.quote)) {
            const id = existingIds.has(item.id) ? (Date.now() + Math.floor(Math.random() * 10000)) : (item.id || Date.now());
            current.push({
              id,
              date: item.date || new Date().toLocaleString('tr-TR'),
              cat: window.cleanExternalCopiedText ? cleanExternalCopiedText(item.cat || '📌 Önemli') : (item.cat || '📌 Önemli'),
              src: window.cleanExternalCopiedText ? cleanExternalCopiedText(item.src || 'Yedek Not') : (item.src || 'Yedek Not'),
              quote: window.cleanExternalCopiedText ? cleanExternalCopiedText(item.quote || '') : (item.quote || ''),
              text: window.cleanExternalCopiedText ? cleanExternalCopiedText(item.text || '') : (item.text || ''),
              pinned: !!item.pinned
            });
            added++;
          }
        });
        localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(current));
        if (typeof renderUserNotes === 'function') renderUserNotes();
        alert(`✅ ${added} adet not başarıyla yüklendi ve mevcut notlarınıza eklendi.`);
      } catch (err) {
        alert('Yedek dosyası okunamadı. Lütfen geçerli bir .json yedek dosyası seçin.');
      }
    };
    reader.readAsText(file);
  };

  // 4. KART İÇİNDE DOĞRUDAN DÜZENLEME VE "💾 KAYDET / ✕ VAZGEÇ" ÖZELLİĞİ
  window.openInlineNoteEditor = function(noteId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const notes = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
    const target = notes.find(n => Number(n.id) === Number(noteId));
    if (!target) return;

    inlineEditingNoteId = Number(noteId);
    const card = document.getElementById('kd-note-card-' + noteId);
    if (!card) return;
    card.classList.add('open');

    const bodyEl = card.querySelector('.kd-acc-note-body');
    if (!bodyEl) return;

    const cats = ['📌 Önemli', '🎓 Sınav / Ders', '🏗️ Saha / Parsel', '⚠️ Mevzuat / Risk'];
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    bodyEl.innerHTML = `
      <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:8px; padding:10px; margin-top:4px;" onclick="event.stopPropagation();">
        <div style="font-size:0.75rem; font-weight:800; color:#b45309; margin-bottom:6px;">✏️ NOTU DÜZENLE VE KAYDET</div>
        <div style="display:grid; grid-template-columns:140px 1fr; gap:6px; margin-bottom:6px;">
          <select id="inline-cat-${noteId}" style="padding:5px 7px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.78rem; font-weight:700;">
            ${cats.map(c => `<option value="${c}" ${target.cat === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <input type="text" id="inline-src-${noteId}" value="${esc(target.src)}" placeholder="Konu Başlığı / Kaynak..." style="padding:5px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.78rem; font-weight:700;">
        </div>
        <textarea id="inline-quote-${noteId}" rows="2" placeholder="Alıntı metni (İsteğe bağlı)..." style="width:100%; padding:6px 8px; border:1px solid #fde047; background:#fefce8; border-radius:6px; font-size:0.79rem; margin-bottom:6px; font-family:inherit; resize:vertical;">${esc(target.quote || '')}</textarea>
        <textarea id="inline-text-${noteId}" rows="3" placeholder="Notunuz / Açıklamanız..." style="width:100%; padding:6px 8px; border:1px solid #93c5fd; background:#ffffff; border-radius:6px; font-size:0.81rem; margin-bottom:8px; font-family:inherit; resize:vertical;">${esc(target.text || '')}</textarea>
        <div style="display:flex; justify-content:flex-end; gap:6px;">
          <button type="button" onclick="saveInlineEditedNote(${noteId}, event)" style="background:#059669; color:#ffffff; border:none; padding:6px 14px; border-radius:6px; font-size:0.78rem; font-weight:800; cursor:pointer;">💾 Değişiklikleri Kaydet</button>
          <button type="button" onclick="cancelInlineEditNote(${noteId}, event)" style="background:#dc2626; color:#ffffff; border:none; padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:800; cursor:pointer;">✕ Vazgeç</button>
        </div>
      </div>
    `;

    // Yapıştırma temizleyicisini satır içi kutulara da bağla
    ['inline-src-' + noteId, 'inline-quote-' + noteId, 'inline-text-' + noteId].forEach(id => {
      const el = document.getElementById(id);
      if (!el || !window.cleanExternalCopiedText) return;
      el.addEventListener('paste', function(e) {
        const clip = e.clipboardData || window.clipboardData;
        if (!clip) return;
        const pasted = clip.getData('text/plain');
        if (!pasted) return;
        e.preventDefault();
        const cleaned = cleanExternalCopiedText(pasted);
        const start = this.selectionStart || 0;
        const end = this.selectionEnd || 0;
        this.value = this.value.slice(0, start) + cleaned + this.value.slice(end);
        this.selectionStart = this.selectionEnd = start + cleaned.length;
      });
    });

    const txtEl = document.getElementById('inline-text-' + noteId);
    if (txtEl) txtEl.focus();
  };

  window.saveInlineEditedNote = function(noteId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const cleanFn = window.cleanExternalCopiedText || ((x) => String(x || '').trim());
    const cat = cleanFn(document.getElementById('inline-cat-' + noteId)?.value || '📌 Önemli');
    const src = cleanFn(document.getElementById('inline-src-' + noteId)?.value || 'Çalışma Notu') || 'Çalışma Notu';
    const quote = cleanFn(document.getElementById('inline-quote-' + noteId)?.value || '');
    const text = cleanFn(document.getElementById('inline-text-' + noteId)?.value || '');

    if (!quote && !text) {
      alert('Not alanı boş bırakılamaz.');
      return;
    }

    const notes = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
    const idx = notes.findIndex(n => Number(n.id) === Number(noteId));
    if (idx >= 0) {
      notes[idx] = {
        ...notes[idx],
        cat,
        src,
        quote,
        text,
        updatedAt: new Date().toLocaleString('tr-TR')
      };
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    }
    inlineEditingNoteId = null;
    if (typeof renderUserNotes === 'function') renderUserNotes();
    const card = document.getElementById('kd-note-card-' + noteId);
    if (card) card.classList.add('open');
  };

  window.cancelInlineEditNote = function(noteId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    inlineEditingNoteId = null;
    if (typeof renderUserNotes === 'function') renderUserNotes();
  };

  // Hem kart içi düzenlemeyi aç hem de istenirse üst formu hazır tut
  window.startEditUserNote = function(noteId, ev) {
    openInlineNoteEditor(noteId, ev);
  };

  // 5. SEÇİLME SAYACINI ("🖨️ PDF Yazdır (X)" ve "🗑️ Seçilileri Sil (X)") CANLI GÜNCELLE
  function refreshSelectionCounters() {
    upgradeNotesToolbarButtons();
    const allCbs = Array.from(document.querySelectorAll('#notesListContainer input[type="checkbox"]'));
    allCbs.forEach(cb => {
      cb.classList.add('kd-note-select-cb');
      const card = cb.closest('.kd-acc-note-card');
      if (card && card.id) {
        cb.setAttribute('data-note-id', card.id.replace('kd-note-card-', ''));
      }
    });

    const checkedCount = allCbs.filter(cb => cb.checked).length;
    const printBtn = document.getElementById('kdPrintSelectedPdfBtn');
    const delBtn = document.getElementById('kdDeleteSelectedNotesBtn');

    if (printBtn) {
      printBtn.textContent = checkedCount > 0 ? `🖨️ Seçilileri PDF Yazdır (${checkedCount})` : '🖨️ Tümünü PDF Yazdır';
    }
    if (delBtn) {
      delBtn.textContent = `🗑️ Seçilileri Sil (${checkedCount})`;
      delBtn.style.background = checkedCount > 0 ? '#dc2626' : '#fef2f2';
      delBtn.style.color = checkedCount > 0 ? '#ffffff' : '#dc2626';
    }
  }

  // renderUserNotes ve checkbox değişimlerini dinle
  const _origRenderNotes = window.renderUserNotes;
  if (typeof _origRenderNotes === 'function') {
    window.renderUserNotes = function() {
      _origRenderNotes();
      setTimeout(refreshSelectionCounters, 20);
    };
  }

  document.addEventListener('change', (e) => {
    if (e.target && e.target.closest && e.target.closest('#notesListContainer')) {
      refreshSelectionCounters();
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      upgradeNotesToolbarButtons();
      refreshSelectionCounters();
    }, 700);
  });
})();
// 30. KENTSEL DÖNÜŞÜM UZMANLIĞI SINAV MERKEZİ (170 SORU • 5 İNTERAKTİF TABLET, KİLİTLİ CEVAP, OPTİK PALET, KESİT ÇİZİMLERİ, ÇÖZÜM/DAYANAK VE KARNE MOTORU)
(function initCilt4ExamTabletCenter170() {
  const EXAM_STORAGE_KEY = 'kd_uzmanlik_sinav_merkezi_v1';

  // 1. İKİZ EKRAN İÇİN TAMAMLAYICI EK-1d VE VAKA/KESİT DAYANAK KARTLARI
  function registerExamSupportLawCards() {
    if (typeof LAW_DB === 'undefined') return;
    Object.assign(LAW_DB, {
      'yon-m5-riskli-alan': {
        title: '6306 Sayılı Kanun m.2 & Uygulama Yönetmeliği m.5 – Riskli Alanın Cumhurbaşkanı Kararıyla Belirlenmesi',
        ref: '6306 Sayılı Kanun Madde 2/1-ç & Uygulama Yönetmeliği Madde 5',
        body: `<p><strong>Riskli Alan Karar Makamı:</strong> Zemin yapısı veya üzerindeki yapılaşma sebebiyle can ve mal kaybına yol açma riski taşıyan alanlar, Bakanlığın teklifi üzerine <strong>Cumhurbaşkanı kararıyla</strong> "Riskli Alan" olarak kararlaştırılır (Resmî Gazete'de yayımlanır).</p>
        <p><strong>Rezerv Yapı Alanı Farkı (m.4):</strong> Yeni yerleşim alanı olarak veya mevcut yerleşimlerin yerinde dönüştürülmesinde kullanılmak üzere Kentsel Dönüşüm Başkanlığının teklifiyle <strong>Bakanlıkça</strong> belirlenen alanlardır.</p>`
      },
      'ek1d-rehber': {
        title: 'Mekânsal Planlar Yapım Yönetmeliği EK-1d – Uygulama İmar Planı Gösterimleri, Kodlar, Çizgiler ve RGB Renkler',
        ref: 'Cilt 1 • Sunum 1.1 & Sunum 1.2 (MPYY EK-1d Uygulama İmar Planı Gösterimleri Kataloğu)',
        body: `<p><strong>1) Sınır ve Geçiş Çizgileri:</strong><br>
        • <strong>Fonksiyon Sınırı:</strong> İki farklı arazi kullanım kararını (ör. konut ile park veya ticaret) birbirinden ayıran çizgidir.<br>
        • <strong>Kademe Hattı:</strong> Aynı kullanım alanı içinde kat adedi, yapı yüksekliği veya yapı nizamındaki geçişi (farklılaşmayı) gösteren çizgidir.<br>
        • <strong>1/1.000 Ölçek Hesabı:</strong> 1 cm = 1.000 cm = <strong>10 metre</strong> (Örn: Paftada 3,6 cm ölçülen yol = <code>3,6 × 10 = 36 m</code>).</p>
        <p><strong>2) EK-1d Kısaltma ve Sembol Anahtarı:</strong><br>
        • <strong>TİCT:</strong> Ticaret + Turizm karma kullanım alanı | <strong>TİCK:</strong> Ticaret + Konut | <strong>İBT:</strong> İsteğe Bağlı Ticaret.<br>
        • <strong>ASM:</strong> Aile Sağlığı Merkezi (Sağlık tesisleri camgöbeği zemin + iç içe çift kare piktogramıyla gösterilir).<br>
        • <strong>DKK:</strong> Demiryolu Koruma Kuşağı (HKK: Havaalanı, YKK: Karayolu, BHK: Boru Hattı Koruma Kuşağı).<br>
        • <strong>RGB Sütunu:</strong> Plan gösterim tablosundaki alan renginin sayısal Kırmızı (Red) – Yeşil (Green) – Mavi (Blue) renk bileşenlerini verir. Benzer mor tonlu sanayi/depolama/lojistik alanlarında alt kullanım <strong>tarama deseni ve kullanım kodu lejantla karşılaştırılarak</strong> ayırt edilir.</p>`
      },
      'vaka-1272-9943': {
        title: 'Saha Vakaları ve Bina Kesiti Okuma Dayanağı: Muratpaşa 1291/8 (435 m²), 1272/26 (482 m²) ve 9943/05 Kesiti (9.700 m²)',
        ref: 'Cilt 1 • Bölüm 4 Saha Analizleri & Proje Krokisi / Bina Kesiti Okuma Rehberi',
        body: `<p><strong>1) Muratpaşa 1291 Ada 8 Parsel (435 m²):</strong> Plan tadilatı yapılması koşuluyla <code>TAKS = 0,50</code> kabulünde yuvarlanmamış taban alanı <code>435 × 0,50 =</code> <strong><code>217,50 m²</code></strong> (kullanılan 218 m²); <code>435 × 1,5 × 1,7 = 1.109,25 m²</code>. Krokide 1. bodrum katta 3 adet 65 m² mesken (Müt.), <strong>2. bodrum katta Sığınak ve Mekanik Odalar</strong> yer alır.</p>
        <p><strong>2) Muratpaşa 1272 Ada 26 Parsel (482 m²):</strong> Belgedeki iki açıklama çeliştiği için kullanıcı kabulüyle <code>TAKS = 0,40</code> alındığında zemin oturumu <code>482 × 0,40 =</code> <strong><code>192,80 m²</code></strong>'dir. Zemin sabit + 3 normal kat (<code>192,80 × 1,70 = 327,76 m²/kat</code>) modelinde üst yapı toplamı <code>192,80 + 3 × 327,76 =</code> <strong><code>1.176,08 m²</code></strong> (4 kat × 2 daire = <strong>8 konut</strong>; normal katta <code>(327,76 − 34,00 ortak) ÷ 2 =</code> <strong><code>146,88 m²</code></strong> brüt/daire). Tüm 4 kata 1,70 uygulanırsa alternatif toplam <code>4 × 327,76 =</code> <strong><code>1.311,04 m²</code></strong> olur.</p>
        <p><strong>3) 9943 Ada 05 Parsel Bina Kesiti:</strong> Toplam inşaat alanı <strong><code>9.700 m²</code></strong>, toplam <strong><code>110 daire</code></strong> (<code>66 adet 1+1</code> = <strong><code>%60</code></strong> ve <code>44 adet 2+1</code> = <code>%40</code>; fark <code>66 − 44 =</code> <strong><code>22 daire</code></strong>). Kat dizilimi alttan üste: <em>2. Bodrum</em> (Sığınak + Hidrofor + Kapalı Otopark = <strong>2.100 m²</strong>) ➔ <em>1. Bodrum</em> (22 adet 1+1, 49 m²) ➔ <em>Zemin Kat</em> (2+1 dubleks, 95 m²) ➔ <strong><em>Asma Kat</em></strong> (Zemin ile 1. kat arasında, 950 m²) ➔ <em>1. ve 2. Kat</em> (her birinde <strong>22 adet 1+1, 55 m²</strong>) ➔ <em>3. Kat</em> (22 adet 2+1 dubleks, 90 m²) ➔ <em>Çatı Kat</em> (900 m²).</p>`
      }
    });
  }

  // 2. GÖRSELLİ SORULAR İÇİN BİREBİR VEKTÖREL (SVG) KROKİ VE BİNA KESİTİ ÇİZİMLERİ (TAM EKRAN BÜYÜTME DESTEKLİ)
  const EXAM_VISUAL_SVGS = {
    'kroki_1291_8a': {
      title: '📐 Proje Krokisi: Antalya Muratpaşa 1291 Ada 8 Parsel — Alan Hesabı ve Plan Notu',
      svg: `<svg viewBox="0 0 820 330" style="width:100%; height:auto; background:#ffffff; border:1.5px solid #334155; border-radius:8px; font-family:'Segoe UI',sans-serif;">
        <rect x="14" y="12" width="320" height="196" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
        <g font-size="10.5" fill="#0f172a">
          <line x1="165" y1="12" x2="165" y2="208" stroke="#334155"/>
          <text x="22" y="27" font-weight="bold">İLİ</text><text x="175" y="27">ANTALYA</text><line x1="14" y1="32" x2="334" y2="32" stroke="#cbd5e1"/>
          <text x="22" y="45" font-weight="bold">İLÇESİ</text><text x="175" y="45">MURATPAŞA</text><line x1="14" y1="50" x2="334" y2="50" stroke="#cbd5e1"/>
          <text x="22" y="63" font-weight="bold">MAHALLE</text><text x="175" y="63">MURATPAŞA</text><line x1="14" y1="68" x2="334" y2="68" stroke="#cbd5e1"/>
          <text x="22" y="81" font-weight="bold">ADA</text><text x="175" y="81">1291</text><line x1="14" y1="86" x2="334" y2="86" stroke="#cbd5e1"/>
          <text x="22" y="99" font-weight="bold">PARSEL</text><text x="175" y="99">8</text><line x1="14" y1="104" x2="334" y2="104" stroke="#cbd5e1"/>
          <text x="22" y="117" font-weight="bold">YAPI CİNSİ</text><text x="175" y="117">B.A.K</text><line x1="14" y1="122" x2="334" y2="122" stroke="#cbd5e1"/>
          <text x="22" y="135" font-weight="bold">KULLANIM AMACI</text><text x="175" y="135">KONUT</text><line x1="14" y1="140" x2="334" y2="140" stroke="#cbd5e1"/>
          <text x="22" y="153" font-weight="bold">YOL ÜST KAT ADEDİ</text><text x="175" y="153">3</text><line x1="14" y1="158" x2="334" y2="158" stroke="#cbd5e1"/>
          <text x="22" y="171" font-weight="bold">TOPLAM KAT SAYISI</text><text x="175" y="171">4</text><line x1="14" y1="176" x2="334" y2="176" stroke="#cbd5e1"/>
          <text x="22" y="194" font-weight="bold">PARSEL ALANI</text><text x="175" y="194" font-weight="bold">435 m²</text>
        </g>
        <rect x="14" y="216" width="320" height="104" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
        <text x="22" y="232" font-size="10.5" font-weight="bold" fill="#0f172a">TAKS HESABI (KULLANILAN): <tspan font-weight="normal">435x0.5=217.5 m² (kullanılan=218 m²)</tspan></text>
        <line x1="14" y1="242" x2="334" y2="242" stroke="#94a3b8"/>
        <text x="22" y="262" font-size="10.5" font-weight="bold" fill="#0f172a">KAKS HESABI (KULLANILAN): <tspan font-weight="normal">435x1.5x1.7=1109.25 m²</tspan></text>
        <line x1="14" y1="274" x2="334" y2="274" stroke="#94a3b8"/>
        <text x="22" y="298" font-size="11" font-weight="bold" fill="#0f172a">TOPLAM İNŞAAT ALANI: <tspan fill="#1d4ed8">1109 m²</tspan></text>

        <text x="560" y="68" font-size="17" font-weight="600" fill="#0f172a" text-anchor="middle">1.BODRUM KAT</text>
        <line x1="380" y1="108" x2="800" y2="108" stroke="#0f172a" stroke-width="1.5"/>
        <text x="560" y="152" font-size="17" font-weight="600" fill="#0f172a" text-anchor="middle">2.BODRUM KAT</text>

        <rect x="358" y="228" width="445" height="86" rx="6" fill="#fffbeb" stroke="#f59e0b"/>
        <text x="370" y="248" font-size="11" font-weight="bold" fill="#0f172a">NOT: CEPHELERDE ÇIKMA YAPILMIŞTIR.</text>
        <text x="370" y="264" font-size="11" font-weight="bold" fill="#0f172a">YAKLAŞIK VERİLER OLUP İLGİLİ HÜKÜMLER GÖRÜŞÜLECEKTİR.</text>
        <text x="370" y="290" font-size="11.5" font-weight="bold" fill="#b45309">NOT: PLAN TADİLATI YAPILMASI DAHİLİNDE TAKS=0.5 OLARAK</text>
        <text x="370" y="305" font-size="11.5" font-weight="bold" fill="#b45309">KULLANILACAKTIR.</text>
      </svg>`
    },
    'kroki_1291_8b': {
      title: '📐 Proje Krokisi: 1291 Ada 8 Parsel — 1. ve 2. Bodrum Katların Kullanımı',
      svg: `<svg viewBox="0 0 800 220" style="width:100%; height:auto; background:#ffffff; border:1.5px solid #334155; border-radius:8px; font-family:'Segoe UI',sans-serif;">
        <text x="95" y="68" font-size="16" font-weight="bold" fill="#0f172a">1.BODRUM KAT</text>
        <rect x="270" y="18" width="160" height="90" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
        <text x="350" y="48" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f172a">MESKEN</text>
        <text x="350" y="68" font-size="10.5" text-anchor="middle" fill="#334155">BRÜT:65 m² (Müt.)</text>

        <rect x="430" y="18" width="160" height="90" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
        <text x="510" y="48" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f172a">MESKEN</text>
        <text x="510" y="68" font-size="10.5" text-anchor="middle" fill="#334155">BRÜT:65 m² (Müt.)</text>

        <rect x="590" y="18" width="160" height="90" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
        <text x="670" y="48" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f172a">MESKEN</text>
        <text x="670" y="68" font-size="10.5" text-anchor="middle" fill="#334155">BRÜT:65 m² (Müt.)</text>

        <line x1="15" y1="108" x2="785" y2="108" stroke="#0f172a" stroke-width="1.5"/>
        <text x="95" y="162" font-size="16" font-weight="bold" fill="#0f172a">2.BODRUM KAT</text>
        <rect x="270" y="108" width="480" height="94" fill="#eff6ff" stroke="#0f172a" stroke-width="1.8"/>
        <text x="510" y="150" font-size="14" font-weight="bold" text-anchor="middle" fill="#1e3a8a">SIĞINAK</text>
        <text x="510" y="172" font-size="14" font-weight="bold" text-anchor="middle" fill="#1e3a8a">MEKANİK ODALAR</text>
      </svg>`
    },
    'kesit_9943_05': {
      title: '📐 Mimari Bina Kesiti: 9943 Ada 05 Parsel — Katlar, Daire Dağılımı ve Toplam İnşaat Alanı Özeti',
      svg: `<svg viewBox="0 0 860 390" style="width:100%; height:auto; background:#e2e8f0; border:2px solid #334155; border-radius:8px; font-family:'Segoe UI',sans-serif;">
        <!-- Çatı Kat (Tonoz) -->
        <path d="M 155 68 Q 395 6 635 68 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <text x="290" y="58" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT ALANI : 900 m2</text>
        <line x1="690" y1="48" x2="755" y2="48" stroke="#334155" stroke-width="1.5"/><text x="762" y="52" font-size="11" font-weight="bold" fill="#0f172a">ÇATI KAT</text>

        <!-- 3. Kat -->
        <rect x="160" y="68" width="470" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <text x="180" y="90" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT ALANI : 1145 m2</text>
        <text x="445" y="90" font-size="11.5" font-weight="bold" fill="#0f172a" text-anchor="middle">22 ADET 2+1 DUBLEKS DAİRE.90 m2</text>
        <line x1="690" y1="86" x2="755" y2="86" stroke="#334155" stroke-width="1.5"/><text x="762" y="90" font-size="11" font-weight="bold" fill="#0f172a">3.KAT</text>

        <!-- 2. Kat -->
        <rect x="160" y="104" width="470" height="36" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <text x="180" y="126" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT ALANI : 1145 m2</text>
        <text x="445" y="126" font-size="11.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">22 ADET 1+1 DAİRE..55m2</text>
        <line x1="690" y1="122" x2="755" y2="122" stroke="#334155" stroke-width="1.5"/><text x="762" y="126" font-size="11" font-weight="bold" fill="#0f172a">2.KAT</text>

        <!-- 1. Kat -->
        <rect x="160" y="140" width="470" height="36" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <text x="180" y="162" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT ALANI : 1145 m2</text>
        <text x="445" y="162" font-size="11.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">22 ADET 1+1 DAİRE..55</text>
        <line x1="690" y1="158" x2="755" y2="158" stroke="#334155" stroke-width="1.5"/><text x="762" y="162" font-size="11" font-weight="bold" fill="#0f172a">1.KAT</text>

        <!-- Asma Kat -->
        <rect x="185" y="176" width="420" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <text x="202" y="198" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT TABAN ALANI : 950m2</text>
        <line x1="690" y1="194" x2="755" y2="194" stroke="#334155" stroke-width="1.5"/><text x="762" y="198" font-size="11" font-weight="bold" fill="#b45309">ASMA KAT</text>

        <!-- Zemin Kat -->
        <rect x="185" y="212" width="420" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <text x="202" y="234" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT TABAN ALANI : 950m2</text>
        <text x="455" y="234" font-size="11.5" font-weight="bold" fill="#0f172a" text-anchor="middle">22 ADET 2+1 DUBLEKS DAİRE..95</text>
        <line x1="690" y1="230" x2="755" y2="230" stroke="#334155" stroke-width="1.5"/><text x="762" y="234" font-size="11" font-weight="bold" fill="#0f172a">ZEMİN KAT</text>

        <!-- 1. Bodrum Kat -->
        <rect x="185" y="248" width="420" height="36" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <text x="202" y="270" font-size="9.5" font-weight="bold" fill="#0f172a">BRÜT TABAN ALANI : 1145 m2</text>
        <text x="455" y="270" font-size="11.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">22 ADET 1+1 DAİRE..49</text>
        <line x1="690" y1="266" x2="755" y2="266" stroke="#334155" stroke-width="1.5"/><text x="762" y="270" font-size="11" font-weight="bold" fill="#0f172a">1.BODRUM KAT</text>

        <!-- 2. Bodrum Kat -->
        <rect x="28" y="284" width="650" height="42" fill="#f1f5f9" stroke="#0f172a" stroke-width="3"/>
        <text x="420" y="310" font-size="13" font-weight="bold" fill="#0f172a" text-anchor="middle">SIGINAK+HIDR.+KAPALI OTOPARK...2100 m2</text>
        <line x1="690" y1="305" x2="755" y2="305" stroke="#334155" stroke-width="1.5"/><text x="762" y="309" font-size="11" font-weight="bold" fill="#0f172a">2.BODRUM KAT</text>

        <!-- Alt Özet Kutuları -->
        <rect x="130" y="336" width="255" height="44" rx="4" fill="#ffffff" stroke="#475569"/>
        <text x="257" y="354" font-size="12.5" font-weight="bold" fill="#0f172a" text-anchor="middle">9943 ADA 05 PARSEL   KESİT</text>
        <text x="257" y="373" font-size="12.5" font-weight="bold" fill="#dc2626" text-anchor="middle">TOPLAM İNŞAAT ALANI.9700 M2</text>

        <rect x="400" y="333" width="255" height="50" rx="4" fill="#ffffff" stroke="#475569"/>
        <text x="412" y="348" font-size="11" font-weight="bold" fill="#0f172a">TOPLAM 110 ADET DAİRE</text>
        <text x="412" y="363" font-size="11" font-weight="bold" fill="#334155">TOPLAM 44 ADET   2+1 DAİRE</text>
        <text x="412" y="378" font-size="11" font-weight="bold" fill="#047857">TOPLAM 66 ADET   1+1 DAİRE</text>
      </svg>`
    }
  };

  // 3. KONU KATEGORİLERİ LİSTESİ
  const TOPICS = [
    '6306 ve Çok Yapılı Parseller',             // 0
    'Belgeler ve Uygulama Evrakları',           // 1
    'E-İmar ve Plan Gösterimleri',              // 2
    'İnşaat Alanı Hesabı',                      // 3
    'Proje Krokisi ve Bina Kesiti',             // 4
    'Riskli Yapı Tespiti, Bildirim ve Yıkım',   // 5
    'Malik Toplantısı, Arsa Payları ve Tevhit', // 6
    'Pay Satışı, Vekâlet ve Uygulama Dosyası',  // 7
    'Beton Dayanımı ve Teknik İnceleme',        // 8
    'İmar Planı ve İnşaat Alanı Hesabı',        // 9
    'Bina Kesiti Okuma',                        // 10
    'Sertifika Deneme Sınavı (Karma)'           // 11
  ];

  // Şema: [konuIdx, soruMetni, [A, B, C, D], dogruIndeks(0-3), cozumVeDayanak, ikizEkranKodu, gorselKodu]
  // TABLET 1: 50 SORULUK EĞİTİM SUNUMU (Soru 1–50)
  const BANK_T1_50 = [
    [0, '6306 kapsamındaki riskli alanı kararlaştıran makam hangisidir?', ['Belediye meclisi', 'Cumhurbaşkanı', 'İl encümeni', 'Tapu müdürlüğü'], 1, '6306 sayılı Kanun m.2/1-ç ve Uygulama Yönetmeliği m.5 uyarınca riskli alan, Bakanlığın teklifi üzerine Cumhurbaşkanı kararıyla belirlenir.', 'yon-m5-riskli-alan'],
    [0, 'Bir yapının ruhsatsız olduğunun anlaşılması, 6306 kapsamında riskli yapı tespiti bakımından ne ifade eder?', ['Ruhsatsızlık tek başına riskli yapı tespitine engel oluşturmaz.', 'Ruhsatsız yapılar yalnız yıkım kararı alındıktan sonra incelenebilir.', 'Tespit ancak parsel riskli alan ilan edilirse yapılabilir.', 'Tespit için önce yapı kullanma izni alınması gerekir.'], 0, 'Yönetmelik m.7 uyarınca kullanımda olan ve statik bütünlüğü bozulmamış binalarda ruhsatsızlık tek başına riskli yapı tespitine engel değildir.', 'yon-m7'],
    [0, 'Bir malik riskli yapı tespiti yaptırmak istediğinde ilk teknik başvuruyu hangi kuruluşa yapar?', ['Yapı sigortasını düzenleyen sigorta şirketine', 'Riskli yapı tespiti için lisanslandırılmış kurum veya kuruluşa', 'Yapı ruhsatını hazırlayan proje çizim bürosuna', 'Taşınmazın rayiç değerini hesaplayan değerleme kuruluşuna'], 1, '6306 Yönetmeliği m.6 ve m.7 uyarınca riskli yapı tespiti başvurusu ARAAD üzerinden Başkanlıkça lisanslandırılmış kurum/kuruluşlara yapılır.', 'yon-m6'],
    [0, 'Parselde kiracı olarak oturmak ve abonelik faturalarını ödemek, malik oylamasında kişiye hangi hakkı verir?', ['Sürekli kullanıcı olarak bir malik oyu kullanır.', 'Kira ve abonelik, kişiye kendi adına malik oyu vermez.', 'Ev sahibi katılmazsa onun oyunu kendiliğinden kullanır.', 'Sözleşme süresi kadar arsa payına karşılık gelen oy kullanır.'], 1, '6306 Yönetmeliği m.15/2 uyarınca kararlar arsa payı/mülkiyet hissesi oranında maliklerce alınır; kiracılık veya fatura ödemek malik oyu sağlamaz.', 'yon-m15-1-2'],
    [0, 'Çok yapılı bir parselde hazırlanan yapı envanterinin temel amacı nedir?', ['Mevcut binaların hepsine tek bir resmi risk raporu vermek', 'Yüklenici tekliflerine göre maliklerin arsa paylarını yeniden hesaplamak', 'Her yapının konumunu, kullanıcısını ve hak iddiasının dayanaklarını eşleştirmek', 'Yeni konutların net alanlarını tapuda tescil etmek'], 2, 'Çok yapılı parsellerde saha yapı envanteri; her binanın parseldeki konumunu, fiilî kullanıcısını ve tapu/muhdesat dayanaklarını eşleştirmek için hazırlanır.', 'yon-m15-6-7'],
    [0, 'Parseldeki üç yapının tamamı riskli tespit edilmiştir. Uygulama kararındaki salt çoğunluk kimin hisseleri üzerinden hesaplanır?', ['Parseldeki bütün paydaşların hisseleri üzerinden', 'Yalnız ilk risk raporunu alan yapının paydaşları üzerinden', 'Her bina için bağımsız bölüm sayısı üzerinden', 'Yalnız mevcut yapılarda ikamet eden paydaşlar üzerinden'], 0, '6306 Yönetmeliği m.15/6 uyarınca parseldeki yapıların tamamı riskli ise yapının paydaşı olup olmadıklarına bakılmaksızın bütün paydaşların hisseleri üzerinden >%50 aranır.', 'yon-m15-6-7'],
    [0, 'Bir parselde A ve B yapıları riskli, C yapısı için risk tespiti yoktur. A ve B’ye ilişkin uygulama kararında hangi pay grubu esas alınır?', ['Henüz tespit yapılmayan C yapısının paydaşları', 'En büyük yüzölçümüne sahip tek yapının paydaşları', 'Parseldeki tüm yapılar ve bütün paydaşlar', 'Riskli olarak tespit edilen A ve B yapılarının paydaşları'], 3, 'Yönetmelik m.15/7-b uyarınca yalnız bazı yapıların riskli olduğu parselde karar, sadece riskli olarak tespit edilen A ve B yapılarının paydaşlarının salt çoğunluğuyla alınır.', 'yon-m15-6-7'],
    [0, 'Kısmi dönüşümde riskli yapılar, risk tespiti yapılmamış yapının alanından ayrılabiliyorsa hangi işlem bu ayrımı sağlar?', ['Cins değişikliği', 'Tevhit', 'İfraz', 'Kat irtifakı'], 2, 'Yönetmelik m.15/7-ç uyarınca riskli yapıların bulunduğu alanın risksiz yapıdan imar mevzuatına uygun olarak ayrılması işlemi ifrazdır (gerekirse resen yapılır).', 'yon-m15-6-7'],
    [0, '91 malik bulunan örnekte 40 malik toplam %55 payı, başka bir oylamada 60 malik toplam %48 payı temsil ediyor. Hangi oylamada hisseye göre salt çoğunluk eşiği aşılır?', ['Yalnız %55 payla kabul verilen oylamada', 'Yalnız 60 malikin kabul verdiği oylamada', 'Her iki oylamada', 'İki oylamada da eşik aşılmaz.'], 0, '6306 m.6/1 ve Yön. m.15/2 uyarınca ölçüt kişi sayısı değil, toplam arsa payının yarısından fazlasıdır (>%50). Bu nedenle %55 pay eşiği aşar, %48 aşamaz.', 'yon-m15-1-2'],
    [0, 'Örnek 91 hissedarlı parselde ruhsatsız yapının kullanıcısı, ölçüsü ve buna ilişkin belgeler hangi cetvele yazılır?', ['Yeni Proje Cetveline', 'Mevcut Yapı Cetveline', 'Tapu Hak Cetveline', 'Tapu Devir ve İnşaat İlerleme Cetveline'], 1, '3 Hak Cetveli modelinde ruhsatsız/fiilî binaların kullanıcısı, m² ölçüsü ve abonelik/vergi dayanakları Mevcut Yapı Cetveline (Cetvel B) kaydedilir.', 'yon-m15-6-7'],
    [0, 'Aynı büyüklükteki iki daireye kat ve cephe farkından dolayı farklı ekonomik değer verilmesi hangi kavramla ilişkilidir?', ['Hakediş', 'Şerefiye', 'Emsal', 'Tevhit'], 1, 'Bağımsız bölümlerin kat, cephe, yön ve manzara üstünlüklerinden kaynaklanan ekonomik değer farkı şerefiye katsayısıyla denkleştirilir.', 'urbannest-hesaplar'],
    [0, 'Örnek sözleşme modelinde yükleniciye yapılacak tapu devirleri hangi ölçüte bağlanır?', ['Sözleşme imzalandığı gün toplu devre', 'Malik toplantısının ilk çağrı tarihine', 'Belgelenen inşaat ilerleme aşamalarına', 'Yalnız imar durumu belgesinin alındığı tarihe'], 2, 'Arsa sahiplerinin korunması ve Yön. m.13/10 kuralı gereği yükleniciye tapu devirleri peşin değil, belgelenen fiziki inşaat ilerleme aşamalarına (kademeli devre) bağlanır.', 'yon-m13'],
    [1, 'Riskli yapı tespitinin bildirilmesinde kullanılan tebligat tutanağı hangi ektir?', ['Ek-6', 'Ek-9', 'Ek-8', 'Ek-7/A'], 0, 'Yönetmelik m.7/4 uyarınca riskli yapı tespitinin bina kapısına asılması ve muhtarlıkta 15 gün ilanında Ek-6 tutanağı kullanılır.', 'ek:Ek-6'],
    [1, 'Kesinleşmiş bina bazlı riskli yapı tespitinin ardından tahliye ve yıkım bildirimi için hangi form kullanılır?', ['Ek-7/B', 'Ek-12', 'Ek-7/A', 'Ek-13'], 2, 'Yönetmelik m.8/2 uyarınca parsel/bina bazındaki kesinleşmiş riskli yapıların tahliye ve yıkım bildiriminde Ek-7/A kullanılır (Ek-7/B alan uygulamaları içindir).', 'ek:Ek-7/A'],
    [1, 'Riskli yapı yerine yapılacak yeni uygulamayı görüşmek için toplantının yeri, tarihi ve saati hangi formla bildirilir?', ['Ek-12', 'Ek-6', 'Ek-13', 'Ek-8'], 0, 'Yönetmelik m.15/2 (04.02.2026 değişikliği) uyarınca malikleri toplantıya çağırmak için yer, tarih ve saat bildirimi Ek-12 formuyla yapılır.', 'ek:Ek-12'],
    [1, 'Bina bazlı riskli yapı sürecinde salt çoğunluk kararı ve anlaşma teklifini karara katılmayanlara bildiren form hangisidir?', ['Ek-9', 'Ek-10', 'Ek-8', 'Ek-12'], 2, 'Yönetmelik m.15/2 uyarınca riskli yapılarda alınan >%50 karar ve anlaşma teklifi karara katılmayan maliklere Ek-8 formuyla bildirilir (15 gün kabul süresi).', 'ek:Ek-8'],
    [1, 'İlk satışta anlaşan paydaşlara satılamayan hisselerin yeniden satış yeri ve zamanı hangi formla ilan edilir?', ['Ek-13', 'Ek-9', 'Ek-10', 'Ek-12'], 0, 'Yönetmelik m.15/A-12 uyarınca ilk satışta (Ek-9) paydaşlarca alınmayan hisselerin 3. şahıslara da açık yeniden satış ilanı Ek-13 formuyla yapılır.', 'ek:Ek-13'],
    [1, '6306 Uygulama Yönetmeliğinin riskli yapı tespitine ilişkin teknik esasları hangi ekte bulunur?', ['Ek-4', 'Ek-5', 'Ek-6', 'Ek-2'], 3, 'Riskli Yapıların Tespit Edilmesine İlişkin Esaslar (RYTEİE), 6306 Uygulama Yönetmeliği Ek-2\'de yer alır.', 'ek:Ek-2'],
    [1, 'Örnek anahtar teslim tutanağı, bağımsız bölümün fiilî teslimini hangi kayıtlarla belgeler?', ['Ticaret sicili, banka referansı ve müteahhit yetki sınıfı', 'Arsa payı oranı, ihale bedeli ve yapı yüksekliği', 'Emsal, çekme mesafesi ve plan onay tarihi', 'Teslim tarihi ve saati, sayaç bilgileri ve anahtar adedi'], 3, 'Bağımsız bölüm tahliye/anahtar teslim tutanağında (Örnek 14) fiilî teslim tarihi-saati, elektrik/su/gaz sayaç endeks/kapama bilgileri ve teslim edilen anahtar adedi kayıt altına alınır.', 'ek:Ek-3E'],
    [1, 'Yüklenicinin yetki sınıfının önerilen işe uygunluğunu değerlendirmek için hangi belge kontrol edilir?', ['Yapı kullanma izin belgesi', 'Yapı müteahhitliği yetki belgesi', 'Riskli yapı tespit raporu', 'Taşınmaz değerleme raporu'], 1, 'Müteahhidin üstlenebileceği azami inşaat alanı ve kat grubu (H–A sınıfları), YAMBİS kayıtlı Yapı Müteahhitliği Yetki Belgesi ile kontrol edilir.', 'mut-sinif'],
    [1, 'Örnek sınırlı vekâletname kontrol listesinde kira yardımıyla ilgili hangi iki yetki ayrı ayrı tanımlanır?', ['Ruhsat başvurusu yapma ve projeyi onaylama', 'Yardım başvurusu yapma ve ödemeyi alma', 'Yıkım şirketi seçme ve abonelikleri kapatma', 'Tapu devri yapma ve ipotek kurma'], 1, 'Sınırlı vekâletname güvenliğinde "kira yardımı başvurusu/evrak takibi yapma" yetkisi ile parayı tahsil etme ("ödemeyi alma / ahzu kabz") yetkisi ayrı ayrı tanımlanır; ödeme doğrudan malikin kendi IBAN\'ına yatmalıdır.', 'vekalet-tbk504'],
    [1, 'Yeni yapı tamamlandığında binanın kullanımına ilişkin izin için kullanılan belge hangisidir?', ['Yıkım ruhsatı', 'Riskli yapı tespit raporu', 'Yapı ruhsatı', 'Yapı kullanma izin belgesi'], 3, 'İnşaatı ruhsat ve projelerine uygun tamamlanan binanın kullanılmasına izin veren resmi belge Yapı Kullanma İzin Belgesidir (İskân).', 'imark-m28'],
    [1, 'Kat Karşılığı Yer Gösterme Belgesi örneğinde taşınmazın müşteriye hangi amaçlarla ilk kez gösterildiği yazılır?', ['Satın alma, kiralama veya kat karşılığı sözleşme imzalama', 'Yıkım ruhsatı başvurusu yapma veya yeni projeyi onaylama', 'Yalnız değerleme yaptırma veya tapu kaydı inceleme', 'Sadece satış veya tapuda cins değişikliği yapma'], 0, 'Taşınmaz Ticareti Yönetmeliği ve Ek-3K yer gösterme belgesinde taşınmazın satın alma, kiralama veya kat karşılığı inşaat sözleşmesi imzalama amacıyla ilk kez gösterildiği belirtilir.', 'yergosterme-ek3k'],
    [1, 'Örnek yer gösterme belgesi, taraflarda birer nüsha kalması için kaç nüsha düzenlenmiştir?', ['3 nüsha', '2 nüsha', '1 nüsha', '4 nüsha'], 1, 'Kat Karşılığı Yer Gösterme Belgesi (Ek-3K / Ek-Uzman-2), emlak işletmesi (Aracı) ve müşteri/müteahhitte birer asıl kalacak şekilde 2 nüsha düzenlenir.', 'yergosterme-ek3k'],
    [1, 'Kat Karşılığı Yer Gösterme Belgesi örneğinde emlak işletmesi hangi sıfatla tanımlanır?', ['Müşteri', 'Değerleme uzmanı', 'Yüklenici', 'Aracı'], 3, 'Yer gösterme belgesinde taşınmazı gösteren yetkili emlak/danışmanlık işletmesi "Aracı" sıfatıyla tanımlanır.', 'yergosterme-ek3k'],
    [2, 'E-imar ekranındaki ada ve parsel numaraları hangi kayıtla karşılaştırılarak doğrulanır?', ['Mahallenin posta koduyla', 'Tapu kaydı veya resmî kadastro kaydıyla', 'Plan notlarındaki bina yüksekliğiyle', 'Projedeki bağımsız bölüm numaralarıyla'], 1, 'Adres mahallesi ile tapu mahallesi farklı olabileceğinden e-imar ekranındaki ada/parsel bilgileri güncel tapu kaydı veya resmî kadastro (TKGM) kaydıyla doğrulanır.', 'ek1d-rehber'],
    [2, '1/1.000 ölçekli paftada 3,6 cm ölçülen yol genişliği arazide kaç metreye karşılık gelir?', ['3,6 m', '18 m', '360 m', '36 m'], 3, '1/1.000 ölçekte paftadaki 1 cm = arazide 1.000 cm = 10 metredir. Buna göre 3,6 cm × 10 m/cm = 36 metre olur.', 'ek1d-rehber'],
    [2, 'İmar paftasında iki farklı arazi kullanım kararını birbirinden ayıran çizgi hangisidir?', ['Mülkiyet sınırı', 'Plan onama sınırı', 'Fonksiyon sınırı', 'Yapı yaklaşma sınırı'], 2, 'Aynı plan içinde konut, park, ticaret gibi iki farklı arazi kullanım (fonksiyon) kararını birbirinden ayıran çizgi fonksiyon sınırıdır.', 'ek1d-rehber'],
    [2, 'Bir parselin köşesinde park rengi ve taraması görülüyor. Etkilenen alanı belirlemek için hangi ilk kontrol yapılır?', ['Güncel planın park kararı ile kadastro parseli üst üste karşılaştırılır.', 'Emsal, kadastro alanının tamamına uygulanarak park alanı bulunur.', 'Park alanı, komşu parsellerdeki taban oturumlarının ortalamasından hesaplanır.', 'Plan üzerindeki park işareti yapının çekme çizgisi kabul edilir.'], 0, 'Kadastro parselinin parka veya yola terk edilecek kısmını görmek için güncel imar planı katmanı ile kadastro parsel sınırı çakıştırılarak (üst üste) kontrol edilir.', 'paiy-m4'],
    [2, 'TAKS hesabı 250 m² taban alanı veriyor. Çekme mesafelerinden sonra yapılaşabilir zarf 220 m² kalıyorsa bu iki sınır birlikte en çok kaç m² oturuma izin verir?', ['470 m²', '220 m²', '250 m²', '1.000 m²'], 1, 'PAİY m.20/3 uyarınca TAKS hesabı (250 m²) ile çekme mesafelerinin oluşturduğu yapı zarfı (220 m²) farklıysa daha kısıtlayıcı (küçük) olan 220 m² uygulanır.', 'paiy-m4'],
    [2, 'Bir imar planında Yençok veya Hmax değeri hangi bilgiyi verir?', ['İzin verilen azami yapı yüksekliğini', 'İmar yolunun azami genişliğini', 'Arsanın azami taban oturumunu', 'Üst katların toplam net alanını'], 0, 'Yençok (veya Hmax), binanın kot aldığı noktadan saçak seviyesine kadar izin verilen azami yapı yüksekliğini gösterir.', 'ant-m9'],
    [2, 'Ek-1d eğitim sunumundaki TİCT kodu hangi karma kullanımı ifade eder?', ['Ticaret ve konut', 'Turizm ve konut', 'Ticaret ve turizm', 'Ticaret ve depolama'], 2, 'MPYY EK-1d gösterimlerinde TİCT: Ticaret + Turizm karma kullanım alanını ifade eder (Ticaret + Konut ise TİCK koduyla gösterilir).', 'ek1d-rehber'],
    [2, 'Ek-1d rehberinde, yükseklik veya kat kararındaki geçişi gösterebilen çizgi hangisidir?', ['Parsel sınırı', 'Kıyı kenar çizgisi', 'Kademe hattı', 'İfraz hattı'], 2, 'Aynı ada/parsel veya kullanım bölgesi içinde kat adedi ya da yapı yüksekliği (gabari) değişimini ayıran çizgi kademe hattıdır.', 'ek1d-rehber'],
    [2, 'Ek-1d gösterim tablosundaki RGB sütunu hangi bilgiyi verir?', ['Yapının azami yükseklik ve kat sınırlarını', 'Çizginin araziye uygulanacak koordinatlarını', 'Taramanın kapsadığı net parsel alanını', 'Alan renginin sayısal renk bileşenlerini'], 3, 'RGB (Red-Green-Blue) sütunu, imar planındaki her bir arazi kullanım renginin 0–255 arasındaki standart sayısal renk bileşenlerini verir.', 'ek1d-rehber'],
    [2, 'Ek-1d eğitim sunumunda ASM kodu hangi sağlık tesisini gösterir?', ['Özel sağlık tesisini', 'Açık spor tesisini', 'Hastaneyi', 'Aile sağlığı merkezini'], 3, 'EK-1d sağlık tesisleri grubunda ASM kısaltması "Aile Sağlığı Merkezi"ni ifade eder.', 'ek1d-rehber'],
    [2, 'Ek-1d eğitim sunumunda DKK kodu hangi koruma kuşağını gösterir?', ['Yer altı su kaynağı koruma kuşağını', 'Havaalanı koruma kuşağını', 'Demiryolu koruma kuşağını', 'Karayolu koruma kuşağını'], 2, 'EK-1d koruma kuşaklarında DKK: Demiryolu Koruma Kuşağını gösterir (HKK: Havaalanı, YKK: Karayolu, YSK: Yeraltı Suyu).', 'ek1d-rehber'],
    [2, 'Sanayi, depolama ve lojistik alanları benzer mor tonlarla gösterildiğinde alt kullanım nasıl ayırt edilir?', ['Tarama ve kullanım kodu lejantla karşılaştırılır.', 'Rengin doygunluğundan emsal katsayısı hesaplanır.', 'Yol genişliğine bakılarak kullanım türü belirlenir.', 'En büyük alanın rengi bütün parsellere uygulanır.'], 0, 'Benzer mor tonlu çalışma alanlarında (Sanayi, KSA, Depolama D, Lojistik LTA) kesin alt kullanım, üzerindeki tarama deseni ve kutu içi kodun plan lejantıyla karşılaştırılmasıyla bulunur.', 'ek1d-rehber'],
    [2, 'E-imar ekranındaki parsel koşullarını nihai olarak hangi belgeyle teyit etmek gerekir?', ['Taşınmazın satış ilanındaki kat bilgisiyle', 'Komşu parselin önceki yapı ruhsatıyla', 'Portalın tarih bilgisi görünmeyen ekran görüntüsüyle', 'İlgili idarenin güncel parsel bazlı resmî imar durumu belgesiyle'], 3, 'E-imar portalları bilgilendirme amaçlıdır; sözleşme ve proje öncesinde parsel koşulları ilgili belediyeden alınacak güncel resmî İmar Durumu Belgesi (İmar Çapı) ile teyit edilmelidir.', 'paiy-m4'],
    [3, '1.700 m² arsa ve 0,30 TAKS kabulünde azami zemin oturumu kaç m²’dir?', ['1.360 m²', '850 m²', '510 m²', '340 m²'], 2, 'Azami Taban Alanı = Net Parsel × TAKS = 1.700 × 0,30 = 510 m² olur.', 'ant-m41'],
    [3, '1.700 m² arsa ve 0,80 KAKS ile emsale esas toplam kat alanı kaç m² olur?', ['1.445 m²', '1.955 m²', '510 m²', '1.360 m²'], 3, 'Emsale Esas Alan = Net Parsel × KAKS = 1.700 × 0,80 = 1.360 m² olur.', 'ant-m41'],
    [3, 'Emsale esas toplam alan 1.360 m², zemin oturumu 510 m² ise üst katlara kalan emsal alanı kaç m²’dir?', ['850 m²', '1.360 m²', '1.445 m²', '510 m²'], 0, 'Üst Katlara Kalan Baz Emsal = Toplam Emsal − Zemin Oturumu = 1.360 − 510 = 850 m² olur.', 'ant-m41'],
    [3, 'Ön fizibilitede zemin 510 m² sabit tutuluyor ve üst katlara kalan 850 m², 1,70 ile çarpılıyor. Bodrum hariç toplam kaç m² olur?', ['2.465 m²', '1.955 m²', '1.445 m²', '2.312 m²'], 1, 'Çıkmalı Üst Katlar = 850 × 1,70 = 1.445 m². Zemin (510 m²) eklendiğinde bodrum hariç üst yapı toplamı = 510 + 1.445 = 1.955 m² olur.', 'ant-m41'],
    [3, '1.955 m²’lik ön fizibilite hesabına 510 m² tam oturumlu bir bodrum eklenirse varsayımsal fiziksel toplam kaç m² olur?', ['2.805 m²', '1.955 m²', '2.465 m²', '2.312 m²'], 2, 'Fiziksel Toplam İnşaat Alanı = 1.955 m² (üst yapı) + 510 m² (bodrum kat) = 2.465 m² olur.', 'ant-m41'],
    [3, 'Ön fizibiliteye göre 2,50 m subasman kotu ile KAKS arasında nasıl bir ilişki vardır?', ['Subasman kotu KAKS’ı kendiliğinden artırmaz.', 'KAKS, subasman kotu kadar artar.', 'KAKS, bodrum sayısıyla çarpılarak artar.', 'Subasman 2,50 m ise KAKS, TAKS’a eşitlenir.'], 0, '+2,50 m subasman kotu zemin kat taban döşemesinin yol kotuna göre seviyesini belirler; KAKS (emsal) katsayısını kendiliğinden artırmaz.', 'ant-m41'],
    [4, '1291 ada 8 parselde 435 m² alan ve 0,50 TAKS için yuvarlanmamış taban alanı kaç m²’dir?', ['217,50 m²', '435,00 m²', '261,00 m²', '218,00 m²'], 0, 'Krokideki TAKS hesabında görüldüğü üzere yuvarlanmamış teorik taban alanı: 435 m² × 0,50 = 217,50 m²’dir (projede kullanılan yuvarlanmış değer 218 m² yazılmıştır).', 'vaka-1272-9943', 'kroki_1291_8a'],
    [4, '1291 ada 8 parsel krokisindeki nota göre 0,50 TAKS kabulü hangi koşula bağlanmıştır?', ['Parsel alanının 500 m²’ye çıkarılmasına', 'Plan tadilatı yapılmasına', 'Birinci bodrumun konuttan sığınağa çevrilmesine', 'Çatı dublekslerinden vazgeçilmesine'], 1, 'Krokinin sağ alt notunda açıkça "NOT: PLAN TADİLATI YAPILMASI DAHİLİNDE TAKS=0.5 OLARAK KULLANILACAKTIR." koşulu yer almaktadır.', 'vaka-1272-9943', 'kroki_1291_8a'],
    [4, '1291 ada 8 parsel krokisinde 2. bodrum katta hangi kullanımlar gösteriliyor?', ['Konut ve çatı dubleksi', 'Depo ve yönetim odası', 'Sığınak ve mekanik odalar', 'Ticari alan ve kapalı otopark'], 2, '1291 ada 8 parsel kat krokisinde 1. bodrum katta 3 adet 65 m² mesken, 2. bodrum katta ise "SIĞINAK / MEKANİK ODALAR" gösterilmektedir.', 'vaka-1272-9943', 'kroki_1291_8b'],
    [4, '9943 ada 05 parselin alt özetinde 110 dairenin 66’sı 1+1’dir. Bu dairelerin oranı nedir?', ['%55', '%40', '%66', '%60'], 3, '1+1 Daire Oranı = (66 ÷ 110) × 100 = %60 olur (Kalan 44 adet 2+1 daire ise %40’tır).', 'vaka-1272-9943', 'kesit_9943_05'],
    [4, '9943 ada 05 parsel kesitinde zemin kat ile 1. kat arasında hangi kat gösteriliyor?', ['1. bodrum kat', 'Çatı katı', '2. bodrum kat', 'Asma kat'], 3, 'Kesitin sağındaki kat etiketleri incelendiğinde ZEMİN KAT ile 1.KAT arasında 950 m² brüt taban alanlı "ASMA KAT" yer almaktadır.', 'vaka-1272-9943', 'kesit_9943_05'],
    [4, '9943 ada 05 parsel kesitinin altındaki notta toplam inşaat alanı kaç m² olarak yazılmıştır?', ['8.750 m²', '11.450 m²', '9.700 m²', '9.500 m²'], 2, 'Kesitin sol alt özet başlığında "TOPLAM İNŞAAT ALANI. 9700 M2" olarak yazılmıştır.', 'vaka-1272-9943', 'kesit_9943_05']
  ];

  // TABLET 2: 100 SORULUK ETKİLEŞİMLİ SUNUM — BÖLÜM A (Soru 1–50)
  const BANK_T2_50 = [
    [5, '6306 sayılı Kanun kapsamındaki riskli yapı tespitinde hangi teknik metin esas alınır?', ['Uygulama Yönetmeliği Ek-2’deki Riskli Yapıların Tespit Edilmesine İlişkin Esaslar', 'Türkiye Bina Deprem Yönetmeliği’nin yeni betonarme binalara ilişkin tasarım bölümü', 'Planlı Alanlar İmar Yönetmeliği’nin katlar alanı hükümleri', 'Uygulama Yönetmeliği Ek-4’teki Yapı Değerlendirme Formu'], 0, '6306 Uygulama Yönetmeliği m.7/1 uyarınca riskli yapılar Yönetmelik Ek-2’de yer alan Riskli Yapıların Tespit Edilmesine İlişkin Esaslara (RYTEİE) göre tespit edilir.', 'ek:Ek-2'],
    [5, 'Yapı malikinin talep ettiği resmî riskli yapı tespit raporunu hangi kuruluş düzenleyebilir?', ['Yapının yeni projesini hazırlamayı üstlenen mimarlık ofisi', 'Kentsel Dönüşüm Başkanlığınca bu iş için lisanslandırılmış kuruluş', 'Taşınmaz için değerleme yapan gayrimenkul değerleme kuruluşu', 'Yapının mevcut sigorta poliçesini düzenleyen sigorta şirketi'], 1, 'Yönetmelik m.6 uyarınca riskli yapı tespiti; Başkanlık, İdare veya Başkanlıkça Ek-1 belgesiyle lisanslandırılmış kurum ve kuruluşlarca düzenlenir.', 'yon-m6'],
    [5, 'Kat mülkiyetli bir apartmanda maliklerden biri riskli yapı tespiti yaptırmak istiyor. Başvuru için hangi yol mümkündür?', ['Başvuru için maliklerin en az yarısının birlikte talepte bulunması gerekir.', 'Başvuruyu ilk olarak apartmanın anlaşma yaptığı yüklenici yapmalıdır.', 'Başvuru yalnızca kat malikleri kurulunun oy birliği kararıyla yapılabilir.', 'Bir yapı maliki veya kanuni temsilcisi elektronik sistem üzerinden talepte bulunabilir.'], 3, 'Yönetmelik m.7/2-a uyarınca riskli yapı tespiti için çoğunluk aranmaz; maliklerden herhangi biri veya kanuni temsilcisi ARAAD elektronik sistemi üzerinden tek başına başvurabilir.', 'yon-m7'],
    [5, 'Kat irtifakı veya kat mülkiyeti bulunmayan arsa paylı bir parselde, fiilen mevcut yapı bir arsa payı sahibine aittir. Tespiti kural olarak kim yaptırır?', ['Yapının sahibi olan arsa payı sahibi', 'Komşu parselin en yüksek paya sahip maliki', 'Tespit tarihinde yapıda oturan kiracı', 'Arsadaki en yüksek paya sahip malik'], 0, '6306 Uygulama Yönetmeliği m.7/2-a uyarınca arsa paylı tapularda arsa üzerinde fiilen bulunan yapının riskli yapı tespiti, yapının sahibi olan arsa payı sahibince yaptırılır.', 'yon-m7'],
    [5, 'Hangi yapı, belirtilen durumu nedeniyle riskli yapı tespitine konu edilmez?', ['Yapı kullanma izni bulunmayan ve işyeri olarak kullanılan yapı', 'Kat mülkiyeti kurulmuş ve konut olarak kullanılan yapı', 'İnşaatı süren ve içinde ikamet edilmeyen yapı', 'Ruhsatı bulunmayan ve konut olarak kullanılan yapı'], 2, 'Yönetmelik m.7/1 uyarınca inşaat halinde olup ikamet edilmeyen yapılar ile metrukluk veya başka bir sebeple statik bütünlüğü bozulmuş yapılar riskli yapı tespitine konu edilmez.', 'yon-m7'],
    [5, 'Riskli yapı tespit raporunda yer alması zorunlu adres bilgisi hangisidir?', ['Mahalle muhtarının işyeri adresi ve sicil numarası', 'Yüklenicinin işyeri adresi ve vergi numarası', 'Yapı malikinin ikamet adresi ve telefon numarası', 'Ulusal Adres Veri Tabanındaki yapı adresi ve bina kodu'], 3, 'ARAAD sistemi üzerinden düzenlenen riskli yapı tespit raporlarında Ulusal Adres Veri Tabanındaki (UAVT) açık yapı adresi ve UAVT bina kodunun yer alması zorunludur.', 'yon-m7'],
    [5, 'Yetkili birim, sunulan riskli yapı tespit raporunda teknik eksiklik bulursa kural olarak ne yapar?', ['Raporu mevcut hâliyle tapu müdürlüğüne kesinleşmiş tespit olarak gönderir.', 'Raporu düzeltilmek üzere düzenleyen kurum veya kuruluşa iade eder.', 'Eksiklikleri maliklerin oyuyla gidermek için toplantı yapar.', 'Raporu doğrudan satış komisyonunun teknik onayına sunar.'], 1, 'Yönetmelik m.7/4 uyarınca Müdürlük/İdare incelemesinde raporda eksiklik veya hata tespit edilirse rapor gerekli düzeltmeler yapılmak üzere raporu düzenleyen lisanslı kuruluşa iade edilir.', 'yon-m7'],
    [5, 'Eksiksiz raporda riskli bulunan yapı, tapu kütüğünde belirtilmek üzere en geç kaç iş günü içinde ilgili tapu müdürlüğüne bildirilir?', ['6 iş günü', '15 iş günü', '10 iş günü', '30 iş günü'], 2, 'Yönetmelik m.7/4 uyarınca inceleme sonucunda eksiksiz olduğu anlaşılan riskli yapı raporları en geç 10 iş günü içinde ilgili tapu müdürlüğüne bildirilir.', 'yon-m7'],
    [5, 'Yapıya asılan riskli yapı tespit bildiriminin tutanağı için hangi ek kullanılır?', ['Ek-7/A', 'Ek-6', 'Ek-8', 'Ek-12'], 1, 'Yönetmelik m.7/4 uyarınca riskli yapı tespitinin yapıya asılması ve muhtarlıkta 15 gün ilan edilmesinde Ek-6 tutanağı kullanılır.', 'ek:Ek-6'],
    [5, 'Riskli yapı tespiti muhtarlıkta ilan edildiğinde, tespit ayni ve şahsi hak sahiplerine hangi gün tebliğ edilmiş sayılır?', ['Tutanağın düzenlendiği gün', 'İlanın bitimini izleyen beşinci gün', 'İlanın ilk günü', 'İlanın son günü'], 3, 'Yönetmelik m.7/4 uyarınca riskli yapı tespit işlemi, muhtarlıkta yapılan 15 günlük ilanın SON GÜNÜ tüm ayni ve şahsi hak sahiplerine tebliğ edilmiş sayılır.', 'yon-m7'],
    [5, 'Yapı maliki, muhtarlık ilanının son gününden itibaren riskli yapı tespitine kaç gün içinde itiraz edebilir?', ['30 gün', '15 gün', '7 gün', '60 gün'], 1, 'Yönetmelik m.7/5 uyarınca yapı malikleri veya kanuni temsilcileri, muhtarlık ilanının son gününden (tebliğ tarihinden) itibaren 15 gün içinde itiraz edebilir.', 'yon-m7'],
    [5, 'Usulüne uygun yapılan riskli yapı tespiti itirazının teknik incelemesini hangi birim yapar?', ['Yetkilendirilmiş teknik heyet', 'Kat malikleri kurulu', 'Bedel Tespiti Komisyonu', 'Tapu müdürlüğü'], 0, 'Yönetmelik m.9 ve m.10 uyarınca süresinde yapılan itirazlar 7 üyeli (4 üniversite + 3 Bakanlık üyesi) yetkilendirilmiş Teknik Heyet tarafından incelenir.', 'yon-m9-10'],
    [5, 'Riskli yapı tespitine süresinde itiraz edilmezse veya itiraz reddedilirse tespit hangi aşamaya geçer?', ['Taşınmazın ihale değeri kesinleşir.', 'Yeni bina için kat mülkiyeti kurulmuş sayılır.', 'Kesinleşir.', 'Yapı otomatik olarak güçlendirme ruhsatı alır.'], 2, 'Yönetmelik m.8/1 uyarınca 15 günlük sürede itiraz edilmezse veya yapılan itiraz Teknik Heyetçe reddedilirse riskli yapı tespiti idari bakımdan kesinleşir.', 'yon-m8'],
    [5, 'Kesinleşen bir riskli yapının tahliye ve yıkım tebligatı için hangi tutanak kullanılır?', ['Ek-13', 'Ek-9', 'Ek-7/A', 'Ek-7/B'], 2, 'Yönetmelik m.8/2 uyarınca kesinleşen riskli yapılarda tahliye ve yıktırma bildirimi için Ek-7/A tutanağı kullanılır.', 'ek:Ek-7/A'],
    [5, 'İdarenin riskli yapının tahliye edilmesi ve yıktırılması için maliklere vereceği süre en çok kaç gündür?', ['120 gün', '90 gün', '60 gün', '45 gün'], 1, 'Yönetmelik m.8/3-a uyarınca riskli yapıların tahliyesi ve yıktırılması için maliklere tek seferde 90 günden fazla olmamak üzere (en çok 90 gün) süre verilir.', 'yon-m8'],
    [5, 'Yıkım ruhsatı başvurusunda, yapının tahliyesi ile elektrik, su ve doğal gaz hizmetlerinin kapatıldığını hangi kayıt gösterebilir?', ['İmar durum belgesi ile yüklenicinin iş programı', 'Riskli yapı tespit raporu ile ilk malik toplantısının karar tutanağı', 'İlgili kurum belgeleri veya idarenin fiilî durumu belirleyen tutanağı', 'Güncel tapu kaydı ile satın alma ve trampa tutanağı'], 2, 'Yönetmelik m.8/3-b uyarınca yıkım ruhsatı (6 iş gününde), ilgili kurumların abonelik kapatma belgelerine veya idarenin tahliye/kapatmayı tespit eden tutanağına istinaden düzenlenir.', 'yon-m8'],
    [5, 'Malikler yıkım yerine güçlendirme istiyorsa, yıkım için verilen süre içinde hangi işlemler yapılmalıdır?', ['Zemin etüdü, kira sözleşmesi, yapı kayıt belgesi ve geçici kabul', 'Teknik yapılabilirlik tespiti, usulüne uygun karar, güçlendirme projesi ve ruhsat', 'Teknik yapılabilirlik tespiti, yeni daire dağılımı, değerleme raporu ve tevhit', 'Maliyet teklifi, kira yardımı başvurusu, toplantı çağrısı ve satış ilanı'], 1, 'Yönetmelik m.8/7 uyarınca verilen yıkım süresi (max 90 gün) içinde güçlendirmenin teknik olarak mümkün olduğunun tespiti, KMK m.19/2 (4/5) kararı, güçlendirme projesi ve ruhsatı alınmalıdır.', 'yon-m8'],
    [5, 'Riskli yapı yıkıldıktan ve riskli yapı şerhi terkin edildikten sonra tapunun beyanlar hanesine hangi bilgi işlenir?', ['Taşınmazın 6306 sayılı Kanun kapsamında olduğu', 'Arsa paylarının ihale bedeli üzerinden güncellendiği', 'Taşınmazın başvuru aranmadan riskli alan ilan edildiği', 'Yeni bina için yapı kullanma izni verildiği'], 0, 'Yönetmelik m.8/9 (04.02.2026 değişikliği) uyarınca yıkım sonrası riskli yapı şerhi terkin edilir ve beyanlar hanesine taşınmazın "6306 sayılı Kanun kapsamında olduğuna dair belirtme" işlenir.', 'yon-m8'],
    [5, 'Yönetmelik m. 16’ya göre riskli alan dışındaki riskli yapısını anlaşma ile tahliye eden maliklere yapılabilecek aylık kira yardımının süresi kaç aydır?', ['48 ay', '24 ay', '12 ay', '18 ay'], 3, 'Yönetmelik m.16/1 uyarınca kira yardımı süresi riskli alan dışındaki riskli yapılarda 18 ay; riskli ve rezerv yapı alanlarında ise 48 aya kadardır.', 'yon-m16'],
    [5, 'Yönetmeliğe göre aynı kişi Dönüşüm Projeleri Özel Hesabından kira yardımı ve faiz desteği talep ettiğinde bu iki destek nasıl uygulanır?', ['İki destek aynı başvuruda birlikte verilir.', 'Kira yardımı yalnızca faiz desteği sona erdikten sonra verilir.', 'Faiz desteği yalnızca kira yardımı başladıktan sonra verilir.', 'Kişi bu iki destekten yalnızca birinden yararlanabilir.'], 3, 'Yönetmelik m.16/7 uyarınca kira yardımı ile faiz desteği seçimliktir; aynı kişiye hem kira yardımı hem de kredi faiz desteği birlikte yapılamaz.', 'yon-m16'],
    [6, 'Tek riskli yapının bulunduğu parselde uygulama kararı için %50 pay kabul oyu vermiştir. Salt çoğunluk bakımından sonuç nedir?', ['Eşik sağlanmıştır, çünkü payların tam yarısı yeterlidir.', 'Eşik, toplantıda kabul eden kişi sayısına bağlı olarak sağlanmış sayılır.', 'Eşik sağlanmamıştır, çünkü toplam payın yarısı aşılmamıştır.', 'Eşik, toplantıya katılanların payı %75’i aşıyorsa sağlanmış sayılır.'], 2, 'Salt çoğunluk toplam arsa payının yarısından fazlasıdır (>%50). Tam %50,00 pay yarısını aşmadığı için salt çoğunluk sağlanmamış olur.', 'yon-m15-1-2'],
    [6, 'Bir parseldeki üç yapının tamamı riskli tespit edilmiştir. Dönüşüm kararında hangi paylar esas alınır?', ['Yalnız fiilen yapıda oturan maliklerin hisseleri', 'Yalnız en büyük yapının paydaşlarının hisseleri', 'Parseldeki bütün paydaşların hisseleri', 'Yalnızca tespit başvurusunu yapan maliklerin hisseleri'], 2, 'Yönetmelik m.15/6 uyarınca parseldeki tüm yapılar riskli tespit edilmişse yapının paydaşı olup olmadıkları gözetilmeksizin parseldeki bütün paydaşların hisseleri esas alınır.', 'yon-m15-6-7'],
    [6, 'Bir parseldeki yapılardan yalnız ikisi riskli tespit edilmiştir. Bu iki yapıya ilişkin uygulama kararında kimlerin hisseleri esas alınır?', ['Riskli tespit edilen yapıların paydaşlarının', 'Parsel çevresindeki bitişik taşınmaz maliklerinin', 'Yalnız riskli tespit edilmemiş yapının paydaşlarının', 'Yalnız tespit talebini yapan ilk malikin'], 0, 'Yönetmelik m.15/7-b uyarınca parselde yalnız bazı yapılar riskli ise uygulamalara sadece riskli olarak tespit edilen yapıların paydaşlarının salt çoğunluğu ile karar verilir.', 'yon-m15-6-7'],
    [6, 'Bir parselde yalnızca A yapısı riskli tespit edilmiştir. Riskli yapı belirtmesi tapuya nasıl işlenir?', ['Parseldeki bütün yapılar tek yapı kabul edilerek', 'Yol cephesine en yakın yapının adresi yazılarak', 'Yalnız başvuran malikin posta adresi belirtilerek', 'A yapısının açık adresi belirtilerek'], 3, 'Yönetmelik m.15/7-a uyarınca çok yapılı parselde yalnız bazı yapılar riskliyse tapu kütüğüne sadece riskli tespit edilen A yapısının açık adresi belirtilerek şerh işlenir.', 'yon-m15-6-7'],
    [6, 'Tümü riskli üç yapıyı içeren parselde dört paydaşın hisseleri %35, %25, %20 ve %20’dir. İlk iki paydaşın kabulü toplam payın yüzde kaçını temsil eder?', ['%60', '%65', '%55', '%50'], 0, 'İlk iki paydaşın toplam hissesi: %35 + %25 = %60 olup %50 salt çoğunluk eşiğini aşmaktadır.', 'yon-m15-6-7'],
    [6, 'Örnek Apartmanı toplantısında toplam payın %70’i temsil edilmiş, %60’ı kabul ve %10’u ret oyu vermiştir. Toplantıya katılmayan pay ne kadardır?', ['%20', '%30', '%10', '%40'], 1, 'Toplam parsel payı %100 olduğundan toplantıda temsil edilmeyen (katılmayan) pay oranı: %100 − %70 = %30’dur.', 'r01-rapor-hesap'],
    [6, 'Riskli yapı tespiti kesinleşmiş ve bina henüz yıkılmamıştır. Yeni uygulama kararına ilişkin toplantı çağrısı nasıl başlatılabilir?', ['Maliklerden biri bütün malikleri toplantıya çağırabilir.', 'İlk hisse satışı yapıldıktan sonra satış komisyonu toplantıyı başlatabilir.', 'Yıkımdan sonra ve ancak bütün maliklerin ortak başvurusuyla çağrı yapılabilir.', 'Yeni yapı ruhsatı verildikten sonra yüklenici toplantıyı başlatabilir.'], 0, 'Yönetmelik m.15/2 uyarınca riskli yapının yıktırılmış olması şartı aranmaksızın maliklerden birinin istemi ile bütün malikler toplantıya çağrılabilir.', 'yon-m15-1-2'],
    [6, 'Riskli yapının yerine yapılacak uygulama için toplantının yerini, tarihini ve saatini bildiren form hangisidir?', ['Ek-13 Yeniden Satış Bildirim Formu', 'Ek-6 Riskli Yapı Tebligatı Tutanağı', 'Ek-12 Toplantı Bildirim Formu', 'Ek-8 Salt Çoğunlukla Alınan Kararın Bildirim Formu'], 2, 'Yönetmelik m.15/2 uyarınca toplantı yeri, tarihi ve saatinin tüm paydaşlara bildirilmesinde Ek-12 Toplantı Bildirim Formu kullanılır.', 'ek:Ek-12'],
    [6, 'Ek-12 formu muhtarlıkta ilan edilerek çağrı yapıldığında ilan ne kadar sürer?', ['30 gün', '15 gün', '7 gün', '10 gün'], 1, 'Yönetmelik m.15/2 uyarınca Ek-12 toplantı çağrı formu muhtarlıkta veya yıkılmamış bina kapısında 15 gün süre ile ilan edilir.', 'ek:Ek-12'],
    [6, 'Toplantı çağrısında Ek-12 ile birlikte maliklere hangi belge tebliğ edilir?', ['ARAAD’dan alınan Toplantı Bilgilendirme Notu', 'Kat mülkiyeti tescil bildirimi', 'İlk satışa ilişkin artırma tutanağı', 'Komisyonun tespit ettiği rayiç değer cetveli'], 0, '06.02.2026 KDB uygulama esasları uyarınca Ek-12 çağrı formuyla birlikte ARAAD sisteminden indirilen 19 paragraflık resmi Toplantı Bilgilendirme Notu da ilan/tebliğ edilir.', 'ek:Ek-12-Bilgi-Notu'],
    [6, 'Yüklenen Ek-12 Tutanak örneğinde muhtarlığa ilan için teslimi kimler imzalar?', ['Toplantı başkanı ve denetleme kurulu üyesi', 'Yüklenici ve yapı denetim yetkilisi', 'Satış komisyonu başkanı ve tapu memuru', 'Muhtar ve bildirimi yapan kişi'], 3, 'Resmi Ek-12 Tutanak formunun muhtarlığa getirildiği gün teslim tutanağı "Muhtar" ve "Bildirimi yapan kişi" tarafından birlikte imzalanır.', 'ek:Ek-12-Tutanak'],
    [6, 'İmzalı toplantı karar tutanağında çoğunluğu denetlemeyi hangi kayıt mümkün kılar?', ['Yalnızca katılan maliklerin adlarının alfabetik sıraya dizilmesi', 'Bağımsız bölüm sayısının oda tiplerine göre gruplandırılması', 'Temsil edilen, kabul eden ve ret oyu veren payların gösterilmesi', 'Katılımcıların geliş sırasının ve toplantı süresinin kaydedilmesi'], 2, 'Hazırun ve karar tutanağında toplam 100/100 pay üzerinden temsil edilen, kabul oyu veren ve ret oyu veren arsa payı oranlarının açıkça yazılması salt çoğunluk denetimini sağlar.', 'r01-rapor-hesap'],
    [6, 'Riskli yapı parselinde karara katılmayan maliklere muhtarlık ilanı yoluyla karar ve teklif bildirimi yapılacaksa hangi form kullanılır?', ['Ek-6', 'Ek-10', 'Ek-9', 'Ek-8'], 3, 'Yönetmelik m.15/2 uyarınca parsel bazındaki riskli yapılarda karara katılmayanlara karar ve anlaşma teklifi bildirimi Ek-8 formuyla yapılır.', 'ek:Ek-8'],
    [6, 'Riskli alan veya rezerv yapı alanında karara katılmayanlara muhtarlık ilanı yoluyla salt çoğunluk kararını bildiren form hangisidir?', ['Ek-7/B', 'Ek-11', 'Ek-10', 'Ek-8'], 2, 'Yönetmelik m.15/2 uyarınca riskli alanlar ve rezerv yapı alanlarında alınan kararın ve teklifin katılmayanlara bildiriminde Ek-10 formu kullanılır (riskli yapılarda Ek-8).', 'ek:Ek-10'],
    [6, 'Karar ve teklif, tapuya bildirilen elektronik tebligat adresine ulaştığında Yönetmelik m. 15/2’ye göre ne zaman bildirilmiş sayılır?', ['Ulaşma tarihini izleyen beşinci günün sonunda', 'Ulaşma tarihini izleyen on beşinci günün sonunda', 'Adres sahibinin e-postayı ilk okuduğu gün', 'Mesajın gönderildiği günün başında'], 0, '7201 sayılı Tebligat Kanunu ve 6306 Yön. m.15/2 uyarınca elektronik tebligat (UETS), muhatabın elektronik adresine ulaştığı tarihi izleyen 5. günün sonunda yapılmış sayılır.', 'yon-m15-1-2'],
    [6, 'Karara katılmayan malik için teklifin kabulü amacıyla bildirimin yapıldığı veya yapılmış sayıldığı tarihten itibaren tanınan süre kaç gündür?', ['15 gün', '30 gün', '5 gün', '10 gün'], 0, 'Yönetmelik m.15/2 uyarınca bildirimin yapıldığı/sayıldığı tarihten itibaren karara katılmayan maliklere teklifi inceleyip kabul etmeleri için 15 gün süre verilir.', 'yon-m15-1-2'],
    [6, 'Tevhidi imar bakımından mümkün iki parseldeki bütün yapılar riskli tespit edilmiştir. Tevhit için ilk parselde %65, ikinci parselde %45 pay kabul oyu vermiştir. Karar koşulu bakımından sonuç nedir?', ['İki parselde kabul veren toplam kişi sayısı bilinmeden pay koşulu değerlendirilemez.', 'İlk parseldeki çoğunluk her iki parsel için yeterlidir.', 'İki kabul oranının ortalaması %50’yi geçtiği için koşul sağlanmıştır.', 'İkinci parselde salt çoğunluk sağlanmamıştır.'], 3, 'Yönetmelik m.15/8 uyarınca iki riskli parselin tevhidinde her parselde AYRI AYRI >%50 salt çoğunluk şarttır; 2. parsel %45’te kaldığı için koşul sağlanmamıştır (ortalama alınamaz).', 'yon-m15-8'],
    [6, 'Tevhit tamamlandığında yeni uygulamaya ilişkin salt çoğunluk hangi hisseler üzerinden hesaplanır?', ['Yalnız tevhit başvurusunu imzalayanların önceki hisseleri', 'Eski parsellerin her birindeki eski hisseler', 'En büyük eski parselin hisseleri', 'Tevhit sonucu oluşan parseldeki hisseler'], 3, 'Yönetmelik m.15/8 son cümlesi uyarınca tevhitten sonra yapılacak uygulamaya, tevhit ile oluşan yeni parselde sahip oldukları hisseleri oranında paydaşların salt çoğunluğu (>%50) ile karar verilir.', 'yon-m15-8'],
    [6, 'Bazı yapıları riskli olan parselde kısmi dönüşüm için, riskli yapı maliklerinin talep ve muvafakatiyle yeniden yapım ruhsatı düzenlenirken hangi koşul aranır?', ['Riskli yapı maliklerine aynı brüt alanın mutlaka verilmesi', 'Parseldeki risksiz yapıların önceden satışa çıkarılması', 'Diğer maliklerin haklarının olumsuz etkilenmemesi', 'Riskli yapıların aynı kat adediyle yeniden yapılması'], 2, 'Yönetmelik m.15/7-c uyarınca kısmi dönüşümde parseldeki diğer (risksiz yapı) maliklerinin imar ve mülkiyet haklarının menfi (olumsuz) etkilenmemesi şarttır.', 'yon-m15-6-7'],
    [6, '“Parsel Malik İsimleri” krokisinde bir adın yapı yanında yazılı olması, karar hesabı için hangi belgeyle kontrol edilmelidir?', ['Güncel tapu kaydı ve hisse bilgisi', 'İmar planı lejantı ve pafta ölçeği', 'Zemin etüt raporu ve karot tutanağı', 'Yapı cephesi ve mimari kat planı'], 0, 'Saha krokisindeki isimler yalnız fiilî kullanımı gösterebilir; 6306 oylama hesabı mutlaka güncel tapu kaydı ve tapudaki matematiksel hisse/arsa payı oranıyla kontrol edilmelidir.', 'yon-m15-6-7'],
    [7, 'Riskli yapı parselinde ilk hisse satışının yeri ve zamanının bildiriminde hangi form kullanılır?', ['Ek-13', 'Ek-11', 'Ek-9', 'Ek-8'], 2, 'Yönetmelik m.15/A-4 uyarınca riskli yapılarda anlaşan paydaşlara yapılacak ilk açık artırma satışının yeri ve zamanı Ek-9 tutanağı ile bildirilir.', 'ek:Ek-9'],
    [7, 'İlk satışta anlaşan paydaşlara satılamayan hisselerin yeniden satış duyurusunda hangi form kullanılır?', ['Ek-10', 'Ek-13', 'Ek-9', 'Ek-12'], 1, 'Yönetmelik m.15/A-12 (04.02.2026) uyarınca ilk satışta paydaşlara satılamayan hisselerin 3. şahıslara da açık yeniden satış ilanı Ek-13 formuyla yapılır.', 'ek:Ek-13'],
    [7, 'İlk açık artırmada pey sürme hakkı kimlere aittir?', ['Toplantıya katılan bütün maliklere', 'Yazılı başvuru yapan bütün üçüncü kişilere', 'Salt çoğunlukla anlaşan paydaşlara', 'Yapıda ikamet eden kiracılara'], 2, 'Yönetmelik m.15/A uyarınca ilk satışa (Ek-9) yalnızca salt çoğunlukla anlaşma sağlayan diğer paydaşlar katılıp pey sürebilir (3. kişiler ancak ilk satışta alınmazsa 2. satışa katılabilir).', 'yon-m15-3-4-a'],
    [7, 'Yönetmelik m. 15/A’ya göre satış başvurusunda sunulacak değerleme belgesi hangi nitelikteki kuruluştan alınır?', ['Binanın zorunlu deprem sigortasını düzenleyen kuruluştan', 'Riskli yapı tespiti için lisanslandırılmış teknik kuruluştan', 'Yapı denetimi için yetkilendirilmiş yapı denetim kuruluşundan', 'SPK tarafından yetkilendirilmiş gayrimenkul değerleme kuruluşundan'], 3, 'Yönetmelik m.12 ve m.15/A-1 uyarınca pay satışı başvurusunda sunulacak değerleme raporu Sermaye Piyasası Kurulu (SPK) lisanslı gayrimenkul değerleme kuruluşundan alınır.', 'yon-m12'],
    [7, 'Açık artırmada satışa esas rayiç değeri kim belirler?', ['Yapının riskini inceleyen teknik heyet', 'Değerleme belgesini de dikkate alan Bedel Tespiti Komisyonu', 'İlk teklifi sunan yüklenici', 'Salt çoğunluk kararını imzalayan maliklerin temsilcisi'], 1, 'Yönetmelik m.15/A-3 uyarınca satışa çıkarılacak payın asgari rayiç değeri, SPK değerleme raporunu da dikkate alarak İdare bünyesindeki Bedel Tespiti Komisyonu tarafından belirlenir.', 'yon-m15-3-4-a'],
    [7, 'Satışa esas rayiç değer 600.000 TL, bildirilen teklifler 585.000 TL, 610.000 TL ve 635.000 TL’dir. Rayiç sınırı ve en yüksek teklif kuralına göre hangi bedel esas alınır?', ['635.000 TL', '610.000 TL', '600.000 TL', '585.000 TL'], 0, 'Açık artırmada satış, belirlenen rayiç değerden (600.000 TL) az olmamak üzere en yüksek geçerli teklifi veren katılımcıya (635.000 TL) yapılır.', 'yon-m15-3-4-a'],
    [7, 'Yeniden satışa katılma şartlarını sağlayan üçüncü kişi, rayiç değeri 800.000 TL olan pay için yüzde 10 oranında kaç TL nakit teminat verir?', ['160.000 TL', '80.000 TL', '40.000 TL', '120.000 TL'], 1, 'Yönetmelik m.15/A-12 ve Ek-13 uyarınca 3. şahısların yatıracağı %10 nakit teminat: 800.000 TL × %10 = 80.000 TL olur.', 'ek:Ek-13'],
    [7, 'Yönetmelik m. 15/A kapsamında satılan arsa payı üzerinde ipotek varsa, satış sonrasında ipotek hakkı hangi değer üzerinde devam eder?', ['Parselde satışa çıkmayan bütün paylar üzerinde', 'Alıcının önceden sahip olduğu diğer paylar üzerinde', 'Yüklenicinin verdiği inşaat teminatı üzerinde', 'Satış bedeli üzerinde'], 3, 'Yönetmelik m.15/A-5 uyarınca satışı yapılan pay üzerindeki ipotek, ihtiyati haciz ve haciz gibi haklar satış sonrasında satış bedeli üzerinde devam eder; tapu kaydındaki şerhler terkin edilir.', 'yon-m15-3-4-a'],
    [7, 'Yönetmelik m. 15/A’ya göre satışta en yüksek geçerli teklifi veren katılımcıya satış bedelini vadeli hesaba yatırması için kaç gün verilir?', ['10 gün', '15 gün', '5 gün', '7 gün'], 3, 'Yönetmelik m.15/A uyarınca ihale alıcısına satış bedelini hissesi satılan malik adına açılacak vadeli banka hesabına yatırması için 7 gün süre verilir.', 'yon-m15-3-4-a'],
    [7, 'Satış bedeli yatırıldıktan sonra payın yeni malik adına tescili için satış işlemi hangi birime bildirilir?', ['İlgili muhtarlığa', 'İlgili tapu müdürlüğüne', 'Yapı denetim kuruluşuna', 'Riskli yapı tespitini yapan kuruluşa'], 1, 'Satış bedeli bankaya yatırılıp anlaşma belgeleri imzalandıktan sonra Müdürlük/İdare, payın alıcı adına resen tescili için işlemi ilgili Tapu Müdürlüğüne bildirir.', 'yon-m15-3-4-a']
  ];

  // TABLET 3: 100 SORULUK ETKİLEŞİMLİ SUNUM — BÖLÜM B (Soru 51–100)
  const BANK_T3_50 = [
    [7, 'Ek-13’teki yeniden satış ilanı, idarenin yayın araçları ve ilan panosu dışında bütün maliklere hangi kanaldan bildirilir?', ['e-Devlet Kapısı', 'Belediye e-İmar sistemi', 'Ulusal Adres Veri Tabanı', 'Tapu ve Kadastro Parsel Sorgu'], 0, 'Yönetmelik m.15/A-12 ve Ek-13 uyarınca yeniden satış ilanı 15 gün süreyle ilan edilir ve ayrıca bütün maliklere e-Devlet Kapısı üzerinden bildirilir.', 'ek:Ek-13'],
    [7, 'Yüklenen düzenleme şeklinde vekâletname örneklerinde hangi işlem için yetki ifadesi yer alır?', ['Tapu sicilinde memur olarak resen tescil yapmak', 'Hisse satışında komisyon adına rayiç bedeli karara bağlamak', 'Riskli yapı tespitine ilişkin teknik heyet kararını vermek', 'Malik adına 6306 kapsamında kira yardımı işlemlerini yürütmek'], 3, 'Noter düzenleme şeklinde vekâletname örneklerinde vekilin malik adına 6306 kapsamındaki başvuru ve kira yardımı işlemlerini yürütme yetkisi yer alabilir (idari/resmi makam yetkileri vekâletle devredilemez).', 'vekalet-tbk504'],
    [7, 'Örnek dosyadaki sınırlı irtibat yazısında hangi iş yetki kapsamındadır?', ['Malik adına yükleniciyi seçmek ve kat karşılığı sözleşme yapmak', 'Malik adına teknik itirazdan vazgeçmek ve feragat belgesi imzalamak', 'Malik adına arsa payını devretmek ve tapu sözleşmesini imzalamak', 'Başvuru evrakının durumunu sormak ve teslim edilen belgeleri birime sunmak'], 3, 'Sınırlı irtibat/takip yetki yazısı (Örnek 03) tasarruf veya feragat yetkisi vermez; yalnızca evrak sunma ve başvuru durumunu ilgili birimden takip etme yetkisi verir.', 'ek:Ek-Uzman-1'],
    [7, 'Örnek dosyadaki paylaşım cetvelinde bağımsız bölümlerin açık biçimde tanımlanması için hangi bilgiler birlikte yer almalıdır?', ['Yalnız malik adı, iletişim adresi ve imza tarihi', 'Yapı kimlik numarası, karot kodu ve deney sonucu', 'Bölüm numarası, kat, cephe, net ve brüt alan', 'Yalnız yüklenici unvanı, vergi numarası ve teklif tarihi'], 2, 'Bağımsız bölüm paylaşım cetvelinde ileride uyuşmazlık doğmaması için her dairenin bağımsız bölüm numarası, katı, cephesi/yönü, net alanı ve brüt alanı birlikte gösterilmelidir.', 'urbannest-hesaplar'],
    [7, 'Kat karşılığı sözleşmeye eklenen teknik şartnamenin işlevi nedir?', ['Arsa paylarının açık artırmada hangi rayiç bedelle satılacağını belirlemek', 'İmalatın niteliğini, malzeme özelliklerini ve uygulama standartlarını tarif etmek', 'Yapının deprem etkisi altında riskli olup olmadığına karar vermek', 'Toplantının hangi gün ve saatte yapılacağını bütün maliklere bildirmek'], 1, 'Teknik şartname (mahal listesi); inşaatta kullanılacak beton, demir, cephe, yalıtım, asansör ve iç mekân malzemelerinin marka, sınıf ve uygulama standartlarını bağlayıcı biçimde tarif eder.', 'urbannest-hesaplar'],
    [7, 'Örnek yüklenici teklifinde tapu devirleri hangi ölçütlere bağlanmıştır?', ['Yalnız ilk toplantının tarihi', 'İlk toplantı çağrısının ilan süresi', 'Karot numunelerinin ortalama dayanımı', 'İnşaat ilerlemesi ve teminat'], 3, 'Yüklenici teklif ve sözleşme kurgusunda tapu devirleri; %6 teminatın sunulması ve fiziki inşaat ilerleme seviyelerinin (Yön. m.13/9–10) gerçekleşmesi ölçütlerine bağlanır.', 'yon-m13'],
    [7, 'Örnek yüklenici teklifinde teslim için verilen 18 aylık sürenin başlangıcı hangi tarihtir?', ['Riskli yapı tespit başvurusunun tarihi', 'Yapı ruhsatının tarihi', 'Toplantı çağrısının ilan edildiği tarih', 'Rayiç değer raporunun hazırlandığı tarih'], 1, 'Kat karşılığı inşaat sözleşmelerinde ve örnek yüklenici teklifinde (Örnek 10 / Ek-Uzman-3) inşaat tamamlama ve teslim süresi (örn. 18 ay) Yapı Ruhsatı tarihinden itibaren başlar.', 'ek:Ek-Uzman-3'],
    [7, 'Örnek dosyadaki pay satışı başvurusunda karar ve belirli teklif eklerine ek olarak hangi kayıt aranır?', ['Yeni kat mülkiyetinin kurulduğuna ve bağımsız bölümlerin tesciline ilişkin kayıt', 'Yapı kullanma izninin verildiğine ve yeni dairelerin teslimine ilişkin kayıt', 'Yüklenicinin bütün bağımsız bölümleri üçüncü kişilere sattığına ilişkin kayıt', 'Karara katılmayanlara usulüne uygun bildirim yapıldığına ve kabul süresinin dolduğuna ilişkin kayıt'], 3, 'Yönetmelik m.15/A-1 ve Örnek 12 uyarınca pay satışı başvurusunda; katılmayan maliklere Ek-8/noter/UETS ile usulüne uygun bildirim yapıldığına ve 15 günlük kabul süresinin dolduğuna dair kanıt aranır.', 'yon-m15-3-4-a'],
    [7, 'Kentsel dönüşüm uygulama akışında “iskân” hangi belgeye karşılık gelir?', ['Yapı kullanma izin belgesi', 'Yapı ruhsatı', 'Yıkım ruhsatı', 'İmar durum belgesi'], 0, 'Uygulamada "iskân" olarak adlandırılan belge, inşaatın ruhsat ve eklerine uygun tamamlandığını belgeleyen Yapı Kullanma İzin Belgesidir.', 'imark-m28'],
    [7, 'Aşağıdaki sıralamalardan hangisi yeni binanın normal yapım sürecini gösterir?', ['İnşaat → yapı kullanma izni → projelerin hazırlanması → yapı ruhsatı', 'Yapı kullanma izni → yapı ruhsatı → projelerin hazırlanması → inşaat', 'Projelerin hazırlanması → yapı ruhsatı → inşaat → yapı kullanma izni', 'Yapı ruhsatı → yapı kullanma izni → projelerin hazırlanması → inşaat'], 2, 'Yeni yapım sürecinin doğru yasal sırası: Uygulama projelerinin hazırlanması ➔ Yapı ruhsatı alınması ➔ İnşaatın yapımı ➔ Yapı kullanma izni (iskân) alınmasıdır.', 'imark-m28'],
    [8, 'Beton dayanımının gösteriminde kullanılan 1 MPa hangi birime eşittir?', ['1 N/mm²', '1 N/cm²', '100 N/mm²', '10 N/mm²'], 0, '1 MegaPascal (MPa) = 1.000.000 N/m² = 1 N/mm² basınç gerilmesine eşittir (yaklaşık 10,20 kgf/cm²).', 'beton-mpa-18'],
    [8, 'Karot dayanımının düzeltilmesinde numuneye ait hangi etkenler dikkate alınır?', ['Beton rengi, cephe boyası, çatı türü ve bina yönü', 'Boy, çap, nem ve karot alma sırasındaki örselenme', 'Tapu alanı, cephe uzunluğu, oturum ve arsa payı', 'Bina yaşı, oda sayısı, kat adedi ve kat yüksekliği'], 1, 'Ham karot dayanımından düzeltilmiş karot dayanımına geçilirken numunenin boy/çap oranı, çapı, deney anındaki nem durumu ve karot alma örselenmesi katsayıları dikkate alınır.', 'beton-mpa-18'],
    [8, 'RYTEİE m. 4.1.11’e göre düzeltilmiş karot dayanımlarının ortalaması 18 MPa ise mevcut beton dayanımı kaç MPa’dır?', ['16,20 MPa', '21,18 MPa', '13,01 MPa', '15,30 MPa'], 3, 'RYTEİE 2019 md. 4.1.11 uyarınca düzeltilmiş karot ortalamasının %85’i mevcut beton dayanımı olarak alınır: 18 × 0,85 = 15,30 MPa.', 'beton-mpa-18'],
    [8, 'Raporda 18 MPa değeri zaten “mevcut beton dayanımı” satırında verilmişse bu değere yüzde 85 işlemi nasıl uygulanır?', ['Yüzde 85 bir kez daha uygulanır ve 15,30 MPa olarak okunur.', 'Değer yüzde 85’e bölünerek 21,18 MPa olarak okunur.', 'Aynı işlem tekrarlanmaz ve rapor değeri 18 MPa olarak okunur.', 'Yüzde 90 uygulanır ve 16,20 MPa olarak okunur.'], 2, 'Rapordaki 18 MPa değeri zaten "mevcut beton dayanımı" olarak hesaplanıp yazılmışsa %85 indirgeme işlemi ikinci kez tekrarlanmaz; değer 18 MPa olarak okunur.', 'beton-mpa-18'],
    [8, 'Örnek Apartmanı’nda düzeltilmiş altı karot değeri 9,2, 10,5, 11,1, 9,8, 10,3 ve 9,1 MPa’dır. Aritmetik ortalama kaç MPa’dır?', ['10,0 MPa', '10,3 MPa', '10,5 MPa', '9,8 MPa'], 0, 'Altı karotun toplamı: 9,2 + 10,5 + 11,1 + 9,8 + 10,3 + 9,1 = 60,0 MPa. Aritmetik ortalama = 60,0 ÷ 6 = 10,0 MPa (mevcut dayanım ise 10,0 × 0,85 = 8,50 MPa).', 'r01-rapor-hesap'],
    [8, 'Bir yapının beton dayanımı düşük bulunmuştur. Risk kararına ulaşmak için hangi yaklaşım gerekir?', ['Malzeme verilerini, taşıyıcı sistem kapasitesini ve deprem talebini birlikte değerlendirmek', 'En düşük karot değerini tek başına binanın risk sonucu olarak almak', 'Yapım yılını esas alarak tek bir yaş sınırı uygulamak', 'Binanın kat sayısını emsal oranıyla karşılaştırıp sonuç vermek'], 0, 'Tek başına MPa değeri risk kararı vermez; beton ve donatı verileri, taşıyıcı sistem rölövesi/kapasitesi ve zemin-deprem talebi 3 boyutlu analizle birlikte değerlendirilir.', 'beton-mpa-18'],
    [8, 'Betonarme yapıda donatı araştırmasına ait bilgi hangisidir?', ['Beton numunesinin çapı ile deney anındaki nemi', 'Zemin sınıfı ile spektral ivme değerleri', 'Yapı cephesinin yönü ile komşu parsele uzaklığı', 'Boyuna donatı türü ile etriye aralığı ve kanca düzeni'], 3, 'Röntgen ve sıyırma ile yapılan donatı tespitinde; boyuna çelik türü/çapı, etriye aralığı, kanca düzeni ve korozyon durumu belirlenir.', 'beton-mpa-18'],
    [8, '1980 yapımı ve beş katlı olduğu bildirilen örnek binada, bildirilen kat sayısının kapsamını doğrulamak için hangi bilgi kontrol edilmelidir?', ['Normal katların birbirleriyle aynı yüksekliğe sahip olup olmadığı', 'Bodrum ve zemin katın bildirilen sayıya dahil edilip edilmediği', 'Katlardaki bağımsız bölüm sayılarının eşit olup olmadığı', 'Normal katların birbirleriyle aynı brüt alana sahip olup olmadığı'], 1, 'Uygulamada "5 katlı" ifadesinin bodrum + zemin + normal katlardan hangilerini kapsadığı (ör. Z+4 mü yoksa 1B+Z+3 mü olduğu) proje ve yerinde incelemeyle doğrulanmalıdır.', 'beton-mpa-18'],
    [8, 'Mevcut binanın deprem performansı ve güçlendirme değerlendirmesi için sunum hangi teknik dayanağa işaret eder?', ['6306 Uygulama Yönetmeliği Ek-13', '6306 Uygulama Yönetmeliği Ek-8', 'Türkiye Bina Deprem Yönetmeliği 2018 Bölüm 15', 'Planlı Alanlar İmar Yönetmeliği’nin yol genişliği hükümleri'], 2, '6306 Ek-2 yalnız riskli yapı tespiti içindir; mevcut binaların kapsamlı deprem performansı ve güçlendirme hesabı TBDY-2018 Bölüm 15 hükümlerine göre yapılır.', 'beton-mpa-18'],
    [8, 'Örnek riskli yapı dosyasındaki boş yapısal analiz ve risk değerlendirme cetvelleri gerçek bir raporda neye dayanarak doldurulmalıdır?', ['Maliklerin çoğunluk kararına ve yüklenicinin teklif bedeline', 'Örnek daire dağılım cetveli ve inşaat alanı hesabına', 'Tapu parsel numarası ve binanın sigorta bedeline', 'Saha verilerine dayalı taşıyıcı sistem modeli ve yapıya özgü analiz sonuçlarına'], 3, 'Gerçek bir riskli yapı tespit raporunda analiz tabloları şablon verilerle değil, binadan alınan gerçek rölöve/malzeme verilerine dayalı ARAAD taşıyıcı sistem analiz sonuçlarıyla doldurulur.', 'r01-rapor-hesap'],
    [9, 'İmar planı eğitimindeki A-4 gösterimi nasıl okunur?', ['Ayrık nizam ve dört kat', 'Blok nizam ve dört metre ön bahçe', 'Bitişik nizam ve dört kat', 'Ayrık nizam ve dört metre azami yükseklik'], 0, 'İmar planı sembollerinde "A" Ayrık nizamı, yanındaki "4" ise izin verilen azami kat adedini (4 kat) gösterir.', 'ant-m9'],
    [9, 'Örnek imar paftasındaki “Yençok 15,50 m” neyi gösterir?', ['Komşu parselin cephe uzunluğunu', 'Ön bahçe çekme mesafesini', 'Azami yapı yüksekliğini', 'Asgari yol genişliğini'], 2, 'Yençok = 15,50 m ifadesi binanın kot aldığı noktadan itibaren aşamayacağı azami yapı yüksekliğini gösterir.', 'ant-m9'],
    [9, '27594 ada 1 parsel paftasında daire içindeki 22.00 ve 12.00 değerleri hangi bilgiyi verir?', ['Yoldan çekme mesafelerini', 'Bina yüksekliği ve subasman kotunu', 'Parselin uzun ve kısa kenarını', 'Planlanan imar yolu genişliklerini'], 3, 'İmar yolu ekseni üzerindeki daire içinde yazan 22.00 ve 12.00 rakamları, o imar yollarının planlanan genişliklerini (22 m ve 12 m) gösterir.', 'kepez-27594'],
    [9, '27594 ada 1 parselin eğitim paftasında “İBT” hangi plan işlevini ifade eder?', ['İsteğe Bağlı Tevhit', 'İdari Birim Tesisi', 'İmar Bölgesi Tesisi', 'İsteğe Bağlı Ticaret'], 3, 'Antalya Kepez uygulama imar planı notlarında İBT kısaltması "İsteğe Bağlı Ticaret" kullanım kararını ifade eder.', 'kepez-27594'],
    [9, '27594 ada 1 parsel planında gösterilen 16.250,65 m² için “Tapu alanı değildir” uyarısı yer alır. Kesin alan hesabından önce hangi kontrol gerekir?', ['Güncel tapu yüzölçümünü ve hesaba esas net imar parseli alanını doğrulamak', 'Pafta ölçeğini yüzde 30 artırarak tapu alanını elde etmek', 'Gösterilen alanı bağımsız bölüm sayısına bölerek tapu alanını bulmak', 'Parselin haritadaki dolgu rengini emsal katsayısı olarak almak'], 0, 'Coğrafi bilgi sistemi (CBS) ekran alanı yuvarlama veya terk farkı içerebileceğinden kesin hesap öncesinde güncel tapu yüzölçümü ve terk sonrası net imar parseli alanı doğrulanır.', 'kepez-27594'],
    [9, '27594 ada 1 parselin eğitim örneğinde “MAX = 7 kat” ifadesi genel kat okumasında hangi dağılıma karşılık gelir?', ['Zemin ve 8 normal kat', 'Zemin ve 6 normal kat', 'Zemin ve 7 normal kat', 'Zemin ve 5 normal kat'], 1, 'Yol üstü toplam 7 kat (MAX = 7 kat) genel mimari okumada 1 Zemin Kat + 6 Normal Kat (toplam 7 kat) dağılımına karşılık gelir.', 'kepez-27594'],
    [9, 'Birden fazla blok içeren projede TAKS sınırını kontrol etmek için hangi değer esas alınır?', ['En büyük bloğun yalnız son kat alanı', 'Blokların hesaba dahil taban alanları toplamı', 'Kat adedi en fazla olan bloğun toplam brüt alanı', 'Her bloğun daire net alanları toplamı'], 1, 'Çok bloklu bir parselde TAKS üst sınırı, parsel içerisindeki tüm blokların TAKS hesabına dahil taban oturum alanları toplamı alınarak kontrol edilir.', 'paiy-m4'],
    [9, '27594 ada 1 parselde hesaba esas alan 16.250,65 m², emsal 0,60 varsayılırsa emsale dahil toplam alan kaç m² olur?', ['9.750,39 m²', '16.250,65 m²', '9.749,40 m²', '4.875,20 m²'], 0, 'Emsale Dahil Toplam Alan = 16.250,65 m² × 0,60 = 9.750,39 m² olur.', 'kepez-27594'],
    [9, '27594 ada 1 parselde hesaba esas alan 16.250,65 m², TAKS 0,30 kabul edildiğinde azami taban alanı iki ondalık haneye yuvarlanınca kaç m² olur?', ['4.875,19 m²', '4.875,20 m²', '4.875,65 m²', '5.416,88 m²'], 1, '16.250,65 × 0,30 = 4.875,195 m² olup iki ondalık haneye yuvarlandığında 4.875,20 m² olur.', 'kepez-27594'],
    [9, 'Bir plan çıktısında yan ve arka bahçe mesafeleri boş bırakılmış, belgede ilgili tabloya bakılması istenmiştir. Sonraki adım hangisidir?', ['Taban oturumunu parselin tamamı kabul edip çekmeleri sonra belirlemek', 'Yürürlükteki ilgili bahçe mesafesi tablosunu ve parsel koşullarını kontrol etmek', 'Parselin ön bahçe mesafesini her sınıra aynen uygulamak', 'Yan ve arka mesafeyi otomatik olarak sıfır metre kabul etmek'], 1, 'E-imar çıktısında boş bırakılan yan/arka bahçe satırları için uygulama imar planı notlarındaki ve yürürlükteki İmar Yönetmeliğindeki (m.23) kat adedine bağlı bahçe mesafesi tablosuna bakılır.', 'ant-m23'],
    [9, '1.000 m² parselde KAKS 1,20 ise emsale dahil toplam katlar alanı kaç m²’dir?', ['1.200 m²', '900 m²', '1.500 m²', '300 m²'], 0, 'Emsale Dahil Toplam Alan = 1.000 m² × 1,20 = 1.200 m² olur.', 'paiy-m4'],
    [9, '1.700 m² parselde TAKS 0,30 ve KAKS 0,80’dir. Zeminde azami TAKS alanı kullanılırsa üst katlara kalan emsal alanı kaç m² olur?', ['510 m²', '850 m²', '1.445 m²', '1.360 m²'], 1, 'Toplam emsal = 1.700 × 0,80 = 1.360 m². Zemin TAKS = 1.700 × 0,30 = 510 m². Üst katlara kalan emsal = 1.360 − 510 = 850 m² olur.', 'ant-m41'],
    [9, '1.700 m² parsel örneğinde üst katların 850 m² emsal alanına 1,70 çarpanı uygulanmış, zemin 510 m² sabit tutulmuştur. Üst katların modeldeki alanı kaç m² olur?', ['1.360 m²', '1.445 m²', '867 m²', '1.955 m²'], 1, 'Yalnız üst katların çıkmalı alanı sorulduğundan: 850 m² × 1,70 = 1.445 m² olur (Zemin 510 m² eklendiğinde toplam 1.955 m² eder).', 'ant-m41'],
    [9, 'Aynı ön fizibilite örneğinde zemin 510 m², çarpanla hesaplanan üst katlar 1.445 m²’dir. Tam oturumlu 510 m² bodrum da fiziksel toplama eklenirse kaç m² elde edilir?', ['1.955 m²', '2.975 m²', '2.465 m²', '2.295 m²'], 2, 'Fiziksel Toplam = 510 m² (zemin) + 1.445 m² (üst katlar) + 510 m² (bodrum) = 2.465 m² olur.', 'ant-m41'],
    [9, '2,50 m subasman kotu ve bir bodrum planlanan örnekte, KAKS ile fiziksel toplam inşaat alanı arasındaki ilişki nasıl açıklanır?', ['Kot KAKS değerine doğrudan 2,50 ekler ve bodrum alanını sabitler.', 'Kot hem KAKS’ı hem fiziksel toplamı 1,70 ile çarpar.', 'Tam oturumlu bodrum yapıldığında KAKS otomatik olarak TAKS’a eşit olur.', 'Kot KAKS değerini değiştirmez, bodrum fiziksel toplam inşaat alanını artırabilir.'], 3, '+2,50 m subasman kotu KAKS (emsal) katsayısını değiştirmez; ancak projeye emsal harici bodrum kat (otopark/sığınak) eklendiğinde binanın fiziksel toplam inşaat alanı artar.', 'ant-m41'],
    [9, 'Bir imar belgesindeki 1,70 çıkma katsayısının hangi alana ve nasıl uygulanacağını belirlemek için hangi kaynak kontrol edilmelidir?', ['Kat maliklerinin çoğunluk tutanağı ve paylaşım cetveli', 'Parsele uygulanabilir onaylı plan notu ve ilgili imar hükümleri', 'Yüklenicinin metrekare satış listesi ve iş programı', 'Zemin etüdünün sondaj yerleri ve karot tablosu'], 1, '1,70 çıkma katsayısının zemin kata uygulanıp uygulanmayacağı ve hesabı, parsele ait onaylı uygulama imar planı notları ve Büyükşehir/Planlı Alanlar İmar Yönetmeliği hükümlerinden kontrol edilir.', 'ant-m41'],
    [9, '1272 ada 26 parsel ön incelemesinde, 1,70 çarpanının kullanımı hangi kabule dayanır?', ['Belgedeki iki açıklama çeliştiği için kullanıcı kabulüne', 'Tapu yüzölçümünde fazladan 1,70 m² görüldüğü için alan düzeltmesine', 'Emsal satırında 1,70 yazdığı için kesin imar hakkına', 'Lejantta 1,70 m ön bahçe yazdığı için çekme mesafesine'], 0, '1272 ada 26 parsel ön inceleme çalışmasında belgedeki iki açıklama birbiriyle çeliştiği için 1,70 çarpanı senaryo/kullanıcı kabulüyle iki ayrı model olarak test edilmiştir.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parsel senaryosunda 482 m² arsa ve varsayımsal TAKS 0,40 ile zemin oturumu kaç m²’dir?', ['327,76 m²', '120,50 m²', '192,80 m²', '168,70 m²'], 2, 'Zemin Kat Taban Oturumu = 482 m² × 0,40 = 192,80 m² olur.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parselin zemin sabit modelinde zemin 192,80 m², üç normal katın her biri 327,76 m²’dir. Bodrum hariç üst yapı toplamı nedir?', ['1.040,08 m²', '983,28 m²', '1.176,08 m²', '1.311,04 m²'], 2, 'Üst Yapı Toplamı = 192,80 + (3 × 327,76) = 192,80 + 983,28 = 1.176,08 m² olur.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parselde normal kat brütü 327,76 m² ve ortak alan 34,00 m²’dir. Kalan alan iki eşit daireye ayrılırsa daire başına hedef brüt alan kaç m²’dir?', ['146,88 m²', '79,40 m²', '293,76 m²', '163,88 m²'], 0, 'Kalan Daire Alanı = 327,76 − 34,00 = 293,76 m². İki eşit daireye bölündüğünde: 293,76 ÷ 2 = 146,88 m²/daire olur.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parseldeki dört katlı konut konseptinde her katta iki daire öngörülmüştür. Konsept toplam kaç konut içerir?', ['10 konut', '6 konut', '8 konut', '4 konut'], 2, '4 kat × her katta 2 daire = toplam 8 konut (bağımsız bölüm) içerir.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parselde tercih edilen ilk konsept dört katı nasıl dağıtır?', ['Zemin ve dört normal kat', 'Zemin ve üç normal kat', 'İki bodrum, zemin ve iki normal kat', 'Zemin, asma kat ve üç normal kat'], 1, 'Dört katlı ilk konsept, yol üstü 4 katı "Zemin Kat + 3 Normal Kat" olarak dağıtır.', 'vaka-1272-9943'],
    [9, '1272 ada 26 parselde 1,70 çarpanı zemin dahil dört katın her birindeki 192,80 m² taban değerine uygulanırsa alternatif toplam kaç m² olur?', ['1.311,04 m²', '1.176,08 m²', '1.503,84 m²', '1.040,08 m²'], 0, 'Her kat 192,80 × 1,70 = 327,76 m² alındığında 4 katın alternatif toplamı: 4 × 327,76 = 1.311,04 m² olur.', 'vaka-1272-9943'],
    [9, '1.700 m² örneğinde azami taban 510 m² hesaplanmıştır. Çekme mesafelerinin içinde kalan yapılabilir zarf bu alandan küçükse ön yerleşimde hangi alan dikkate alınır?', ['KAKS’la bulunan 1.360 m²’nin tamamı', 'TAKS’la bulunan 510 m²’nin tamamı', 'Üst kat hesabındaki 1.445 m²’nin tamamı', 'Çekme mesafelerinin izin verdiği daha küçük oturum'], 3, 'PAİY m.20/3 gereği çekme mesafelerinin oluşturduğu yapı zarfı TAKS alanından (510 m²) küçükse, bina çekme sınırlarını aşamayacağından daha küçük olan yapı zarfı dikkate alınır.', 'paiy-m4'],
    [9, '27594 ada 1 parsel belgesinde minimum ifraz alanı 1.200 m²’dir. Bölünme sonucu oluşacak parseller açısından bu bilgi nasıl yorumlanır?', ['Yeni binanın her bir katı için asgari brüt alanı belirler.', 'Bölünme sonrasında oluşan tüm parsellerin alanları toplamını sınırlar.', 'Parselde bırakılacak açık otoparkın asgari alanını belirler.', 'Her yeni parsel için asgari alan koşuludur ve diğer ifraz koşulları da kontrol edilir.'], 3, 'Minimum ifraz şartı (1.200 m²), parsel bölündüğünde oluşacak yeni parsellerden her birinin en az 1.200 m² olması gerektiğini ve cephe/derinlik gibi diğer ifraz şartlarının da kontrol edileceğini ifade eder.', 'kepez-27594'],
    [10, '9943 ada 05 parsel kesitinin altındaki özet toplam kaç daire gösterir?', ['88 daire', '122 daire', '110 daire', '100 daire'], 2, 'Kesitin altındaki özet kutusunda "TOPLAM 110 ADET DAİRE" (44 adet 2+1 + 66 adet 1+1) yazmaktadır.', 'vaka-1272-9943', 'kesit_9943_05'],
    [10, 'Kesit özetine göre 1+1 daire sayısı, 2+1 daire sayısından kaç fazladır?', ['44 daire', '22 daire', '11 daire', '33 daire'], 1, 'Kesit özetinde 1+1 daire sayısı 66, 2+1 daire sayısı 44’tür. Aradaki fark: 66 − 44 = 22 dairedir.', 'vaka-1272-9943', 'kesit_9943_05'],
    [10, 'Kesitte 2. bodrum kat için hangi kullanım grubu ve alan gösterilmiştir?', ['1+1 daireler için 1.145 m²', '2+1 dubleks daireler için 950 m²', 'Sığınak, hidrofor ve kapalı otopark için 2.100 m²', 'Sığınak, hidrofor ve kapalı otopark için 1.145 m²'], 2, 'Kesitin en alt katı olan 2. Bodrum Katta "SIGINAK+HIDR.+KAPALI OTOPARK... 2100 m2" bilgisi yer almaktadır.', 'vaka-1272-9943', 'kesit_9943_05'],
    [10, 'Kesitte 1. ve 2. kat satırlarının her birinde hangi daire bilgisi verilmiştir?', ['22 adet 1+1, her biri 55 m²', '22 adet 2+1 dubleks, her biri 90 m²', '22 adet 1+1, her biri 49 m²', '22 adet 2+1 dubleks, her biri 95 m²'], 0, 'Kesitte hem 1. Kat hem de 2. Kat satırında "22 ADET 1+1 DAİRE.. 55 m2" bilgisi verilmiştir (49 m² olanlar 1. bodrum kattadır).', 'vaka-1272-9943', 'kesit_9943_05'],
    [10, 'Kesitin altında yazan toplam inşaat alanı kaç m²’dir?', ['7.600 m²', '8.750 m²', '9.700 m²', '10.850 m²'], 2, '9943 ada 05 parsel kesitinin sol alt özetinde "TOPLAM İNŞAAT ALANI. 9700 M2" olarak belirtilmiştir.', 'vaka-1272-9943', 'kesit_9943_05']
  ];

  // TABLET 4: 20 SORULUK SERTİFİKA DENEME SINAVI (SINAV SORULARI.docx — Her doğru 5 puan = 100 Puan)
  const BANK_T4_20 = [
    [11, 'Bir apartman maliki, binasının 6306 kapsamında riskli yapı olup olmadığını teknik olarak tespit ettirmek istiyor. Malik başvurusunda hangi kuruluş bu incelemeyi yapabilir?', ['Belediyenin emlak vergisi birimi', 'Başkanlıkça lisanslandırılmış bir kuruluş', 'Tapu müdürlüğünün tescil birimi', 'Yapımı üstlenmek isteyen müteahhit'], 1, 'Malik başvurusunda tespiti Başkanlıkça lisanslandırılmış kuruluş yapabilir (6306 Uygulama Yönetmeliği m. 6 ve 7).', 'yon-m6'],
    [11, 'Riskli yapı tespit raporunun teknik eklerinde, rapordaki taşıyıcı sistem hesabının dayanağını gösteren belge grubu hangisidir?', ['Tapu kaydı, takyidat belgesi ve malik listesi', 'Toplantı çağrısı, karar tutanağı ve vekâletname', 'İmar durumu, paylaşım cetveli ve iş programı', 'Taşıyıcı sistem rölövesi, karot deneyleri ve donatı tespiti'], 3, 'Rölöve, karot ve donatı verileri taşıyıcı sistem hesabına doğrudan teknik girdi sağlar (Riskli Yapı Kentsel Dönüşüm Örnek Dosyası - R01).', 'r01-rapor-hesap'],
    [11, 'Riskli yapı tespitine karşı süresinde yapılan itirazın teknik yönden değerlendirilmesi kimin görevidir?', ['Yetkili teknik heyet', 'İlgili tapu müdürlüğü', 'Malikler toplantısı', 'İlgili noterlik'], 0, 'Riskli yapı tespitine ilişkin itirazı 7 üyeli yetkili teknik heyet değerlendirir (Uygulama Yönetmeliği m. 7, 9 ve 10).', 'yon-m9-10'],
    [11, 'Bir parselde uygulama kararına katılan dört malik toplam 52/100 arsa payına, karşı çıkan altı malik toplam 48/100 arsa payına sahiptir. Arsa payına göre salt çoğunluk hesabının sonucu nedir?', ['Dört malik, 10 kişinin yarısına ulaşmadığı için eşik sağlanmaz.', 'En az 2/3 arsa payı gerektiği için eşik sağlanmaz.', 'Katılanlar toplam arsa payının yarısını geçtiği için eşik sağlanır.', 'Katılanların payı tam %50 olduğu için eşik sağlanır.'], 2, '52/100 = %52 olup %50’yi aşar; hesap malik (kişi) sayısı üzerinden değil arsa payı üzerinden yapılır (Uygulama Yönetmeliği m. 15/2).', 'yon-m15-1-2'],
    [11, 'Aynı parselde birbirinden ayrı A, B ve C binaları var. Yalnız A binası riskli olarak tespit edilmişse, A’ya ilişkin uygulama kararının salt çoğunluk hesabına kimler dahil edilir?', ['Parseldeki bütün kiracılar', 'Riskli olarak tespit edilen A binasının paydaşları', 'A ve B binalarının paydaşları', 'Parseldeki üç binanın bütün paydaşları'], 1, 'Bazı yapıların riskli tespit edildiği parselde ilgili karar grubu yalnız riskli yapıların (A binasının) paydaşlarıdır (Uygulama Yönetmeliği m. 15/7-b).', 'yon-m15-6-7'],
    [11, 'Ruhsatsız ancak kullanımda olan ve statik bütünlüğü bozulmamış bir bina için 6306 kapsamında hangi değerlendirme yapılır?', ['Yapı, diğer tespit koşulları sağlanıyorsa teknik incelemeye konu olabilir.', 'Teknik inceleme ancak yeni yapı ruhsatı alındıktan sonra yapılabilir.', 'Yapıya teknik inceleme yapılmadan ruhsatsızlık nedeniyle risk kararı verilir.', 'Teknik inceleme ancak parsel riskli alan ilan edilirse yapılabilir.'], 0, 'Ruhsatsızlık tek başına riskli yapı tespitine engel oluşturmaz; ikamet edilen ve statik bütünlüğü bozulmamış yapı teknik incelemeye konu olabilir (Yönetmelik m. 7).', 'yon-m7'],
    [11, 'Bir malik, temsilcisine toplantıya katılma ve oy kullanma yetkisi vermiştir. Temsilci malikin adına arsa payı devrine de imza atmak isterse önce ne kontrol edilmelidir?', ['Toplantıya katılan maliklerin sayısı', 'Müteahhidin daha önce tamamladığı proje sayısı', 'Yeni binanın kat ve bağımsız bölüm sayısı', 'Vekâletnamede arsa payı devri için verilen yetkinin kapsamı'], 3, 'TBK m.504 özel yetki kuralı uyarınca temsilcinin arsa payı devri (ferağ) yapabilmesi, düzenleme şeklinde vekâletnamede bu yetkinin açıkça tanımlanmış olmasına bağlıdır.', 'vekalet-tbk504'],
    [11, 'Ekli yönetmelik ve formlara göre, riskli yapının bulunduğu parselde yeni uygulama kararının görüşüleceği toplantının yer ve zamanını bildirmek için hangi form kullanılır?', ['Ek-6 Riskli Yapı Tebligatı Tutanağı', 'Ek-7/A Riskli Yapılar Tahliye ve Yıkım Tebligatı Tutanağı', 'Ek-12 Toplantı Bildirim Formu', 'Ek-13 Yeniden Satış Bildirim Formu'], 2, 'Ek-12, toplantının yer, tarih ve saatinin maliklere bildirilmesi için kullanılır (Uygulama Yönetmeliği m. 15/2 ve Ek-12).', 'ek:Ek-12'],
    [11, 'Beton basınç dayanımı raporunda kullanılan 1 MPa hangi değere eşittir?', ['0,1 N/mm²', '1 N/mm²', '10 N/mm²', '100 N/mm²'], 1, '1 MPa = 1.000.000 N/m² = 1 N/mm² (Beton Dayanımı ve Riskli Yapı Tespiti).', 'beton-mpa-18'],
    [11, 'Eğitim örneğinde düzeltilmiş karot dayanımlarının ortalaması 18 MPa’dır. Kullanılan değerlendirme yöntemine göre bu ortalamanın %85’i mevcut beton dayanımı olarak alınıyorsa sonuç kaç MPa’dır?', ['12,60 MPa', '16,20 MPa', '18,00 MPa', '15,30 MPa'], 3, 'RYTEİE md. 4.1.11 uyarınca: 18 × 0,85 = 15,30 MPa olur.', 'beton-mpa-18'],
    [11, 'Bir raporda yalnızca 18 MPa beton dayanımı bilgisi verilmiştir. Yapıya özgü risk sonucuna ulaşmak için hangi yaklaşım uygundur?', ['Beton ve donatı verilerini, taşıyıcı sistem ve deprem etkisiyle birlikte değerlendirmek', 'Dayanım değerini tek bir MPa eşiğiyle karşılaştırıp bina riskini belirlemek', 'Karot değerini doğrudan proje beton sınıfına eşitleyip karar vermek', 'Yapım yılı ile kat sayısından hareketle taşıyıcı sistem hesabını tamamlanmış saymak'], 0, 'Risk sonucu, malzeme verileriyle birlikte taşıyıcı sistem kapasitesi ve deprem etkisinin bütünlüklü değerlendirilmesine dayanır.', 'beton-mpa-18'],
    [11, 'Örnek uygulama imar planı lejantında “A-4” gösterimi nasıl okunur?', ['Ayrık nizam, dört metre ön bahçe', 'Ayrık nizam, 4,00 emsal', 'Ayrık nizam, dört kat', 'Ayrık nizam, dört bağımsız bölüm'], 2, 'İmar lejantında "A" ayrık nizamı, "4" ise kat adedini (dört kat) gösterir.', 'ant-m9'],
    [11, 'Kepez 27594 ada 1 parsel örneğinde, imar yolu üzerinde daire içinde yazan “12.00” hangi bilgiyi gösterir?', ['Planlanan imar yolu genişliğinin 12 m olduğunu', 'Yol cephesindeki yapı çekme mesafesinin 12 m olduğunu', 'İzin verilen azami bina yüksekliğinin 12 m olduğunu', 'Parselin asgari cephe uzunluğunun 12 m olduğunu'], 0, 'İmar yolu üzerindeki daire içinde yazan 12.00, o yolun planlanan genişliğinin 12,00 metre olduğunu gösterir.', 'kepez-27594'],
    [11, '1.200 m² net imar parselinde TAKS 0,25 ve KAKS 0,75’tir. Yalnız katsayılar üzerinden hesaplandığında taban alanı üst sınırı ve emsale dahil toplam kat alanı sırasıyla kaç m²’dir?', ['300 m² ve 1.200 m²', '900 m² ve 300 m²', '600 m² ve 900 m²', '300 m² ve 900 m²'], 3, 'Taban Alanı = 1.200 × 0,25 = 300 m²; Emsale Dahil Toplam Alan = 1.200 × 0,75 = 900 m² olur.', 'paiy-m4'],
    [11, '1.700 m² arsada TAKS 0,30 ve KAKS 0,80’dir. Ön fizibilitede zemin alanı sabit tutuluyor, zeminin dışında kalan emsal alanına 1,70 katsayısı uygulanıyor. Bodrum hariç toplam kaç m² olur?', ['1.445 m²', '1.955 m²', '2.312 m²', '2.465 m²'], 1, 'Zemin = 510 m², kalan emsal = 1.360 − 510 = 850 m² ve çıkmalı üst alan = 850 × 1,70 = 1.445 m²’dir. Toplam = 510 + 1.445 = 1.955 m² olur.', 'ant-m41'],
    [11, 'Bir ön fizibilitede subasman kotu +2,50 m olarak verilmiştir. Bu kot ve bodrum alanı arasındaki ilişkiyi hangi ifade doğru açıklar?', ['Subasman kotu, KAKS değerine 2,50 ekler.', 'Subasman kotu, tam oturumlu bodrum hakkını kendiliğinden oluşturur.', 'Subasman kotu döşeme seviyesini ilgilendirir. Projeye bodrum eklenirse fiziksel toplam alan değişebilir.', 'Subasman kotu, taban oturumu sınırını her durumda kaldırır.'], 2, 'Subasman kotu bir döşeme seviye bilgisidir (KAKS\'ı artırmaz); projeye bodrum kat eklenirse binanın fiziksel toplam alanı değişebilir.', 'ant-m41'],
    [11, '1272 ada 26 parselin 482 m²’lik konsept senaryosunda TAKS 0,40 kabul ediliyor. Zemin oturumu sabit ve üç normal katın her biri zemin alanının 1,70 katıysa, bodrum hariç üst yapı toplamı kaç m²’dir?', ['1.176,08 m²', '1.311,04 m²', '983,28 m²', '771,20 m²'], 0, 'Zemin = 482 × 0,40 = 192,80 m². Her normal kat = 192,80 × 1,70 = 327,76 m². Toplam = 192,80 + (3 × 327,76) = 1.176,08 m².', 'vaka-1272-9943'],
    [11, 'Yeni projede brüt alanları aynı olan iki dairenin katı, cephesi ve manzarası farklıdır. Bu değer farkı paylaşım hesabına hangi yöntemle yansıtılır?', ['Arsa terk hesabıyla', 'Yapı yaklaşma sınırı hesabıyla', 'Zemin etüdüyle', 'Şerefiye hesabıyla'], 3, 'Şerefiye, bağımsız bölümlerin kat, cephe ve manzara gibi özelliklerinden kaynaklanan değer farklarını paylaşım hesabına yansıtır.', 'urbannest-hesaplar'],
    [11, 'Yeni bina tamamlandıktan sonra yapının kullanımına izin verildiğini gösteren belge hangisidir?', ['Yapı ruhsatı', 'Yıkım ruhsatı', 'Yapı kullanma izin belgesi', 'Aplikasyon krokisi'], 2, 'Yapı kullanma izin belgesi (iskân), tamamlanan yapının kullanımına izin verildiğini gösterir.', 'imark-m28'],
    [11, '9943 ada 5 parsel kesitinin özetinde 110 dairenin 66’sı 1+1 olarak gösterilmiştir. 1+1 daireler toplam daire sayısının yüzde kaçıdır?', ['%40', '%60', '%66', '%75'], 1, '66 ÷ 110 × 100 = %60 olur.', 'vaka-1272-9943', 'kesit_9943_05']
  ];

  function mapRawBank(arr, prefix) {
    return arr.map((row, idx) => ({
      uid: `${prefix}_${idx + 1}`,
      topic: TOPICS[row[0]] || 'Genel Mevzuat',
      q: row[1],
      opts: row[2],
      ans: row[3],
      exp: row[4],
      refKey: row[5] || 'yon-m15-1-2',
      visualKey: row[6] || null
    }));
  }

  const TABLET_DEFS = {
    t1: {
      id: 't1',
      badge: '📱 TABLET 1 • 50 SORU',
      shortTitle: 'Tablet 1: Karma Uzmanlık (50)',
      fullTitle: '1. Sınav Tableti: Kentsel Dönüşüm ve İmar Bilgisi Karma Uzmanlık Sınavı (50 Soru • 100 Puan)',
      desc: '6306 çok yapılı parseller (1–12), Resmi Ek formlar (13–25), E-imar & EK-1d (26–38), 1.700 m² alan hesabı (39–44) ve 1291/8 krokisi ile 9943/05 bina kesiti (45–50).',
      questions: mapRawBank(BANK_T1_50, 't1')
    },
    t2: {
      id: 't2',
      badge: '📱 TABLET 2 • 50 SORU',
      shortTitle: 'Tablet 2: Mevzuat & Satış (50)',
      fullTitle: '2. Sınav Tableti: Kapsamlı 6306 Mevzuatı, Toplantı, Tevhit ve Pay Satışı Sınavı — Bölüm A (50 Soru • 100 Puan)',
      desc: '100 Soruluk Etkileşimli Setin 1–50. soruları: Riskli yapı tespiti, Ek-6/Ek-7/A, tahliye/yıkım, Ek-12 toplantı çağrısı, arsa payı tevhidi (m.15/8) ve m.15/A açık artırma satışı.',
      questions: mapRawBank(BANK_T2_50, 't2')
    },
    t3: {
      id: 't3',
      badge: '📱 TABLET 3 • 50 SORU',
      shortTitle: 'Tablet 3: MPa & İmar Hesap (50)',
      fullTitle: '3. Sınav Tableti: Vekâlet, Beton Dayanımı (MPa), İmar Planı ve Kesit Okuma Sınavı — Bölüm B (50 Soru • 100 Puan)',
      desc: '100 Soruluk Etkileşimli Setin 51–100. soruları: Vekâlet & teknik şartname, 18 MPa / 15,30 MPa karot analizi, Kepez 27594/1, Muratpaşa 1272/26 ve 9943/05 kesit hesapları.',
      questions: mapRawBank(BANK_T3_50, 't3')
    },
    t4: {
      id: 't4',
      badge: '📄 TABLET 4 • 20 SORU',
      shortTitle: 'Tablet 4: Sertifika Deneme (20)',
      fullTitle: '4. Sınav Tableti: Kentsel Dönüşüm ve İmar Bilgisi Klasik Sertifika Sınavı (20 Soru × 5 Puan = 100 Puan)',
      desc: 'Klasik sınav belgesindeki 20 seçme soru; her doğru yanıt 5 puan değerindedir.',
      questions: mapRawBank(BANK_T4_20, 't4')
    },
    t5: {
      id: 't5',
      badge: '🎲 TABLET 5 • RASTGELE 50',
      shortTitle: '🎲 Karma Genel Sınav (50)',
      fullTitle: '5. Sınav Tableti: 170 Soruluk Tüm Havuzdan Rastgele Seçilen & Şıkları Karıştırılmış Genel Sınav (50 Soru • 100 Puan)',
      desc: 'Her "Sınavı Tekrar Başlat" dediğinizde 170 soruluk havuzdan yeni 50 soru çeker ve şıkların yerini karıştırarak gerçek sınav provası yaptırır.',
      questions: []
    }
  };

  function generateRandom50Questions() {
    const allPool = [
      ...TABLET_DEFS.t1.questions,
      ...TABLET_DEFS.t2.questions,
      ...TABLET_DEFS.t3.questions,
      ...TABLET_DEFS.t4.questions
    ];
    const shuffled = [...allPool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 50).map((item, idx) => {
      const taggedOpts = item.opts.map((txt, oIdx) => ({ txt, isCorrect: oIdx === item.ans }));
      for (let i = taggedOpts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [taggedOpts[i], taggedOpts[j]] = [taggedOpts[j], taggedOpts[i]];
      }
      return {
        ...item,
        uid: `t5_${idx + 1}`,
        opts: taggedOpts.map(x => x.txt),
        ans: taggedOpts.findIndex(x => x.isCorrect)
      };
    });
  }

  // 4. DURUM (STATE) VE LOCALSTORAGE HAFIZA YÖNETİMİ
  let examState = {
    activeTab: 't1',
    paletteOpen: true,
    reportOpen: false,
    retryWrongQuestions: null, // Sadece yanlışları tekrar çözme modu aktifse soru dizisi
    sessions: {} // { t1: { started: true, currentIdx: 0, answers: { 0: 1, ... } }, ... }
  };

  function loadExamState() {
    try {
      const raw = localStorage.getItem(EXAM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          examState.activeTab = parsed.activeTab || 't1';
          examState.sessions = parsed.sessions || {};
        }
      }
    } catch (e) {}

    if (examState.sessions.t5 && Array.isArray(examState.sessions.t5.customQuestions) && examState.sessions.t5.customQuestions.length > 0) {
      TABLET_DEFS.t5.questions = examState.sessions.t5.customQuestions;
    } else {
      TABLET_DEFS.t5.questions = generateRandom50Questions();
    }
  }

  function saveExamState() {
    try {
      if (examState.ActiveRetry) return;
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify({
        activeTab: examState.activeTab,
        sessions: examState.sessions
      }));
    } catch (e) {}
  }

  function getActiveSession() {
    if (examState.retryWrongQuestions) {
      return examState.retrySession;
    }
    const tab = examState.activeTab;
    if (!examState.sessions[tab]) {
      examState.sessions[tab] = {
        started: false,
        currentIdx: 0,
        answers: {},
        customQuestions: tab === 't5' ? TABLET_DEFS.t5.questions : undefined
      };
    }
    return examState.sessions[tab];
  }

  function getActiveQuestions() {
    if (examState.retryWrongQuestions) return examState.retryWrongQuestions;
    const def = TABLET_DEFS[examState.activeTab] || TABLET_DEFS.t1;
    if (examState.activeTab === 't5' && (!def.questions || def.questions.length === 0)) {
      def.questions = generateRandom50Questions();
    }
    return def.questions;
  }

  // 5. STİLLER
  function injectExamTabletStyles() {
    if (document.getElementById('kdExamTabletStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdExamTabletStyles';
    st.textContent = `
      .kd-exam-shell {
        background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
        border: 2.5px solid #f59e0b;
        border-radius: 14px;
        padding: 18px;
        color: #f8fafc;
        box-shadow: 0 16px 40px rgba(15, 23, 42, 0.25);
        margin-top: 24px;
      }
      .kd-exam-tab-bar {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 7px;
        margin: 14px 0;
      }
      @media (max-width: 980px) {
        .kd-exam-tab-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .kd-exam-tab-btn {
        background: rgba(30, 41, 59, 0.95);
        color: #cbd5e1;
        border: 1.5px solid #475569;
        border-radius: 9px;
        padding: 9px 8px;
        font-size: 0.76rem;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.16s ease;
        text-align: center;
      }
      .kd-exam-tab-btn:hover {
        border-color: #94a3b8;
        color: #ffffff;
        transform: translateY(-1px);
      }
      .kd-exam-tab-btn.active {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        color: #0f172a;
        border-color: #fef08a;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.4);
      }
      .kd-exam-screen {
        background: #f8fafc;
        color: #0f172a;
        border-radius: 12px;
        border: 2px solid #cbd5e1;
        padding: 18px;
      }
      .kd-exam-stat-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        background: #0f172a;
        color: #ffffff;
        padding: 10px 14px;
        border-radius: 10px;
        margin-bottom: 12px;
      }
      .kd-stat-pill {
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.76rem;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .kd-palette-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(34px, 1fr));
        gap: 5px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        padding: 10px;
        margin-bottom: 14px;
      }
      .kd-pal-num {
        height: 30px;
        border-radius: 6px;
        border: 1.5px solid #cbd5e1;
        background: #f8fafc;
        color: #334155;
        font-size: 0.74rem;
        font-weight: 800;
        cursor: pointer;
        transition: 0.12s;
      }
      .kd-pal-num:hover { border-color: #2563eb; }
      .kd-pal-num.current { outline: 2.5px solid #2563eb; border-color: #2563eb; font-weight: 900; }
      .kd-pal-num.ok { background: #16a34a; color: #ffffff; border-color: #15803d; }
      .kd-pal-num.err { background: #dc2626; color: #ffffff; border-color: #b91c1c; }

      .kd-opt-btn {
        width: 100%;
        display: flex;
        align-items: flex-start;
        gap: 11px;
        background: #ffffff;
        border: 2px solid #cbd5e1;
        border-radius: 10px;
        padding: 12px 14px;
        text-align: left;
        font-size: 0.92rem;
        font-weight: 600;
        color: #1e293b;
        cursor: pointer;
        transition: all 0.14s ease;
        margin-bottom: 9px;
        line-height: 1.45;
      }
      .kd-opt-btn:hover:not(.locked) {
        border-color: #2563eb;
        background: #eff6ff;
        transform: translateX(2px);
      }
      .kd-opt-letter {
        width: 28px;
        height: 28px;
        border-radius: 7px;
        background: #e2e8f0;
        color: #0f172a;
        font-weight: 900;
        font-size: 0.84rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .kd-opt-btn.locked {
        cursor: not-allowed;
        opacity: 0.94;
      }
      .kd-opt-btn.correct-ans {
        background: #dcfce7 !important;
        border-color: #16a34a !important;
        color: #14532d !important;
        font-weight: 800 !important;
        opacity: 1 !important;
        box-shadow: 0 3px 10px rgba(22, 163, 74, 0.18);
      }
      .kd-opt-btn.correct-ans .kd-opt-letter {
        background: #16a34a !important;
        color: #ffffff !important;
      }
      .kd-opt-btn.wrong-ans {
        background: #fee2e2 !important;
        border-color: #dc2626 !important;
        color: #7f1d1d !important;
        font-weight: 800 !important;
        opacity: 1 !important;
      }
      .kd-opt-btn.wrong-ans .kd-opt-letter {
        background: #dc2626 !important;
        color: #ffffff !important;
      }
    `;
    document.head.appendChild(st);
  }

  // 6. ETKİLEŞİM FONKSİYONLARI (BAŞLAT, ŞIK İŞARETLE, KİLİTLE, TEKRAR BAŞLAT -> 1. SORU, KARNE, YANLIŞLARI ÇÖZ)
  window.kdSwitchExamTablet = function(tabId) {
    examState.retryWrongQuestions = null;
    examState.reportOpen = false;
    examState.activeTab = tabId;
    saveExamState();
    renderExamTabletCenter();
  };

  window.kdStartExamNow = function() {
    const sess = getActiveSession();
    sess.started = true;
    sess.currentIdx = 0;
    examState.reportOpen = false;
    saveExamState();
    renderExamTabletCenter();
  };

  // SINAVI TEKRAR BAŞLAT: Hangi soruda olursa olsun sıfırlar ve doğrudan 1. soruya (index 0) geçer!
  window.kdRestartExamToQuestionOne = function(skipConfirm) {
    if (!skipConfirm && !confirm('Sınavı baştan başlatmak istiyor musunuz?\n\nMevcut cevaplarınız sıfırlanacak ve doğrudan 1. Soruya geçilecektir.')) {
      return;
    }
    if (examState.retryWrongQuestions) {
      examState.retrySession = { started: true, currentIdx: 0, answers: {} };
      examState.reportOpen = false;
      renderExamTabletCenter();
      return;
    }
    const tab = examState.activeTab;
    if (tab === 't5') {
      TABLET_DEFS.t5.questions = generateRandom50Questions();
    }
    examState.sessions[tab] = {
      started: true,
      currentIdx: 0,
      answers: {},
      customQuestions: tab === 't5' ? TABLET_DEFS.t5.questions : undefined
    };
    examState.reportOpen = false;
    saveExamState();
    renderExamTabletCenter();
  };

  window.kdSelectExamOption = function(optIdx) {
    const sess = getActiveSession();
    const questions = getActiveQuestions();
    const qIdx = sess.currentIdx;
    if (!questions[qIdx]) return;

    // KİLİT KURALI: Daha önce cevaplanmışsa sınav bitene/yeniden başlatılana kadar değiştirilemez!
    if (sess.answers[qIdx] !== undefined) return;

    sess.answers[qIdx] = optIdx;
    saveExamState();
    renderExamTabletCenter();
  };

  window.kdGoToExamQuestion = function(targetIdx) {
    const sess = getActiveSession();
    const questions = getActiveQuestions();
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    sess.currentIdx = targetIdx;
    examState.reportOpen = false;
    saveExamState();
    renderExamTabletCenter();
  };

  window.kdJumpToFirstEmptyQuestion = function() {
    const sess = getActiveSession();
    const questions = getActiveQuestions();
    const emptyIdx = questions.findIndex((_, idx) => sess.answers[idx] === undefined);
    if (emptyIdx === -1) {
      examState.reportOpen = true;
      renderExamTabletCenter();
      return;
    }
    kdGoToExamQuestion(emptyIdx);
  };

  window.kdToggleExamPalette = function() {
    examState.paletteOpen = !examState.paletteOpen;
    renderExamTabletCenter();
  };

  window.kdToggleExamReport = function(forceVal) {
    examState.reportOpen = typeof forceVal === 'boolean' ? forceVal : !examState.reportOpen;
    renderExamTabletCenter();
  };

  window.kdOpenQuestionRefInSplit = function(refKey, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!refKey) return;
    if (refKey.startsWith('ek:')) {
      const ekCode = refKey.slice(3);
      if (typeof openYonEk === 'function') openYonEk(ekCode, ev);
    } else if (typeof openSplitLaw === 'function') {
      openSplitLaw(refKey);
    }
  };

  window.kdSaveSingleExamQuestionToNotes = function(qIdx, btnEl) {
    const questions = getActiveQuestions();
    const item = questions[qIdx];
    if (!item || typeof getSavedNotes !== 'function') return;
    const letters = ['A', 'B', 'C', 'D'];
    const def = TABLET_DEFS[examState.activeTab] || TABLET_DEFS.t1;
    const notes = getSavedNotes();
    notes.unshift({
      id: Date.now(),
      date: new Date().toLocaleString('tr-TR'),
      cat: '🎓 Sınav / Ders',
      src: `${def.shortTitle} • Soru ${qIdx + 1} (${item.topic})`,
      quote: item.q,
      text: `✅ Doğru Cevap: ${letters[item.ans]}) ${item.opts[item.ans]}\n💡 Çözüm & Dayanak: ${item.exp}`,
      pinned: false
    });
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    if (typeof renderUserNotes === 'function') renderUserNotes();
    if (btnEl) {
      const orig = btnEl.innerHTML;
      btnEl.innerHTML = '✅ Notlara Kaydedildi!';
      setTimeout(() => { btnEl.innerHTML = orig; }, 1800);
    }
  };

  window.kdSaveAllWrongExamQuestionsToNotes = function() {
    const sess = getActiveSession();
    const questions = getActiveQuestions();
    const def = TABLET_DEFS[examState.activeTab] || TABLET_DEFS.t1;
    const letters = ['A', 'B', 'C', 'D'];
    const notes = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
    let added = 0;

    questions.forEach((item, idx) => {
      const userAns = sess.answers[idx];
      if (userAns !== undefined && userAns !== item.ans) {
        notes.unshift({
          id: Date.now() + idx,
          date: new Date().toLocaleString('tr-TR'),
          cat: '🎓 Sınav / Ders',
          src: `${def.shortTitle} • Yanlış Soru ${idx + 1} (${item.topic})`,
          quote: item.q,
          text: `❌ İşaretlenen: ${letters[userAns]}) ${item.opts[userAns]}\n✅ Doğru Cevap: ${letters[item.ans]}) ${item.opts[item.ans]}\n💡 Çözüm: ${item.exp}`,
          pinned: false
        });
        added++;
      }
    });

    if (added === 0) {
      alert('Bu sınavda yanlış işaretlediğiniz herhangi bir soru bulunmuyor.');
      return;
    }
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    if (typeof openSplitNotes === 'function') openSplitNotes();
  };

  window.kdStartRetryWrongOnly = function() {
    const sess = getActiveSession();
    const questions = getActiveQuestions();
    const wrongs = questions.filter((item, idx) => sess.answers[idx] !== undefined && sess.answers[idx] !== item.ans);
    if (wrongs.length === 0) {
      alert('Tekrar çözülecek yanlış cevabınız bulunmuyor!');
      return;
    }
    examState.retryWrongQuestions = wrongs;
    examState.retrySession = { started: true, currentIdx: 0, answers: {} };
    examState.reportOpen = false;
    renderExamTabletCenter();
  };

  window.kdExitRetryWrongMode = function() {
    examState.retryWrongQuestions = null;
    examState.reportOpen = false;
    renderExamTabletCenter();
  };

  // 7. ANA RENDER MOTORU
  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderExamTabletCenter() {
    const mount = document.getElementById('kdExamTabletMount');
    if (!mount) return;

    const def = TABLET_DEFS[examState.activeTab] || TABLET_DEFS.t1;
    const questions = getActiveQuestions();
    const sess = getActiveSession();
    const total = questions.length;
    const pointPerQ = 100 / Math.max(1, total);

    let correctCount = 0;
    let wrongCount = 0;
    Object.keys(sess.answers).forEach(k => {
      const idx = Number(k);
      if (questions[idx]) {
        if (sess.answers[idx] === questions[idx].ans) correctCount++;
        else wrongCount++;
      }
    });
    const answeredCount = correctCount + wrongCount;
    const emptyCount = Math.max(0, total - answeredCount);
    const totalScore = Math.round(correctCount * pointPerQ);

    const tabsHtml = Object.values(TABLET_DEFS).map(t => `
      <button type="button" class="kd-exam-tab-btn ${!examState.retryWrongQuestions && examState.activeTab === t.id ? 'active' : ''}" onclick="kdSwitchExamTablet('${t.id}')">
        ${t.shortTitle}
      </button>
    `).join('');

    let innerScreenHtml = '';

    // DURUM A: SINAV HENÜZ BAŞLATILMADIYSA BAŞLANGIÇ EKRANI
    if (!sess.started) {
      innerScreenHtml = `
        <div style="text-align:center; padding:28px 18px; background:linear-gradient(180deg,#ffffff 0%,#f1f5f9 100%); border-radius:10px;">
          <span style="background:#fef3c7; color:#b45309; font-weight:900; font-size:0.76rem; padding:4px 12px; border-radius:99px; border:1px solid #f59e0b;">${def.badge} • HER DOĞRU ${pointPerQ} PUAN</span>
          <h3 style="margin:12px 0 8px 0; font-size:1.2rem; color:#0f172a; justify-content:center;">${escapeHtml(def.fullTitle)}</h3>
          <p style="max-width:680px; margin:0 auto 16px auto; font-size:0.88rem; color:#475569;">${escapeHtml(def.desc)}</p>
          <div style="max-width:640px; margin:0 auto 20px auto; background:#eff6ff; border:1px solid #93c5fd; border-radius:9px; padding:12px 16px; text-align:left; font-size:0.81rem; color:#1e3a8a; line-height:1.55;">
            <strong>📌 Sınav Tableti Kuralları:</strong><br>
            • Şıkkı işaretlediğiniz anda cevabınız <strong>kilitlenir</strong> (sınav bitene kadar değiştirilemez).<br>
            • Yanlış seçimde işaretlediğiniz şık <strong>kırmızı</strong>, doğru cevap ise aynı anda <strong>yeşil</strong> yanar ve altta <strong>Çözüm &amp; Mevzuat Dayanağı</strong> açılır.<br>
            • <strong>"🔄 Sınavı Tekrar Başlat"</strong> butonuna bastığınızda hangi soruda olursanız olun sınav sıfırlanır ve <strong>1. Soruya</strong> döner.
          </div>
          <button type="button" onclick="kdStartExamNow()" style="background:linear-gradient(135deg,#059669 0%,#047857 100%); color:#ffffff; border:none; padding:12px 30px; border-radius:10px; font-size:0.98rem; font-weight:900; cursor:pointer; box-shadow:0 6px 18px rgba(5,150,105,0.35);">
            ▶️ Sınavı Başlat (1. Sorudan Başla)
          </button>
        </div>
      `;
    }
    // DURUM B: KONU BAZLI BAŞARI KARNESİ EKRANI
    else if (examState.reportOpen) {
      const topicStats = {};
      questions.forEach((q, idx) => {
        if (!topicStats[q.topic]) topicStats[q.topic] = { total: 0, ok: 0, err: 0, empty: 0 };
        topicStats[q.topic].total++;
        const ua = sess.answers[idx];
        if (ua === undefined) topicStats[q.topic].empty++;
        else if (ua === q.ans) topicStats[q.topic].ok++;
        else topicStats[q.topic].err++;
      });

      const passStatus = totalScore >= 70;
      innerScreenHtml = `
        <div style="background:#ffffff; border:2px solid ${passStatus ? '#16a34a' : '#f59e0b'}; border-radius:10px; padding:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:2px solid #f1f5f9; padding-bottom:12px; margin-bottom:14px;">
            <div>
              <span style="background:${passStatus ? '#dcfce7' : '#fef3c7'}; color:${passStatus ? '#166534' : '#92400e'}; font-weight:900; font-size:0.75rem; padding:3px 10px; border-radius:99px;">
                ${passStatus ? '🏆 BAŞARILI (70+ UZMANLIK BARAJI GEÇİLDİ)' : '📚 GELİŞTİRİLEBİLİR (HEDEF: 70+ PUAN)'}
              </span>
              <h3 style="margin:6px 0 0 0; font-size:1.12rem; color:#0f172a;">📊 Sınav Sonuç Karnesi — Toplam Puan: ${totalScore} / 100</h3>
            </div>
            <div style="display:flex; gap:7px; flex-wrap:wrap;">
              <button type="button" onclick="kdToggleExamReport(false)" style="background:#1e293b; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">⬅ Sorulara Dön</button>
              ${wrongCount > 0 ? `<button type="button" onclick="kdStartRetryWrongOnly()" style="background:#ea580c; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">🔁 Sadece Yanlışlarımı Tekrar Çöz (${wrongCount})</button>` : ''}
              ${wrongCount > 0 ? `<button type="button" onclick="kdSaveAllWrongExamQuestionsToNotes()" style="background:#7c3aed; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">📌 Yanlışlarımı Notlara Ekle</button>` : ''}
              <button type="button" onclick="kdRestartExamToQuestionOne()" style="background:#dc2626; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">🔄 Sınavı Tekrar Başlat (1. Soru)</button>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Konu Başlığı</th><th>Soru</th><th>✅ Doğru</th><th>❌ Yanlış</th><th>⚪ Boş</th><th>Başarı Oranı</th></tr>
              </thead>
              <tbody>
                ${Object.keys(topicStats).map(tName => {
                  const st = topicStats[tName];
                  const pct = Math.round((st.ok / Math.max(1, st.total)) * 100);
                  return `<tr>
                    <td><strong>${escapeHtml(tName)}</strong></td>
                    <td>${st.total}</td>
                    <td style="color:#15803d; font-weight:800;">${st.ok}</td>
                    <td style="color:#dc2626; font-weight:800;">${st.err}</td>
                    <td style="color:#64748b;">${st.empty}</td>
                    <td><strong>%${pct}</strong></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
    // DURUM C: AKTİF SORU ÇÖZÜM TABLET EKRANI
    else {
      const qIdx = Math.min(Math.max(0, sess.currentIdx || 0), total - 1);
      const item = questions[qIdx];
      const userAns = sess.answers[qIdx];
      const isLocked = userAns !== undefined;
      const letters = ['A', 'B', 'C', 'D'];

      const paletteHtml = examState.paletteOpen ? `
        <div class="kd-palette-grid">
          ${questions.map((_, idx) => {
            const ua = sess.answers[idx];
            let cls = '';
            if (ua !== undefined) cls = (ua === questions[idx].ans) ? 'ok' : 'err';
            if (idx === qIdx) cls += ' current';
            return `<button type="button" class="kd-pal-num ${cls}" onclick="kdGoToExamQuestion(${idx})" title="Soru ${idx + 1}">${idx + 1}</button>`;
          }).join('')}
        </div>
      ` : '';

      const visualObj = item.visualKey ? EXAM_VISUAL_SVGS[item.visualKey] : null;
      const visualHtml = visualObj ? `
        <div class="visual-diagram-box" style="background:#ffffff; border:2px solid #94a3b8; border-radius:10px; padding:10px 12px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
            <strong style="font-size:0.82rem; color:#0f172a;">${visualObj.title}</strong>
            <button type="button" class="kd-fs-zoom-btn" onclick="if(typeof openSchemaFullscreenFromCard==='function') openSchemaFullscreenFromCard(this.closest('.visual-diagram-box'), event)">🔍 Çizimi Tam Ekran Büyüt</button>
          </div>
          <h3 style="display:none;">${visualObj.title}</h3>
          ${visualObj.svg}
        </div>
      ` : '';

      const optionsHtml = item.opts.map((optText, oIdx) => {
        let stateCls = '';
        let badgeRight = '';
        if (isLocked) {
          stateCls = 'locked';
          if (oIdx === item.ans) {
            stateCls += ' correct-ans';
            badgeRight = `<span style="margin-left:auto; font-size:0.75rem; font-weight:900; color:#15803d; white-space:nowrap;">✅ Doğru Cevap</span>`;
          } else if (oIdx === userAns && userAns !== item.ans) {
            stateCls += ' wrong-ans';
            badgeRight = `<span style="margin-left:auto; font-size:0.75rem; font-weight:900; color:#dc2626; white-space:nowrap;">❌ Sizin Cevabınız</span>`;
          }
        }
        return `
          <button type="button" class="kd-opt-btn ${stateCls}" ${isLocked ? 'disabled' : ''} onclick="kdSelectExamOption(${oIdx})">
            <span class="kd-opt-letter">${letters[oIdx]}</span>
            <span style="flex:1;">${escapeHtml(optText)}</span>
            ${badgeRight}
          </button>
        `;
      }).join('');

      const explanationHtml = isLocked ? `
        <div style="margin-top:12px; background:${userAns === item.ans ? '#f0fdf4' : '#fffbeb'}; border:1.5px solid ${userAns === item.ans ? '#4ade80' : '#f59e0b'}; border-left:5px solid ${userAns === item.ans ? '#16a34a' : '#d97706'}; border-radius:10px; padding:13px 15px;">
          <div style="font-size:0.84rem; font-weight:900; color:${userAns === item.ans ? '#166534' : '#92400e'}; margin-bottom:5px;">
            ${userAns === item.ans ? '🎯 Tebrikler, Doğru Yanıt!' : `⚠️ Yanlış Yanıt! Doğru Seçenek: ${letters[item.ans]} Şıkkı`}
          </div>
          <div style="font-size:0.87rem; color:#1e293b; line-height:1.58; margin-bottom:10px;">
            <strong>💡 Çözüm ve Mevzuat Dayanağı:</strong> ${escapeHtml(item.exp)}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="law-link" onclick="kdOpenQuestionRefInSplit('${item.refKey}', event)">⚖️ Dayanak Maddeyi / Formu Sağ Ekranda Aç</button>
            <button type="button" class="ek-link" onclick="kdSaveSingleExamQuestionToNotes(${qIdx}, this)">📝 Bu Soruyu Notlarıma Ekle</button>
          </div>
        </div>
      ` : `
        <div style="margin-top:6px; font-size:0.76rem; color:#64748b; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <span>🔒 Şıkkı işaretlediğinizde yanıtınız kilitlenir ve çözüm dayanağı açılır.</span>
          ${emptyCount > 0 ? `<button type="button" onclick="kdJumpToFirstEmptyQuestion()" style="background:none; border:none; color:#2563eb; font-weight:800; font-size:0.76rem; cursor:pointer; text-decoration:underline;">🎯 İlk Boş Soruya Git (${emptyCount} Boş)</button>` : ''}
        </div>
      `;

      innerScreenHtml = `
        ${examState.retryWrongQuestions ? `
          <div style="background:#fff7ed; border:1.5px solid #ea580c; color:#9a3412; padding:8px 12px; border-radius:8px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; font-weight:800;">
            <span>🔁 YANLIŞLARIMI TEKRAR ÇÖZ MODU (${total} Soru)</span>
            <button type="button" onclick="kdExitRetryWrongMode()" style="background:#ea580c; color:#fff; border:none; padding:4px 10px; border-radius:5px; font-size:0.74rem; font-weight:800; cursor:pointer;">✕ Ana Tablete Dön</button>
          </div>
        ` : ''}

        <div class="kd-exam-stat-bar">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="kd-stat-pill" style="background:#1e3a8a; color:#93c5fd;">📍 Soru ${qIdx + 1} / ${total}</span>
            <span class="kd-stat-pill" style="background:#065f46; color:#6ee7b7;">✅ Doğru: ${correctCount}</span>
            <span class="kd-stat-pill" style="background:#7f1d1d; color:#fca5a5;">❌ Yanlış: ${wrongCount}</span>
            <span class="kd-stat-pill" style="background:#334155; color:#cbd5e1;">⚪ Boş: ${emptyCount}</span>
            <span class="kd-stat-pill" style="background:#fbbf24; color:#0f172a;">🏆 Puan: ${totalScore} / 100</span>
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <button type="button" onclick="kdToggleExamPalette()" style="background:#334155; color:#f8fafc; border:1px solid #64748b; padding:5px 10px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">
              🔢 Optik Palet ${examState.paletteOpen ? '▴' : '▾'}
            </button>
            <button type="button" onclick="kdToggleExamReport(true)" style="background:#0284c7; color:#ffffff; border:none; padding:5px 11px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">
              📊 Karneyi Gör
            </button>
            <button type="button" onclick="kdRestartExamToQuestionOne()" style="background:#dc2626; color:#ffffff; border:none; padding:5px 11px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;" title="Sınavı sıfırla ve 1. soruya dön">
              🔄 Sınavı Tekrar Başlat
            </button>
          </div>
        </div>

        ${paletteHtml}

        <div class="kd-exam-qcard" style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #f1f5f9;">
            <span style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; font-size:0.74rem; font-weight:800; padding:3px 10px; border-radius:99px;">
              📂 Konu: ${escapeHtml(item.topic)}
            </span>
            <span style="font-size:0.75rem; font-weight:800; color:#64748b;">
              ${isLocked ? '🔒 Cevap Kilitlendi' : `Değer: ${pointPerQ} Puan`}
            </span>
          </div>

          <div style="font-size:1.02rem; font-weight:800; color:#0f172a; line-height:1.52; margin-bottom:14px;">
            <span style="color:#d97706; margin-right:4px;">Soru ${qIdx + 1}:</span> ${escapeHtml(item.q)}
          </div>

          ${visualHtml}
          <div>${optionsHtml}</div>
          ${explanationHtml}

          <div style="margin-top:16px; padding-top:12px; border-top:1.5px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <button type="button" onclick="kdGoToExamQuestion(${qIdx - 1})" ${qIdx === 0 ? 'disabled style="opacity:0.45; cursor:not-allowed; background:#cbd5e1; color:#475569; border:none; padding:8px 16px; border-radius:8px; font-weight:800;"' : 'style="background:#1e293b; color:#ffffff; border:none; padding:8px 16px; border-radius:8px; font-weight:800; cursor:pointer;"'}>
              ◀ Önceki Soru
            </button>

            <span style="font-size:0.78rem; font-weight:800; color:#475569;">
              İlerleme: ${answeredCount} / ${total} Yanıtlandı
            </span>

            ${qIdx < total - 1 ? `
              <button type="button" onclick="kdGoToExamQuestion(${qIdx + 1})" style="background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%); color:#ffffff; border:none; padding:8px 18px; border-radius:8px; font-weight:800; cursor:pointer;">
                Sonraki Soru (${qIdx + 2}/${total}) ▶
              </button>
            ` : `
              <button type="button" onclick="kdToggleExamReport(true)" style="background:linear-gradient(135deg,#059669 0%,#047857 100%); color:#ffffff; border:none; padding:8px 18px; border-radius:8px; font-weight:900; cursor:pointer;">
                🏁 Sınavı Tamamla ve Karneyi Gör
              </button>
            `}
          </div>
        </div>
      `;
    }

    mount.innerHTML = `
      <div class="kd-exam-shell">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span style="background:#fbbf24; color:#0f172a; font-size:0.72rem; font-weight:900; padding:3px 10px; border-radius:6px;">🎓 MODÜL 4.6 • KENTSEL DÖNÜŞÜM UZMANLIĞI SINAV MERKEZİ (170 SORU)</span>
            <h2 style="color:#ffffff !important; border:none !important; margin:6px 0 2px 0 !important; padding:0 !important; font-size:1.25rem !important;">
              50’şer Soruluk İnteraktif Uzmanlık Sınav Tabletleri &amp; Çözümlü Deneme Merkezi
            </h2>
            <p style="margin:0; font-size:0.82rem; color:#cbd5e1;">Aşağıdaki 5 sınav tabletinden dilediğinizi seçerek sınava başlayabilir, çizimli vaka sorularını tam ekran inceleyebilir ve dayanak maddeleri sağ ikiz ekranda açabilirsiniz.</p>
          </div>
        </div>

        <div class="kd-exam-tab-bar">${tabsHtml}</div>
        <div class="kd-exam-screen">${innerScreenHtml}</div>
      </div>
    `;
  }

  // 8. CİLT 4 SONUNA YERLEŞTİRME, SOL FİHRİST, ANA MERKEZ KISAYOLU VE ARAMA ENTEGRASYONU
  function mountExamCenterAndNavigation() {
    const activeCilt = document.body.getAttribute('data-cilt') || '1';

    // Genel Arama İndeksine Kaydet
    if (typeof GLOBAL_INDEX !== 'undefined' && Array.isArray(GLOBAL_INDEX)) {
      if (!GLOBAL_INDEX.some(x => x.url === 'cilt4.html#bolum-7-sinav-merkezi')) {
        GLOBAL_INDEX.unshift({
          cilt: 'Cilt 4',
          title: '🎓 MODÜL 4.6: Kentsel Dönüşüm Uzmanlığı Sınav Merkezi (170 Soru • 50\'şer Soruluk 5 Sınav Tableti)',
          url: 'cilt4.html#bolum-7-sinav-merkezi',
          keys: 'uzmanlık sınavı 50 soru 100 soru 20 soru deneme sınavı sınav tableti 9943 ada 5 parsel kesiti 1291 ada 8 parsel cevap anahtarı'
        });
      }
    }

    // Sol Fihristte Cilt 4 Menüsünün En Altına Ekle
    const groups = document.querySelectorAll('#fihristList .cilt-group');
    if (groups.length >= 4) {
      const ul4 = groups[3].querySelector('.cilt-links');
      if (ul4 && !ul4.querySelector('a[href*="bolum-7-sinav-merkezi"]')) {
        const li = document.createElement('li');
        li.innerHTML = `<a href="cilt4.html#bolum-7-sinav-merkezi" class="fihrist-ppt-title" style="border-left-color:#10b981 !important; color:#6ee7b7 !important;">🎓 MODÜL 4.6: Uzmanlık Sınav Merkezi (170 Soru • 5 Tablet)</a>`;
        ul4.appendChild(li);
      }
    }

    // Ana Komuta Merkezine (index.html) Hızlı Erişim Rozeti Ekle
    if (activeCilt === '0') {
      const heroKBtn = document.getElementById('heroTopKilavuzBtn');
      if (heroKBtn && !document.getElementById('heroTopExamCenterBtn')) {
        const eBtn = document.createElement('a');
        eBtn.id = 'heroTopExamCenterBtn';
        eBtn.href = 'cilt4.html#bolum-7-sinav-merkezi';
        eBtn.style.cssText = 'background:linear-gradient(135deg,#10b981 0%,#047857 100%); color:#ffffff; border:1.5px solid #6ee7b7; padding:5px 14px; border-radius:99px; font-size:0.75rem; font-weight:800; cursor:pointer; text-decoration:none; box-shadow:0 3px 10px rgba(16,185,129,0.35); margin-right:6px; display:inline-flex; align-items:center; gap:4px;';
        eBtn.innerHTML = '🎓 Uzmanlık Sınav Merkezi (170 Soru)';
        heroKBtn.parentNode.insertBefore(eBtn, heroKBtn);
      }
    }

    // Cilt 4'ün En Sonuna (#bolum-6'dan hemen sonraya) Sınav Tablet Merkezini Monte Et
    if (activeCilt === '4' && !document.getElementById('bolum-7-sinav-merkezi')) {
      const container = document.querySelector('.main-content .container') || document.querySelector('.container');
      if (container) {
        const sec = document.createElement('section');
        sec.id = 'bolum-7-sinav-merkezi';
        // Sözlük altı çizgili ipucu baloncuğunun sınav sorularında kopya vermesini önlemek için section-card sınıfı yerine özel kapsayıcı kullanıyoruz
        sec.innerHTML = `<div id="kdExamTabletMount"></div>`;
        container.appendChild(sec);
        renderExamTabletCenter();

        if (window.location.hash === '#bolum-7-sinav-merkezi') {
          setTimeout(() => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
        }
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    registerExamSupportLawCards();
    injectExamTabletStyles();
    loadExamState();
    setTimeout(mountExamCenterAndNavigation, 680);
  });
})();
// 31. SINAV EKRANI İKİZ EKRAN ÜST HİZALAMA KİLİDİ VE ANA MERKEZ "SINAV MERKEZİ (SON KALINAN SORUYA GİT)" KOMUTA MODÜLÜ
(function initExamSplitTopAlignAndHeroResumeButton() {
  const EXAM_STORAGE_KEY = 'kd_uzmanlik_sinav_merkezi_v1';
  const EXAM_JUMP_SESSION_KEY = 'kd_focus_exam_last_question';
  let examSplitFocusActive = false;

  const TABLET_META = {
    t1: { name: 'Tablet 1: Karma Uzmanlık', total: 50 },
    t2: { name: 'Tablet 2: Mevzuat & Satış', total: 50 },
    t3: { name: 'Tablet 3: MPa & İmar Hesap', total: 50 },
    t4: { name: 'Tablet 4: Sertifika Deneme', total: 20 },
    t5: { name: 'Tablet 5: Karma Genel Sınav', total: 50 }
  };

  // 1. STİL TANIMLARI (ANA MERKEZ SINAV KOMUTA KARTI, ÜST BAR BUTONU VE AKTİF SORU ÇERÇEVESİ)
  function injectExamIntegrationStyles() {
    if (document.getElementById('kdExamIntegrationStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdExamIntegrationStyles';
    st.textContent = `
      /* İkiz ekran açıkken aktif sınav sorusu kartı vurgusu */
      body.split-open .kd-exam-qcard.kd-split-pinned-question {
        border: 2.5px solid #f59e0b !important;
        box-shadow: 0 8px 24px rgba(245, 158, 11, 0.22) !important;
      }

      /* Ana Komuta Merkezi 4x2 Grid Altında Tam Genişlikli "Sınav Merkezi" Komuta Kartı */
      .kd-hero-exam-master-btn {
        grid-column: 1 / -1 !important;
        min-height: 62px !important;
        padding: 10px 16px !important;
        border-radius: 10px !important;
        background: linear-gradient(135deg, #059669 0%, #064e3b 60%, #0f172a 100%) !important;
        border: 2px solid #34d399 !important;
        color: #ffffff !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: wrap !important;
        gap: 10px !important;
        box-shadow: 0 6px 18px rgba(5, 150, 105, 0.35) !important;
        transition: all 0.18s ease !important;
        text-align: left !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .kd-hero-exam-master-btn:hover {
        transform: translateY(-2px) !important;
        filter: brightness(1.08) !important;
        border-color: #fde047 !important;
        box-shadow: 0 10px 24px rgba(5, 150, 105, 0.48) !important;
      }
      .kd-hero-exam-badge {
        background: #fbbf24;
        color: #0f172a;
        font-size: 0.76rem;
        font-weight: 900;
        padding: 6px 13px;
        border-radius: 8px;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
      }

      /* Üst Komuta Barı "🎓 Sınav" Butonu */
      .kd-exec-pill.p-sinav {
        background: linear-gradient(135deg, #059669 0%, #065f46 100%) !important;
        color: #fef08a !important;
        border: 1px solid #6ee7b7 !important;
      }
      body:not(.split-open) .kd-exec-actions-row.has-exam-pill {
        grid-template-columns: repeat(11, minmax(0, 1fr)) !important;
      }
    `;
    document.head.appendChild(st);
  }

  // 2. AKTİF SINAV SORUSUNU SOL EKRANIN EN ÜSTÜNE (ÜST BARIN HEMEN ALTINA) KİLİTLEYEN FONKSİYON
  function alignActiveExamQuestionToTop(smoothScroll) {
    const qCard = document.querySelector('#kdExamTabletMount .kd-exam-qcard')
               || document.getElementById('kdExamTabletMount')
               || document.getElementById('bolum-7-sinav-merkezi');
    if (!qCard) return;

    document.querySelectorAll('.active-split-source').forEach(el => el.classList.remove('active-split-source'));
    document.querySelectorAll('.kd-split-pinned-question').forEach(el => el.classList.remove('kd-split-pinned-question'));

    if (qCard.classList.contains('kd-exam-qcard')) {
      qCard.classList.add('kd-split-pinned-question');
    }

    // ortak.js içindeki eski satır referansını aktif soru kartına bağla (eski tablolara zıplamayı önler)
    try { lastSplitTriggerEl = qCard; } catch (e) {}

    const topNav = document.querySelector('.top-nav');
    const navHeight = topNav ? topNav.getBoundingClientRect().height : 84;
    const rect = qCard.getBoundingClientRect();
    const targetY = Math.max(0, window.pageYOffset + rect.top - navHeight - 10);

    window.scrollTo({
      top: targetY,
      behavior: smoothScroll ? 'smooth' : 'instant'
    });
  }

  // Çok aşamalı hizalama (.main-content ve .split-panel 0.25sn genişlik animasyonu boyunca üstte sabit tutar)
  function lockExamQuestionAtTopDuringTransition() {
    alignActiveExamQuestionToTop(false);
    [60, 180, 290, 440].forEach((delay, idx) => {
      setTimeout(() => {
        alignActiveExamQuestionToTop(idx === 3);
      }, delay);
    });
  }

  // 3. SINAVDAN DAYANAK MADDE AÇMA, SORU DEĞİŞTİRME, "AÇAN SATIR" VE "KAPAT" KANCALARI
  function bindExamSplitAlignmentHooks() {
    // Sayfa içi tıklamalarda sınav dışı bir madde açılırsa sınav odağını serbest bırak
    document.addEventListener('click', (e) => {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#bolum-7-sinav-merkezi')) {
        examSplitFocusActive = true;
      } else if (e.target.closest('.main-content') && e.target.closest('.law-link, .yon-ek-chip, .ek-link')) {
        examSplitFocusActive = false;
      }
    }, true);

    // a) Sınav içindeki "⚖️ Dayanak Maddeyi / Formu Sağ Ekranda Aç" fonksiyonunu güçlendir
    if (typeof window.kdOpenQuestionRefInSplit === 'function' && !window.kdOpenQuestionRefInSplit._topAligned) {
      const origOpenRef = window.kdOpenQuestionRefInSplit;
      const wrappedOpenRef = function(refKey, ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        examSplitFocusActive = true;

        // Sol ekranın üst kısmında sadece sorunun görünmesi için Optik Palet açıksa otomatik kapat
        if (document.querySelector('#kdExamTabletMount .kd-palette-grid') && typeof window.kdToggleExamPalette === 'function') {
          window.kdToggleExamPalette();
        }

        const currentCard = document.querySelector('#kdExamTabletMount .kd-exam-qcard');
        if (currentCard) {
          try { lastSplitTriggerEl = currentCard; } catch (e) {}
        }

        origOpenRef.call(this, refKey, ev);
        lockExamQuestionAtTopDuringTransition();
      };
      wrappedOpenRef._topAligned = true;
      window.kdOpenQuestionRefInSplit = wrappedOpenRef;
    }

    // b) İkiz ekran açıkken "Sonraki Soru / Önceki Soru" veya Optik Palet tıklanınca da yeni soruyu üstte tut
    if (typeof window.kdGoToExamQuestion === 'function' && !window.kdGoToExamQuestion._topAligned) {
      const origGoToQ = window.kdGoToExamQuestion;
      const wrappedGoToQ = function(targetIdx) {
        origGoToQ.call(this, targetIdx);
        if (document.body.classList.contains('split-open')) {
          examSplitFocusActive = true;
          setTimeout(() => alignActiveExamQuestionToTop(true), 30);
        }
      };
      wrappedGoToQ._topAligned = true;
      window.kdGoToExamQuestion = wrappedGoToQ;
    }

    // c) Sağ paneldeki turuncu "🎯 Açan Satır" butonunu aktif sınav sorusuna bağla
    if (typeof window.scrollToSplitSource === 'function' && !window.scrollToSplitSource._examHooked) {
      const origScrollSource = window.scrollToSplitSource;
      const wrappedScrollSource = function() {
        if (examSplitFocusActive && document.getElementById('kdExamTabletMount')) {
          alignActiveExamQuestionToTop(true);
          return;
        }
        origScrollSource.apply(this, arguments);
      };
      wrappedScrollSource._examHooked = true;
      window.scrollToSplitSource = wrappedScrollSource;
    }

    // d) Sağ panel "✕ Kapat" veya "⤢ Genişlik" tıklandığında sol ekran genişlerken soruyu kaybetme
    ['closeSplitPanel', 'toggleSplitWidth'].forEach(fnName => {
      if (typeof window[fnName] === 'function' && !window[fnName]._examHooked) {
        const origFn = window[fnName];
        const wrappedFn = function() {
          const wasExamFocus = examSplitFocusActive && !!document.getElementById('kdExamTabletMount');
          origFn.apply(this, arguments);
          if (wasExamFocus) {
            [60, 290].forEach(d => setTimeout(() => alignActiveExamQuestionToTop(d === 290), d));
          }
        };
        wrappedFn._examHooked = true;
        window[fnName] = wrappedFn;
      }
    });
  }

  // 4. HAFIZADAKİ SON SINAV DURUMUNU OKUMA VE DOĞRUDAN SON KALINAN SORUYA YÖNLENDİRME
  function getExamResumeSummary() {
    let parsed = null;
    try {
      parsed = JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY) || 'null');
    } catch (e) {}

    let tabId = (parsed && parsed.activeTab) ? parsed.activeTab : 't1';
    const sessions = (parsed && parsed.sessions) ? parsed.sessions : {};

    // Aktif sekme başlamamışsa ama başka bir tablette yarım kalan sınav varsa onu bul
    if (!sessions[tabId] || (!sessions[tabId].started && Object.keys(sessions[tabId].answers || {}).length === 0)) {
      const startedTab = Object.keys(TABLET_META).find(k => sessions[k] && (sessions[k].started || Object.keys(sessions[k].answers || {}).length > 0));
      if (startedTab) tabId = startedTab;
    }

    const meta = TABLET_META[tabId] || TABLET_META.t1;
    const sess = sessions[tabId] || null;
    const answeredCount = sess && sess.answers ? Object.keys(sess.answers).length : 0;
    const hasProgress = !!(sess && (sess.started || answeredCount > 0));
    const qNumber = hasProgress ? Math.min(meta.total, Math.max(1, (sess.currentIdx || 0) + 1)) : 1;

    return {
      tabId,
      tabletName: meta.name,
      total: meta.total,
      hasProgress,
      qNumber,
      answeredCount
    };
  }

  window.kdGoToExamCenterLastQuestion = function(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();

    const info = getExamResumeSummary();

    // Doğrudan son kalınan sorunun ekranında açılması için started = true olarak işaretle
    try {
      const raw = JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY) || '{}');
      raw.activeTab = info.tabId;
      raw.sessions = raw.sessions || {};
      raw.sessions[info.tabId] = raw.sessions[info.tabId] || { started: true, currentIdx: 0, answers: {} };
      raw.sessions[info.tabId].started = true;
      if (typeof raw.sessions[info.tabId].currentIdx !== 'number') {
        raw.sessions[info.tabId].currentIdx = 0;
      }
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(raw));
    } catch (e) {}

    const activeCilt = document.body.getAttribute('data-cilt') || '1';
    if (activeCilt === '4' && document.getElementById('kdExamTabletMount')) {
      if (typeof window.kdSwitchExamTablet === 'function') {
        window.kdSwitchExamTablet(info.tabId);
      }
      // Eğer o sekme henüz başlatılmamış görünüyorsa başlat
      const startBtn = document.querySelector('#kdExamTabletMount button[onclick*="kdStartExamNow"]');
      if (startBtn && typeof window.kdStartExamNow === 'function') {
        window.kdStartExamNow();
      }
      if (typeof window.kdToggleExamReport === 'function') {
        window.kdToggleExamReport(false);
      }
      examSplitFocusActive = true;
      setTimeout(() => alignActiveExamQuestionToTop(true), 50);
    } else {
      sessionStorage.setItem(EXAM_JUMP_SESSION_KEY, '1');
      window.location.href = 'cilt4.html#bolum-7-sinav-merkezi';
    }
  };

  // 5. ANA MERKEZ (index.html) VE ÜST BARA "🎓 SINAV MERKEZİ" BUTONLARINI YERLEŞTİR / GÜNCELLE
  function renderHeroAndTopExamButtons() {
    const info = getExamResumeSummary();
    const activeCilt = document.body.getAttribute('data-cilt') || '0';

    // a) Üst Komuta Barına "🎓 Sınav" Butonu Ekle (Tüm Ciltlerde Çalışır)
    const actionsRow = document.querySelector('.kd-exec-actions-row, .top-actions');
    if (actionsRow) {
      actionsRow.classList.add('has-exam-pill');
      let topExamBtn = document.getElementById('kdTopExamQuickBtn');
      if (!topExamBtn) {
        topExamBtn = document.createElement('button');
        topExamBtn.type = 'button';
        topExamBtn.id = 'kdTopExamQuickBtn';
        topExamBtn.className = 'kd-exec-pill p-sinav split-extra-item';
        topExamBtn.onclick = (e) => window.kdGoToExamCenterLastQuestion(e);
        const glossaryBtn = document.getElementById('kdTopGlossaryBtn') || actionsRow.querySelector('.p-sema');
        if (glossaryBtn && glossaryBtn.nextSibling) {
          actionsRow.insertBefore(topExamBtn, glossaryBtn.nextSibling);
        } else {
          actionsRow.appendChild(topExamBtn);
        }
        const moreBtn = document.getElementById('kdSplitMoreBtn');
        if (moreBtn && !document.body.classList.contains('kd-split-drawer-open')) {
          moreBtn.innerHTML = '🔽 +7 Araç Aç';
        }
      }
      topExamBtn.innerHTML = info.hasProgress ? `🎓 Sınav (${info.qNumber}/${info.total})` : '🎓 Sınav (170)';
      topExamBtn.title = info.hasProgress
        ? `${info.tabletName} • Kaldığınız Soru: ${info.qNumber}/${info.total} (Tıklayınca kaldığınız soruya gider)`
        : 'Kentsel Dönüşüm Uzmanlığı Sınav Merkezi (170 Soru)';
    }

    // b) Ana Komuta Merkezi (index.html) İçine Tam Genişlikli "🎓 Sınav Merkezi" Komuta Kartı Ekle
    if (activeCilt === '0') {
      const heroTopExam = document.getElementById('heroTopExamCenterBtn');
      if (heroTopExam) {
        heroTopExam.onclick = (e) => window.kdGoToExamCenterLastQuestion(e);
        heroTopExam.innerHTML = info.hasProgress
          ? `🎓 Sınav Merkezi (Soru ${info.qNumber}/${info.total})`
          : '🎓 Sınav Merkezi (170 Soru)';
      }

      const heroGrid = document.querySelector('.kd-hero-command-grid');
      if (heroGrid) {
        let masterBtn = document.getElementById('kdHeroMasterExamBtn');
        if (!masterBtn) {
          masterBtn = document.createElement('button');
          masterBtn.type = 'button';
          masterBtn.id = 'kdHeroMasterExamBtn';
          masterBtn.className = 'kd-hero-exam-master-btn';
          masterBtn.onclick = (e) => window.kdGoToExamCenterLastQuestion(e);
          heroGrid.appendChild(masterBtn);
        }

        const subText = info.hasProgress
          ? `${info.tabletName} • Yanıtlanan: ${info.answeredCount} / ${info.total} Soru • Kaldığınız yerden kesintisiz devam edin`
          : '170 Soruluk Uzmanlık Havuzu • 5 İnteraktif Sınav Tableti, Anında Çözüm ve Sağ İkiz Ekran Mevzuat Dayanağı';

        const rightBadgeText = info.hasProgress
          ? `▶️ Kaldığım Soruya Git (Soru ${info.qNumber} / ${info.total}) ➔`
          : '▶️ Sınav Merkezini Aç (1. Sorudan Başla) ➔';

        masterBtn.innerHTML = `
          <div style="display:flex; align-items:center; gap:12px; min-width:0;">
            <div class="kd-hero-cmd-icon" style="width:40px !important; height:40px !important; font-size:1.45rem !important; background:rgba(251,191,36,0.22) !important; border:1px solid rgba(251,191,36,0.5);">🎓</div>
            <div class="kd-hero-cmd-text">
              <span class="kd-hero-cmd-title" style="font-size:0.9rem !important; color:#fef08a;">9. Sınav Merkezi (Kentsel Dönüşüm Uzmanlığı Deneme Tabletleri)</span>
              <span class="kd-hero-cmd-sub" style="font-size:0.74rem !important; color:#e2e8f0;">${subText}</span>
            </div>
          </div>
          <span class="kd-hero-exam-badge">${rightBadgeText}</span>
        `;
      }
    }

    // c) Cilt 4 açıldığında "Sınav Merkezi" butonundan gelindiyse doğrudan son soruyu ekranın en üstüne hizala
    if (activeCilt === '4' && sessionStorage.getItem(EXAM_JUMP_SESSION_KEY) === '1') {
      sessionStorage.removeItem(EXAM_JUMP_SESSION_KEY);
      examSplitFocusActive = true;
      [80, 260].forEach(d => setTimeout(() => alignActiveExamQuestionToTop(d === 260), d));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectExamIntegrationStyles();
    setTimeout(() => {
      bindExamSplitAlignmentHooks();
      renderHeroAndTopExamButtons();
    }, 740);
  });

  // Tarayıcı "Geri" tuşuyla Ana Merkeze dönüldüğünde son kalınan soru numarasını anında güncelle
  window.addEventListener('pageshow', () => {
    setTimeout(renderHeroAndTopExamButtons, 120);
  });
})();
// 32. 170 SINAV SORUSU İÇİN BİREBİR DAYANAK EŞLEŞTİRME, EKSİK TEKNİK/USUL KARTLARI VE SAĞ PANEL SEÇİCİ SENKRONİZASYON MODÜLÜ
(function initExactExamReferenceAlignmentPatch() {
  const EXAM_STORAGE_KEY = 'kd_uzmanlik_sinav_merkezi_v1';

  // 1. EKSİK VEYA GENEL KALAN TÜM KONULAR İÇİN BİREBİR ÖZEL DAYANAK VE TUTANAK KARTLARINI KAYDET
  function registerPrecisionExamLawAndEkCards() {
    if (typeof LAW_DB !== 'undefined') {
      // Mevcut yon-m7 kartına UAVT bina kodu ve eksik rapor iadesi fıkralarını ekle
      if (LAW_DB['yon-m7'] && !LAW_DB['yon-m7'].body.includes('UAVT')) {
        LAW_DB['yon-m7'].body += `
          <p><strong>(2-d &amp; 4) Zorunlu UAVT Adresi ve Eksik Raporun İadesi:</strong> Riskli yapı tespit raporunda <strong>Ulusal Adres Veri Tabanındaki (UAVT) açık yapı adresi ve bina kodunun</strong> yer alması zorunludur. Müdürlük/İdare incelemesinde raporda teknik eksiklik veya hata tespit edilirse rapor kesinleştirilmez; <strong>düzeltilmek üzere raporu düzenleyen lisanslı kurum veya kuruluşa iade edilir.</strong></p>`;
      }

      Object.assign(LAW_DB, {
        'beton-donati-kat': {
          title: 'Riskli Yapı Teknik İncelemesi: Kat Sayısı Kapsamı Doğrulaması (1980 / 5 Kat Örneği), Donatı Tespiti ve Bütüncül Analiz',
          ref: 'Cilt 3 • Sunum 3.2 & 3.2B (RYTEİE Ek-2 Saha Rölövesi, Donatı Araştırması ve TBDY 2018 Bölüm 15)',
          body: `<p><strong>1) Bildirilen Kat Sayısının Kapsamını Doğrulama (1980 Yapımı / 5 Katlı Bina Örneği):</strong><br>
          Saha beyanlarında "5 katlı bina" denildiğinde, bu sayının <strong>bodrum kat ve zemin katı kapsayıp kapsamadığı</strong> (örneğin <code>Zemin + 4 Normal Kat</code> mı, <code>1 Bodrum + Zemin + 3 Normal Kat</code> mı yoksa <code>1 Bodrum + Zemin + 5 Normal Kat</code> mı olduğu) onaylı mimari/statik proje, tapu/iskân kaydı ve yerinde rölöve ölçümüyle mutlaka doğrulanmalıdır.</p>
          <p><strong>2) Betonarme Yapıda Donatı Araştırması (Röntgen ve Sıyırma):</strong><br>
          Kolon ve perdelerde yapılan donatı tespitinde; <strong>boyuna donatı çeliğinin türü ve çapı</strong> (düz S220 / nervürlü S420), <strong>etriye aralığı ve kanca düzeni (90° / 135°)</strong>, paspayı kalınlığı ve korozyon durumu belirlenir.</p>
          <p><strong>3) Bütüncül Risk Kararı ve TBDY 2018 Bölüm 15 Ayrımı:</strong><br>
          Tek başına karot MPa değeri veya bina yaşıyla risk kararı verilmez; <strong>beton/donatı malzeme verileri, taşıyıcı sistem kapasitesi ve deprem talebi</strong> birlikte modellenir. 6306 Ek-2 yalnız riskli yapı tespiti içindir; mevcut binanın <strong>deprem performansı ve güçlendirme hesabı TBDY-2018 Bölüm 15</strong> esaslarına göre yapılır.</p>`
        },
        'coklu-envanter-cetvel': {
          title: 'Çok Yapılı ve Çok Hissedarlı Parsellerde Yapı Envanteri, 3 Hak Cetveli ve Tapu Kontrolü',
          ref: 'Cilt 2 • Bölüm 7 & Bölüm 8 (6306 Yön. m.15/6–7 ve 91 Hissedarlı Parsel Saha Metodolojisi)',
          body: `<p><strong>1) Saha Yapı Envanterinin Temel Amacı:</strong><br>
          Aynı parselde birden fazla (ruhsatlı veya ruhsatsız) yapı bulunduğunda hazırlanan yapı envanteri; <strong>her bir yapının parsel içindeki konumunu, fiilî kullanıcısını ve hak iddiasının belge dayanaklarını</strong> eşleştirmek için kullanılır.</p>
          <p><strong>2) Üçlü Hak Cetveli Sistemi (91 Hissedarlı Parsel Modeli):</strong><br>
          • <strong>Tapu Hak Cetveli (Cetvel A):</strong> Güncel tapu kaydındaki hisse/arsa payı oranlarını gösterir (<code>&gt;%50</code> resmi karar ölçütüdür).<br>
          • <strong>Mevcut Yapı Cetveli (Cetvel B):</strong> Parseldeki ruhsatsız/fiilî yapıların <strong>kullanıcısı, m² ölçüsü ve abonelik/emlak vergisi/muhdesat belgeleri</strong> bu cetvele yazılır.<br>
          • <strong>Yeni Proje ve Paylaşım Cetveli (Cetvel C):</strong> Yeni bağımsız bölümlerin şerefiye ve denkleştirme dağılımını gösterir.</p>
          <p><strong>3) Malik İsimleri Krokisi Doğrulaması:</strong> Krokide yapı yanında bir ismin yazılı olması tek başına tapu payını kanıtlamaz; oylama hesabı mutlaka <strong>güncel tapu kaydı ve hisse bilgisiyle</strong> kontrol edilmelidir.</p>`
        },
        'yon-m15-kiraci-oy': {
          title: '6306 Oylamalarında Malik Sıfatı, Kiracının Durumu ve Arsa Payı Salt Çoğunluğu (>%50) Hesabı',
          ref: '6306 Sayılı Kanun Madde 6/1 & Uygulama Yönetmeliği Madde 15/2 ve Madde 16/3',
          body: `<p><strong>1) Kiracı ve Abonelik Sahibinin Oy Durumu:</strong><br>
          Parselde kiracı olarak oturmak ve elektrik/su/doğalgaz faturalarını ödemek kişiye <strong>kendi adına malik oyu kullanma hakkı vermez</strong> (Malik yazılı vekâletname vermedikçe onun yerine de oy kullanamaz). Kiracılar yalnızca Yön. m.16/3 uyarınca <strong>2 aylık defaten taşınma/kira yardımı</strong> alabilir.</p>
          <p><strong>2) Kişi Sayısı Değil, Arsa Payı Salt Çoğunluğu (&gt;%50):</strong><br>
          6306 kapsamında yeniden yapım ve sözleşme kararları malik (kişi) sayısına göre değil, <strong>toplam 100/100 arsa payının yarısından fazlası (&gt;%50, örn. %52 veya %55)</strong> ile alınır. Tam <strong>%50,00</strong> pay yarısını aşmadığı için salt çoğunluk sağlamaz.</p>`
        },
        'sozlesme-cetvel-sartname': {
          title: 'Kat Karşılığı Sözleşme Ekleri: Paylaşım Cetveli, Teknik Şartname, Şerefiye, Kademeli Devir ve Teslim Süresi',
          ref: 'Cilt 3 • Bölüm 4–7 & UrbanNest Sözleşme Kurgusu (6306 Yön. m.13/9–10 ve m.15/12)',
          body: `<p><strong>1) Bağımsız Bölüm Paylaşım Cetveli:</strong> Yeni projedeki dairelerin tartışmasız tanımlanması için cetvelde her bağımsız bölümün <strong>bölüm numarası, katı, cephesi/yönü, net alanı ve brüt alanı</strong> birlikte yer almalıdır.</p>
          <p><strong>2) Teknik Şartname (Mahal Listesi):</strong> Yapılacak imalatın niteliğini, kullanılacak malzemelerin marka/kalite özelliklerini ve uygulama standartlarını tarif eden bağlayıcı sözleşme ekidir.</p>
          <p><strong>3) Şerefiye Hesabı:</strong> Brüt/net alanı aynı olan bağımsız bölümler arasındaki <strong>kat, cephe ve manzara</strong> kaynaklı ekonomik değer farklarını denkleştirme yöntemidir.</p>
          <p><strong>4) Kademeli Tapu Devri ve 18 Aylık Süre Başlangıcı:</strong> Yükleniciye yapılacak tapu devirleri peşin değil, <strong>belgelenen inşaat ilerleme aşamalarına ve %6 teminata</strong> (m.13/9–10) bağlanır. İnşaat teslim süresi (örn. 18 ay) kural olarak <strong>Yapı Ruhsatı tarihinden</strong> itibaren başlar.</p>`
        },
        'imark-m21-30-iskan': {
          title: '3194 Sayılı İmar Kanunu m.21 & m.30 – Normal Yapım Süreci Sıralaması ve Yapı Kullanma İzin Belgesi (İskân)',
          ref: '3194 Sayılı İmar Kanunu Madde 21, Madde 28/10, Madde 30 ve PAİY m.54, m.64',
          body: `<p><strong>1) Yeni Binanın Normal Yapım Akışı:</strong><br>
          İmar mevzuatına göre yeni bir binanın yasal üretim sırası: <strong><code>1. Uygulama projelerinin hazırlanması ➔ 2. Yapı ruhsatı alınması (m.21) ➔ 3. İnşaatın yapımı ➔ 4. Yapı kullanma izin belgesi alınması (m.30)</code></strong> şeklindedir.</p>
          <p><strong>2) Yapı Kullanma İzin Belgesi (İskân) Nedir?</strong><br>
          Yeni yapı tamamlandığında binanın ruhsat ve onaylı projelerine uygun inşa edildiğini gösteren ve <strong>yapının kullanımına resmen izin veren</strong> belediye/idare belgesidir (İskân alındıktan sonra kat irtifakından kat mülkiyetine geçilir; müteahhidin SGK borcu varsa İmar K. m.28/10 uyarınca arsa sahiplerine kısmi iskân verilir).</p>`
        },
        'eimar-cap-yencok': {
          title: 'E-İmar Okuma, Kadastro/Park Çakıştırması, A-4 & Yençok Gösterimi ve Resmî İmar Durumu Belgesi İle Teyit',
          ref: 'Cilt 1 • Sunum 1.1 (Belediye E-İmar Yazı ve Semboller Rehberi & Planlı Alanlar İmar Yönetmeliği)',
          body: `<p><strong>1) Tapu/Kadastro Doğrulaması ve Park Kesişimi:</strong><br>
          • E-imar ekranındaki ada ve parsel numaraları <strong>güncel tapu kaydı veya resmî kadastro kaydıyla</strong> karşılaştırılarak doğrulanır.<br>
          • Parselin köşesinde park rengi/taraması görülüyorsa etkilenen terk alanını bulmak için ilk olarak <strong>güncel imar planının park kararı ile kadastro parseli üst üste çakıştırılarak</strong> incelenir.</p>
          <p><strong>2) A-4 ve Yençok (Hmax) Gösterimlerinin Okunması:</strong><br>
          • <strong>A-4:</strong> "A" <strong>Ayrık nizamı</strong>, "4" ise izin verilen azami kat adedini (<strong>dört kat</strong>) ifade eder.<br>
          • <strong>Yençok / Hmax (Örn: 15,50 m):</strong> Binanın kot aldığı noktadan itibaren izin verilen <strong>azami yapı yüksekliğini</strong> verir.</p>
          <p><strong>3) Nihai Belge İle Teyit:</strong> E-imar ekran görüntüleri bilgi amaçlıdır; parsel koşulları nihai olarak <strong>ilgili idarenin güncel parsel bazlı resmî İmar Durumu Belgesi (İmar Çapı)</strong> ile teyit edilmelidir.</p>`
        },
        'alan-hesabi-1700': {
          title: 'TAKS, KAKS (Emsal), 1,70 Çıkma Katsayısı ve +2,50 m Subasman İle Toplam İnşaat Alanı Hesabı (1.000 / 1.200 / 1.700 m² Örnekleri)',
          ref: 'Cilt 1 • Bölüm 3 (Sunum 1.3 Toplam İnşaat Alanı Hesaplama & Antalya Plan Notları Uygulaması)',
          body: `<p><strong>1) Temel TAKS ve KAKS Formülleri:</strong><br>
          • <strong>Azami Taban Alanı:</strong> <code>Net İmar Parseli × TAKS</code> (Örn: <code>1.200 × 0,25 = 300 m²</code>; <code>1.700 × 0,30 = 510 m²</code>). <em>Çekme mesafelerinin izin verdiği yapı zarfı daha küçükse küçük olan oturum dikkate alınır.</em><br>
          • <strong>Emsale Dahil Toplam Katlar Alanı:</strong> <code>Net İmar Parseli × KAKS</code> (Örn: <code>1.000 × 1,20 = 1.200 m²</code>; <code>1.200 × 0,75 = 900 m²</code>; <code>1.700 × 0,80 = 1.360 m²</code>).</p>
          <p><strong>2) 1.700 m² Parselde 1,70 Çıkma Katsayılı Model:</strong><br>
          • Zemin oturumu (sabit): <code>1.700 × 0,30 = 510 m²</code>.<br>
          • Üst katlara kalan baz emsal: <code>1.360 − 510 = 850 m²</code>.<br>
          • Çıkmalı üst katlar alanı: <code>850 × 1,70 = 1.445 m²</code> (1,70 katsayısının kapsamı <strong>onaylı plan notu ve ilgili imar hükümlerinden</strong> kontrol edilir).<br>
          • <strong>Bodrum hariç üst yapı toplamı:</strong> <code>510 + 1.445 =</code> <strong><code>1.955 m²</code></strong>.<br>
          • <strong>+510 m² tam oturumlu bodrum eklenirse fiziksel toplam:</strong> <code>1.955 + 510 =</code> <strong><code>2.465 m²</code></strong>.</p>
          <p><strong>3) +2,50 m Subasman Kotu İlişkisi:</strong> Subasman kotu zemin döşeme seviyesini belirler; <strong>KAKS (emsal) değerini kendiliğinden artırmaz</strong>, ancak projeye bodrum eklenirse fiziksel toplam inşaat alanı artabilir.</p>`
        }
      });
    }

    if (typeof YON_EK_DB !== 'undefined') {
      Object.assign(YON_EK_DB, {
        'Ornek-14-Teslim': {
          title: 'ÖRNEK 14: Riskli Yapı Bağımsız Bölüm Tahliye ve Anahtar Teslim Tutanağı',
          ref: 'Cilt 3 • Kentsel Dönüşüm Uygulama Dosyası (Örnek 14 — Tahliye, Sayaç ve Anahtar Teslim Kaydı)',
          formText: `6306 SAYILI KANUN KAPSAMINDA BAĞIMSIZ BÖLÜM FİİLÎ TAHLİYE VE ANAHTAR TESLİM TUTANAĞI (ÖRNEK 14)

TAŞINMAZIN İLİ / İLÇESİ / MAHALLESİ : [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi
ADA / PARSEL / BAĞIMSIZ BÖLÜM NO    : [ADA] Ada, [PARSEL] Parsel — Bağımsız Bölüm No: [ ... ]
TESLİM TARİHİ VE SAATİ              : [../../2026] — Saat: [ .. : .. ]

1. FİİLÎ TAHLİYE VE SAYAÇ BİLGİLERİ KONTROLÜ:
• İnsan ve Eşya Tahliyesi : Bağımsız bölüm tamamen boşaltılmış olarak kontrol edilmiştir.
• Elektrik Abone / Sayaç  : Tesisat No: [ ............ ] | Son Endeks: [ ....... ] | Kesme İşlem No: [ ....... ]
• Su Abone / Sayaç        : Abone No  : [ ............ ] | Son Endeks: [ ....... ] | Kapama Kaydı  : [ ....... ]
• Doğalgaz Abone / Sayaç  : Sözleşme  : [ ............ ] | Son Endeks: [ ....... ] | Söküm/Kapama  : [ ....... ]
• Teslim Edilen Anahtar   : Toplam [ ... ] adet dış/daire kapı anahtarı eksiksiz teslim alınmıştır.

*Not: Yıkım ruhsatı (6 iş günü - Yön. m.8/3-b) öncesinde tüm bağımsız bölümlerin ayrı ayrı tahliye ve sayaç kapatma tutanakları tamamlanarak ortak alan kontrolüyle birleştirilir.

TESLİM EDEN MALİK / KULLANICI                      TESLİM ALAN YÖNETİCİ / YETKİLİ TEMSİLCİ
(Ad Soyad - T.C. No - İmza)                        (Ad Soyad - Görev - İmza)`
        },
        'Ornek-03-Irtibat': {
          title: 'ÖRNEK 03: Sınırlı İrtibat ve Başvuru Evrak Takip Yetki Yazısı (Tasarruf / Devir Yetkisi İçermez)',
          ref: 'Cilt 3 • Kentsel Dönüşüm Uygulama Dosyası (Örnek 03 — Sınırlı Evrak Sunma ve Durum Sorma Belgesi)',
          formText: `6306 SAYILI KANUN KAPSAMINDA SINIRLI İRTİBAT VE EVRAK TAKİP YETKİ YAZISI (ÖRNEK 03)

İLGİLİ BİRİME (Belediye İmar Md. / Kentsel Dönüşüm Müdürlüğü / Lisanslı Kuruluş)

Maliki bulunduğum [ANTALYA] İli, [İLÇE] İlçesi, [MAHALLE] Mahallesi, [ADA] Ada, [PARSEL] Parseldeki taşınmazla ilgili olarak;
1- Tarafımca imzalanmış başvuru dilekçesi ve ekindeki teslim edilen belgeleri ilgili birime sunmak,
2- Başvuru evrakının kayıt numarasını almak ve işlem durumunu sormak / eksik belge bildirimini öğrenmek üzere
[AD SOYAD - T.C. KİMLİK NO] sınırlı irtibat kişisi olarak yetkilendirilmiştir.

⚠️ YETKİ SINIRI UYARISI: İşbu sınırlı irtibat yazısı; malik adına yüklenici seçme, kat karşılığı sözleşme imzalama, teknik itirazdan vazgeçme/feragat etme veya arsa payı devri (ferağ) yapma yetkisi KESİNLİKLE İÇERMEZ. [TARİH]

YETKİ VEREN MALİK (Ad Soyad - T.C. No - İmza)`
        }
      });
    }
  }

  // 2. SORU METNİNE GÖRE %100 İSABETLİ DAYANAK KARTI ÇÖZÜMLEYİCİ (KAYITLI TABLET 5 SORULARINI DA ANINDA ONARIR)
  function resolveExactRefKeyForQuestion(qText, fallbackRef) {
    const t = String(qText || '').toLocaleLowerCase('tr-TR');

    // Beton, Donatı, Kat Kapsamı ve TBDY
    if (t.includes('beş katlı') || t.includes('bildirilen kat sayısının kapsamını') || t.includes('donatı araştırmasına') || t.includes('etriye')) return 'beton-donati-kat';
    if (t.includes('deprem performansı ve güçlendirme değerlendirmesi')) return 'beton-donati-kat';
    if (t.includes('boş yapısal analiz ve risk değerlendirme cetvelleri')) return 'r01-rapor-hesap';
    if (t.includes('9,2, 10,5') || t.includes('altı karot değeri')) return 'r01-rapor-hesap';
    if (t.includes('mpa') || t.includes('karot dayanımının düzeltilmesinde') || t.includes('beton dayanımı düşük')) return 'beton-mpa-18';

    // Çoklu Yapı Envanteri, Cetveller, Kiracı Oyu
    if (t.includes('kiracı olarak oturmak') && t.includes('malik oyu')) return 'yon-m15-kiraci-oy';
    if (t.includes('52/100') || t.includes('91 malik bulunan örnekte') || t.includes('%50 pay kabul oyu vermiştir')) return 'yon-m15-kiraci-oy';
    if (t.includes('yapı envanterinin') || t.includes('mevcut yapı cetveline') || t.includes('parsel malik isimleri')) return 'coklu-envanter-cetvel';

    // Tutanak, İrtibat, Sözleşme, Şartname, Paylaşım Cetveli, Şerefiye
    if (t.includes('anahtar teslim tutanağı')) return 'ek:Ornek-14-Teslim';
    if (t.includes('sınırlı irtibat yazısında')) return 'ek:Ornek-03-Irtibat';
    if (t.includes('paylaşım cetvelinde bağımsız bölümlerin') || t.includes('teknik şartnamenin işlevi') || t.includes('şerefiye') || t.includes('farklı ekonomik değer verilmesi') || t.includes('tapu devirleri hangi ölçüt') || t.includes('18 aylık sürenin başlangıcı')) return 'sozlesme-cetvel-sartname';

    // İskân ve Normal Yapım Sırası
    if (t.includes('normal yapım sürecini') || t.includes('binanın kullanımına ilişkin izin') || t.includes('yapının kullanımına izin verildiğini') || t.includes('“iskân” hangi belgeye') || t.includes('"iskân" hangi belgeye')) return 'imark-m21-30-iskan';

    // E-İmar, İmar Çapı, A-4, Yençok, EK-1d
    if (t.includes('a-4') || t.includes('yençok') || t.includes('hmax') || t.includes('ada ve parsel numaraları hangi kayıtla') || t.includes('köşesinde park rengi') || t.includes('nihai olarak hangi belgeyle teyit')) return 'eimar-cap-yencok';
    if (t.includes('3,6 cm') || t.includes('fonksiyon sınırı') || t.includes('tict') || t.includes('kademe hattı') || t.includes('rgb sütunu') || t.includes('asm kodu') || t.includes('dkk kodu') || t.includes('benzer mor tonlarla')) return 'ek1d-rehber';

    // Alan Hesapları (1.000 / 1.200 / 1.700 m², Subasman, 1,70 Çarpan)
    if (t.includes('1.700 m²') || (t.includes('1.200 m²') && t.includes('0,75')) || (t.includes('1.000 m²') && t.includes('1,20')) || t.includes('subasman kotu') || t.includes('1,70 çıkma katsayısının hangi alana') || t.includes('510 m²')) {
      if (t.includes('yapılabilir zarf bu alandan küçükse')) return 'paiy-m4';
      return 'alan-hesabi-1700';
    }

    return fallbackRef || 'yon-m15-1-2';
  }

  // Kayıtlı localStorage oturumundaki (özellikle Tablet 5) eski refKey değerlerini ilerlemeyi hiç bozmadan güncelle
  function upgradeSavedRandomQuestionsInStorage() {
    try {
      const raw = localStorage.getItem(EXAM_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.sessions && parsed.sessions.t5 && Array.isArray(parsed.sessions.t5.customQuestions)) {
        parsed.sessions.t5.customQuestions.forEach(qObj => {
          qObj.refKey = resolveExactRefKeyForQuestion(qObj.q, qObj.refKey);
        });
        localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch (e) {}
  }

  // 3. SAĞ PANEL ÜST SEÇİCİLERİ (#quickLawSelect ve #quickEkSelect) BİRBİRİYLE TAM SENKRON HALE GETİR
  function syncRightPanelSelectDropdowns(mode, activeKey) {
    const lawSel = document.getElementById('quickLawSelect');
    const ekSel = document.getElementById('quickEkSelect');

    if (mode === 'law') {
      if (ekSel) ekSel.value = ''; // Eski Ek-3E vb. seçimi temizle!
      if (lawSel && activeKey) {
        if (!lawSel.querySelector(`option[value="${activeKey}"]`) && typeof LAW_DB !== 'undefined' && LAW_DB[activeKey]) {
          let grp = lawSel.querySelector('optgroup[data-exam-extra="1"]');
          if (!grp) {
            grp = document.createElement('optgroup');
            grp.setAttribute('data-exam-extra', '1');
            grp.label = '🎓 Sınav & Saha Özel Dayanak Kartları';
            lawSel.appendChild(grp);
          }
          const opt = document.createElement('option');
          opt.value = activeKey;
          opt.textContent = LAW_DB[activeKey].title.slice(0, 62) + (LAW_DB[activeKey].title.length > 62 ? '...' : '');
          grp.appendChild(opt);
        }
        lawSel.value = activeKey;
      }
    } else if (mode === 'ek') {
      if (lawSel) lawSel.value = ''; // Mevzuat seçicisini temizle!
      if (ekSel && activeKey) {
        if (!ekSel.querySelector(`option[value="${activeKey}"]`) && typeof YON_EK_DB !== 'undefined' && YON_EK_DB[activeKey]) {
          const opt = document.createElement('option');
          opt.value = activeKey;
          opt.textContent = YON_EK_DB[activeKey].title.slice(0, 58) + '...';
          ekSel.appendChild(opt);
        }
        ekSel.value = activeKey;
      }
    }
  }

  // 4. SINAVDAN DAYANAK AÇILDIĞINDA TAM İSABETLİ KARTI AÇ VE ÜSTÜNE "DOĞRUDAN SORU DAYANAĞI" ÖZETİ EKLE
  function hookExamReferenceOpenerAndSplitFunctions() {
    // Genel openSplitLaw ve openYonEk çağrılarında da sağ üst açılır kutuları senkron tut
    const origLaw = window.openSplitLaw;
    if (typeof origLaw === 'function' && !origLaw._selectSynced) {
      const wrappedLaw = function(lawKey) {
        const res = origLaw.apply(this, arguments);
        syncRightPanelSelectDropdowns('law', lawKey);
        return res;
      };
      wrappedLaw._selectSynced = true;
      window.openSplitLaw = wrappedLaw;
    }

    const origEk = window.openYonEk;
    if (typeof origEk === 'function' && !origEk._selectSynced) {
      const wrappedEk = function(ekCode) {
        const res = origEk.apply(this, arguments);
        syncRightPanelSelectDropdowns('ek', ekCode);
        return res;
      };
      wrappedEk._selectSynced = true;
      window.openYonEk = wrappedEk;
    }

    // Sınav ekranındaki "⚖️ Dayanak Maddeyi / Formu Sağ Ekranda Aç" butonunu akıllı hale getir
    const prevExamOpenRef = window.kdOpenQuestionRefInSplit;
    if (typeof prevExamOpenRef === 'function' && !prevExamOpenRef._exactPatched) {
      const patchedExamOpenRef = function(rawRefKey, ev) {
        const qCard = document.querySelector('#kdExamTabletMount .kd-exam-qcard');
        let qTitleText = '';
        let qExpText = '';

        if (qCard) {
          const qDivs = qCard.querySelectorAll('div');
          qDivs.forEach(d => {
            const txt = (d.textContent || '').trim();
            if (!qTitleText && /^Soru\s+\d+\s*:/.test(txt)) qTitleText = txt;
            if (!qExpText && txt.includes('Çözüm ve Mevzuat Dayanağı:')) {
              qExpText = txt.replace(/^.*Çözüm ve Mevzuat Dayanağı:\s*/, '').trim();
            }
          });
        }

        const resolvedKey = resolveExactRefKeyForQuestion(qTitleText, rawRefKey);
        const res = prevExamOpenRef.call(this, resolvedKey, ev);

        // Sağ panelin en üstüne bu sorunun doğrudan karşılığını gösteren odak kutusu yerleştir
        setTimeout(() => {
          const splitContent = document.getElementById('splitLawContent');
          if (splitContent && qExpText && !document.getElementById('kdExamDirectMatchBanner')) {
            const banner = document.createElement('div');
            banner.id = 'kdExamDirectMatchBanner';
            banner.style.cssText = 'background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%); border:1.5px solid #10b981; border-left:5px solid #059669; border-radius:9px; padding:10px 13px; margin-bottom:10px; font-size:0.82rem; color:#064e3b; line-height:1.5;';
            const safeExp = qExpText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            banner.innerHTML = `<div style="font-size:0.72rem; font-weight:900; color:#047857; text-transform:uppercase; margin-bottom:3px;">🎯 Aktif Sınav Sorusunun Doğrudan Dayanak İlkesi</div><div><strong>${safeExp}</strong></div>`;
            splitContent.insertBefore(banner, splitContent.firstChild);
          }
          if (resolvedKey.startsWith('ek:')) syncRightPanelSelectDropdowns('ek', resolvedKey.slice(3));
          else syncRightPanelSelectDropdowns('law', resolvedKey);
        }, 30);

        return res;
      };
      patchedExamOpenRef._exactPatched = true;
      window.kdOpenQuestionRefInSplit = patchedExamOpenRef;
    }
  }

  upgradeSavedRandomQuestionsInStorage();

  window.addEventListener('DOMContentLoaded', () => {
    registerPrecisionExamLawAndEkCards();
    setTimeout(() => {
      hookExamReferenceOpenerAndSplitFunctions();
    }, 780);
  });
})();
// 33. İKİ KATEGORİLİ SINAV MERKEZİ KÖPRÜSÜ VE OTOMATİK "sinav_6306_bankasi.js" MODÜL YÜKLEYİCİSİ
(function initTwoCategoryExamBridgeAnd6306Loader() {
  const ACTIVE_CAT_KEY = 'kd_active_exam_main_category_v1';
  const B6306_STORAGE_KEY = 'kd_6306_ozel_soru_bankasi_v1';

  // 1. sinav_6306_bankasi.js DOSYASINI HTML'E DOKUNMADAN OTOMATİK YÜKLE (file:/// ve GitHub Pages uyumlu)
  function loadExternal6306BankScript() {
    if (document.getElementById('kdExternal6306BankScript')) return;
    const sc = document.createElement('script');
    sc.id = 'kdExternal6306BankScript';
    sc.src = 'sinav_6306_bankasi.js';
    sc.async = false;
    sc.onload = () => {
      if (typeof window.kdMount6306BankIfReady === 'function') {
        window.kdMount6306BankIfReady();
      }
      refreshCombinedExamBadges();
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  // 2. SINAV MERKEZİ ÜST KATEGORİ SEÇİCİ STİLLERİ
  function injectCategorySwitcherStyles() {
    if (document.getElementById('kdExamCatSwitcherStyles')) return;
    const st = document.createElement('style');
    st.id = 'kdExamCatSwitcherStyles';
    st.textContent = `
      .kd-exam-cat-switcher {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        background: #020617;
        border: 2px solid #334155;
        border-radius: 13px;
        padding: 10px;
        margin-top: 22px;
        margin-bottom: -14px;
        box-shadow: 0 8px 22px rgba(15, 23, 42, 0.2);
      }
      @media (max-width: 760px) {
        .kd-exam-cat-switcher { grid-template-columns: 1fr; }
      }
      .kd-exam-cat-main-btn {
        padding: 12px 14px;
        border-radius: 10px;
        border: 2px solid #475569;
        background: #1e293b;
        color: #cbd5e1;
        cursor: pointer;
        text-align: left;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        transition: all 0.18s ease;
      }
      .kd-exam-cat-main-btn:hover {
        border-color: #94a3b8;
        color: #ffffff;
        transform: translateY(-1px);
      }
      .kd-exam-cat-main-btn.active-genel {
        background: linear-gradient(135deg, #f59e0b 0%, #b45309 100%);
        color: #ffffff;
        border-color: #fef08a;
        box-shadow: 0 4px 16px rgba(245, 158, 11, 0.35);
      }
      .kd-exam-cat-main-btn.active-6306 {
        background: linear-gradient(135deg, #059669 0%, #064e3b 100%);
        color: #ffffff;
        border-color: #6ee7b7;
        box-shadow: 0 4px 16px rgba(16, 185, 129, 0.35);
      }
    `;
    document.head.appendChild(st);
  }

  // 3. CİLT 4 SINAV MERKEZİNDE 2 ANA KATEGORİ SEKMESİNİ KUR
  window.kdSwitchMainExamCategory = function(catName) {
    const mode = catName === 'b6306' ? 'b6306' : 'genel';
    localStorage.setItem(ACTIVE_CAT_KEY, mode);

    const mountGenel = document.getElementById('kdExamTabletMount');
    const mount6306 = document.getElementById('kdExam6306BankMount');
    const btnGenel = document.getElementById('kdMainCatBtnGenel');
    const btn6306 = document.getElementById('kdMainCatBtn6306');

    if (mountGenel) mountGenel.style.display = (mode === 'genel') ? 'block' : 'none';
    if (mount6306) mount6306.style.display = (mode === 'b6306') ? 'block' : 'none';

    if (btnGenel) btnGenel.className = 'kd-exam-cat-main-btn' + (mode === 'genel' ? ' active-genel' : '');
    if (btn6306) btn6306.className = 'kd-exam-cat-main-btn' + (mode === 'b6306' ? ' active-6306' : '');

    if (mode === 'b6306' && typeof window.kdRender6306BankCenter === 'function') {
      window.kdRender6306BankCenter();
    }
    refreshCombinedExamBadges();
  };

  function setupTwoCategoryExamContainers() {
    const examSec = document.getElementById('bolum-7-sinav-merkezi');
    const mountGenel = document.getElementById('kdExamTabletMount');
    if (!examSec || !mountGenel) return false;

    if (!document.getElementById('kdExamCategorySwitcherBar')) {
      const bar = document.createElement('div');
      bar.id = 'kdExamCategorySwitcherBar';
      bar.className = 'kd-exam-cat-switcher';
      bar.innerHTML = `
        <button type="button" id="kdMainCatBtnGenel" class="kd-exam-cat-main-btn active-genel" onclick="kdSwitchMainExamCategory('genel')">
          <div>
            <div style="font-size:0.7rem; font-weight:900; opacity:0.9; text-transform:uppercase;">1. Soru Bankası • İmar, Rapor, Kesit &amp; Uygulama</div>
            <div style="font-size:0.92rem; font-weight:900; margin-top:2px;">🏗️ Genel Uzmanlık &amp; İmar Uygulama Sınavları</div>
          </div>
          <span style="background:rgba(15,23,42,0.35); padding:4px 10px; border-radius:99px; font-size:0.74rem; font-weight:900; white-space:nowrap;">170 Soru • 5 Tablet</span>
        </button>

        <button type="button" id="kdMainCatBtn6306" class="kd-exam-cat-main-btn" onclick="kdSwitchMainExamCategory('b6306')">
          <div>
            <div style="font-size:0.7rem; font-weight:900; opacity:0.9; text-transform:uppercase;">2. Soru Bankası • Çıkmış Sorular &amp; 6306 Kanun</div>
            <div style="font-size:0.92rem; font-weight:900; margin-top:2px;">⚖️ 6306 Sayılı Kanun &amp; Çıkmış Sorular Özel Bankası</div>
          </div>
          <span id="kd6306TotalCountPill" style="background:rgba(15,23,42,0.35); padding:4px 10px; border-radius:99px; font-size:0.74rem; font-weight:900; white-space:nowrap;">120 Soru • 4 Tablet</span>
        </button>
      `;
      examSec.insertBefore(bar, mountGenel);
    }

    if (!document.getElementById('kdExam6306BankMount')) {
      const m6306 = document.createElement('div');
      m6306.id = 'kdExam6306BankMount';
      m6306.style.display = 'none';
      m6306.innerHTML = `<div class="kd-exam-shell" style="margin-top:24px;"><p style="margin:0; color:#fde047; font-weight:700;">⏳ 6306 Özel Soru Bankası modülü (sinav_6306_bankasi.js) yükleniyor...</p></div>`;
      examSec.appendChild(m6306);
    }

    const savedCat = localStorage.getItem(ACTIVE_CAT_KEY) || 'genel';
    window.kdSwitchMainExamCategory(savedCat);
    return true;
  }

  // 4. ANA MERKEZ VE ÜST BAR "SINAV MERKEZİ" ROZETLERİNİ SON ÇALIŞILAN BANKAYA GÖRE GÜNCELLE
  function refreshCombinedExamBadges() {
    const activeCat = localStorage.getItem(ACTIVE_CAT_KEY) || 'genel';
    if (activeCat !== 'b6306') return;

    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(B6306_STORAGE_KEY) || 'null'); } catch (e) {}
    if (!parsed || !parsed.sessions) return;

    const tabNames = {
      cikmis40: 'Çıkmış Sınav Soruları',
      kanun1: '6306 Kanun Bölüm 1',
      kanun2: '6306 Kanun Bölüm 2',
      karma40: '6306 Karma Deneme'
    };
    const tabId = parsed.activeTab || 'cikmis40';
    const sess = parsed.sessions[tabId];
    if (!sess || (!sess.started && Object.keys(sess.answers || {}).length === 0)) return;

    const qNum = Math.min(40, Math.max(1, (sess.currentIdx || 0) + 1));
    const ansCount = Object.keys(sess.answers || {}).length;

    const topBtn = document.getElementById('kdTopExamQuickBtn');
    if (topBtn) {
      topBtn.innerHTML = `🎓 6306 (${qNum}/40)`;
      topBtn.title = `6306 Özel Bankası • ${tabNames[tabId] || tabId} • Soru ${qNum}/40`;
    }

    const heroBtn = document.getElementById('kdHeroMasterExamBtn');
    if (heroBtn) {
      const subEl = heroBtn.querySelector('.kd-hero-cmd-sub');
      const badgeEl = heroBtn.querySelector('.kd-hero-exam-badge');
      if (subEl) subEl.textContent = `6306 Özel Bankası (${tabNames[tabId] || tabId}) • Yanıtlanan: ${ansCount} / 40 Soru • Kaldığınız yerden devam edin`;
      if (badgeEl) badgeEl.textContent = `▶️ Kaldığım 6306 Sorusuna Git (Soru ${qNum} / 40) ➔`;
    }
  }

  window.kdRefreshCombinedExamBadges = refreshCombinedExamBadges;

  loadExternal6306BankScript();

  window.addEventListener('DOMContentLoaded', () => {
    injectCategorySwitcherStyles();
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      const ok = setupTwoCategoryExamContainers();
      if (ok || tries >= 25) {
        clearInterval(timer);
        if (typeof window.kdMount6306BankIfReady === 'function') {
          window.kdMount6306BankIfReady();
        }
        setTimeout(refreshCombinedExamBadges, 120);
      }
    }, 120);
  });
})();
// 33-EK: ÜST BAR KILAVUZ TEK SATIR HİZALAMASI VE TAM DOSYA YOLU TEŞHİS YAMASI
(function fixTopBarAndDiagnose6306FilePath() {
  const st = document.createElement('style');
  st.textContent = `
    body:not(.split-open) #kdSplitMoreBtn,
    body:not(.split-open) .kd-split-more-btn {
      display: none !important;
    }
  `;
  document.head.appendChild(st);

  function showPathDiagnosticIfMissing() {
    if (window.KD_6306_BANK_REGISTRY) return; // Dosya başarıyla yüklendiyse çık
    const m = document.getElementById('kdExam6306BankMount');
    if (!m) return;
    const baseFolder = decodeURIComponent(window.location.href.split('#')[0].replace(/[^/]*$/, ''));
    m.innerHTML = `<div class="kd-exam-shell" style="margin-top:24px; border-color:#ef4444;">
      <h3 style="color:#fca5a5; margin:0 0 8px 0;">⚠️ "sinav_6306_bankasi.js" Okunamadı veya Bulunamadı</h3>
      <p style="margin:0 0 8px 0; font-size:0.85rem; color:#e2e8f0; line-height:1.55;">
        Tarayıcı dosyayı şu tam konumda arıyor:<br>
        <code style="display:block; margin-top:5px; padding:7px 10px; background:#020617; color:#fde047; border-radius:6px; word-break:break-all;">${baseFolder}sinav_6306_bankasi.js</code>
      </p>
      <div style="font-size:0.81rem; color:#cbd5e1; line-height:1.5;">
        • Dosyanın yukarıdaki klasörde bulunduğunu, adında Türkçe <b>"ı"</b> harfi olmadığını (<b>sinav_6306_bankasi.js</b>) ve VS Code ile düz metin (<b>.js</b>) olarak kaydedildiğini kontrol edip sayfayı yenileyin.
      </div>
    </div>`;
  }

  const sc = document.getElementById('kdExternal6306BankScript');
  if (sc) sc.onerror = showPathDiagnosticIfMissing;
  setTimeout(showPathDiagnosticIfMissing, 1200);
})();
// 34. ÜST BAR "🎓 SINAV MERKEZİ" SABİT BAŞLIK DÜZENLEMESİ VE SON KALINAN BANKAYA AKILLI YÖNLENDİRME
(function unifyTopExamCenterButtonLabel() {
  const ACTIVE_CAT_KEY = 'kd_active_exam_main_category_v1';
  const B6306_STORAGE_KEY = 'kd_6306_ozel_soru_bankasi_v1';

  function applyCleanExamCenterLabel() {
    // 1) Üst bardaki yeşil butonu sabit "🎓 Sınav Merkezi" yap
    const topBtn = document.getElementById('kdTopExamQuickBtn');
    if (topBtn) {
      topBtn.innerHTML = '🎓 Sınav Merkezi';
    }

    // 2) Ana Merkez üst rozetini güncelle
    const heroTopBtn = document.getElementById('heroTopExamCenterBtn');
    if (heroTopBtn) {
      heroTopBtn.innerHTML = '🎓 Sınav Merkezi (290 Soru)';
    }

    // 3) Sol fihristteki Modül 4.6 başlığını toplam 290 soru / 9 tablet olarak eşitle
    const fihristExamLink = document.querySelector('#fihristList a[href*="bolum-7-sinav-merkezi"]');
    if (fihristExamLink) {
      fihristExamLink.innerHTML = '🎓 MODÜL 4.6: Uzmanlık Sınav Merkezi (290 Soru • 9 Tablet)';
    }
  }

  // Soru işaretlendiğinde buton yazısının tekrar "6306 (1/40)" şekline dönmesini engelle
  const prevRefresh = window.kdRefreshCombinedExamBadges;
  window.kdRefreshCombinedExamBadges = function() {
    if (typeof prevRefresh === 'function') prevRefresh.apply(this, arguments);
    applyCleanExamCenterLabel();
  };

  // "🎓 Sınav Merkezi" butonuna basıldığında en son çalışılan soru bankasındaki (Genel veya 6306) kalınan soruya götür
  const prevGoLast = window.kdGoToExamCenterLastQuestion;
  window.kdGoToExamCenterLastQuestion = function(ev) {
    const activeCat = localStorage.getItem(ACTIVE_CAT_KEY) || 'genel';
    if (activeCat === 'b6306') {
      if (ev && ev.preventDefault) ev.preventDefault();
      try {
        const raw = JSON.parse(localStorage.getItem(B6306_STORAGE_KEY) || '{}');
        const tabId = raw.activeTab || 'cikmis40';
        raw.activeTab = tabId;
        raw.sessions = raw.sessions || {};
        raw.sessions[tabId] = raw.sessions[tabId] || { started: true, currentIdx: 0, answers: {} };
        raw.sessions[tabId].started = true;
        localStorage.setItem(B6306_STORAGE_KEY, JSON.stringify(raw));
      } catch (e) {}

      const activeCilt = document.body.getAttribute('data-cilt') || '1';
      if (activeCilt === '4' && document.getElementById('kdExam6306BankMount')) {
        if (typeof window.kdSwitchMainExamCategory === 'function') {
          window.kdSwitchMainExamCategory('b6306');
        }
        if (typeof window.kd6306ToggleReport === 'function') {
          window.kd6306ToggleReport(false);
        }
        setTimeout(() => {
          const target = document.getElementById('kd6306ActiveQCard') || document.getElementById('kdExam6306BankMount');
          const topNav = document.querySelector('.top-nav');
          const navH = topNav ? topNav.getBoundingClientRect().height : 84;
          if (target) {
            const y = Math.max(0, window.pageYOffset + target.getBoundingClientRect().top - navH - 10);
            window.scrollTo({ top: y, behavior: 'smooth' });
          }
        }, 60);
      } else {
        sessionStorage.setItem('kd_focus_6306_last_question', '1');
        window.location.href = 'cilt4.html#bolum-7-sinav-merkezi';
      }
      return;
    }
    if (typeof prevGoLast === 'function') prevGoLast.apply(this, arguments);
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      applyCleanExamCenterLabel();
      if ((document.body.getAttribute('data-cilt') || '1') === '4' && sessionStorage.getItem('kd_focus_6306_last_question') === '1') {
        sessionStorage.removeItem('kd_focus_6306_last_question');
        if (typeof window.kdSwitchMainExamCategory === 'function') {
          window.kdSwitchMainExamCategory('b6306');
        }
        setTimeout(() => {
          const target = document.getElementById('kd6306ActiveQCard') || document.getElementById('kdExam6306BankMount');
          const topNav = document.querySelector('.top-nav');
          const navH = topNav ? topNav.getBoundingClientRect().height : 84;
          if (target) {
            const y = Math.max(0, window.pageYOffset + target.getBoundingClientRect().top - navH - 10);
            window.scrollTo({ top: y, behavior: 'smooth' });
          }
        }, 220);
      }
    }, 860);
  });

  window.addEventListener('pageshow', () => setTimeout(applyCleanExamCenterLabel, 160));
})();
