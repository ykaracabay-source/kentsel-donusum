// ============================================================================
// 6306 SAYILI KANUN VE ÇIKMIŞ SORULAR ÖZEL SORU BANKASI (sinav_6306_bankasi.js)
// ADIM 1: SAĞ İKİZ EKRAN 6306 KANUN KARTLARI + SINAV MOTORU + 40 ÇIKMIŞ SORU
// ============================================================================
(function init6306SpecialQuestionBankModule() {
  const B6306_STORAGE_KEY = 'kd_6306_ozel_soru_bankasi_v1';
  const ACTIVE_CAT_KEY = 'kd_active_exam_main_category_v1';

  // 1. 6306 SAYILI KANUN (19.12.2025 - 7566 S.K. İŞLENMİŞ) SAĞ İKİZ EKRAN DAYANAK KARTLARI
  const KANUN_6306_LAW_CARDS = {
    'kanun-m1-2': {
      title: '6306 Sayılı Kanun MADDE 1 ve MADDE 2 – Amaç, İdare, Rezerv Yapı Alanı, Riskli Alan, Riskli Yapı ve Başkanlık Tanımları',
      ref: '6306 Sayılı Kanun (Kabul: 16/5/2012 • RG: 31/5/2012-28309) • Madde 1 ve Madde 2 (7471 s.K. Değişik)',
      body: `<p><strong>MADDE 1 (Amaç):</strong> Afet riski altındaki alanlar ile bu alanlar dışındaki riskli yapıların bulunduğu arsa ve arazilerde, fen ve sanat norm ve standartlarına uygun, sağlıklı ve güvenli yaşama çevrelerini teşkil etmek üzere <strong>iyileştirme, tasfiye ve yenilemelere</strong> dair usul ve esasları belirlemektir.</p>
      <p><strong>MADDE 2 (Temel Tanımlar):</strong><br>
      • <strong>Bakanlık:</strong> Çevre, Şehircilik ve İklim Değişikliği Bakanlığını,<br>
      • <strong>Başkanlık (Ek: 7471 s.K.):</strong> Kentsel Dönüşüm Başkanlığını,<br>
      • <strong>İdare:</strong> Belediye ve mücavir alan sınırları içinde belediyeleri, bu sınırlar dışında il özel idarelerini, büyükşehirlerde büyükşehir belediyelerini ve <strong>Bakanlık tarafından yetkilendirilmesi hâlinde</strong> büyükşehir belediyesi sınırları içindeki ilçe belediyelerini,<br>
      • <strong>Rezerv yapı alanı:</strong> Bu Kanun uyarınca gerçekleştirilecek uygulamalarda kullanılmak üzere, TOKİ'nin veya İdarenin talebine bağlı olarak veya resen <strong>Bakanlıkça</strong> belirlenen alanları <em>("yeni yerleşim alanı olarak" ibaresi 7471 s.K. ile metinden çıkarılmıştır)</em>,<br>
      • <strong>Riskli alan:</strong> Zemin yapısı veya üzerindeki yapılaşma sebebiyle can ve mal kaybına yol açma riski taşıyan, <strong>Cumhurbaşkanınca</strong> kararlaştırılan alanı,<br>
      • <strong>Riskli yapı:</strong> Riskli alan içinde veya dışında olup ekonomik ömrünü tamamlamış olan ya da yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere dayanılarak tespit edilen yapıyı ifade eder.</p>`
    },
    'kanun-m3-1-7': {
      title: '6306 Sayılı Kanun MADDE 3 (1–7. Fıkralar) – Riskli Yapı Tespiti, Kapı Açtırma, Tebliğ, Hazine/Mera Devri ve %30 Rezerv Alan Şartı',
      ref: '6306 Sayılı Kanun • Madde 3/1–7 (7471 s.K. Değişik)',
      body: `<p><strong>MADDE 3/1 (Tespit, Kapı Açtırma ve 7 Üyeli Heyet):</strong> Tespit masrafları kendilerine ait olmak üzere öncelikle yapı malikleri veya kanuni temsilcileri tarafından Başkanlıkça lisanslandırılan kurum/kuruluşlara yaptırılır. Engelleme halinde Başkanlık/İdare talebiyle <strong>mülki idare amirinin yazılı iznine</strong> istinaden kolluk kuvvetiyle kapalı kapılar açtırılarak resen tespit yapılır. Tespite karşı <strong>15 gün içinde</strong> maliklerce itiraz edilebilir; itirazları üniversitelerden <strong>4</strong> ve Bakanlık/Başkanlıkta görevli <strong>3</strong> kişinin iştirakiyle kurulan <strong>7 kişilik teknik heyet</strong> inceler.</p>
      <p><strong>MADDE 3/2 (10 İş Günü Tapu Beyanı ve Muhtarlık İlanı):</strong> Riskli yapılar tespit tarihinden itibaren <strong>en geç 10 iş günü</strong> içinde tapu kütüğünün <strong>beyanlar hanesinde</strong> belirtilmek üzere bildirilir. Tutanak yapıya asılır, maliklere e-Devlet üzerinden bildirilir ve muhtarlıkta <strong>15 gün</strong> ilan edilir (muhtarlık ilanının <strong>son günü</strong> ayni ve şahsi hak sahiplerine tebliğ edilmiş sayılır; ayrıca Başkanlık internet sayfasında 15 gün ilan edilir).</p>
      <p><strong>MADDE 3/3–6 (Hazine, Tescil Dışı ve Mera Alanları):</strong> Hazine taşınmazlarından kamu idarelerine tahsisli olanlar <strong>Cumhurbaşkanı kararıyla</strong>, tahsisli olmayanlar ilgili idare görüşüyle Başkanlığa (veya talebiyle TOKİ/İdareye bedelsiz) devredilir. <strong>3 yıl içinde</strong> maksadına uygun kullanılmayanlar resen Hazineye/önceki idareye döner. Mera alanları 4342 s.K. m.14/1-g kapsamında tahsis amacı değiştirilerek Hazine adına tescil edilir.</p>
      <p><strong>MADDE 3/7 (%30 Özel Rezerv Alan Şartı):</strong> Gerçek veya özel hukuk tüzel kişilerince mülkiyetlerindeki taşınmazların rezerv yapı alanı olarak belirlenmesi talebinde bulunulabilmesi için; yapılaşmaya esas arsa m²'sinin <strong>%30'unun mülkiyetinin devrine</strong> muvafakat edilmesi veya aynı miktarın değerinin dönüşüm projeleri özel hesabına gelir kaydedilmek üzere Başkanlığa verilmesi gerekir.</p>`
    },
    'kanun-m3-8-12': {
      title: '6306 Sayılı Kanun MADDE 3 (8–12. Fıkralar) – Lisanslı Kuruluşlara Verilen İdari Cezalar ve 3 / 5 Yıllık Yasaklar',
      ref: '6306 Sayılı Kanun • Madde 3/8–12 (7153 s.K. Ek)',
      body: `<p><strong>MADDE 3/8 (İdari Yaptırımlar):</strong><br>
      • <strong>a) Yazılı Uyarı:</strong> 1) Rapor eksikliklerinin sürede düzeltilmemesi, 2) Malik olmayan birinin talebiyle tespit yapılması, 3) Daha önce tespit yapılmış binaya ikinci kez tespit yapılması.<br>
      • <strong>b) İdari Para Cezası (15.000 TL + YDO):</strong> 1) İki yazılı uyarıdan sonra uyarı gerektiren yeni fiil, 2) Verilerin eksik/yanlış alınmasıyla riskli yapının risksiz veya risksizin riskli tespit edilmesi, 3) Yapıda teknik inceleme yapılmadan rapor hazırlanması.<br>
      • <strong>c) Lisans İptali:</strong> 1) Kaybedilen lisans şartlarının sürede sağlanmaması, 2) Başvuruda gerçeğe aykırı belge sunulması, 3) Mevcut olmayan yapıya rapor hazırlanması, 4) Daha önce <strong>3 defa idari para cezası</strong> alınmış olması.</p>
      <p><strong>MADDE 3/9–12 (Ödeme, Kesin İtiraz ve Yasaklılık Süreleri):</strong> İdari para cezası savunma alınarak verilir, tebliğden itibaren <strong>1 ay içinde</strong> ödenir (ödenmezse 6183 s.K. ile vergi dairesince tahsil edilir). Cezaya karşı <strong>30 gün içinde idare mahkemesine</strong> itiraz edilebilir; mahkeme kararı <strong>kesindir</strong>. Lisansı iptal edilen kuruluş ortakları hisselerini devretseler dahi <strong>5 yıl süreyle</strong>; iki kez hatalı/incelemesiz rapor para cezasına sebep olan veya mevcut olmayan yapıya rapor hazırlayan mühendisler ise <strong>3 yıl süreyle</strong> başka lisanslı kuruluşta ortak/görevli olamazlar.</p>`
    },
    'kanun-m4-5': {
      title: '6306 Sayılı Kanun MADDE 4 ve MADDE 5 – Tasarrufların Kısıtlanması (2+1 Yıl), Tahliye, Yıkım (Max 90 Gün) ve 6183 Tahsili',
      ref: '6306 Sayılı Kanun • Madde 4 ve Madde 5 (7471 s.K. Değişik)',
      body: `<p><strong>MADDE 4 (İmar Durdurma ve Hizmet Kesintisi):</strong> Başkanlık (veya uygulamayı yürütüyorsa TOKİ/İdare), riskli alanlarda ve rezerv yapı alanlarında her türlü imar ve yapılaşma işlemlerini <strong>2 yıl süre ile</strong> geçici olarak durdurabilir; gerekirse <strong>1 yıl daha</strong> uzatılabilir (toplam 3 yıl).</p>
      <p><strong>MADDE 5 (Anlaşma Esası, Yardımlar, 90 Gün Yıkım ve 6183 Tahsili):</strong><br>
      • Öncelikle malikler ile anlaşma yoluna gidilmesi esastır. Anlaşma ile tahliye edilen yapıların <strong>maliklerine, kiracılarına ve yapıda ikamet etmek şartıyla sınırlı ayni hak sahiplerine</strong> geçici konut/işyeri tahsisi ya da kira yardımı ve yapım için yardım yapılabilir (yapım yardımı ve faiz desteği usulleri Cumhurbaşkanınca belirlenir).<br>
      • Riskli yapıların yıktırılması için maliklere <strong>90 günden fazla olmamak üzere</strong> tek seferde süre verilir. Süresinde yıkılmazsa mülki amir yazılı izni ve kolluk kuvvetiyle tahliye ve yıkım yapılır; tespit, tahliye ve yıkım masrafları hisseleri oranında maliklerden <strong>6183 sayılı Kanuna göre</strong> tahsil edilir. Tahliye/yıkım tebligatı yapıya asılır, e-Devlet'ten bildirilir ve muhtarlıkta <strong>15 gün</strong> ilan edilir (son gün tebliğ sayılır).</p>`
    },
    'kanun-m6-1-2': {
      title: '6306 Sayılı Kanun MADDE 6/1 ve 6/2 – Resen Terkin, Salt Çoğunluk (>%50), Pay Satışı, Satış İptali ve Acele Kamulaştırma',
      ref: '6306 Sayılı Kanun • Madde 6/1 ve 6/2 (7410 ve 7471 s.K. Değişik)',
      body: `<p><strong>MADDE 6/1 (Arsa Tescili, >%50 Karar, Pay Satışı ve Satış İptali):</strong><br>
      • Bina yıkılınca kat irtifakı/mülkiyeti ilgililerin muvafakati aranmaksızın Başkanlık talebiyle <strong>resen terkin</strong> edilerek payları oranında malikler adına tescil edilir; takyidatlar hisseler üzerinde devam eder ve tevhit/ifraz/kat irtifakına engel olmaz.<br>
      • Yapılar yıktırılmadan önce de tevhit, ifraz, terk, yeniden bina yaptırılması ve kat karşılığı/hasılat paylaşımı kararları <strong>sahip oldukları hisseleri oranında paydaşların salt çoğunluğu (&gt;%50)</strong> ile alınır.<br>
      • Katılmayanlara karar ve teklif noterle veya muhtarlıkta <strong>15 gün ilanla</strong> bildirilir ve kabul için <strong>15 gün</strong> süre verilir. Kabul edilmezse paylar rayiç değerden az olmamak üzere önce anlaşan paydaşlara açık artırmayla satılır; alınmazsa <strong>riskli alan ve rezerv alanlarda Başkanlık/İdare/TOKİ</strong> satın alır, <strong>riskli yapılarda ise anlaşmaya uymayı kabul eden 3. şahıslara</strong> satılıncaya kadar tekrarlanır. (Açık artırma öncesi katılmayan malik payını 3. kişiye satarsa, alıcının <strong>elektronik tebligat adresini</strong> tapuya bildirmesi zorunludur).<br>
      • Satılan pay üzerindeki ipotek, haciz ve intifa hakları <strong>satış bedeli üzerinde</strong> devam eder. Satış yargı kararıyla (eksik bedel hariç) iptal edilirse pay eski malike resen tescil edilir + alıcı lehine <strong>kanuni ipotek</strong> konur; eksik bedel nedeniyle iptalde ise satış bozulmaz, bedel farkı bildirimden itibaren en geç <strong>15 gün içinde</strong> alıcı malikçe eski malike ödenir.</p>
      <p><strong>MADDE 6/2 (Acele Kamulaştırma ve 1/5 İlk Taksit):</strong> Üzerindeki bina yıkılmış olan arsanın maliklerine yapılan tebligatı takip eden <strong>30 gün içinde</strong> salt çoğunlukla anlaşma sağlanamazsa Başkanlık, TOKİ veya İdarece <strong>acele kamulaştırma</strong> yoluna gidilebilir; ilk taksit ödemesi <strong>beşte bir (1/5)</strong> oranında yapılır.</p>`
    },
    'kanun-m6-3-10': {
      title: '6306 Sayılı Kanun MADDE 6 (3–10. Fıkralar) – Konut Sertifikası, 2886 İstisnası, Plan İlanı (15+5 Gün), İYUK Dava ve 6 Ay Haciz Kalkanı',
      ref: '6306 Sayılı Kanun • Madde 6/3–10 (7181 ve 7471 s.K. Değişik)',
      body: `<p><strong>MADDE 6/3–5 (1 Yıllık Kiracı, Dar Gelirli Oturma Hakkı ve İhale İstisnası):</strong> En az <strong>1 yıldır</strong> kiracı veya sınırlı ayni hak sahibi olarak ikamet eden/işyeri bulunanlara konut sertifikası veya borçlandırmayla konut/işyeri verilebilir. 775 s.K. dar gelirlilere Başkanlıkla hisseli konutta kendisi ve eşine TMK <strong>oturma hakkı</strong> tanınır. Hak sahiplerine verilecekler dışındaki Başkanlık taşınmazlarının satışı/kiralanması <strong>2886 sayılı Devlet İhale Kanunundan istisnadır</strong>; küçük sanayi sitesi kooperatiflerine ve belediyelere rayiç bedelin <strong>%50'sinden az olmamak</strong> kaydıyla doğrudan satılabilir. Başkanlığın ön alım hakkı paydaş olup olmadığına bakılmaksızın 3. kişilere satışta kullanılabilir.</p>
      <p><strong>MADDE 6/6 (Plan İlanı 15 Gün + İtiraz İnceleme 5 Gün):</strong> Onaylanan imar ve parselasyon planları ÇŞİDB İl Müdürlüğünde <strong>15 gün</strong> ilan edilir; ilan süresinde yapılan itirazları Bakanlık <strong>5 gün içinde</strong> değerlendirir.</p>
      <p><strong>MADDE 6/9 (İYUK 30 Gün Dava ve AYM YD Kararı):</strong> Kanun uyarınca tesis edilen idari işlemlere karşı tebliğden itibaren <strong>30 gün içinde</strong> 2577 sayılı İYUK uyarınca dava açılabilir <em>("yürütmenin durdurulmasına karar verilemez" cümlesi AYM'nin 2014 kararıyla iptal edildiğinden mahkemeden yürütmenin durdurulması talep edilebilir)</em>.</p>
      <p><strong>MADDE 6/10 (Müteahhit Borçlarına Karşı 6 Aylık Haciz Kalkanı):</strong> Müteahhide devredilen taşınmazlarda malikler adına kat irtifakı kuruluncaya kadar (o yapım işine ait malzeme ve işçilik alacakları hariç) müteahhidin 3. kişilere borçlarından dolayı haciz ve tedbir uygulanamaz; ancak işe başlanmasından itibaren <strong>6 ay içinde kat irtifakı kurulmazsa</strong> haciz ve tedbir uygulanır.</p>`
    },
    'kanun-m6-13-16': {
      title: '6306 Sayılı Kanun MADDE 6 (13–16. Fıkralar) – %10 Altı Satış, İdari Fesih (30 Gün İhtar), Danışmanlık Kuruluşları ve İzale-i Şuyu',
      ref: '6306 Sayılı Kanun • Madde 6/13–16 (7181 ve 7471 s.K. Ek)',
      body: `<p><strong>MADDE 6/13 (%10 Altı Kademeli Satış):</strong> Müteahhit payına düşen bağımsız birimlerin satışı, İdarenin belirlediği inşaat tamamlanma oranının <strong>%10 altındaki oranda</strong> İdare izniyle yapılır. Tamamlanma oranında veya üstünde satış için <strong>bütün maliklerin (%100) muvafakati</strong> gerekir.</p>
      <p><strong>MADDE 6/14 (İdari Fesih):</strong> Müteahhitten kaynaklanan sebeplerle <strong>1 yıl içinde</strong> işe başlanmaması veya işin durdurulup <strong>en az 6 aydır</strong> yeterli ekip/ekipmanla devam edilmemesi halinde maliklerin <strong>salt çoğunluğu (&gt;%50)</strong> ile Başkanlığa başvurulur. Tespit halinde müteahhide <strong>30 gün</strong> ihtar verilir; başlamazsa sözleşmeler <strong>resen feshedilmiş sayılır</strong>. Feshe kadar müteahhidin ödediği kira yardımları hak sahiplerinden geri talep edilemez.</p>
      <p><strong>MADDE 6/15 (Lisanslı Danışmanlık Kuruluşlarında 6 Meslek):</strong> İnşaat mühendisi, harita mühendisi, mimar, şehir plancısı, değerleme uzmanı ve hukukçu istihdamı mecburidir.</p>
      <p><strong>MADDE 6/16 (Ortaklığın Giderilmesi Davası):</strong> Yıkım sonrası arsa haline gelen taşınmazda TMK'ya göre ortaklığın giderilmesi (izale-i şuyu) davası açılabilir; ancak dava açılmış olması 6306 kapsamında <strong>salt çoğunlukla (&gt;%50) karar alınmasına ve işlem yapılmasına engel teşkil etmez.</strong></p>`
    },
    'kanun-m6a': {
      title: '6306 Sayılı Kanun MADDE 6/A – Yıkılacak Derecede Riskli / Ağır Hasarlı Alanlarda Resen Uygulama (2+2+3 Gün ve Hazine Tescili)',
      ref: '6306 Sayılı Kanun • Madde 6/A (7181, 7410 ve 7471 s.K. Değişik)',
      body: `<p><strong>MADDE 6/A (1–3) (Acil Resen Uygulama ve 2+2+3 Gün Takvimi):</strong> Yıkılacak derecede riskli yapıların veya kendiliğinden çöken, zemin kayması, heyelan, su baskını, yangın, patlama gibi sebeplerle ağır hasar gören/risk taşıyan yapıların bulunduğu alanlarda malik muvafakati aranmaksızın Başkanlıkça resen uygulama yapılabilir. Riskli yapı listesi kapıya asılır ve muhtarlıkta <strong>2 gün süre ile ilan edilir</strong>; tespite karşı <strong>2 gün içinde itiraz</strong> edilebilir ve itirazlar <strong>3 gün içerisinde</strong> teknik heyetçe karara bağlanır. Hak sahiplerine taşınma yardımı (Yön. m.16/5 uyarınca 3 aylık defaten) yapılabilir.</p>
      <p><strong>MADDE 6/A (5–7) (Hazine Adına Tescil ve Projesiz İhale):</strong> Alandaki taşınmazlar Başkanlığın talebiyle <strong>Hazine adına tescil olunur</strong>; inşaat ruhsatı, kat irtifakı ve kat mülkiyeti hak sahiplerine devir yapılıncaya kadar <strong>Hazine adına</strong> kurulur. Bu madde kapsamında <strong>uygulama projesi aranmaksızın ihaleye çıkılabilir</strong>. Önceki müteahhit sözleşmeleri resen feshedilmiş sayılır; borçlanma bedelinin tamamı ödenmeden tapuda ferağ verilmez.</p>`
    },
    'kanun-m7-gelir': {
      title: '6306 Sayılı Kanun MADDE 7 (1–8. Fıkralar) – Dönüşüm Projeleri Özel Hesabı Gelir Oranları ve Belediye Bütçe Payları',
      ref: '6306 Sayılı Kanun • Madde 7/1–8 (7471 s.K. Değişik)',
      body: `<p><strong>MADDE 7/1 &amp; 7/5 (Özel Hesap ve Bütçe Gelir Kaynakları):</strong><br>
      • 2872 s. Çevre Kanunu çevre katkı payı ve idari para cezalarının <strong>%50'si</strong>,<br>
      • 6831 s. Orman Kanunu 2/B satış gelirlerinin <strong>%90'ını geçmemek üzere</strong> Cumhurbaşkanınca belirlenen oranı,<br>
      • İller Bankası A.Ş.'nin (Hazine ve faiz gelirleri dışındaki) faaliyet kârının <strong>%50'si</strong> <em>(takip eden yılın Mayıs ayı sonuna kadar aktarılır)</em>,<br>
      • Tapu ve Kadastro Genel Müdürlüğü (TKGM) Döner Sermaye İşletmesi gelirinin <strong>%10'u</strong>,<br>
      • Bakanlık Döner Sermaye İşletmesi gelirinin <strong>%30'unu aşmamak üzere</strong> Bakanlıkça belirlenecek miktarı Özel Hesaba kaydedilir. Özel hesap kullanımları yılı yatırım programı ile ilişkilendirilmez.</p>
      <p><strong>MADDE 7/8 (Belediyelerin Ayırmak Zorunda Olduğu Paylar):</strong> Bu Kanun kapsamında uygulamada bulunacak belediyeler; <strong>yatırıma ilişkin yıllık bütçelerinin %5'i</strong> ile 2464 sayılı Belediye Gelirleri Kanunu m.80 uyarınca tahsil edilen <strong>harç gelirlerinin %50'sini</strong> kentsel dönüşüm uygulamalarına ayırmak zorundadır.</p>`
    },
    'kanun-m7-muafiyet': {
      title: '6306 Sayılı Kanun MADDE 7 (9–13. Fıkralar) – Vergi, Harç, Damga Vergisi İstisnaları, GYO Kapsamı, 1,5 Kat Sınırı ve Haciz Yasağı',
      ref: '6306 Sayılı Kanun • Madde 7/9–13 (7153, 7181 ve 7410 s.K. Değişik)',
      body: `<p><strong>MADDE 7/9 (Tam Vergi ve Harç İstisnası Kapsamı):</strong> Bakanlık, Başkanlık, TOKİ, İller Bankası, İdare, işi yüklenen müteahhit, malik ve <strong>en az 1 yıldır kiracı veya sınırlı ayni hak sahibi</strong> olanların taraf olduğu dönüşüm öncesi ve sonrası ilk satış, devir, tescil ve ipotek işlemleri (<strong>GYO'lar</strong> ve kamu/belediyelerin sermayesinin yarısından fazlasına sahip olduğu şirketlerin ilk satışları dahil); <strong>noter harcı, tapu harcı, belediye harç/ücretleri, veraset ve intikal vergisi, döner sermaye ücreti, damga vergisi ve kredi BSMV'den</strong> istisnadır.</p>
      <p><strong>MADDE 7/10 (1,5 Kat Belediye Harç Muafiyeti):</strong> Gerçek kişiler ve özel hukuk tüzel kişilerince yapılan uygulamalarda, <strong>fonksiyon değişikliğine bakılmaksızın mevcut inşaat alanının 1,5 katına kadar</strong> olan yeni inşaat alanı için belediyelerce harç ve ücret alınmaz.</p>
      <p><strong>MADDE 7/11 (Kamu Yararı ve Haczedilemezlik):</strong> Bu Kanundaki işlere tahsis edilen taşınır/taşınmazlar, hak ve alacaklar ile <strong>Kanun kapsamında alınacak teminatlar</strong> kamu yararı amacına tahsis edilmiş sayılır; bunlar hakkında hiçbir suretle <strong>haciz ve tedbir uygulanamaz.</strong></p>`
    },
    'kanun-m8-9': {
      title: '6306 Sayılı Kanun MADDE 8 ve MADDE 9 – TCK Suç Duyurusu, Sözleşmeli Personel, Huzur Hakkı (4.000 Gösterge), TV Yayını ve Sit Görüşü',
      ref: '6306 Sayılı Kanun • Madde 8 ve Madde 9 (7153 ve 7471 s.K. Değişik)',
      body: `<p><strong>MADDE 8/2–6 (Protokol İhale İstisnası, TCK Suç Duyurusu ve Teminat):</strong> Ortak hizmet protokolleri 2886 ve 4734 sayılı ihale kanunlarına tabi değildir. Tespit, tahliye, yıkım ve değerleme işlemlerini engelleyenler hakkında <strong>5237 sayılı Türk Ceza Kanunu</strong> uyarınca Cumhuriyet başsavcılığına suç duyurusunda bulunulur (m.8/3). Yapı ruhsatı öncesinde müteahhidin <strong>bina tamamlama sigortası</strong> yaptırması veya Başkanlıkça belirlenen diğer teminatı (%6 teminat) sağlaması zorunludur (m.8/6).</p>
      <p><strong>MADDE 8/8–9 (Huzur Hakkı ve Zorunlu 90 Dk Yayın):</strong> Teknik heyetlerdeki üniversite üyelerine fiilen görev yaptıkları her gün için <strong>(4.000) gösterge × memur aylık katsayısı</strong> huzur hakkı ödenir (bir ayda <strong>5 günü aşan</strong> günler için ödenmez). TRT ve özel TV/radyolar ayda <strong>en az 90 dakika</strong> (asgari 30 dakikası 17:00–22:00 arasında olmak üzere 08:00–22:00 saatleri arasında) eğitici yayın yapmak zorundadır; RTÜK denetler.</p>
      <p><strong>MADDE 9 (7269 İlişkisi ve Sit Alanları):</strong> 7269 sayılı Kanunun uygulanıyor olması 6306'nın uygulanmasına engel değildir. <strong>2863 ve 5366 sayılı Kanun</strong> kapsamındaki sit/yenileme alanlarında <strong>Kültür ve Turizm Bakanlığının görüşü</strong> alınır (Yön. m.18/5 uyarınca 30 gün içinde bildirir).</p>`
    },
    'kanun-ek1-5': {
      title: '6306 Sayılı Kanun EK MADDE 1 – EK MADDE 5 (%65 Aykırılık, Dava Sınırı, 30 Günde Avan Proje Ruhsatı ve 31/12/2027 Özel Hesap Kapanışı)',
      ref: '6306 Sayılı Kanun • Ek Madde 1, 2, 3, 4 ve 5 (6704, 7471, 7534 ve 7566 s.K. Değişik)',
      body: `<p><strong>EK MADDE 1 (%65 Riskli Alan ve Dava Yasağı):</strong> Kamu düzeni/güvenliğinin kesintiye uğradığı hasarlı/yetersiz alanlar ile üzerindeki toplam yapı sayısının <strong>en az %65'i imar mevzuatına aykırı</strong> olan alanlar Cumhurbaşkanınca riskli alan kararlaştırılabilir. Riskli alan kararına karşı Resmî Gazete'de yayımı tarihinden itibaren dava açılabilir; <strong>uygulama işlemleri üzerine riskli alan kararına karşı dava açılamaz!</strong></p>
      <p><strong>EK MADDE 2 (Başkanlık Yapılarında 30 Günde Avan Projeyle Ruhsat):</strong> Fennî mesuliyeti Başkanlıkça üstlenilen yapılara müracaattan itibaren <strong>30 gün içinde avan projeye göre yapı ruhsatı</strong> ve tamamlanmasının akabinde <strong>30 gün içinde yapı kullanma izni</strong> verilir.</p>
      <p><strong>EK MADDE 4 (Özel Hesabın 31/12/2027 Kapanışı - 7566 s.K.):</strong> Dönüşüm projeleri özel hesabı <strong>31/12/2027 tarihi itibarıyla</strong> kapatılır ve hak/yükümlülükleri Başkanlık bütçesine devredilir.</p>
      <p><strong>EK MADDE 5 (5393 m.73 ve 5366 Hazırlık Yetkisi - 7534 s.K.):</strong> Belediye Kanunu m.73 kentsel dönüşüm ve gelişim alanı ile 5366 s.K. yenileme alanı ilanına ilişkin hazırlık işlemlerini Kentsel Dönüşüm Başkanlığı yürütür.</p>`
    },
    'kanun-gecici1-5': {
      title: '6306 Sayılı Kanun GEÇİCİ MADDE 1 – GEÇİCİ MADDE 5 (2 Yılda Başlanmayan Tahsis İptali ve %25 Kamu Bankası İç Borçlanma Yetkisi)',
      ref: '6306 Sayılı Kanun • Geçici Madde 1, 2, 3, 4 ve 5 (04/12/2025 - 7566 s.K. Ek)',
      body: `<p><strong>GEÇİCİ MADDE 1 (2 Yılda Uygulama Başlatılmayan Tahsislerin İptali):</strong> 775, 5366, 5393 ve 4706 sayılı kanunlar kapsamında TOKİ, İdare ve kamu idarelerine tahsis/devredilmiş olup da <strong>2 yıl içinde</strong> dönüşüm uygulaması başlatılmayan taşınmazların tahsis ve devirleri resen kaldırılarak Hazine adına tescil ve talep üzerine Başkanlığa devredilir.</p>
      <p><strong>GEÇİCİ MADDE 5 (31/12/2027'ye Kadar %25 İç Borçlanma Yetkisi - 7566 s.K.):</strong> Başkanlık, <strong>31/12/2027 tarihine kadar</strong> kaynak temin etmek maksadıyla taksitli toplam alacak miktarı esas alınarak kamu bankalarından iç borçlanma yapabilir; anapara, faiz ve giderler toplamı muhasebedeki taksitli toplam alacak miktarının <strong>%25'ini aşamaz.</strong></p>`
    }
  };

  function register6306LawCardsIntoSystem() {
    if (typeof LAW_DB !== 'undefined') {
      Object.assign(LAW_DB, KANUN_6306_LAW_CARDS);
    }
  }
  register6306LawCardsIntoSystem();

  // 2. SORU BANKASI KAYIT HAVUZU (ADIM 2 VE ADIM 3 BU API ÜZERİNDEN OTOMATİK EKLENİR)
  const BANK_REGISTRY = {
    cikmis40: {
      id: 'cikmis40',
      badge: '🏛️ ÇIKMIŞ SORULAR • 40 SORU',
      shortTitle: '🏛️ 1. Çıkmış Sınav Soruları (40)',
      fullTitle: '1. Tablet: Kurum, Lisanslama (SPL/KDB), Görevde Yükselme ve Sertifika Çıkmış Sınav Soruları (40 Soru • 100 Puan)',
      desc: 'ÇŞİDB/TKGM Görevde Yükselme, SPL 1019 Gayrimenkul Mevzuatı, AÖF Emlak Yönetimi ve Kentsel Dönüşüm Uzmanlığı sınavlarında sorulmuş sorular (2026 güncel mevzuat uyarlama notlarıyla).',
      questions: []
    },
    kanun1: {
      id: 'kanun1',
      badge: '📕 6306 KANUN BÖLÜM 1 • 40 SORU',
      shortTitle: '📕 2. 6306 Kanun Bölüm 1 (40)',
      fullTitle: '2. Tablet: 6306 Sayılı Kanun Madde 1 – Madde 6/10 Derinlemesine Soru Bankası (40 Soru • 100 Puan)',
      desc: 'Tanımlar, tespit, kapı açtırma, %30 rezerv alan devri, lisanslı kuruluş idari para cezaları ve yasaklılık süreleri, 2+1 yıl imar durdurma, 90 gün yıkım, satış iptali kanuni ipotek ve acele kamulaştırma.',
      questions: []
    },
    kanun2: {
      id: 'kanun2',
      badge: '📕 6306 KANUN BÖLÜM 2 • 40 SORU',
      shortTitle: '📕 3. 6306 Kanun Bölüm 2 (40)',
      fullTitle: '3. Tablet: 6306 Sayılı Kanun Madde 6/11 – 25, Madde 6/A, Ek ve Geçici Maddeler Soru Bankası (40 Soru • 100 Puan)',
      desc: '%10 altı satış, idari fesih, 6 meslek şartı, izale-i şuyu, Madde 6/A (2+2+3 gün resen uygulama), Özel Hesap gelir oranları, belediye payları, 4.000 gösterge huzur hakkı, 31/12/2027 kapanış ve %25 iç borçlanma.',
      questions: []
    },
    karma40: {
      id: 'karma40',
      badge: '⚡ 6306 KARMA DENEME • 40 SORU',
      shortTitle: '⚡ 4. 6306 Karma Sınav (40)',
      fullTitle: '4. Tablet: 6306 Kanun & Çıkmış Sorular Havuzundan Rastgele Seçilen Karma Uzmanlık Denemesi (40 Soru • 100 Puan)',
      desc: 'Her yeniden başlatıldığında 6306 Özel Soru Bankasındaki tüm aktif sorulardan rastgele 40 soru çeker ve şıkların yerini karıştırır.',
      questions: []
    }
  };

  window.KD_6306_BANK_REGISTRY = BANK_REGISTRY;

  window.register6306TabletQuestions = function(tabId, rawRows) {
    if (!BANK_REGISTRY[tabId] || !Array.isArray(rawRows)) return;
    BANK_REGISTRY[tabId].questions = rawRows.map((r, i) => ({
      uid: `${tabId}_${i + 1}`,
      topic: r[0],
      q: r[1],
      opts: r[2],
      ans: r[3],
      exp: r[4],
      refKey: r[5] || 'kanun-m1-2'
    }));
    updateTotal6306CountBadge();
    if (document.getElementById('kdExam6306BankMount')) {
      render6306BankCenter();
    }
  };

  function buildRandom40From6306Pool() {
    const pool = [
      ...BANK_REGISTRY.cikmis40.questions,
      ...BANK_REGISTRY.kanun1.questions,
      ...BANK_REGISTRY.kanun2.questions
    ];
    if (pool.length === 0) return [];
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(40, copy.length)).map((item, idx) => {
      const tagged = item.opts.map((txt, oIdx) => ({ txt, ok: oIdx === item.ans }));
      for (let i = tagged.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
      }
      return {
        ...item,
        uid: `karma40_${idx + 1}`,
        opts: tagged.map(x => x.txt),
        ans: tagged.findIndex(x => x.ok)
      };
    });
  }

  function updateTotal6306CountBadge() {
    const pill = document.getElementById('kd6306TotalCountPill');
    if (!pill) return;
    const loadedCount = BANK_REGISTRY.cikmis40.questions.length + BANK_REGISTRY.kanun1.questions.length + BANK_REGISTRY.kanun2.questions.length;
    pill.textContent = `${loadedCount} Özgün Soru • 4 Tablet`;
  }

  // 3. TABLET 1: 40 ÇIKMIŞ SINAV SORUSU (KURUM, SPL 1019, TKGM, AÖF VE UZMANLIK SERTİFİKA SINAVLARI)
  const RAW_CIKMIS_40 = [
    ['Çıkmış Sorular • Amaç & Tanımlar', '6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun’un 1. maddesine göre Kanun; sağlıklı ve güvenli yaşama çevrelerini teşkil etmek üzere aşağıdaki işlem üçlüsünden hangisine dair usul ve esasları belirler?', ['Kamulaştırma, parselasyon ve tescil', 'İyileştirme, tasfiye ve yenileme', 'Koruma, onarım ve güçlendirme', 'İmar affı, ruhsatlandırma ve iskân'], 1, '📌 Çıkmış Soru Notu (Görevde Yükselme & SPL): Kanun m.1/1 uyarınca 6306 sayılı Kanunun amacı; sağlıklı ve güvenli yaşama çevrelerini teşkil etmek üzere "iyileştirme, tasfiye ve yenilemelere" dair usul ve esasları belirlemektir.', 'kanun-m1-2'],
    ['Çıkmış Sorular • Amaç & Tanımlar', '6306 sayılı Kanun’un 2. maddesine göre büyükşehir belediyesi sınırları içindeki bir "ilçe belediyesinin" bu Kanun uygulamasında "İdare" sayılabilmesi hangi şarta bağlıdır?', ['Büyükşehir belediye meclisinin oybirliğiyle karar almasına', 'İl valisinin yazılı onayı ve mülki amir kararına', 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı tarafından yetkilendirilmesine', 'Nüfusunun 250.000’in üzerinde olmasına'], 2, '📌 Çıkmış Soru Notu (ÇŞİDB/TKGM Sınavı): Kanun m.2/1-b uyarınca büyükşehirlerde asıl İdare büyükşehir belediyesidir; büyükşehir sınırları içindeki ilçe belediyeleri ancak "Bakanlık tarafından yetkilendirilmesi hâlinde" İdare sıfatını kazanır.', 'kanun-m1-2'],
    ['Çıkmış Sorular • Amaç & Tanımlar', '6306 sayılı Kanun’a göre "Riskli Alan" ve "Rezerv Yapı Alanı" belirlemeye yetkili makamlar aşağıdakilerin hangisinde sırasıyla doğru verilmiştir?', ['Cumhurbaşkanı – Çevre, Şehircilik ve İklim Değişikliği Bakanlığı', 'Bakanlar Kurulu – Kentsel Dönüşüm Başkanlığı', 'Bakanlık – Büyükşehir Belediye Meclisi', 'Cumhurbaşkanı – TOKİ Başkanlığı'], 0, '📌 Çıkmış Soru & Güncelleme Notu (SPL 1019 & AÖF): 2018 öncesi çıkmış sorularda Riskli Alan için "Bakanlar Kurulu" şıkkı yer alırken KHK/700 sonrası yürürlükteki Kanun m.2/1-c ve ç uyarınca Riskli Alan "Cumhurbaşkanınca", Rezerv Yapı Alanı ise "Bakanlıkça" belirlenir.', 'kanun-m1-2'],
    ['Çıkmış Sorular • Amaç & Tanımlar', '7/11/2023 tarihli ve 7471 sayılı Kanun değişikliğiyle 6306 sayılı Kanun’un 2. maddesine eklenen ve uygulama yetkilerinin büyük bölümünü üstlenen "Başkanlık" aşağıdakilerden hangisidir?', ['Afet ve Acil Durum Yönetimi Başkanlığı (AFAD)', 'Toplu Konut İdaresi Başkanlığı (TOKİ)', 'Kentsel Dönüşüm Başkanlığı', 'Tapu ve Kadastro Genel Müdürlüğü Başkanlığı'], 2, '📌 Çıkmış Soru Notu (Uzmanlık Sertifika Sınavı): 7471 sayılı Kanun m.6 ile 6306 s.K. m.2/1-f bendine eklenen "Başkanlık", Kentsel Dönüşüm Başkanlığını ifade eder.', 'kanun-m1-2'],
    ['Çıkmış Sorular • Amaç & Tanımlar', '6306 sayılı Kanun’a göre "Riskli Yapı" tanımı bakımından aşağıdakilerden hangisi doğrudur?', ['Yalnızca Cumhurbaşkanınca ilan edilen riskli alan sınırları içindeki binalardır.', 'Riskli alan içinde veya dışında olup ekonomik ömrünü tamamlamış ya da yıkılma/ağır hasar görme riski ilmî ve teknik verilere dayanılarak tespit edilen yapıdır.', 'Yalnızca yapı ruhsatı ve yapı kullanma izni bulunan 30 yaş üstü betonarme yapılardır.', 'Belediye encümenince imar para cezası kesilmiş tüm yapılardır.'], 1, '📌 Çıkmış Soru Notu (AÖF & SPL): Kanun m.2/1-d uyarınca riskli yapı, riskli alan içinde veya dışında bulunabilir; ekonomik ömrünü tamamlamış ya da yıkılma/ağır hasar görme riski ilmî ve teknik verilere dayanılarak tespit edilen yapıdır.', 'kanun-m1-2'],
    ['Çıkmış Sorular • Tespit & İtiraz', '6306 sayılı Kanun m.3/1 uyarınca riskli yapıların tespiti öncelikle kim tarafından ve masrafı kime ait olmak üzere yaptırılır?', ['Masrafı belediyeye ait olmak üzere mahalle muhtarı tarafından', 'Masrafı kendilerine ait olmak üzere öncelikle yapı malikleri veya kanuni temsilcileri tarafından', 'Masrafı DASK tarafından karşılanmak üzere sigorta acentesi tarafından', 'Masrafı kiracılara ait olmak üzere apartman yöneticisi tarafından'], 1, '📌 Çıkmış Soru Notu (TKGM/ÇŞİDB): Kanun m.3/1 uyarınca riskli yapı tespiti, masrafları kendilerine ait olmak üzere öncelikle yapı malikleri veya kanuni temsilcileri tarafından lisanslı kurum/kuruluşlara yaptırılır.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Tespit & İtiraz', 'Riskli yapı tespitinin veya tahliyesinin maliklerce/kullanıcılarca kapıların kilitlenmesi suretiyle engellenmesi durumunda, kapalı kapıları kolluk kuvvetiyle açtırmaya yönelik yazılı izni hangi makam verir?', ['Sulh Ceza Hâkimi', 'Belediye Başkanı', 'Mülki İdare Amiri (Vali / Kaymakam)', 'Cumhuriyet Savcısı'], 2, '📌 Çıkmış Soru Notu (Görevde Yükselme & Sertifika): Kanun m.3/1 ve m.5/4 uyarınca engelleme halinde Başkanlık/İdare talebi üzerine mahkeme kararı aranmaksızın "mülki idare amiri" yazılı izni ve kolluk kuvveti marifetiyle kapalı kapılar açtırılır.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Tespit & İtiraz', '6306 sayılı Kanun m.3/1’e göre riskli yapı tespitine karşı itirazları inceleyen 7 kişilik Teknik Heyetin üye dağılımı nasıldır?', ['Üniversitelerden 4 öğretim üyesi + Bakanlık/Başkanlıkta görevli 3 kişi', 'Belediyeden 4 mühendis + Tapu Müdürlüğünden 3 uzman', 'Üniversitelerden 3 öğretim üyesi + TMMOB odalarından 4 temsilci', 'AFAD’dan 5 uzman + Valilikten 2 temsilci'], 0, '📌 Çıkmış Soru Notu (SPL & KDB Lisanslama): Kanun m.3/1 ve Yön. m.9/4 uyarınca teknik heyet; üniversitelerden görevlendirilecek 4 öğretim üyesi ve Bakanlık/Başkanlık teşkilatından 3 üye (2 inşaat + 1 jeoloji/jeofizik mühendisi) olmak üzere toplam 7 kişiden oluşur.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Tespit & İtiraz', 'Riskli olarak tespit edilen yapılar, Başkanlık veya İdare tarafından en geç kaç iş günü içinde tapu kütüğünün hangi bölümünde belirtilmek üzere ilgili tapu müdürlüğüne bildirilir?', ['5 iş günü içinde – Şerhler hanesinde', '10 iş günü içinde – Beyanlar hanesinde', '15 iş günü içinde – Rehinler hanesinde', '30 gün içinde – İrtifak hakları sütununda'], 1, '📌 Çıkmış Soru Notu (TKGM Görevde Yükselme Klasik Sorusu): Kanun m.3/2 uyarınca riskli yapılar tespit/inceleme tarihinden itibaren en geç 10 iş günü içinde tapu kütüğünün "beyanlar hanesinde" belirtilmek üzere tapu müdürlüğüne bildirilir.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Tespit & İtiraz', '7471 sayılı Kanun değişikliği sonrasında riskli yapı tespit işlemine ilişkin tebligat hak sahiplerine hangi usulle yapılır ve ne zaman tebliğ edilmiş sayılır?', ['Yalnızca noter aracılığıyla gönderilir; postaya verildiği gün tebliğ sayılır.', 'Tutanak yapıya asılır, e-Devlet’ten bildirilir ve muhtarlıkta 15 gün ilan edilir; muhtarlık ilanının son günü tebliğ edilmiş sayılır.', 'Ulusal gazetede bir kez ilan edilir; yayım günü tebliğ sayılır.', 'Tapu müdürlüğü panosunda 7 gün asılır; ilk gün tebliğ sayılır.'], 1, '📌 Çıkmış Soru & Güncelleme Notu: 2023 öncesi sorularda tapudaki adrese tebligat esas iken, 7471 s.K. ile değişen m.3/2 uyarınca Ek-6 tutanağı yapıya asılır, e-Devlet\'ten bildirilir ve muhtarlıkta 15 gün ilan edilir; ilanın son günü tebliğ sayılır.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Tespit & İtiraz', 'Gerçek veya özel hukuk tüzel kişilerinin mülkiyetlerindeki taşınmazların "rezerv yapı alanı" olarak belirlenmesini talep edebilmeleri için yapılaşmaya esas arsa metrekaresinin yüzde kaçının mülkiyetini (veya değerini) Başkanlığa devretmeye muvafakat etmeleri gerekir?', ['%10', '%20', '%30', '%45'], 2, '📌 Çıkmış Soru Notu (2024–2026 Uzmanlık Sınavı): 7471 s.K. ile yeniden düzenlenen Kanun m.3/7 ve Yön. m.4/3 uyarınca yapılaşmaya esas arsa m²\'sinin %30\'unun mülkiyetinin devrine veya aynı miktarın değerinin özel hesaba gelir kaydedilmesine muvafakat şarttır.', 'kanun-m3-1-7'],
    ['Çıkmış Sorular • Kısıtlama & Yıkım', '6306 sayılı Kanun m.4/1 uyarınca Başkanlık, TOKİ veya İdare; riskli alanlarda ve rezerv yapı alanlarında her türlü imar ve yapılaşma işlemlerini geçici olarak en fazla ne kadar süreyle durdurabilir?', ['1 yıl + 1 yıl uzatma (Toplam 2 yıl)', '2 yıl + gerekirse 1 yıl uzatma (Toplam 3 yıl)', '3 yıl + 2 yıl uzatma (Toplam 5 yıl)', '6 ay + 6 ay uzatma (Toplam 1 yıl)'], 1, '📌 Çıkmış Soru Notu (SPL & Görevde Yükselme): Kanun m.4/1 uyarınca riskli alan ve rezerv yapı alanlarında imar ve yapılaşma işlemleri 2 yıl süreyle geçici olarak durdurulabilir; uygulamanın gerektirmesi halinde 1 yıl daha uzatılabilir.', 'kanun-m4-5'],
    ['Çıkmış Sorular • Kısıtlama & Yıkım', '7471 sayılı Kanun değişikliği sonrası yürürlükteki 6306 sayılı Kanun m.5/3’e göre, kesinleşen riskli yapıların yıktırılması için maliklere verilecek süre ne kadardır?', ['İlk seferde en az 60 gün, ardından 30 gün ek süre', 'Tek seferde 90 günden fazla olmamak üzere (en çok 90 gün)', 'En az 120 gün', 'Kesinleşmeden itibaren sabit 180 gün'], 1, '📌 Çıkmış Soru & Güncelleme Notu: Eski sınav sorularında "60 günden az olmamak üzere süre + 30 gün ek süre" yer alırdı. 7471 s.K. m.9 ile değişen Kanun m.5/3 ve Yön. m.8/3-a uyarınca artık ek süre kaldırılmış olup tek seferde "90 günden fazla olmamak üzere" süre verilir!', 'kanun-m4-5'],
    ['Çıkmış Sorular • Kısıtlama & Yıkım', '6306 sayılı Kanun m.5/1’e göre anlaşma ile tahliye edilen yapılarda aşağıdakilerden hangilerine geçici konut/işyeri tahsisi veya kira yardımı yapılabilir?', ['Yalnızca tapuda tam mülkiyet sahibi olanlara', 'Maliklere, kiracılara ve yapıda ikamet etmek şartıyla sınırlı ayni hak sahiplerine', 'Yalnızca yapıda en az 5 yıldır oturan maliklere', 'Yalnızca ticari işyeri işleten kiracılara'], 1, '📌 Çıkmış Soru Notu (SPL & AÖF): Kanun m.5/1 uyarınca anlaşma ile tahliye edilen yapıların maliklerine, kiracılarına ve yapıda ikamet etmek şartıyla sınırlı ayni hak sahiplerine geçici konut/işyeri tahsisi ya da kira ve yapım yardımı yapılabilir.', 'kanun-m4-5'],
    ['Çıkmış Sorular • Kısıtlama & Yıkım', 'Süresinde maliklerce yıktırılmadığı için Başkanlık veya İdare tarafından yapılan/yaptırılan tespit, tahliye ve yıktırma masrafları maliklerden hangi usulle tahsil edilir?', ['Hisseleri oranında 6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanuna göre', 'Eşit paylarla İcra ve İflas Kanunu ilamsız takip yoluyla', ' %20 fazlasıyla Belediye Gelirleri Kanununa göre yalnız zemin kat maliklerinden', 'Masraflar geri alınmaksızın tamamen Hazinece karşılanır'], 0, '📌 Çıkmış Soru Notu (Görevde Yükselme): Kanun m.5/4 uyarınca idarece yapılan tespit, tahliye ve yıkım masrafları hisseleri oranında maliklerden 6183 sayılı Kanuna göre tahsil edilir (%20 fazlası 3194 s. İmar K. m.39\'dadır; karıştırılmamalıdır!).', 'kanun-m4-5'],
    ['Çıkmış Sorular • Uygulama & Çoğunluk', 'Üzerindeki riskli bina yıkılarak arsa haline gelen taşınmazın tapu sicilindeki kat irtifakı/kat mülkiyeti ve mevcut ipotek/haciz şerhleri hakkında Kanun m.6/1’e göre hangisi uygulanır?', ['Tüm maliklerin oybirliği olmadan kat mülkiyeti terkin edilemez.', 'Kat irtifakı/mülkiyeti muvafakat aranmaksızın resen terkin edilerek payları oranında malikler adına tescil edilir; şerhler hisseler üzerinde devam eder.', 'Bina yıkılınca mevcut ipotek ve hacizlerin tamamı borç ödenmeden silinir.', 'Taşınmaz doğrudan Hazine adına tescil edilir.'], 1, '📌 Çıkmış Soru Notu (TKGM Görevde Yükselme): Kanun m.6/1 uyarınca kat irtifakı/mülkiyeti ilgililerin muvafakati aranmaksızın Başkanlığın talebiyle resen terkin edilerek malikler adına payları oranında tescil edilir; ayni/şahsi haklar ve şerhler hisseler üzerinde devam eder.', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Uygulama & Çoğunluk', '6306 sayılı Kanun m.6/1 uyarınca riskli yapı parsellerinde yeniden bina yaptırılmasına, parsellerin tevhidine ve kat karşılığı inşaat sözleşmesi yapılmasına hangi çoğunlukla karar verilir?', ['Maliklerin kişi sayısı bakımından salt çoğunluğu ile', 'Sahip oldukları hisseleri oranında paydaşların en az üçte iki (2/3) çoğunluğu ile', 'Sahip oldukları hisseleri oranında paydaşların salt çoğunluğu (>%50) ile', 'Bütün maliklerin (%100) oybirliği ile'], 2, '📌 Çıkmış Soru & Güncelleme Notu: 09.11.2023 (7471 s.K.) öncesi tüm çıkmış sınavlarda doğru cevap "2/3 çoğunluk" idi. 7471 s.K. m.10 ile Kanun m.6\'daki "en az üçte iki" ibaresi "salt" çoğunluk (>%50) olarak değiştirilmiştir!', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Uygulama & Çoğunluk', 'Salt çoğunluk kararına katılmayan maliklerin paylarının açık artırmayla satışında anlaşan paydaşlara satış gerçekleşmezse, "Riskli Alan / Rezerv Yapı Alanı" ile "Riskli Yapı" arasındaki temel fark nedir?', ['Riskli alanda satış iptal edilir; riskli yapıda kamulaştırma yapılır.', 'Riskli alan ve rezerv alanda paylar rayiç bedeli ödenerek Başkanlık/İdare/TOKİ tarafından satın alınır; riskli yapılarda ise anlaşmaya uymayı kabul eden 3. şahıslara satılıncaya kadar satış tekrarlanır.', 'Her ikisinde de paylar doğrudan müteahhide bedelsiz devredilir.', 'Riskli yapılarda 3. şahıslara hiçbir aşamada satış yapılamaz.'], 1, '📌 Çıkmış Soru Notu (Uzmanlık Sınavı Ayırt Edici Sorusu): Kanun m.6/1 ve Yön. m.15/3 uyarınca paydaşlara satış olmazsa; riskli alan/rezerv alanda Başkanlık, İdare veya TOKİ rayiç bedelle satın alır, parsel bazlı riskli yapılarda ise 3. şahıslara satılıncaya kadar açık artırma tekrarlanır.', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Uygulama & Çoğunluk', '6306 sayılı Kanun m.6/1’e göre, salt çoğunluk kararına katılmayan bir malikin arsa payını idari açık artırma yapılıncaya kadar anlaşan paydaşlar dışındaki bir üçüncü kişiye kendisinin satması halinde, tapuda tescil yapılabilmesi için hangi zorunlu şart aranır?', ['Satın alan üçüncü kişinin elektronik tebligat (UETS) adresini tapu müdürlüğüne bildirmesi', 'Diğer tüm maliklerin tapuya gelerek şufa hakkından feragat etmesi', 'Satış bedelinin iki katı teminat yatırılması', 'Belediye encümeninden satış izni alınması'], 0, '📌 Çıkmış Soru Notu (TKGM Görevde Yükselme): Kanun m.6/1 (7153 s.K. ek cümlesi) uyarınca tebligat süreçlerinin sürüncemede bırakılmasını önlemek için, payı devralan 3. kişinin elektronik tebligat adresini tapu müdürlüğüne bildirmesi tescilin ön şartıdır.', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Uygulama & Çoğunluk', 'Açık artırma usulüyle satışı yapılan karara katılmayan malikin arsa payı üzerinde ipotek veya haciz bulunması halinde Kanun m.6/1’e göre nasıl işlem yapılır?', ['İpotek alacaklısının yazılı muvafakati olmadan açık artırma yapılamaz.', 'İpotek ve hacizler satışa engel olmaz; satış sonrasında satış bedeli üzerinde devam eder ve tapu kaydından resen terkin edilir.', 'İpotek borcunu payı satın alan yeni malik üstlenmiş sayılır.', 'Satış işlemi durdurularak icra mahkemesinden yetki alınır.'], 1, '📌 Çıkmış Soru Notu (TKGM & SPL): Kanun m.6/1 ve Yön. m.15/A-5 uyarınca ipotek, ihtiyati haciz, haciz ve intifa gibi haklar satışa engel değildir; satış sonrasında satış bedeli (bloke edilen vadeli hesap) üzerinde devam eder ve tapudan resen terkin edilir.', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Kamulaştırma & Dava', '6306 sayılı Kanun m.6/2’ye göre üzerindeki bina yıkılmış olan arsanın maliklerine yapılan tebligatı takip eden kaç gün içinde salt çoğunlukla anlaşma sağlanamazsa acele kamulaştırma yoluna gidilebilir ve ilk taksit hangi oranda ödenir?', ['15 gün içinde – Tamamı peşin ödenir', '30 gün içinde – İlk taksit beşte bir (1/5) oranında ödenir', '60 gün içinde – İlk taksit yarısı (1/2) oranında ödenir', '90 gün içinde – İlk taksit onda bir (1/10) oranında ödenir'], 1, '📌 Çıkmış Soru Notu (SPL & Görevde Yükselme): Kanun m.6/2 uyarınca tebligatı takip eden 30 gün içinde anlaşma sağlanamazsa Başkanlık, TOKİ veya İdarece acele kamulaştırma yapılabilir; 2942 s.K. m.3/2 iskân projesi kamulaştırması sayılarak ilk taksit 1/5 oranında ödenir.', 'kanun-m6-1-2'],
    ['Çıkmış Sorular • Kamulaştırma & Dava', 'Anlaşma ile tahliye edilen veya yıktırılan yapılarda malik olmasalar bile kiracı veya sınırlı ayni hak sahibi olanlara konut sertifikası veya borçlandırma suretiyle konut/işyeri verilebilmesi için yapıda en az ne kadar süredir ikamet ettikleri (veya işyeri bulundurdukları) tespit edilmelidir?', ['En az 6 ay', 'En az 1 yıl', 'En az 2 yıl', 'En az 3 yıl'], 1, '📌 Çıkmış Soru Notu (SPL & AÖF): Kanun m.6/3 ve Yön. m.14/1 (ayrıca harç muafiyeti için m.7/9) uyarınca kiracı veya sınırlı ayni hak sahiplerinde "en az 1 yıldır" ikamet etme veya işyeri işletme şartı aranır.', 'kanun-m6-3-10'],
    ['Çıkmış Sorular • Kamulaştırma & Dava', '6306 sayılı Kanun m.6/6’ya göre Kanun kapsamındaki alan ve parsellere ilişkin onaylanan imar ve parselasyon planları nerede, kaç gün ilan edilir ve itirazlar Bakanlıkça kaç gün içinde değerlendirilir?', ['Belediyede 30 gün ilan edilir – 60 gün içinde değerlendirilir', 'ÇŞİDB İl Müdürlüğünde 15 gün ilan edilir – 5 gün içinde değerlendirilir', 'Muhtarlıkta 7 gün ilan edilir – 15 gün içinde değerlendirilir', 'Resmî Gazete’de 10 gün ilan edilir – 30 gün içinde değerlendirilir'], 1, '📌 Çıkmış Soru Notu (7471 Değişikliği): 3194 s. İmar Kanunundaki 30+30 günlük genel plan askı/inceleme süresinden farklı olarak, 6306 s.K. m.6/6\'da onaylanan planlar ÇŞİDB İl Müdürlüğünde 15 gün ilan edilir ve itirazlar Bakanlıkça 5 gün içinde karara bağlanır!', 'kanun-m6-3-10'],
    ['Çıkmış Sorular • Kamulaştırma & Dava', '6306 sayılı Kanun uyarınca tesis edilen idari işlemlere karşı idari yargıda dava açma süresi ve yürütmenin durdurulması (YD) talebi hakkında aşağıdakilerden hangisi doğrudur?', ['Tebliğden itibaren 60 gün içinde dava açılır; yürütmenin durdurulması istenemez.', 'Tebliğden itibaren 30 gün içinde dava açılır; Anayasa Mahkemesi iptal kararı sonrasında yürütmenin durdurulması talep edilebilir.', 'Tebliğden itibaren 15 gün içinde Sulh Hukuk Mahkemesinde dava açılır.', 'İdari işlemlere karşı yargı yolu tamamen kapalıdır.'], 1, '📌 Çıkmış Soru Notu (Klasik Hukuk & SPL Sorusu): Kanun m.6/9 uyarınca dava açma süresi tebliğden itibaren 30 gündür (2577 s. İYUK). Maddenin ilk halindeki "Bu davalarda yürütmenin durdurulmasına karar verilemez" cümlesi AYM\'nin 27/2/2014 tarihli kararıyla iptal edilmiştir!', 'kanun-m6-3-10'],
    ['Çıkmış Sorular • Sözleşme & Fesih', '6306 sayılı Kanun m.6/10’a göre arsa payı karşılığı inşaat sözleşmesiyle müteahhide devredilen taşınmazlarda, müteahhidin üçüncü kişilere olan borçlarından dolayı haciz ve tedbir uygulanamaması koruması, yapım işine başlanmasından itibaren kaç ay içinde kat irtifakı kurulmazsa sona erer?', ['3 ay', '6 ay', '12 ay', '18 ay'], 1, '📌 Çıkmış Soru Notu: Kanun m.6/10 uyarınca malikler adına kat irtifakı kuruluncaya kadar (o işe ait malzeme ve işçilik alacakları hariç) haciz/tedbir uygulanamaz; ancak işe başlanmasından itibaren 6 ay içinde kat irtifakı kurulmazsa haciz ve tedbir uygulanır.', 'kanun-m6-3-10'],
    ['Çıkmış Sorular • Sözleşme & Fesih', '6306 sayılı Kanun m.6/13 uyarınca özel sektör uygulamalarında müteahhidin kendi payına düşen bağımsız birimleri inşaatın tamamlanma oranında veya bu oranın üstünde erken satabilmesi için hangi koşul aranır?', ['Yalnızca yapı denetim şirketinin onayı', 'Arsa payı salt çoğunluğunun (>%50) yazılı izni', 'Bütün maliklerin (%100) muvafakati', 'Ticaret odasından alınacak faaliyet belgesi'], 2, '📌 Çıkmış Soru Notu: Kanun m.6/13 ve Yön. m.13/10 uyarınca normal kademeli satış sınırı tamamlanma oranının %10 altıdır; tamamlanma oranında veya daha yüksek oranda satış için "bütün maliklerin" (%100) muvafakati şarttır.', 'kanun-m6-13-16'],
    ['Çıkmış Sorular • Sözleşme & Fesih', 'Müteahhitten kaynaklanan sebeplerle 1 yıl içinde işe başlanmaması veya işin en az 6 ay durması nedeniyle sözleşmelerin idari yoldan resen feshinde (Kanun m.6/14), fesih tarihine kadar müteahhidin maliklere ödediği kira yardımları ne olur?', ['Maliklerce yasal faiziyle müteahhide iade edilir.', 'Dönüşüm projeleri özel hesabından mahsup edilir.', 'Hak sahiplerinden geri talep edilemez.', 'Yeni anlaşılacak müteahhit tarafından eski müteahhide ödenir.'], 2, '📌 Çıkmış Soru Notu (Uzmanlık Sınavı): Kanun m.6/14 son cümlesi ve Yön. m.13/11-g uyarınca; idari fesih tarihine kadar müteahhit tarafından hak sahiplerine yapılan kira yardımı ödemeleri hak sahiplerinden geri talep edilemez!', 'kanun-m6-13-16'],
    ['Çıkmış Sorular • Sözleşme & Fesih', 'Riskli yapının yıktırılmasından sonra arsa haline gelen taşınmazda bir hissedarın Türk Medeni Kanunu hükümlerine göre "ortaklığın giderilmesi (izale-i şuyu)" davası açması 6306 sürecini nasıl etkiler?', ['Mahkeme kararı kesinleşinceye kadar 6306 kapsamındaki tüm işlemler durur.', 'Ortaklığın giderilmesi davası açılmış olması, 6306 kapsamında paydaşların salt çoğunluğu (>%50) ile karar alınmasına ve işlem yapılmasına engel teşkil etmez.', 'Salt çoğunluk oranı otomatik olarak %80’e yükselir.', 'Taşınmaz resen TOKİ’ye devredilir.'], 1, '📌 Çıkmış Soru Notu (7471 Değişikliği): Kanun m.6/16 ve Yön. m.15/1 uyarınca ortaklığın giderilmesi davası açılabilir; ancak dava açılmış olması 6306 kapsamında >%50 salt çoğunlukla karar alınmasına ve pay satışına engel teşkil etmez.', 'kanun-m6-13-16'],
    ['Çıkmış Sorular • Resen Uygulama & Mali', '6306 sayılı Kanun Madde 6/A kapsamında yıkılacak derecede acil riskli veya heyelan/çökme nedeniyle ağır hasarlı alanlarda resen yapılan riskli yapı tespitinde; muhtarlık ilan süresi, itiraz süresi ve teknik heyet inceleme süresi sırasıyla kaç gündür?', ['15 gün ilan – 15 gün itiraz – 30 gün inceleme', '7 gün ilan – 7 gün itiraz – 15 gün inceleme', '2 gün ilan – 2 gün itiraz – 3 gün inceleme', '5 gün ilan – 5 gün itiraz – 10 gün inceleme'], 2, '📌 Çıkmış Soru Notu (Görevde Yükselme Seçici Sorusu): Normal süreçteki 15+15 günlük sürelerden farklı olarak, acil/afet nitelikli Madde 6/A-2 uygulamalarında liste kapıya asılır ve muhtarlıkta 2 gün ilan edilir, 2 gün içinde itiraz edilir ve 3 gün içinde heyetçe karara bağlanır.', 'kanun-m6a'],
    ['Çıkmış Sorular • Resen Uygulama & Mali', '6306 sayılı Kanun m.7/8 uyarınca bu Kanun kapsamında uygulamada bulunacak belediyeler, bütçe ve harç gelirlerinden hangi oranları kentsel dönüşüme ayırmak zorundadır?', ['Yıllık yatırım bütçelerinin %5’i ile Belediye Gelirleri Kanunu m.80 harç gelirlerinin %50’sini', 'Toplam bütçelerinin %10’u ile emlak vergisi gelirlerinin %25’ini', 'Yatırım bütçelerinin %20’si ile otopark gelirlerinin tamamını', 'Yalnızca İller Bankası paylarının %2’sini'], 0, '📌 Çıkmış Soru Notu (Mahalli İdareler & Görevde Yükselme): Kanun m.7/8 uyarınca belediyeler, yatırıma ilişkin yıllık bütçelerinin %5\'i ile 2464 s. Belediye Gelirleri Kanunu m.80 uyarınca tahsil edilen harç gelirlerinin %50\'sini ayırmak zorundadır.', 'kanun-m7-gelir'],
    ['Çıkmış Sorular • Resen Uygulama & Mali', '6306 sayılı Kanun m.7/9 kapsamındaki tapu harcı, noter harcı ve damga vergisi istisnasından yararlanabilecek taraflar ve yeni yapıların ilk satışları bakımından aşağıdakilerden hangisi doğrudur?', ['Müteahhidin ve Gayrimenkul Yatırım Ortaklıklarının (GYO) üçüncü kişilere yapacağı ilk satışlar ile en az 1 yıldır kiracı olanlara yapılan ilk satışlar da muafiyet kapsamındadır.', 'Muafiyet yalnızca eski malik adına kurulan kat irtifakında geçerlidir; müteahhidin ilk daire satışında tapu harcı tam alınır.', 'Kiracılar kaç yıl oturursa otursun harç muafiyetinden yararlanamaz.', 'Belediye iştiraki şirketler muafiyet kapsamı dışındadır.'], 0, '📌 Çıkmış Soru Notu (SPL 1019 & TKGM 2024/1 Genelgesi): Kanun m.7/9-a ve c bentleri (7410 s.K. değişikliği) uyarınca işi yüklenen müteahhit, İdare/TOKİ iştirakleri ve GYO\'lar tarafından yapılacak ilk satışlar ile en az 1 yıllık kiracı/sınırlı ayni hak sahiplerine yapılan satışlar harç ve damga vergisinden muaftır.', 'kanun-m7-muafiyet'],
    ['Çıkmış Sorular • Resen Uygulama & Mali', 'Gerçek kişilerce ve özel hukuk tüzel kişilerince yürütülen kentsel dönüşüm uygulamalarında belediyelerce harç ve ücret alınmayacak yeni inşaat alanı sınırı nedir?', ['Mevcut inşaat alanının birebir aynısı (1 katı) kadar alan', 'Fonksiyon değişikliğine bakılmaksızın mevcut inşaat alanının 1,5 katına kadar olan yeni inşaat alanı', 'Yalnızca konut olarak kullanılan alanın 2 katına kadar olan kısım', 'Parsel yüzölçümünün 3 katına kadar olan tüm inşaat alanı'], 1, '📌 Çıkmış Soru Notu (SPL & Uzmanlık Sınavı): Kanun m.7/10 ve Yön. m.16/10 uyarınca fonksiyon değişikliğine bakılmaksızın mevcut (eski) inşaat alanının 1,5 katına kadar olan yeni inşaat alanı için belediyelerce harç ve ücret alınmaz.', 'kanun-m7-muafiyet'],
    ['Çıkmış Sorular • Resen Uygulama & Mali', '6306 sayılı Kanun m.7/11’e göre bu Kanun kapsamındaki işlere tahsis edilen taşınır/taşınmazlar ile müteahhitlerden Kanun kapsamında alınan teminatlar hakkında haciz uygulanabilir mi?', ['Evet, tüm özel alacaklılar tarafından haczedilebilir.', 'Yalnızca vergi borçları için haciz konulabilir.', 'Kamu yararı amacına tahsis edilmiş sayılır; bunlar ve alınan teminatlar hakkında her ne suretle olursa olsun haciz ve tedbir uygulanamaz.', 'İnşaat %50 seviyesine geldikten sonra haczedilebilir.'], 2, '📌 Çıkmış Soru Notu: Kanun m.7/11 uyarınca tahsisli mal/hak/alacaklar ile Kanun kapsamında alınan teminatlar kamu yararı amacına tahsis edilmiş sayılır; hiçbir suretle haciz ve tedbir uygulanamaz.', 'kanun-m7-muafiyet'],
    ['Çıkmış Sorular • Ceza, Teminat & Sit', 'Riskli yapıların bulunduğu parsellerde gerçek ve özel hukuk tüzel kişilerince yapılan uygulamalarda, bina tamamlama sigortası yaptırmayan müteahhidin yapı ruhsatı öncesinde İdareye vermesi zorunlu teminat oranı nedir?', ['Yapı yaklaşık maliyet bedelinin %6’sı', 'Yapı yaklaşık maliyet bedelinin %15’i', 'Arsa rayiç değerinin %20’si', 'Satış bedelinin %30’u'], 0, '📌 Çıkmış Soru & Güncelleme Notu: Kanun m.8/6 ve Yön. m.13/9-c uyarınca eski sınavlarda %10 olan riskli yapı parseli teminat oranı 13.12.2024 RG değişikliğiyle %6\'ya indirilmiştir (Geçici m.5 ile 1/1/2024 sonrası ruhsatlar da talep halinde %6\'ya uyarlanır).', 'yon-m13'],
    ['Çıkmış Sorular • Ceza, Teminat & Sit', '6306 sayılı Kanun m.8/3’e göre riskli yapıların tespiti, tahliyesi, yıktırılması ve değerleme işlemlerini engelleyen kişiler hakkında hangi işlem tesis edilir?', ['Yalnızca belediye zabıtasınca kabahatler para cezası kesilir.', 'İşlenen fiil ve hâlin durumuna göre 5237 sayılı Türk Ceza Kanunu uyarınca Cumhuriyet başsavcılığına suç duyurusunda bulunulur.', 'Taşınmazdaki mülkiyet hakları bedelsiz iptal edilir.', '5 yıl süreyle tapuda işlem yapma yasağı konulur.'], 1, '📌 Çıkmış Soru Notu (Görevde Yükselme): Kanun m.8/3 ve Yön. m.8/6 uyarınca tespit, tahliye, yıkım veya değerleme işlemlerini engelleyenler hakkında tutanak tutularak 5237 sayılı TCK uyarınca Cumhuriyet başsavcılığına suç duyurusunda bulunulur.', 'kanun-m8-9'],
    ['Çıkmış Sorular • Ceza, Teminat & Sit', '2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu ve 5366 sayılı Kanun kapsamındaki sit/yenileme alanlarında 6306 uygulaması yapılırken hangi kurumun görüşü alınır ve Yönetmeliğe göre görüş kaç gün içinde bildirilir?', ['Turizm İşletmeleri Birliği – 15 gün', 'Kültür ve Turizm Bakanlığı – 30 gün', 'Milli Saraylar İdaresi – 45 gün', 'Vakıflar Genel Müdürlüğü – 60 gün'], 1, '📌 Çıkmış Soru Notu (Görevde Yükselme): Kanun m.9/3 ve Uygulama Yönetmeliği m.18/5 uyarınca alanın sit statüsü gözetilerek Kültür ve Turizm Bakanlığının görüşü alınır; Bakanlık görüşünü 30 gün içinde bildirir.', 'kanun-m8-9'],
    ['Çıkmış Sorular • Ek Md. & Yönetmelik', '6306 sayılı Kanun Ek Madde 1’e göre üzerindeki toplam yapı sayısının en az yüzde kaçı imar mevzuatına aykırı olan alanlar Cumhurbaşkanınca riskli alan kararlaştırılabilir ve bu karara karşı ne zaman dava açılabilir?', ['En az %50’si – Yıkım ruhsatı alındığında dava açılabilir', 'En az %65’i – Resmî Gazete’de yayımı tarihinden itibaren dava açılabilir; uygulama işlemleri üzerine riskli alan kararına dava açılamaz', 'En az %75’i – Her aşamada süresiz dava açılabilir', 'En az %80’i – Tapu tescilinden sonra dava açılabilir'], 1, '📌 Çıkmış Soru Notu (SPL & Görevde Yükselme): Kanun Ek Madde 1/1-b ve 2-a uyarınca yapıların en az %65\'i imara aykırı olan alanlar (Ek-4 formuyla) riskli alan ilan edilebilir; karara yalnız RG yayımından itibaren (30 gün içinde) dava açılabilir, uygulama işlemleri üzerine riskli alan kararına dava açılamaz!', 'kanun-ek1-5'],
    ['Çıkmış Sorular • Ek Md. & Yönetmelik', 'Uygulama Yönetmeliği m.6/2’ye göre lisanslı kuruluşlarda riskli yapı tespitinde görev alacak mühendisler için aranan mesleki kıdem, sınav başarı puanı ve muafiyet kuralı hangisidir?', ['En az 3 yıl kıdem ve 60 puan; kamu emeklileri muaftır', 'En az 5 yıl fiilî çalışma ve yazılı sınavda 100 üzerinden en az 70 puan; üniversite adına görev alacak öğretim üyelerinde bu şartlar aranmaz', 'En az 10 yıl kıdem ve 80 puan; hiçbir istisna yoktur', 'Kıdem şartı aranmaz, yalnızca oda kaydı yeterlidir'], 1, '📌 Çıkmış Soru Notu (KDB Lisanslama Sınavı): Yönetmelik m.6/2 uyarınca mühendislerin mesleklerinde fiilen en az 5 yıl çalışmış olmaları ve sınavdan en az 70 puan almaları şarttır; üniversite adına görev alacak öğretim üyelerinde bu şartlar aranmaz.', 'yon-m6'],
    ['Çıkmış Sorular • Ek Md. & Yönetmelik', 'Kesinleşen riskli yapının yıktırılması yerine güçlendirilmesinin istenilmesi halinde (Yönetmelik m.8/7), maliklere verilen yıkım süresi içinde Kat Mülkiyeti Kanunu m.19/2 uyarınca hangi çoğunlukla karar alınması ve ruhsat çıkarılması gerekir?', ['Arsa payı salt çoğunluğu (>%50)', 'Bütün kat maliklerinin dörtte beşi (4/5 = %80) çoğunluğu', 'Katılanların üçte ikisi (2/3)', 'Yalnızca apartman yönetim kurulu kararı'], 1, '📌 Çıkmış Soru Notu (SPL & Uzmanlık Sınavı): Yeniden yapımda >%50 salt çoğunluk yeterli iken, riskli yapının yıkılmayıp güçlendirilmesinde Yön. m.8/7 atfıyla 634 s. KMK m.19/2 uygulanır ve kat maliklerinin 4/5 (%80) çoğunluğu (veya mahkeme kararı) + güçlendirme ruhsatı şarttır!', 'yon-m8'],
    ['Çıkmış Sorular • Ek Md. & Yönetmelik', '6306 Uygulama Yönetmeliği m.16’ya göre tahliye veya yıkım tarihinden itibaren "kira yardımı" ve "faiz destekli kredi" başvuruları en geç hangi süreler içinde yapılmalıdır?', ['Kira yardımı 6 ay – Faiz destekli kredi 1 yıl içinde', 'Kira yardımı 1 yıl – Faiz destekli kredi 3 yıl içinde', 'Her ikisi de 2 yıl içinde', 'Kira yardımı 90 gün – Faiz destekli kredi 5 yıl içinde'], 1, '📌 Çıkmış Soru Notu (Sertifika Sınavı): Yönetmelik m.16/4 ve m.16/6 uyarınca tahliye veya yıkım tarihinden itibaren kira yardımı başvurusu en geç 1 yıl içinde, faiz destekli kredi başvurusu ise anlaşmalı bankalara en geç 3 yıl içinde yapılmalıdır (ikisi birlikte alınamaz).', 'yon-m16']
  ];

  // 4. 6306 ÖZEL SORU BANKASI TABLET DURUMU VE ETKİLEŞİM MOTORU
  let bState = {
    activeTab: 'cikmis40',
    paletteOpen: true,
    reportOpen: false,
    retryQuestions: null,
    retrySession: null,
    sessions: {}
  };

  function loadB6306State() {
    try {
      const raw = JSON.parse(localStorage.getItem(B6306_STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        bState.activeTab = raw.activeTab || 'cikmis40';
        bState.sessions = raw.sessions || {};
      }
    } catch (e) {}
  }

  function saveB6306State() {
    try {
      if (bState.retryQuestions) return;
      localStorage.setItem(B6306_STORAGE_KEY, JSON.stringify({
        activeTab: bState.activeTab,
        sessions: bState.sessions
      }));
      localStorage.setItem(ACTIVE_CAT_KEY, 'b6306');
      if (typeof window.kdRefreshCombinedExamBadges === 'function') {
        window.kdRefreshCombinedExamBadges();
      }
    } catch (e) {}
  }

  function getActive6306Questions() {
    if (bState.retryQuestions) return bState.retryQuestions;
    const tab = bState.activeTab;
    if (tab === 'karma40') {
      const sess = bState.sessions.karma40;
      if (sess && Array.isArray(sess.customQuestions) && sess.customQuestions.length > 0) {
        return sess.customQuestions;
      }
      const generated = buildRandom40From6306Pool();
      bState.sessions.karma40 = bState.sessions.karma40 || { started: false, currentIdx: 0, answers: {} };
      bState.sessions.karma40.customQuestions = generated;
      return generated;
    }
    return (BANK_REGISTRY[tab] ? BANK_REGISTRY[tab].questions : []);
  }

  function getActive6306Session() {
    if (bState.retryQuestions) return bState.retrySession;
    const tab = bState.activeTab;
    if (!bState.sessions[tab]) {
      bState.sessions[tab] = {
        started: false,
        currentIdx: 0,
        answers: {},
        customQuestions: tab === 'karma40' ? buildRandom40From6306Pool() : undefined
      };
    }
    return bState.sessions[tab];
  }

  // Aktif 6306 soru kartını sol ekranın en üstüne kilitleyen hizalama fonksiyonu
  function align6306QuestionCardToTop(smooth) {
    const qCard = document.getElementById('kd6306ActiveQCard') || document.getElementById('kdExam6306BankMount');
    if (!qCard) return;

    document.querySelectorAll('.active-split-source').forEach(el => el.classList.remove('active-split-source'));
    document.querySelectorAll('.kd-split-pinned-question').forEach(el => el.classList.remove('kd-split-pinned-question'));
    if (qCard.classList.contains('kd-exam-qcard')) qCard.classList.add('kd-split-pinned-question');

    try { if (typeof lastSplitTriggerEl !== 'undefined') lastSplitTriggerEl = qCard; } catch (e) {}

    const topNav = document.querySelector('.top-nav');
    const navH = topNav ? topNav.getBoundingClientRect().height : 84;
    const targetY = Math.max(0, window.pageYOffset + qCard.getBoundingClientRect().top - navH - 10);
    window.scrollTo({ top: targetY, behavior: smooth ? 'smooth' : 'instant' });
  }

  // 5. KULLANICI AKSİYONLARI (SEKME GEÇİŞİ, KİLİTLİ CEVAP, 1. SORUYA SIFIRLAMA, İKİZ EKRAN DAYANAK)
  window.kd6306SwitchTab = function(tabId) {
    bState.retryQuestions = null;
    bState.reportOpen = false;
    bState.activeTab = tabId;
    saveB6306State();
    render6306BankCenter();
  };

  window.kd6306StartNow = function() {
    const sess = getActive6306Session();
    sess.started = true;
    sess.currentIdx = 0;
    bState.reportOpen = false;
    saveB6306State();
    render6306BankCenter();
  };

  window.kd6306RestartToFirst = function() {
    if (!confirm('Bu sınav tabletini baştan başlatmak istiyor musunuz?\n\nTüm yanıtlar sıfırlanacak ve doğrudan 1. Soruya geçilecektir.')) return;
    if (bState.retryQuestions) {
      bState.retrySession = { started: true, currentIdx: 0, answers: {} };
      bState.reportOpen = false;
      render6306BankCenter();
      return;
    }
    const tab = bState.activeTab;
    bState.sessions[tab] = {
      started: true,
      currentIdx: 0,
      answers: {},
      customQuestions: tab === 'karma40' ? buildRandom40From6306Pool() : undefined
    };
    bState.reportOpen = false;
    saveB6306State();
    render6306BankCenter();
  };

  window.kd6306SelectOption = function(optIdx) {
    const sess = getActive6306Session();
    const qs = getActive6306Questions();
    const qIdx = sess.currentIdx;
    if (!qs[qIdx] || sess.answers[qIdx] !== undefined) return; // Kilitli cevap değiştirilemez
    sess.answers[qIdx] = optIdx;
    saveB6306State();
    render6306BankCenter();
  };

  window.kd6306GoToQuestion = function(idx) {
    const sess = getActive6306Session();
    const qs = getActive6306Questions();
    if (idx < 0 || idx >= qs.length) return;
    sess.currentIdx = idx;
    bState.reportOpen = false;
    saveB6306State();
    render6306BankCenter();
    if (document.body.classList.contains('split-open')) {
      setTimeout(() => align6306QuestionCardToTop(true), 30);
    }
  };

  window.kd6306JumpFirstEmpty = function() {
    const sess = getActive6306Session();
    const qs = getActive6306Questions();
    const emptyIdx = qs.findIndex((_, i) => sess.answers[i] === undefined);
    if (emptyIdx === -1) { bState.reportOpen = true; render6306BankCenter(); }
    else window.kd6306GoToQuestion(emptyIdx);
  };

  window.kd6306TogglePalette = function() {
    bState.paletteOpen = !bState.paletteOpen;
    render6306BankCenter();
  };

  window.kd6306ToggleReport = function(val) {
    bState.reportOpen = typeof val === 'boolean' ? val : !bState.reportOpen;
    render6306BankCenter();
  };

  window.kd6306OpenRefSplit = function(qIdx, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    register6306LawCardsIntoSystem();
    const qs = getActive6306Questions();
    const item = qs[qIdx];
    if (!item) return;

    if (bState.paletteOpen) {
      bState.paletteOpen = false;
      render6306BankCenter();
    }

    const refKey = item.refKey || 'kanun-m1-2';
    if (refKey.startsWith('ek:')) {
      const ekCode = refKey.slice(3);
      if (typeof window.openYonEk === 'function') window.openYonEk(ekCode, ev);
    } else if (typeof window.openSplitLaw === 'function') {
      window.openSplitLaw(refKey);
      const lawSel = document.getElementById('quickLawSelect');
      const ekSel = document.getElementById('quickEkSelect');
      if (ekSel) ekSel.value = '';
      if (lawSel && LAW_DB[refKey]) {
        if (!lawSel.querySelector(`option[value="${refKey}"]`)) {
          let grp = lawSel.querySelector('optgroup[data-6306-law="1"]');
          if (!grp) {
            grp = document.createElement('optgroup');
            grp.setAttribute('data-6306-law', '1');
            grp.label = '📕 6306 Sayılı Kanun Tam Maddeleri';
            lawSel.insertBefore(grp, lawSel.firstChild);
          }
          const opt = document.createElement('option');
          opt.value = refKey;
          opt.textContent = LAW_DB[refKey].title.slice(0, 64) + '...';
          grp.appendChild(opt);
        }
        lawSel.value = refKey;
      }
    }

    // Sağ panelin en üstüne bu sorunun doğrudan dayanak ilkesini ekle
    setTimeout(() => {
      const splitContent = document.getElementById('splitLawContent');
      if (splitContent) {
        const oldB = document.getElementById('kdExamDirectMatchBanner');
        if (oldB) oldB.remove();
        const banner = document.createElement('div');
        banner.id = 'kdExamDirectMatchBanner';
        banner.style.cssText = 'background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%); border:1.5px solid #10b981; border-left:5px solid #059669; border-radius:9px; padding:10px 13px; margin-bottom:10px; font-size:0.82rem; color:#064e3b; line-height:1.5;';
        banner.innerHTML = `<div style="font-size:0.72rem; font-weight:900; color:#047857; text-transform:uppercase; margin-bottom:3px;">🎯 Aktif 6306 Sorusunun Doğrudan Kanun / Mevzuat Dayanağı</div><div><strong>${esc(item.exp)}</strong></div>`;
        splitContent.insertBefore(banner, splitContent.firstChild);
      }
    }, 35);

    align6306QuestionCardToTop(false);
    [60, 180, 300, 440].forEach((d, i) => setTimeout(() => align6306QuestionCardToTop(i === 3), d));
  };

  window.kd6306SaveOneToNotes = function(qIdx, btnEl) {
    const qs = getActive6306Questions();
    const item = qs[qIdx];
    if (!item || typeof getSavedNotes !== 'function') return;
    const letters = ['A', 'B', 'C', 'D'];
    const def = BANK_REGISTRY[bState.activeTab] || BANK_REGISTRY.cikmis40;
    const nKey = (typeof NOTES_STORAGE_KEY !== 'undefined') ? NOTES_STORAGE_KEY : 'kentsel_donusum_notlar_v1';
    const notes = getSavedNotes();
    notes.unshift({
      id: Date.now(),
      date: new Date().toLocaleString('tr-TR'),
      cat: '🎓 Sınav / Ders',
      src: `${def.shortTitle} • Soru ${qIdx + 1} (${item.topic})`,
      quote: item.q,
      text: `✅ Doğru Cevap: ${letters[item.ans]}) ${item.opts[item.ans]}\n💡 Çözüm: ${item.exp}`,
      pinned: false
    });
    localStorage.setItem(nKey, JSON.stringify(notes));
    if (typeof renderUserNotes === 'function') renderUserNotes();
    if (btnEl) {
      const orig = btnEl.innerHTML;
      btnEl.innerHTML = '✅ Notlara Eklendi!';
      setTimeout(() => { btnEl.innerHTML = orig; }, 1800);
    }
  };

  window.kd6306SaveWrongsToNotes = function() {
    const sess = getActive6306Session();
    const qs = getActive6306Questions();
    const def = BANK_REGISTRY[bState.activeTab] || BANK_REGISTRY.cikmis40;
    const letters = ['A', 'B', 'C', 'D'];
    const nKey = (typeof NOTES_STORAGE_KEY !== 'undefined') ? NOTES_STORAGE_KEY : 'kentsel_donusum_notlar_v1';
    const notes = typeof getSavedNotes === 'function' ? getSavedNotes() : [];
    let added = 0;
    qs.forEach((item, idx) => {
      const ua = sess.answers[idx];
      if (ua !== undefined && ua !== item.ans) {
        notes.unshift({
          id: Date.now() + idx,
          date: new Date().toLocaleString('tr-TR'),
          cat: '🎓 Sınav / Ders',
          src: `${def.shortTitle} • Yanlış Soru ${idx + 1}`,
          quote: item.q,
          text: `❌ İşaretlenen: ${letters[ua]}) ${item.opts[ua]}\n✅ Doğru: ${letters[item.ans]}) ${item.opts[item.ans]}\n💡 Çözüm: ${item.exp}`,
          pinned: false
        });
        added++;
      }
    });
    if (added === 0) { alert('Yanlış işaretlediğiniz soru bulunmuyor.'); return; }
    localStorage.setItem(nKey, JSON.stringify(notes));
    if (typeof openSplitNotes === 'function') openSplitNotes();
  };

  window.kd6306RetryWrongsOnly = function() {
    const sess = getActive6306Session();
    const qs = getActive6306Questions();
    const wrongs = qs.filter((item, idx) => sess.answers[idx] !== undefined && sess.answers[idx] !== item.ans);
    if (wrongs.length === 0) { alert('Tekrar çözülecek yanlış cevabınız yok!'); return; }
    bState.retryQuestions = wrongs;
    bState.retrySession = { started: true, currentIdx: 0, answers: {} };
    bState.reportOpen = false;
    render6306BankCenter();
  };

  window.kd6306ExitRetry = function() {
    bState.retryQuestions = null;
    bState.reportOpen = false;
    render6306BankCenter();
  };

  // 6. EKRAN RENDER FONKSİYONU
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function render6306BankCenter() {
    const mount = document.getElementById('kdExam6306BankMount');
    if (!mount) return;

    const def = BANK_REGISTRY[bState.activeTab] || BANK_REGISTRY.cikmis40;
    const qs = getActive6306Questions();
    const sess = getActive6306Session();
    const total = qs.length;
    const pointPerQ = total > 0 ? +(100 / total).toFixed(2) : 2.5;

    const tabsHtml = Object.values(BANK_REGISTRY).map(t => {
      const qLen = t.id === 'karma40'
        ? Math.min(40, BANK_REGISTRY.cikmis40.questions.length + BANK_REGISTRY.kanun1.questions.length + BANK_REGISTRY.kanun2.questions.length)
        : t.questions.length;
      const isAct = !bState.retryQuestions && bState.activeTab === t.id;
      return `<button type="button" class="kd-exam-tab-btn ${isAct ? 'active' : ''}" onclick="kd6306SwitchTab('${t.id}')">
        ${t.shortTitle.replace('(40)', `(${qLen || 40})`)}
      </button>`;
    }).join('');

    let bodyHtml = '';

    if (total === 0) {
      bodyHtml = `
        <div style="text-align:center; padding:30px 18px; background:#ffffff; border-radius:10px; border:1.5px dashed #94a3b8;">
          <div style="font-size:2rem; margin-bottom:8px;">📕</div>
          <h3 style="margin:0 0 8px 0; color:#0f172a; justify-content:center;">${esc(def.fullTitle)}</h3>
          <p style="max-width:600px; margin:0 auto; font-size:0.88rem; color:#475569;">
            Bu tabletin 40 özgün sorusu bir sonraki adımda <code>sinav_6306_bankasi.js</code> dosyasının altına eklendiğinde otomatik olarak aktifleşecektir. Şu an <strong>🏛️ 1. Çıkmış Sınav Soruları (40)</strong> ve <strong>⚡ 4. Karma Sınav</strong> tabletlerini hemen çözebilirsiniz.
          </p>
        </div>
      `;
    } else if (!sess.started) {
      bodyHtml = `
        <div style="text-align:center; padding:28px 18px; background:linear-gradient(180deg,#ffffff 0%,#ecfdf5 100%); border-radius:10px;">
          <span style="background:#d1fae5; color:#065f46; font-weight:900; font-size:0.76rem; padding:4px 12px; border-radius:99px; border:1px solid #10b981;">${def.badge} • HER DOĞRU ${pointPerQ} PUAN</span>
          <h3 style="margin:12px 0 8px 0; font-size:1.18rem; color:#0f172a; justify-content:center;">${esc(def.fullTitle)}</h3>
          <p style="max-width:680px; margin:0 auto 18px auto; font-size:0.88rem; color:#334155;">${esc(def.desc)}</p>
          <button type="button" onclick="kd6306StartNow()" style="background:linear-gradient(135deg,#059669 0%,#047857 100%); color:#ffffff; border:none; padding:12px 30px; border-radius:10px; font-size:0.96rem; font-weight:900; cursor:pointer; box-shadow:0 6px 18px rgba(5,150,105,0.35);">
            ▶️ Sınavı Başlat (1. Sorudan Başla)
          </button>
        </div>
      `;
    } else {
      let okCount = 0, errCount = 0;
      Object.keys(sess.answers).forEach(k => {
        const idx = Number(k);
        if (qs[idx]) {
          if (sess.answers[idx] === qs[idx].ans) okCount++;
          else errCount++;
        }
      });
      const ansCount = okCount + errCount;
      const emptyCount = Math.max(0, total - ansCount);
      const score = Math.round(okCount * (100 / total));

      if (bState.reportOpen) {
        const topicMap = {};
        qs.forEach((q, idx) => {
          if (!topicMap[q.topic]) topicMap[q.topic] = { total: 0, ok: 0, err: 0, empty: 0 };
          topicMap[q.topic].total++;
          const ua = sess.answers[idx];
          if (ua === undefined) topicMap[q.topic].empty++;
          else if (ua === q.ans) topicMap[q.topic].ok++;
          else topicMap[q.topic].err++;
        });
        const passed = score >= 70;
        bodyHtml = `
          <div style="background:#ffffff; border:2px solid ${passed ? '#16a34a' : '#f59e0b'}; border-radius:10px; padding:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:2px solid #f1f5f9; padding-bottom:12px; margin-bottom:14px;">
              <div>
                <span style="background:${passed ? '#dcfce7' : '#fef3c7'}; color:${passed ? '#166534' : '#92400e'}; font-weight:900; font-size:0.75rem; padding:3px 10px; border-radius:99px;">
                  ${passed ? '🏆 BAŞARILI (70+ BARAJI GEÇİLDİ)' : '📚 GELİŞTİRİLEBİLİR (HEDEF: 70+ PUAN)'}
                </span>
                <h3 style="margin:6px 0 0 0; font-size:1.12rem; color:#0f172a;">📊 6306 Sınav Karnesi — Puan: ${score} / 100</h3>
              </div>
              <div style="display:flex; gap:7px; flex-wrap:wrap;">
                <button type="button" onclick="kd6306ToggleReport(false)" style="background:#1e293b; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">⬅ Sorulara Dön</button>
                ${errCount > 0 ? `<button type="button" onclick="kd6306RetryWrongsOnly()" style="background:#ea580c; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">🔁 Yanlışlarımı Tekrar Çöz (${errCount})</button>` : ''}
                ${errCount > 0 ? `<button type="button" onclick="kd6306SaveWrongsToNotes()" style="background:#7c3aed; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">📌 Yanlışlarımı Notlara Ekle</button>` : ''}
                <button type="button" onclick="kd6306RestartToFirst()" style="background:#dc2626; color:#fff; border:none; padding:7px 13px; border-radius:7px; font-size:0.78rem; font-weight:800; cursor:pointer;">🔄 Sınavı Tekrar Başlat (1. Soru)</button>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Alt Konu / Madde Grubu</th><th>Soru</th><th>✅ Doğru</th><th>❌ Yanlış</th><th>⚪ Boş</th><th>Başarı</th></tr></thead>
                <tbody>
                  ${Object.keys(topicMap).map(k => {
                    const s = topicMap[k];
                    return `<tr><td><strong>${esc(k)}</strong></td><td>${s.total}</td><td style="color:#15803d;font-weight:800;">${s.ok}</td><td style="color:#dc2626;font-weight:800;">${s.err}</td><td>${s.empty}</td><td><strong>%${Math.round((s.ok / s.total) * 100)}</strong></td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      } else {
        const qIdx = Math.min(Math.max(0, sess.currentIdx || 0), total - 1);
        const item = qs[qIdx];
        const ua = sess.answers[qIdx];
        const locked = ua !== undefined;
        const letters = ['A', 'B', 'C', 'D'];

        const palHtml = bState.paletteOpen ? `
          <div class="kd-palette-grid">
            ${qs.map((_, i) => {
              const a = sess.answers[i];
              let cls = a !== undefined ? (a === qs[i].ans ? 'ok' : 'err') : '';
              if (i === qIdx) cls += ' current';
              return `<button type="button" class="kd-pal-num ${cls}" onclick="kd6306GoToQuestion(${i})">${i + 1}</button>`;
            }).join('')}
          </div>
        ` : '';

        const optsHtml = item.opts.map((txt, oIdx) => {
          let cls = '';
          let tag = '';
          if (locked) {
            cls = 'locked';
            if (oIdx === item.ans) {
              cls += ' correct-ans';
              tag = `<span style="margin-left:auto;font-size:0.75rem;font-weight:900;color:#15803d;white-space:nowrap;">✅ Doğru Cevap</span>`;
            } else if (oIdx === ua && ua !== item.ans) {
              cls += ' wrong-ans';
              tag = `<span style="margin-left:auto;font-size:0.75rem;font-weight:900;color:#dc2626;white-space:nowrap;">❌ Sizin Cevabınız</span>`;
            }
          }
          return `<button type="button" class="kd-opt-btn ${cls}" ${locked ? 'disabled' : ''} onclick="kd6306SelectOption(${oIdx})">
            <span class="kd-opt-letter">${letters[oIdx]}</span>
            <span style="flex:1;">${esc(txt)}</span>
            ${tag}
          </button>`;
        }).join('');

        const expHtml = locked ? `
          <div style="margin-top:12px; background:${ua === item.ans ? '#f0fdf4' : '#fffbeb'}; border:1.5px solid ${ua === item.ans ? '#4ade80' : '#f59e0b'}; border-left:5px solid ${ua === item.ans ? '#16a34a' : '#d97706'}; border-radius:10px; padding:13px 15px;">
            <div style="font-size:0.84rem; font-weight:900; color:${ua === item.ans ? '#166534' : '#92400e'}; margin-bottom:5px;">
              ${ua === item.ans ? '🎯 Doğru Yanıt!' : `⚠️ Yanlış Yanıt! Doğru Seçenek: ${letters[item.ans]} Şıkkı`}
            </div>
            <div style="font-size:0.87rem; color:#1e293b; line-height:1.58; margin-bottom:10px;">
              <strong>💡 Çözüm ve Dayanak:</strong> ${esc(item.exp)}
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="law-link" onclick="kd6306OpenRefSplit(${qIdx}, event)">⚖️ Dayanak Kanun Maddesini Sağ Ekranda Aç</button>
              <button type="button" class="ek-link" onclick="kd6306SaveOneToNotes(${qIdx}, this)">📝 Bu Soruyu Notlarıma Ekle</button>
            </div>
          </div>
        ` : `
          <div style="margin-top:6px; font-size:0.76rem; color:#64748b; display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
            <span>🔒 Şıkkı işaretlediğinizde cevabınız kilitlenir ve kanun dayanağı açılır.</span>
            ${emptyCount > 0 ? `<button type="button" onclick="kd6306JumpFirstEmpty()" style="background:none;border:none;color:#059669;font-weight:800;font-size:0.76rem;cursor:pointer;text-decoration:underline;">🎯 İlk Boş Soruya Git (${emptyCount} Boş)</button>` : ''}
          </div>
        `;

        bodyHtml = `
          ${bState.retryQuestions ? `
            <div style="background:#fff7ed; border:1.5px solid #ea580c; color:#9a3412; padding:8px 12px; border-radius:8px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; font-weight:800;">
              <span>🔁 6306 YANLIŞLARIMI TEKRAR ÇÖZ MODU (${total} Soru)</span>
              <button type="button" onclick="kd6306ExitRetry()" style="background:#ea580c; color:#fff; border:none; padding:4px 10px; border-radius:5px; font-size:0.74rem; font-weight:800; cursor:pointer;">✕ Ana Tablete Dön</button>
            </div>
          ` : ''}

          <div class="kd-exam-stat-bar">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kd-stat-pill" style="background:#064e3b; color:#6ee7b7;">📍 Soru ${qIdx + 1} / ${total}</span>
              <span class="kd-stat-pill" style="background:#14532d; color:#86efac;">✅ Doğru: ${okCount}</span>
              <span class="kd-stat-pill" style="background:#7f1d1d; color:#fca5a5;">❌ Yanlış: ${errCount}</span>
              <span class="kd-stat-pill" style="background:#334155; color:#cbd5e1;">⚪ Boş: ${emptyCount}</span>
              <span class="kd-stat-pill" style="background:#fbbf24; color:#0f172a;">🏆 Puan: ${score} / 100</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <button type="button" onclick="kd6306TogglePalette()" style="background:#334155; color:#f8fafc; border:1px solid #64748b; padding:5px 10px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">🔢 Optik Palet ${bState.paletteOpen ? '▴' : '▾'}</button>
              <button type="button" onclick="kd6306ToggleReport(true)" style="background:#0284c7; color:#ffffff; border:none; padding:5px 11px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">📊 Karneyi Gör</button>
              <button type="button" onclick="kd6306RestartToFirst()" style="background:#dc2626; color:#ffffff; border:none; padding:5px 11px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;">🔄 Sınavı Tekrar Başlat</button>
            </div>
          </div>

          ${palHtml}

          <div id="kd6306ActiveQCard" class="kd-exam-qcard" style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #f1f5f9;">
              <span style="background:#ecfdf5; color:#047857; border:1px solid #6ee7b7; font-size:0.74rem; font-weight:800; padding:3px 10px; border-radius:99px;">⚖️ ${esc(item.topic)}</span>
              <span style="font-size:0.75rem; font-weight:800; color:#64748b;">${locked ? '🔒 Cevap Kilitlendi' : `Değer: ${pointPerQ} Puan`}</span>
            </div>

            <div style="font-size:1.02rem; font-weight:800; color:#0f172a; line-height:1.52; margin-bottom:14px;">
              <span style="color:#059669; margin-right:4px;">Soru ${qIdx + 1}:</span> ${esc(item.q)}
            </div>

            <div>${optsHtml}</div>
            ${expHtml}

            <div style="margin-top:16px; padding-top:12px; border-top:1.5px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <button type="button" onclick="kd6306GoToQuestion(${qIdx - 1})" ${qIdx === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;background:#cbd5e1;color:#475569;border:none;padding:8px 16px;border-radius:8px;font-weight:800;"' : 'style="background:#1e293b;color:#ffffff;border:none;padding:8px 16px;border-radius:8px;font-weight:800;cursor:pointer;"'}>◀ Önceki Soru</button>
              <span style="font-size:0.78rem; font-weight:800; color:#475569;">İlerleme: ${ansCount} / ${total} Yanıtlandı</span>
              ${qIdx < total - 1
                ? `<button type="button" onclick="kd6306GoToQuestion(${qIdx + 1})" style="background:linear-gradient(135deg,#059669 0%,#047857 100%);color:#ffffff;border:none;padding:8px 18px;border-radius:8px;font-weight:800;cursor:pointer;">Sonraki Soru (${qIdx + 2}/${total}) ▶</button>`
                : `<button type="button" onclick="kd6306ToggleReport(true)" style="background:linear-gradient(135deg,#d97706 0%,#b45309 100%);color:#ffffff;border:none;padding:8px 18px;border-radius:8px;font-weight:900;cursor:pointer;">🏁 Sınavı Tamamla ve Karneyi Gör</button>`}
            </div>
          </div>
        `;
      }
    }

    mount.innerHTML = `
      <div class="kd-exam-shell" style="border-color:#10b981; background:linear-gradient(180deg,#022c22 0%,#0f172a 100%);">
        <div>
          <span style="background:#34d399; color:#022c22; font-size:0.72rem; font-weight:900; padding:3px 10px; border-radius:6px;">⚖️ 6306 SAYILI KANUN &amp; ÇIKMIŞ SORULAR ÖZEL SORU BANKASI</span>
          <h2 style="color:#ffffff !important; border:none !important; margin:6px 0 2px 0 !important; padding:0 !important; font-size:1.22rem !important;">
            Çıkmış Kurum/Lisanslama Soruları ve 6306 Sayılı Kanun Madde-Madde Sınav Tabletleri
          </h2>
          <p style="margin:0; font-size:0.82rem; color:#a7f3d0;">7471, 7534 ve 7566 sayılı Kanun değişiklikleri ile 2026 Danıştay kararlarına tam uyumlu özel uzmanlık soru bankası.</p>
        </div>
        <div class="kd-exam-tab-bar" style="grid-template-columns:repeat(4, minmax(0, 1fr));">${tabsHtml}</div>
        <div class="kd-exam-screen">${bodyHtml}</div>
      </div>
    `;
  }

  // Sağ panel "🎯 Açan Satır" ve "✕ Kapat" butonlarının 6306 sekmesi açıkken aktif 6306 sorusunu koruması
  function hookSplitButtonsFor6306Mount() {
    const is6306Visible = () => {
      const m = document.getElementById('kdExam6306BankMount');
      return !!(m && m.style.display !== 'none');
    };

    if (typeof window.scrollToSplitSource === 'function' && !window.scrollToSplitSource._b6306Hooked) {
      const orig = window.scrollToSplitSource;
      window.scrollToSplitSource = function() {
        if (is6306Visible()) { align6306QuestionCardToTop(true); return; }
        orig.apply(this, arguments);
      };
      window.scrollToSplitSource._b6306Hooked = true;
    }

    ['closeSplitPanel', 'toggleSplitWidth'].forEach(fn => {
      if (typeof window[fn] === 'function' && !window[fn]._b6306Hooked) {
        const orig = window[fn];
        window[fn] = function() {
          const vis = is6306Visible();
          orig.apply(this, arguments);
          if (vis) [60, 290].forEach(d => setTimeout(() => align6306QuestionCardToTop(d === 290), d));
        };
        window[fn]._b6306Hooked = true;
      }
    });
  }

  window.kdRender6306BankCenter = render6306BankCenter;
  window.kdMount6306BankIfReady = function() {
    register6306LawCardsIntoSystem();
    hookSplitButtonsFor6306Mount();
    updateTotal6306CountBadge();
    render6306BankCenter();
  };

  loadB6306State();
  window.register6306TabletQuestions('cikmis40', RAW_CIKMIS_40);

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => setTimeout(window.kdMount6306BankIfReady, 820));
  } else {
    setTimeout(window.kdMount6306BankIfReady, 150);
  }
})();
// ============================================================================
// ADIM 2: TABLET 2 — 6306 SAYILI KANUN BÖLÜM 1 (MADDE 1 – MADDE 6/10) • 40 SORU
// ============================================================================
(function load6306KanunBolum1Questions() {
  const RAW_KANUN_1_40 = [
    [
      'Madde 1–2 • Amaç ve Tanımlar',
      '6306 sayılı Kanun’un 2. maddesinde 7153 ve 7471 sayılı Kanunlarla yapılan değişiklikler sonrasında "Rezerv Yapı Alanı" tanımı bakımından aşağıdakilerden hangisi doğrudur?',
      [
        'Yalnızca yeni yerleşim alanı olarak kullanılmak üzere Hazine ve Maliye Bakanlığının uygun görüşüyle belirlenen alanlardır.',
        'Bu Kanun uyarınca gerçekleştirilecek uygulamalarda kullanılmak üzere, TOKİ’nin veya İdarenin talebine bağlı olarak veya resen Bakanlıkça belirlenen alanlardır.',
        'Yalnızca üzerinde hiçbir yapı bulunmayan mera vasıflı alanlardan Cumhurbaşkanınca belirlenen alanlardır.',
        'Büyükşehir belediye meclisince imar planı tadilatıyla belirlenen kentsel gelişim alanlarıdır.'
      ],
      1,
      '7153 s.K. ile "Maliye Bakanlığının uygun görüşü" ve 7471 s.K. ile "yeni yerleşim alanı olarak" ibareleri tanımdan çıkarılmıştır. Güncel Kanun m.2/1-c uyarınca rezerv yapı alanı; TOKİ veya İdarenin talebine bağlı olarak veya resen Bakanlıkça belirlenir (mevcut yerleşim yerlerinde de belirlenebilir).',
      'kanun-m1-2'
    ],
    [
      'Madde 1–2 • Amaç ve Tanımlar',
      '6306 sayılı Kanun’un 2. maddesine göre büyükşehir olmayan illerde, "belediye ve mücavir alan sınırları dışında" kalan yerlerde Kanun uygulamasında "İdare" aşağıdakilerden hangisidir?',
      [
        'Köy muhtarlığı ihtiyar heyeti',
        ' Çevre, Şehircilik ve İklim Değişikliği İl Müdürlüğü',
        'İl özel idareleri',
        'İlçe kaymakamlığı'
      ],
      2,
      'Kanun m.2/1-b uyarınca İdare; belediye ve mücavir alan sınırları içinde belediyeleri, bu sınırlar dışında il özel idarelerini, büyükşehirlerde büyükşehir belediyelerini (ve Bakanlıkça yetkilendirilirse büyükşehir ilçe belediyelerini) ifade eder.',
      'kanun-m1-2'
    ],
    [
      'Madde 1–2 • Amaç ve Tanımlar',
      '6306 sayılı Kanun m.2/1-d uyarınca bir yapının "Riskli Yapı" olarak tespit edilebilmesi için ilmî ve teknik verilere dayanılarak belirlenmesi gereken iki alternatif kriter nedir?',
      [
        'Ekonomik ömrünü tamamlamış olması ya da yıkılma veya ağır hasar görme riski taşıması',
        'Ruhsatsız inşa edilmiş olması ya da imar planındaki çekme mesafelerini ihlal etmesi',
        'En az 25 yaşında olması ya da kat mülkiyetinin henüz kurulmamış olması',
        'Zemin katında ticari işyeri bulunması ya da bodrum katının su alması'
      ],
      0,
      'Kanun m.2/1-d uyarınca riskli yapı; riskli alan içinde veya dışında olup "ekonomik ömrünü tamamlamış olan" ya da "yıkılma veya ağır hasar görme riski taşıdığı" ilmî ve teknik verilere dayanılarak tespit edilen yapıdır.',
      'kanun-m1-2'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      '6306 sayılı Kanun m.3/1 uyarınca riskli yapıların resen veya süre verilerek tespit ettirilmesi yetkisi hakkında aşağıdakilerden hangisi doğrudur?',
      [
        'Başkanlık veya İdare maliklere süre vererek tespit isteyemez; yalnızca malik başvurusu beklenir.',
        'Süre verilmesine rağmen maliklerce tespit yaptırılmazsa bina tespit yapılmadan doğrudan riskli kabul edilir.',
        'Başkanlık, belirlediği alanlardaki riskli yapıların tespitini İdareden isteyemez.',
        'Başkanlık/İdare süre vererek maliklerden tespit isteyebilir, sürede yaptırılmazsa tespit Başkanlıkça/İdarece yapılır veya yaptırılır; Başkanlık ayrıca belirlediği alanlardaki tespitleri süre vererek İdareden de isteyebilir.'
      ],
      3,
      'Kanun m.3/1 uyarınca Başkanlık/İdare riskli yapı tespitini resen yapabileceği gibi süre vererek maliklerden de isteyebilir; yaptırılmazsa Başkanlıkça/İdarece yapılır veya yaptırılır. Başkanlık belirlediği alanlardaki tespitleri süre vererek İdareden de isteyebilir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      '6306 sayılı Kanun m.3/2’ye göre riskli yapı tespit işlemi; tutanağın yapıya asılması, maliklere e-Devlet Kapısı üzerinden bildirilmesi ve ilgili muhtarlıkta 15 gün ilan edilmesi dışında ayrıca nerede ve kaç gün ilan edilir?',
      [
        'Resmî Gazete’de 7 gün süre ile',
        'Kentsel Dönüşüm Başkanlığının internet sayfasında 15 gün süre ile',
        'Tapu ve Kadastro Genel Müdürlüğü ilan panosunda 30 gün süre ile',
        'Yerel gazetede art arda 3 gün süre ile'
      ],
      1,
      'Kanun m.3/2 son cümlesi uyarınca riskli yapılar, muhtarlık ilanı ve e-Devlet bildiriminin yanı sıra ayrıca Başkanlığın internet sayfasında da 15 gün süre ile ilan edilir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      'Riskli alanlarda ve rezerv yapı alanlarında olup Hazinenin özel mülkiyetinde bulunan taşınmazların (189 ve 2565 sayılı kanunlar kapsamındakiler dâhil) Başkanlığa devri Kanun m.3/3’e göre nasıl gerçekleşir?',
      [
        'Tamamı yalnızca TBMM tarafından çıkarılacak özel kanunla devredilir.',
        'Kamu idarelerine tahsisli olanlar belediye encümeni kararıyla, tahsissiz olanlar mahkeme kararıyla devredilir.',
        'Kamu idarelerine tahsisli olanlar Cumhurbaşkanı kararıyla; tahsisli olmayanlar ise ilgili kamu idaresinin görüşü alınarak Başkanlığa devredilir (veya Başkanlığın talebiyle TOKİ ve İdareye bedelsiz devredilebilir).',
        'Askerî yasak bölgelerdeki hiçbir Hazine taşınmazı Cumhurbaşkanı kararıyla dahi devredilemez.'
      ],
      2,
      'Kanun m.3/3-a ve b bentleri uyarınca (189 ve 2565 s.K. kapsamındaki yerler dâhil) Hazinenin özel mülkiyetindeki taşınmazlardan kamu idarelerine tahsisli olanlar Cumhurbaşkanı kararıyla, tahsisli olmayanlar ilgili kamu idaresinin görüşü alınarak Başkanlığa devredilir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      '6306 sayılı Kanun m.3/4’e göre uygulama alanlarında yer alan veya Başkanlıkça bu Kanun kapsamında kullanılmak üzere belirlenen "tescil dışı alanlar" hakkında hangi sırayla işlem yapılır?',
      [
        'Tapuda önce Hazine adına tescil edilir; ardından Başkanlığa devredilir veya Başkanlığın talebi üzerine TOKİ’ye ve İdareye bedelsiz olarak devredilebilir.',
        'Hazine adına tescil edilmeden doğrudan yüklenici müteahhit adına tescil edilir.',
        'Açık artırma ile üçüncü şahıslara satıldıktan sonra tapuya tescil edilir.',
        'Yalnızca yeşil alan olarak bırakılır, hiçbir kurum adına tescil edilemez.'
      ],
      0,
      'Kanun m.3/4 (7471 s.K. değişikliği) uyarınca tescil dışı alanlar, tapuda Hazine adına tescil edildikten sonra Başkanlığa devredilir veya Başkanlığın talebi üzerine TOKİ\'ye ve İdareye bedelsiz devredilebilir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      'Kanun m.3/5 uyarınca tahsis ve devir tarihinden itibaren kaç yıl içinde (ve gerekli görülen hâllerde uzatılan süre içinde) maksadına uygun olarak kullanılmadığı Başkanlıkça tespit edilen kamu/Hazine taşınmazları hakkında ne işlem yapılır?',
      [
        '1 yıl içinde kullanılmazsa rayiç bedeli ilgili belediyeden tahsil edilir.',
        '2 yıl içinde kullanılmazsa 4734 sayılı Kanuna göre ihale edilir.',
        '3 yıl içinde kullanılmazsa bedelsiz olarak ve resen tapuda Hazine adına tescil edilir veya önceki maliki olan kamu idaresine devredilir.',
        '5 yıl içinde kullanılmazsa imar planı iptal edilir.'
      ],
      2,
      'Kanun m.3/5 uyarınca tahsis ve devir tarihinden itibaren 3 yıl içinde (ve uzatılan sürede) maksadına uygun kullanılmadığı Başkanlıkça tespit edilen taşınmazlar, bedelsiz ve resen Hazine adına tescil veya önceki maliki kamu idaresine devredilir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      'Riskli alanlarda ve riskli yapılarda yaşayanların nakledilmesi için Başkanlıkça ihtiyaç duyulan 4342 sayılı Mera Kanunu kapsamındaki taşınmazlar hakkında Kanun m.3/6’ya göre nasıl uygulama yapılır?',
      [
        'Mera vasıflı taşınmazlar kentsel dönüşüm nakillerinde kesinlikle kullanılamaz.',
        '4342 sayılı Kanunun 14/1-g bendindeki alanlardan sayılarak tahsis amaçları aynı maddeye göre değiştirilip tapuda Hazine adına tescil edilir ve 6306 sayılı Kanuna göre uygulama yapılır.',
        'Ot bedelinin 10 katı ödenmek şartıyla doğrudan özel müteahhit adına tescil edilir.',
        'Yalnızca geçici çadır/konteyner alanı olarak en fazla 6 ay kullanılabilir.'
      ],
      1,
      'Kanun m.3/6 uyarınca ihtiyaç duyulan mera alanları, 4342 sayılı Mera Kanunu m.14/1-g kapsamındaki alanlardan sayılarak tahsis amaçları değiştirilip Hazine adına tescil edilir ve bu taşınmazlarda 6306 sayılı Kanuna göre uygulamada bulunulur.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/1–7 • Tespit, Tebliğ ve Taşınmaz Devri',
      '6306 sayılı Kanun m.3/7 uyarınca gerçek veya özel hukuk tüzel kişilerinin kendi mülkiyetlerindeki taşınmazların "rezerv yapı alanı" olarak belirlenmesini talep edebilmeleri için, yapılaşmaya esas arsa m²’sinin %30’unun mülkiyet devrine alternatif olan diğer yasal seçenek nedir?',
      [
        'İnşaat maliyetinin %6’sı oranında banka teminat mektubu sunulması',
        'Alandaki yolların ve parkların yapımının üstlenilmesi',
        'Belediyeye %45 oranında Düzenleme Ortaklık Payı (DOP) terk edilmesi',
        'Aynı miktarın (%30 arsa m²’sinin) değerinin dönüşüm projeleri özel hesabına gelir kaydedilmek üzere Başkanlığa verilmesi'
      ],
      3,
      'Kanun m.3/7 uyarınca özel rezerv yapı alanı talebinde; yapılaşmaya esas arsa m²\'sinin %30\'unun mülkiyetinin devrine muvafakat edilmesi VEYA aynı miktarın değerinin dönüşüm projeleri özel hesabına gelir kaydedilmek üzere Başkanlığa verilmesi gerekir.',
      'kanun-m3-1-7'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '6306 sayılı Kanun m.3/8-a uyarınca görevini mevzuata uygun yerine getirmeyen lisanslı kurum veya kuruluşlara aşağıdaki fiillerden hangisi işlendiğinde "yazılı uyarı cezası" verilir?',
      [
        'Yapı maliki olmayan birinin talebine istinaden riskli yapı tespiti yapılması',
        'Yapıda teknik inceleme yapılmadan riskli yapı tespit raporu hazırlanması',
        'Mevcut olmayan bir yapı hakkında riskli yapı tespit raporu hazırlanması',
        'Lisans başvurusunda gerçeğe aykırı bilgi ve belge sunulması'
      ],
      0,
      'Kanun m.3/8-a\'ya göre yazılı uyarı gerektiren 3 fiil: 1) Rapor eksikliklerinin sürede düzeltilmemesi, 2) Yapı maliki olmayan birinin talebiyle tespit yapılması, 3) Daha önce tespite konu edilmiş yapıya ikinci kez tespit yapılmasıdır. (B şıkkı idari para cezası, C ve D şıkları lisans iptali gerektirir).',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '6306 sayılı Kanun m.3/8-b uyarınca aşağıdaki fiillerden hangisi lisanslı kurum veya kuruluşa "idari para cezası" (15.000 TL baz tutar + yıllık yeniden değerleme artışı) verilmesini gerektirir?',
      [
        'Lisanslandırma şartlarının kaybedilmesi üzerine verilen sürede şartların sağlanmaması',
        'Riskli yapı tespit raporundaki teknik eksikliklerin ilk kez verilen sürede düzeltilmemesi',
        'Verilerin eksik veya yanlış alınarak hesap yapılması neticesinde riskli bir yapının risksiz veya risksiz bir yapının riskli olarak tespit edilmiş olması',
        'Daha önce üç defa idari para cezası alınmış olması'
      ],
      2,
      'Kanun m.3/8-b\'ye göre idari para cezası gerektiren 3 fiil: 1) İki yazılı uyarıdan sonra uyarı gerektiren yeni bir fiil, 2) Eksik/yanlış veriyle riskli yapının risksiz veya risksizin riskli tespit edilmesi, 3) Yapıda teknik inceleme yapılmadan rapor hazırlanmasıdır.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '6306 sayılı Kanun m.3/8-c’ye göre bir lisanslı kuruluşun para cezası tekerrürü nedeniyle "lisans iptali" cezası alabilmesi için daha önce kaç defa idari para cezası almış olması gerekir ve aşağıdaki tekil fiillerden hangisi doğrudan lisans iptali sebebidir?',
      [
        'Daha önce 2 defa para cezası almış olması – Malik olmayan birinin talebiyle tespit yapılması',
        'Daha önce 3 defa para cezası almış olması – Mevcut olmayan bir yapı hakkında riskli yapı tespit raporu hazırlanması',
        'Daha önce 4 defa para cezası almış olması – Raporun 10 iş günü gecikmeyle sisteme yüklenmesi',
        'Daha önce 5 defa para cezası almış olması – Adres değişikliğinin geç bildirilmesi'
      ],
      1,
      'Kanun m.3/8-c uyarınca lisans iptali gerektiren 4 hal: 1) Kaybedilen şartların sürede sağlanmaması, 2) Başvuruda gerçeğe aykırı belge sunulması, 3) Mevcut olmayan yapıya rapor hazırlanması, 4) Daha önce 3 defa idari para cezası alınmış olmasıdır.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '4708 sayılı Yapı Denetimi Hakkında Kanuna göre izin belgesi almış olup aynı zamanda riskli yapı tespiti lisansı bulunan bir yapı denetim veya laboratuvar kuruluşunun 4708 sayılı Kanuna göre "yeni iş almaktan men" veya "izin belgesi iptali" cezası alması (Kanun m.3/8-ç) riskli yapı lisansını nasıl etkiler?',
      [
        '4708 sayılı Kanun ayrı bir kanun olduğu için riskli yapı tespiti faaliyetini hiçbir şekilde etkilemez.',
        'Yeni iş almaktan men cezası alsa bile riskli yapı tespitine devam edebilir; yalnız para cezası öder.',
        'Yeni iş almaktan men cezası alması doğrudan ve kalıcı olarak riskli yapı lisansının iptaline yol açar.',
        'Yeni iş almaktan men cezası süresince riskli yapı tespiti faaliyetinde de bulunamaz; 4708 izin belgesinin iptal edilmesi durumunda ise riskli yapı tespiti lisansı da iptal edilir.'
      ],
      3,
      'Kanun m.3/8-ç uyarınca 4708 sayılı Kanuna göre belirli bir süre yeni iş almaktan men cezası alan yapı denetim ve laboratuvar kuruluşları aynı süre içinde riskli yapı tespiti yapamazlar; izin belgeleri iptal edilirse riskli yapı lisansları da iptal edilir.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '6306 sayılı Kanun m.3/9’a göre lisanslı kuruluşlara verilen idari para cezalarının ödeme süresi, itiraz süresi/mercii ve mahkeme kararının kesinliği hakkında aşağıdakilerden hangisi doğrudur?',
      [
        'Tebliğden itibaren 1 ay içinde ödenir; 30 gün içinde yetkili idare mahkemesine itiraz edilebilir ve mahkeme kararı kesindir.',
        'Tebliğden itibaren 15 gün içinde ödenir; 15 gün içinde sulh ceza hâkimliğine itiraz edilir ve istinaf yolu açıktır.',
        'Tebliğden itibaren 60 gün içinde ödenir; 60 gün içinde Danıştay’da dava açılır.',
        'Savunma alınmadan resen kesilir; 7 gün içinde vergi mahkemesine itiraz edilir.'
      ],
      0,
      'Kanun m.3/9 uyarınca cezalar kuruluşun savunması alınarak verilir; idari para cezası tebliğden itibaren 1 ay içinde ödenir (ödenmezse 6183 s.K. ile vergi dairesince tahsil edilir). 30 gün içinde yetkili idare mahkemesine itiraz edilebilir ve itiraz üzerine verilen mahkeme kararları kesindir.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      'Kanun m.3/10 uyarınca riskli yapı tespiti lisansı iptal edilen kurum ve kuruluşların, iptal tarihinden önce hazırladıkları raporlarda tespit edilen teknik eksiklikler nasıl tamamlanır?',
      [
        'Eski raporların tamamı hükümsüz sayılır ve malikler yeniden ücret ödeyerek başka kuruluşa başvurur.',
        'Eksiklikleri doğrudan Tapu Müdürlüğü memurları resen düzeltir.',
        'Lisansı iptal edilen kuruluşlar, yeni riskli yapı tespiti işi almamak kaydıyla, daha önce hazırladıkları raporlarda tespit edilen eksiklikleri tamamlayıncaya kadar faaliyetlerine devam edebilirler.',
        'Raporlar tamamlanmadan bina doğrudan yıkıma gönderilir.'
      ],
      2,
      'Kanun m.3/10 uyarınca vatandaşların mağdur olmaması için lisansı iptal edilen kurum ve kuruluşlar, yeni iş almamak kaydıyla daha önce hazırladıkları raporlardaki eksiklikleri tamamlayıncaya kadar faaliyetlerine devam edebilirler.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      '6306 sayılı Kanun m.3/11’e göre lisansı iptal edilen bir kuruluşun ortakları, bu kuruluştaki hisselerini devretseler dahi kaç yıl süre ile başka bir lisanslı kuruluşa ortak olamaz ve riskli yapı tespitinde görev alamazlar?',
      [
        '1 yıl',
        '2 yıl',
        '3 yıl',
        '5 yıl'
      ],
      3,
      'Kanun m.3/11 uyarınca lisansı iptal edilen kuruluşun ortakları, hisselerini devretseler dahi 5 yıl süre ile başka bir lisanslı kuruluşa ortak olamazlar, kurdukları kuruluşlara lisans verilmez ve riskli yapı tespitinde görev alamazlar.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 3/8–12 • Lisanslı Kuruluş İdari Cezaları',
      'Kanun m.3/12’ye göre lisanslı kuruluşlara iki kez hatalı/incelemesiz rapor nedeniyle para cezası verilmesine sebep olan veya mevcut olmayan bir yapı hakkında rapor hazırlayan mühendisler kaç yıl süreyle yasaklı olur ve durumları hangi kuruma bildirilir?',
      [
        '1 yıl süreyle – Çalışma ve Sosyal Güvenlik Bakanlığına',
        '3 yıl süreyle – İlgili meslek odasına',
        '5 yıl süreyle – Yükseköğretim Kuruluna (YÖK)',
        'Ömür boyu – Ticaret Sicil Müdürlüğüne'
      ],
      1,
      'Kanun m.3/12 uyarınca bu mühendisler 3 yıl süre ile başka bir lisanslı kuruluşta görev alamaz/ortak olamazlar (ortaklara 5 yıl, mühendislere 3 yıl!); durumları kendi mevzuatına göre işlem yapılmak üzere ilgili meslek odasına bildirilir.',
      'kanun-m3-8-12'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      '6306 sayılı Kanun m.4/2 uyarınca, Kanun m.3/3 kapsamında Başkanlığa devri öngörülen Hazine taşınmazları hakkında devir işlemleri sonuçlandırılıncaya kadar aşağıdaki kısıtlamalardan hangisi uygulanır?',
      [
        'Satılamaz, kiraya verilemez, tahsis edilemez, ön izne veya irtifak hakkına konu edilemez.',
        'Üzerinde 3 yıla kadar geçici ticari kira sözleşmesi yapılabilir.',
        'Belediyelerce üçüncü kişilere kat karşılığı ihale edilebilir.',
        'Yalnızca satış yapılamaz; ancak üst hakkı (irtifak) tesis edilebilir.'
      ],
      0,
      'Kanun m.4/2 uyarınca m.3/3\'te belirtilen taşınmazlar, devir işlemleri sonuçlandırılıncaya kadar satılamaz, kiraya verilemez, tahsis edilemez, ön izne veya irtifak hakkına konu edilemez.',
      'kanun-m4-5'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      'Kanun m.4/3 metnine göre uygulama sırasında Kanun kapsamındaki alanlardaki yapılar ile riskli yapılara elektrik, su ve doğal gaz verilmemesi ve hizmetlerin durdurulması için Başkanlık, TOKİ veya İdare talebi yanında kimin görüşünün alınması öngörülmüştür?',
      [
        'Enerji Piyasası Düzenleme Kurumunun',
        'Bölge İdare Mahkemesinin',
        'Hak sahiplerinin',
        'Tapu ve Kadastro Genel Müdürlüğünün'
      ],
      2,
      'Kanun m.4/3 lafzında; "Uygulama sırasında Başkanlık, TOKİ veya İdare tarafından talep edilmesi hâlinde, hak sahiplerinin de görüşü alınarak, bu Kanun kapsamında bulunan alanlardaki yapılar ile riskli yapılara elektrik, su ve doğal gaz verilmez ve verilen hizmetler kurum ve kuruluşlar tarafından durdurulur" hükmü yer alır.',
      'kanun-m4-5'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      '7471 sayılı Kanun değişikliğiyle 6306 sayılı Kanun m.5/1 ve 5/2’ye eklenen "yapım için yapılacak yardım" ile malik/kiracı dışındaki kullanıcılara "enkaz bedeli ödenmesi" ve "kredi faiz desteği verilmesi" usul ve esaslarını belirlemeye kim yetkilidir?',
      [
        'Belediye Meclisi',
        'Cumhurbaşkanı',
        'Bankacılık Düzenleme ve Denetleme Kurumu (BDDK)',
        'İl Mahalli İdareler Kurulu'
      ],
      1,
      'Kanun m.5/1 son cümlesi ve m.5/2 son cümlesi uyarınca yapım için yapılacak yardımın, enkaz bedeli ödenmesinin ve Dönüşüm Projeleri Özel Hesabından faiz desteği verilmesinin usul ve esasları Cumhurbaşkanınca belirlenir.',
      'kanun-m4-5'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      'Maliklere verilen (en çok 90 günlük) süre içinde riskli yapının yıktırılmaması nedeniyle tahliye ve yıktırma işlemleri mülki amirlerce gerçekleştirildiğinde, yıktırma masrafı ile gereken diğer yardım ve krediler ilk aşamada öncelikle hangi kaynaktan karşılanır?',
      [
        'Belediyenin emlak vergisi tahsilat hesabından',
        'AFAD acil müdahale ödeneğinden',
        'Yıkım müteahhidinin kendi öz sermayesinden',
        'Dönüşüm Projeleri Özel Hesabından (daha sonra maliklerden hisseleri oranında 6183 s.K.’ya göre tahsil edilmek üzere)'
      ],
      3,
      'Kanun m.5/3 ve m.5/4 uyarınca süresinde yıkılmayan yapıların tahliye ve yıkım masrafları öncelikle Dönüşüm Projeleri Özel Hesabından karşılanmak üzere mahallî idarelerin iştirakiyle mülki amirlerce yapılır/yaptırılır; ardından hisseleri oranında maliklerden 6183 sayılı Kanuna göre tahsil edilir.',
      'kanun-m4-5'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      '6306 sayılı Kanun m.5/4’e göre süresinde yıktırılmadığı tespit edilen riskli yapıların yıktırılması kural olarak Başkanlıkça yazılı olarak İdareye bildirilir. Uygulamanın gerektirmesi hâlinde Kentsel Dönüşüm Başkanlığının doğrudan yetkisi nedir?',
      [
        'Başkanlık; tespit, tahliye ve yıktırma iş ve işlemlerini bizzat da yapabilir.',
        'Başkanlık bizzat yıkım yapamaz; yalnızca belediyeye idari para cezası kesebilir.',
        'Başkanlık yıkım için mutlaka asliye hukuk mahkemesinden tahliye ilamı almak zorundadır.',
        'Başkanlık yalnız kamu binalarını yıkabilir, özel mülkiyete müdahale edemez.'
      ],
      0,
      'Kanun m.5/4 ikinci cümlesi uyarınca; uygulamanın gerektirmesi hâlinde Başkanlık, yukarıdaki fıkralarda belirtilen tespit, tahliye ve yıktırma iş ve işlemlerini bizzat da yapabilir.',
      'kanun-m4-5'
    ],
    [
      'Madde 4–5 • Kısıtlamalar, Tahliye ve Yıktırma',
      '7471 sayılı Kanun ile yeniden düzenlenen 6306 sayılı Kanun m.5/5 uyarınca, yapıların tahliyesine ve yıktırılmasına ilişkin tebligat ayni ve şahsi hak sahiplerine nasıl yapılır ve ne zaman tebliğ edilmiş sayılır?',
      [
        'Tapudaki adrese iadeli taahhütlü mektup gönderilir; postacı kapıya not bıraktığı gün tebliğ sayılır.',
        'Yalnızca bina yöneticisine noterden tebliğ edilir; 7 gün sonra tüm maliklere tebliğ edilmiş sayılır.',
        'Tutanak yapıya asılır, maliklere e-Devlet Kapısı üzerinden bildirilir ve ilgili muhtarlıkta 15 gün ilan edilir; muhtarlık ilanının son günü tebliğ edilmiş sayılır.',
        'e-Devlet mesajının gönderildiği günün ertesi sabahı tebliğ edilmiş sayılır.'
      ],
      2,
      'Kanun m.5/5 uyarınca tahliye ve yıktırma tebligatı; tutanağın yapıya asılması, e-Devlet üzerinden bildirilmesi ve muhtarlıkta 15 gün ilan edilmesiyle yapılır (ayrıca Başkanlık internet sayfasında 15 gün ilan edilir) ve muhtarlık ilanının son günü tebliğ sayılır.',
      'kanun-m4-5'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Üzerindeki bina yıkılarak arsa haline gelen taşınmazın sicilinde bulunan ipotek, haciz ve şerhler hisseler üzerinde devam eder. Kanun m.6/1’e göre yeni yapılar için "kat irtifakı ve kat mülkiyeti tesisi" safhasında bu hak ve şerhler tapuda nasıl işlenir?',
      [
        'Yeni binadaki müteahhit daireleri dâhil tüm bağımsız bölümlere eşit oranda dağıtılır.',
        'Muvafakat aranmaksızın, sadece söz konusu haklar ve şerhlerden yükümlü olan malike düşecek bağımsız bölümler üzerinde devam ettirilir.',
        'Alacaklının onayı olmadan yeni binada kat irtifakı kurulamaz.',
        'Kat irtifakı kurulduğu anda tüm özel banka ipotekleri bedelsiz silinir.'
      ],
      1,
      'Kanun m.6/1 (7181 s.K. ek cümlesi) uyarınca mevcut hak ve şerhler kat irtifakı/kat mülkiyeti tesisine engel olmaz; yeni kat irtifakı/mülkiyeti kurulurken muvafakat aranmaksızın sadece o şerhten yükümlü olan malike düşecek bağımsız bölümler üzerine taşınır.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '7471 sayılı Kanun ile 6306 sayılı Kanun m.6/1’e eklenen hükme göre; normal mevzuatta bütün maliklerin ve ilgililerin (%100) muvafakatiyle yürütülmesi gereken yıkım/yapım ruhsat ve izin işlemleri ile tevhit, ifraz, terk ve tescil işlemleri neye istinaden yapılır ve İdareye kanıt olarak ne sunulabilir?',
      [
        'Yalnızca mahkemeden alınacak kayyım ve tescil ilamına istinaden yapılır.',
        'En az 4/5 malik çoğunluğu aranır ve bütün maliklerin ıslak imzalı mimari projesi sunulur.',
        'Kat irtifakı kuruluncaya kadar hiçbir ruhsat başvurusu kabul edilmez.',
        'Hisseleri oranında paydaşların salt çoğunluğu (>%50) ile aldıkları karara istinaden yapılır; İdareye anlaşan maliklerce imzalı karar tutanağı veya anlaşan maliklere ait vekâletname/sözleşme örnekleri sunulabilir.'
      ],
      3,
      'Kanun m.6/1 (7471 s.K. ek cümleleri) uyarınca tüm izin, ruhsat, tevhit, ifraz, taksim, terk ve tescil işlemleri paydaşların >%50 salt çoğunluk kararına istinaden yürütülür; İdareye imzalı karar tutanağı veya anlaşan maliklere ait vekâletname/sözleşme örnekleri sunulabilir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/1 uyarınca salt çoğunlukla karar alan malikler; alınan kararı ve anlaşma şartlarını ihtiva eden teklifi (veya teklifin incelenebileceği yeri) karara katılmayan maliklere nasıl bildirir ve teklifin kabulü için kaç gün süre tanınır?',
      [
        'Tapuya e-tebligat bildirenlere e-tebligatla, diğerlerine noter vasıtasıyla veya ilgili muhtarlıkta 15 gün ilan edilmek suretiyle bildirilir; bildirimin yapıldığı/sayıldığı tarihten itibaren 15 gün kabul süresi verilir.',
        'Sadece apartman WhatsApp grubundan duyurulur ve 7 gün kabul süresi verilir.',
        'Resmî Gazete’de ilan edilir ve 30 gün kabul süresi verilir.',
        'Tapu müdürlüğünce telefonla bildirilerek 3 iş günü süre verilir.'
      ],
      0,
      'Kanun m.6/1 uyarınca alınan karar ve teklif katılmayanlara (e-tebligat adresi varsa elektronik tebligatla) noter vasıtasıyla veya muhtarlıkta 15 gün ilanla bildirilir; ilanın son günü bildirim sayılır ve takip eden 15 gün içinde kabul edilmezse arsa paylarının satılacağı ihtar edilir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/1’e göre açık artırma ile yapılan arsa payı satışının "satış bedelinin eksik hesaplandığı gerekçesi hariç olmak üzere" yargı kararıyla iptal edilmesi durumunda, payın eski maliki adına resen tescil edilip alıcı lehine kanuni ipotek kurulabilmesi hangi şartlara bağlıdır?',
      [
        'İptal davasının 7 gün içinde sonuçlanmış olmasına',
        'Eski malikin satış bedelini %50 fazlasıyla peşin yatırmış olmasına',
        'Satıştan sonra payın üçüncü bir kişiye devredilmemiş veya eski malik adına doğrudan tescilini hukuken ve/veya fiilen imkânsız hale getiren bir uygulamaya tabi tutulmamış olmasına',
        'Yeni binanın yapı kullanma izin belgesinin alınmış olmasına'
      ],
      2,
      'Kanun m.6/1 (7410 ve 7471 s.K. cümleleri) uyarınca eksik bedel hariç yargısal iptalde; pay satıştan sonra 3. bir kişiye devredilmemiş ve eski malik adına tescilini hukuken/fiilen imkânsız kılan bir uygulamaya tabi tutulmamışsa resen eski malike döner ve satış bedeli iade edilinceye kadar alıcı lehine kanuni ipotek tescil edilir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Açık artırma pay satışının mahkemece "satış bedelinin eksik hesaplandığı" gerekçesiyle iptal edilmesi veya bu gerekçeyle Başkanlık/İdare aleyhine tazminata hükmedilmesi halinde Kanun m.6/1’e göre karar nasıl uygulanır?',
      [
        'İhale tamamen bozulur ve inşaat yıkılarak arsa eski haline getirilir.',
        'Tapu tescili bozulmaz; bedel farkı, Başkanlığın/İdarenin bildirim tarihinden itibaren en geç 15 gün içinde hisseyi satın alan malik tarafından hissesi satılan eski malike ödenir (ödenmezse İdare ödeyip alıcıdan tahsil eder).',
        'Bedel farkı tüm apartman maliklerinden eşit olarak toplanır.',
        'Fark tutarı değerleme şirketinin mesleki sorumluluk sigortasından kesilir, alıcı malikten istenemez.'
      ],
      1,
      'Kanun m.6/1 (7471 s.K. ek cümleleri) uyarınca eksik bedel gerekçeli iptallerde kentsel dönüşümün durmaması için tapu alıcıda kalır; mahkemece belirlenen bedel farkı Başkanlık/İdare bildiriminden itibaren en geç 15 gün içinde hisseyi satın alan malik tarafından eski malike ödenir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Kanun m.6/2 uyarınca tapuda mülkiyet hanesi açık olan, mirasçısı belirli olmayan, kayyım tayin edilmiş, ihtilaflı veya kayıtlı maliki vefat etmiş taşınmazlarda kamulaştırma ve Kanun kapsamındaki diğer işlemler için Başkanlık, TOKİ veya İdare aşağıdakilerden hangisine yetkilidir?',
      [
        'Taşınmazı bedelsiz olarak belediye mülkiyetine geçirmeye',
        'Mirasçılar kendiliğinden başvurana kadar projeyi süresiz durdurmaya',
        'Diğer hissedarların paylarını da bedelsiz iptal etmeye',
        'Mirasçılık belgesi çıkartmaya, kayyım tayin ettirmeye, tapuda kayıtlı son malike göre işlem yapmaya ve gerektiğinde idari müracaat veya dava yoluyla kayıt düzeltme istemeye'
      ],
      3,
      'Kanun m.6/2 uyarınca Başkanlık, TOKİ veya İdare; kamulaştırma ve Kanun kapsamındaki diğer işlemlerin tıkanmaması için mirasçılık belgesi çıkartmaya, kayyım tayin ettirmeye, tapudaki son malike göre işlem yapmaya ve kayıt düzeltme istemeye yetkilidir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/2 kapsamında yürütülen kamulaştırma işlemlerinde Başkanlık, TOKİ veya İdare ile ilgililer arasında anlaşma (uzlaşma) sağlanması hâlinde tescil işlemi nasıl tamamlanır?',
      [
        'Taşınmazın tescil veya terkinine ilişkin ferağ ve muvafakati de ihtiva eden sözleşme ve uzlaşma tutanağı tanzim edilerek tapu müdürlüğüne gönderilir ve kamulaştırma resen tapu siciline işlenir.',
        'Tarafların ayrıca noterde düzenleme şeklinde satış vaadi imzalaması ve asliye hukuk mahkemesinden tescil kararı alması gerekir.',
        'Uzlaşma sağlansa bile malikin bizzat tapu müdürlüğüne gidip resmi senet imzalaması zorunludur.',
        'Kamulaştırma tescili ancak yeni bina tamamlanıp iskân alındıktan sonra yapılabilir.'
      ],
      0,
      'Kanun m.6/2 son cümlesi uyarınca uzlaşma sağlanması halinde ferağ ve muvafakati de içeren sözleşme ve uzlaşma tutanağı düzenlenip tapu müdürlüğüne gönderilir ve kamulaştırma resen tapu siciline işlenir.',
      'kanun-m6-1-2'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Kanun m.6/3 (7471 s.K. ek cümlesi) uyarınca Başkanlıkça yürütülen uygulamalarda 775 sayılı Gecekondu Kanununa göre yoksul veya dar gelirli kabul edilenlere verilecek bağımsız bölümün paylı mülkiyet esaslarına göre Başkanlık ile hisseli olması durumunda hangi koruma uygulanır?',
      [
        'Başkanlık hissesi 10 yıl sonunda bedelsiz olarak hak sahibine bağışlanır.',
        'Eski taşınmazdaki ipotek ve hacizler Başkanlık hissesi üzerine geçirilir.',
        'Eski taşınmazdaki ipotek/haciz şerhleri sadece hak sahibinin hissesi üzerinde devam ettirilir ve üzerine kayıtlı ikamet edebileceği başka konutu yoksa hak sahibine (evli ise kendisi ve eşine) TMK hükümlerine göre oturma hakkı tanınır.',
        'Hak sahibi daireyi üçüncü kişilere ticari işyeri olarak kiraya verebilir.'
      ],
      2,
      'Kanun m.6/3 son cümlesi uyarınca takyidatlar sadece hak sahibinin kendi hissesi üzerinde devam eder; üzerine kayıtlı ikamet edebileceği başka bir konutu yoksa hak sahibine (evli ise hak sahibi ve eşine) 4721 s. TMK hükümlerine göre oturma (sükna) hakkı tanınır.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/4’e göre uygulama alanlarında yapımı gerçekleştirilen bağımsız bölümlerin bedellerinin; illerdeki ekonomik durum, tabii afet koşulları ve kişilerin mal varlığı/geliri gözetilerek "yapım maliyetlerinin/rayiç değerinin altında tespit edilmesine" ve sosyal donatı/altyapı harcamalarının maliyete dâhil edilmemesine kim karar verebilir?',
      [
        'Belediye Encümeni',
        'Cumhurbaşkanı',
        'Kentsel Dönüşüm Müdürü',
        'SPK Değerleme Uzmanı'
      ],
      1,
      'Kanun m.6/4 uyarınca bağımsız bölüm bedellerinin yapım maliyetlerinin/rayiç değerinin altında tespit edilmesine ve sosyal donatı/altyapı harcamalarının uygulama maliyetine dâhil edilmemesine Cumhurbaşkanı kararı ile hükmedilebilir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Kanun m.6/5-c ve ğ bentlerine göre Kentsel Dönüşüm Başkanlığının uygulama alanlarındaki taşınmaz mülkiyetini "menkul değere dönüştürme" yetkisi ile parselasyon planlarındaki "Düzenleme Ortaklık Payı (DOP)" kesintisi yetkisi hakkında hangisi doğrudur?',
      [
        'Mülkiyeti malik rızası olmadan resen menkul değere dönüştürebilir; DOP kesintisi yapamaz.',
        'Menkul değere dönüştürme yasaktır; daha önce %45 DOP kesilmiş arsadan ikinci kez %45 DOP kesebilir.',
        'Her iki işlem için de asliye ticaret mahkemesi kararı gerekir.',
        'Taşınmaz mülkiyetini "anlaşma sağlanmak kaydı ile" menkul değere dönüştürebilir; parselasyon planlarında ise varsa ilk uygulamadaki DOP oranını tamamlamak üzere DOP kesintisi yapmaya yetkilidir.'
      ],
      3,
      'Kanun m.6/5-c uyarınca taşınmaz mülkiyetini menkul değere dönüştürme "anlaşma sağlanmak kaydı ile" mümkündür; m.6/5-ğ uyarınca parselasyon planlarında ise varsa ilk uygulamadaki DOP oranını (yasal üst sınıra) tamamlamak üzere DOP kesintisi yapılabilir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/5 uyarınca, Kanun kapsamında Başkanlığın tasarrufuna geçen taşınmazlardan "hak sahiplerine verilecek olanlar dışındaki" taşınmazların kiralanması ve satışı hangi kanun hükümlerinden istisnadır?',
      [
        '2886 sayılı Devlet İhale Kanunu hükümlerinden istisnadır (usul ve esasları belirlemeye Başkanlık yetkilidir).',
        '6098 sayılı Türk Borçlar Kanunu hükümlerinden tamamen istisnadır.',
        '4721 sayılı Türk Medeni Kanunu tapu sicil hükümlerinden istisnadır.',
        'Hiçbir kanundan istisna değildir; tamamı 2886 sayılı Kanuna göre açık ihale ile satılır.'
      ],
      0,
      'Kanun m.6/5 uyarınca Başkanlığın tasarrufuna geçen taşınmazlardan hak sahiplerine verilecek olanlar dışındakilerin kiralanması ve satışı 2886 sayılı Devlet İhale Kanunundan istisnadır ve usul/esasları Başkanlıkça belirlenir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Kanun m.6/5 (7471 s.K. ek cümlesi) uyarınca Başkanlığa devredilen Hazine taşınmazlarından belediye/mücavir alan içinde olup hangi tarihten önce üzerinde yapılanma olanlar öncelikle yapı sahiplerine rayiç bedelle; küçük sanayi sitesi (KSS) kooperatiflerine ve belediyelere ise KSS yapılmak üzere hangi alt sınırla doğrudan satılabilir?',
      [
        '31/12/2017 öncesi yapılanma – Rayiç bedelin %25’inden az olmamak kaydıyla',
        '16/05/2012 öncesi yapılanma – Tamamen bedelsiz olarak',
        '30/03/2014 tarihinden önce üzerinde yapılanma olanlar rayiç bedel üzerinden; KSS kooperatiflerine ve belediyelere ise rayiç bedelin %50’sinden az olmamak kaydıyla Başkanlıkça belirlenecek bedel üzerinden',
        '01/01/2000 öncesi yapılanma – Emlak vergisi değerinin yarısı üzerinden'
      ],
      2,
      'Kanun m.6/5 uyarınca 30/3/2014 tarihinden önce üzerinde yapılanma bulunan taşınmazlar öncelikle yapı sahiplerine (ve haleflerine) rayiç bedel üzerinden; küçük sanayi sitesi yapılmak üzere bu amaçla kurulmuş kooperatiflere ve belediyelere ise rayiç bedelin %50\'sinden az olmamak kaydıyla doğrudan satılabilir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/5-b uyarınca Kentsel Dönüşüm Başkanlığının Kanun kapsamındaki taşınmazlarda "ön alım (şufa) hakkını" kullanabilmesi için hangi koşul geçerlidir?',
      [
        'Başkanlığın veya Hazinenin o parselde en az %25 oranında hissedar olması şarttır.',
        'Başkanlığın/Hazinenin paydaş olup olmadığına ve paylı veya müstakil mülkiyet olup olmadığına bakılmaksızın, taşınmazın alanda veya parselde malik olanlar dışındaki üçüncü kişilere satışı durumunda kullanılır.',
        'Yalnızca paydaşların kendi aralarındaki hisse devirlerinde kullanılabilir.',
        'Müstakil tapulu taşınmazlarda ön alım hakkı kullanılamaz.'
      ],
      1,
      'Kanun m.6/5 (7471 s.K. ek cümlesi) uyarınca Türk Medeni Kanunundaki yasal ön alım hakkından farklı olarak; Başkanlığın ön alım hakkı, Başkanlığın/Hazinenin taşınmazda paydaş olup olmadığına ve paylı/müstakil mülkiyet ayrımına bakılmaksızın, parsel/alandaki malikler dışındaki 3. kişilere satışta kullanılabilir!',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Kanun m.6/6’ya göre ÇŞİDB İl Müdürlüğünde 15 gün süreyle ilan edilen 6306 kapsamındaki imar ve parselasyon planlarına ilan süresi içinde yapılan itirazların Bakanlıkça (5 gün içinde) reddedilmesi hâlinde planlar ne zaman kesinleşir?',
      [
        'Red kararının Resmî Gazete’de yayımlandığı tarihte',
        'Red kararından sonra yapılacak ikinci 15 günlük askı süresinin sonunda',
        'Büyükşehir belediye meclisinin teyit kararı aldığı tarihte',
        'Başkaca bir onay işlemine gerek kalmaksızın red kararı tarihinde'
      ],
      3,
      'Kanun m.6/6 son cümlesi uyarınca; 15 günlük ilan süresinde yapılan itirazlar Bakanlıkça 5 gün içinde değerlendirilir ve itirazların reddedilmesi hâlinde planlar başkaca bir onay işlemine gerek kalmaksızın "red kararı tarihinde" kesinleşir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      '6306 sayılı Kanun m.6/8 uyarınca Dönüşüm Projeleri Özel Hesabından "güçlendirme kredisi" hangi yapılara ve kimin belirleyeceği usul ve esaslar çerçevesinde verilebilir?',
      [
        'Riskli alan ve rezerv yapı alanı dışında olup da güçlendirilebileceği teknik olarak tespit edilen yapılar için, Cumhurbaşkanınca belirlenen usul ve esaslar çerçevesinde Başkanlıkça verilebilir.',
        'Yalnızca riskli alan içindeki tescilli tarihi eserlere Kültür Bakanlığınca verilebilir.',
        'Teknik tespit aranmaksızın 20 yaş üstü tüm apartmanlara belediyelerce verilebilir.',
        '6306 sayılı Kanunda güçlendirme kredisine ilişkin herhangi bir hüküm bulunmamaktadır.'
      ],
      0,
      'Kanun m.6/8 uyarınca; riskli alan ve rezerv yapı alanı dışında olup bu Kanunun öngördüğü amaçlar bakımından güçlendirilebileceği teknik olarak tespit edilen yapılar için Cumhurbaşkanınca belirlenen usul ve esaslar çerçevesinde Başkanlıkça Özel Hesaptan güçlendirme kredisi verilebilir.',
      'kanun-m6-3-10'
    ],
    [
      'Madde 6/1–10 • Uygulama, Satış ve Kamulaştırma',
      'Arsa payı karşılığı inşaat sözleşmesine istinaden müteahhide devredilen taşınmazlarda, malikler adına kat irtifakı kuruluncaya kadar (işe başlanmasından itibaren 6 aylık sürede) müteahhidin üçüncü kişilere borçlarından dolayı haciz ve tedbir uygulanamaz. Kanun m.6/10’a göre bu haciz yasağının tek istisnası nedir?',
      [
        'Müteahhidin başka şehirdeki şantiyelerinden doğan banka kredi borçları',
        'Müteahhit şirket ortaklarının şahsi kefalet borçları',
        'O yapım işine ait malzeme ve işçilik alacakları',
        'Müteahhidin trafik ve idari para cezası borçları'
      ],
      2,
      'Kanun m.6/10 uyarınca; "malikler adına kat irtifakı kuruluncaya kadar, o yapım işine ait malzeme ve işçilik alacakları hariç olmak üzere, müteahhidin üçüncü kişilere olan borçlarından dolayı bu taşınmazlar hakkında haciz ve tedbir uygulanamaz" (6 ay içinde kat irtifakı kurulmazsa koruma kalkar).',
      'kanun-m6-3-10'
    ]
  ];

  if (typeof window.register6306TabletQuestions === 'function') {
    window.register6306TabletQuestions('kanun1', RAW_KANUN_1_40);
  }
})();
// ============================================================================
// ADIM 3: TABLET 3 — 6306 SAYILI KANUN BÖLÜM 2 (MADDE 6/11–25, 6/A, EK & GEÇİCİ MD.) • 40 SORU
// ============================================================================
(function load6306KanunBolum2Questions() {

  // Sağ ikiz ekran kanun kartlarına Bölüm 2'nin ince fıkra detaylarını ekle (Birebir dayanak uyumu için)
  if (typeof LAW_DB !== 'undefined') {
    if (LAW_DB['kanun-m6-13-16'] && !LAW_DB['kanun-m6-13-16'].body.includes('MADDE 6/11')) {
      LAW_DB['kanun-m6-13-16'].body = `<p><strong>MADDE 6/11 ve 6/12 (Yeni Taşınmaz Tescili ve Bakanlık Yetki Devri):</strong> Başkanlığa veya talebiyle TOKİ/İdareye devredilen taşınmazlar üzerinde uygulamayla oluşan yeni taşınmazlar; Başkanlık, TOKİ veya İdarenin isteği üzerine anlaşma sağlanan gerçek kişiler (veya mirasçıları) ile tüzel kişiler adına tescil olunur. Bu Kanunda belirtilen iş ve işlemlere ilişkin TOKİ'ye veya İdareye yetki devrine <strong>Bakanlık</strong> yetkilidir.</p>` + LAW_DB['kanun-m6-13-16'].body;
    }
    if (LAW_DB['kanun-m6a'] && !LAW_DB['kanun-m6a'].body.includes('teslim alınmaması')) {
      LAW_DB['kanun-m6a'].body += `<p><strong>MADDE 6/A (6–7) (Önceki Sözleşmelerin Feshi ve Süresinde Teslim Almama):</strong> Alandaki önceki inşaat sözleşmeleri resen feshedilmiş sayılır, müteahhitle Başkanlık mahsuplaşır ve müteahhide devredilmiş tapulardan oluşan yeni taşınmazlar eski malikleri adına resen tescil edilir. Borçlanma bedelinin tamamı ödenmeden tapuda ferağ verilmez. Bağımsız bölüm süresi içinde teslim alınmazsa hak sona erer; önceki taşınmazın güncellenmiş değeri vadeli hesaba yatırılır ve Hazine adına kayıtlı bağımsız bölüm Başkanlığa devredilir.</p>`;
    }
    if (LAW_DB['kanun-m7-gelir'] && !LAW_DB['kanun-m7-gelir'].body.includes('Strateji ve Bütçe')) {
      LAW_DB['kanun-m7-gelir'].body += `<p><strong>MADDE 7/2, 6 ve 7 (Ödenek Ekleme, Konut Finansmanı ve Özel Hesap Usulü):</strong> Yıl içi gelir fazlaları karşılığı Başkanlık bütçesine ödenek eklemeye <strong>Cumhurbaşkanı</strong> yetkilidir. Hak sahiplerince kullanılan faiz destekli krediler 6362 ve 6502 sayılı Kanunlar kapsamında <strong>konut finansmanı amaçlı kredilerden</strong> sayılır. Özel hesabın işleyiş usul ve esaslarını <strong>Strateji ve Bütçe Başkanlığı ile Hazine ve Maliye Bakanlığının</strong> uygun görüşünü alarak Başkanlık belirler.</p>`;
    }
    if (LAW_DB['kanun-m7-muafiyet'] && !LAW_DB['kanun-m7-muafiyet'].body.includes('İller Bankası')) {
      LAW_DB['kanun-m7-muafiyet'].body += `<p><strong>MADDE 7/12 ve 13 (Kaynak Aktarımı):</strong> Bakanlık, Özel Hesaptan <strong>TOKİ, İdare ve İller Bankası A.Ş.'ye</strong> kaynak aktarabilir; İller Bankasına aktarılan kaynak Bankanın gelir-gider hesaplarıyla ilişkilendirilmeksizin Özel Hesap esaslarına göre kullanılır ve amaç dışı kullanılamaz.</p>`;
    }
    if (LAW_DB['kanun-m8-9'] && !LAW_DB['kanun-m8-9'].body.includes('2981 sayılı Kanun')) {
      LAW_DB['kanun-m8-9'].body += `<p><strong>MADDE 8/4–5 ve MADDE 23–24 (Sözleşmeli Personel ve 2981 s.K. İptali):</strong> Özel ihtisas gerektiren sözleşmeli personelin unvan, sayı ve ücretini Cumhurbaşkanı belirler; Başkanlık emrinde geçici görevlendirilen kamu personeline 657 s.K. ek m.8/1-d süre sınırı uygulanmaz. 2981 sayılı İmar Affı Kanunu, 6306 sayılı Kanunun yayımından <strong>11 yıl sonra</strong> (31/5/2023'te) yürürlükten kaldırılmıştır.</p>`;
    }
    if (LAW_DB['kanun-ek1-5'] && !LAW_DB['kanun-ek1-5'].body.includes('4734 sayılı Kanunun 21')) {
      LAW_DB['kanun-ek1-5'].body += `<p><strong>EK MADDE 1/2-b, EK MADDE 3 ve EK MADDE 4/4:</strong> Ek m.1/1-a (kamu düzeni/güvenliği bozulan) riskli alanlarda kamu kaynağıyla yapılan alım ve yapım işleri <strong>4734 s.K. m.21/1-b (pazarlık usulü)</strong> işlerden sayılır. Taahhüdünü yerine getirmeyen yüklenicilerden alınan tazminat ve gelir kaydedilen teminatlar Başkanlık geliridir (Ek m.3). Kapatılan Özel Hesap tereddütlerini SBB ve HMB görüşüyle Başkanlık giderir (Ek m.4/4).</p>`;
    }
    if (LAW_DB['kanun-gecici1-5'] && !LAW_DB['kanun-gecici1-5'].body.includes('GEÇİCİ MADDE 3')) {
      LAW_DB['kanun-gecici1-5'].body += `<p><strong>GEÇİCİ MADDE 3 ve GEÇİCİ MADDE 4:</strong> 7153 s.K. öncesi lisanslı kuruluş fiillerinde lehe hüküm uygulanır ve eski uyarı cezaları para cezası tekerrürüne esas alınmaz (Geçici m.3). Kanun m.6/14'teki 1 yıllık ve 6 aylık idari fesih sürelerinin hesabında maddenin yürürlüğünden önce geçen süreler de dikkate alınır (Geçici m.4).</p>`;
    }
  }

  const RAW_KANUN_2_40 = [
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '6306 sayılı Kanun m.6/11 uyarınca Başkanlığa devredilen veya Başkanlığın talebi üzerine TOKİ’ye/İdareye devredilen taşınmazlar üzerinde yürütülen uygulamalara bağlı olarak meydana gelen yeni taşınmazlar tapuda kimler adına tescil olunur?',
      [
        'Doğrudan Hazine adına tescil edilerek 5 yıl satılamaz şerhi konulur.',
        'Başkanlığın, TOKİ’nin veya İdarenin isteği üzerine, kendileri ile anlaşma sağlanan gerçek kişiler veya mirasçıları ile tüzel kişiler adına tapuya tescil olunur.',
        'Yalnızca inşaatı yapan yüklenici firma adına tescil olunur.',
        'Mahkemece atanacak kayyım adına tescil olunur.'
      ],
      1,
      'Kanun m.6/11 uyarınca bu taşınmazlar üzerinde uygulamaya bağlı meydana gelen yeni taşınmazlar; Başkanlığın, TOKİ\'nin veya İdarenin isteği üzerine kendileri ile anlaşma sağlanan gerçek kişiler veya mirasçıları ile tüzel kişiler adına tapuya tescil olunur.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '6306 sayılı Kanun m.6/12 hükmüne göre, bu Kanunda belirtilen iş ve işlemlere ilişkin olarak TOKİ’ye veya İdareye yetki devrine ve hangi işlerin TOKİ veya İdare tarafından yapılacağını belirlemeye hangi makam yetkilidir?',
      [
        'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı',
        'İl Genel Meclisi',
        'Tapu ve Kadastro Genel Müdürlüğü',
        'Danıştay İdari Dava Daireleri Kurulu'
      ],
      0,
      'Kanun m.6/12 uyarınca (7471 s.K. sonrasında da korunan lafza göre) bu Kanunda belirtilen iş ve işlemlere ilişkin olarak TOKİ\'ye veya İdareye yetki devrine ve hangilerinin bunlarca yapılacağını belirlemeye "Bakanlık" yetkilidir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      'Kanun m.6/13 uyarınca özel sektör uygulamalarında müteahhidin kendi payına düşen bağımsız birimlerin satışına izin verilmesi için başvurması üzerine İdare, inşaatın tamamlanma oranını nasıl tespit eder ve tapu müdürlüğüne hangi sınırı bildirir?',
      [
        'Yalnızca müteahhidin yazılı beyanını esas alır ve tamamlanma oranının %20 üstünde satış izni verir.',
        'Yerinde tespit yaparak veya yapı denetimi sisteminden kontrol ederek tamamlanma oranını belirler ve bu oranın %10 altındaki oranda satış yapılabileceğini tapu müdürlüğüne bildirir.',
        'SPK değerleme raporu ister ve tamamlanma oranının yarısı (%50’si) kadar satış izni verir.',
        'İskân alınıncaya kadar müteahhit payından hiçbir bağımsız birimin satışına izin vermez.'
      ],
      1,
      'Kanun m.6/13 uyarınca İdare, yerinde tespit yaparak veya yapı denetimi sisteminden kontrol ederek inşaatın tamamlanma oranını belirler ve bu oranın %10 altındaki oranda müteahhit payına düşen bağımsız birimlerin satılabileceğini tapu müdürlüğüne bildirir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '6306 sayılı Kanun m.6/14’e göre oy birliğiyle anlaşma sağlanmasından veya salt çoğunlukla karar alınmasından sonra müteahhitten kaynaklanan sebeplerle hangi süre koşullarının gerçekleşmesi hâlinde malikler sözleşmelerin idari feshi için karar alabilir?',
      [
        '3 ay içinde ruhsat alınmamış veya inşaat 60 gün durmuş ise',
        '6 ay içinde işe başlanmamış veya inşaat 3 aydır yavaş ilerliyorsa',
        '1 yıl içinde yeni yapının yapım işine başlanmamış veya yapım işi belirli bir seviyede durdurulmuş ve en az 6 aydır projenin bitirilmesini gerektirecek seviyede ekip ve ekipmanla inşai faaliyete devam edilmiyor ise',
        '2 yıl içinde kaba inşaat tamamlanmamış ise'
      ],
      2,
      'Kanun m.6/14 uyarınca müteahhitten kaynaklanan sebeplerle 1 yıl içinde işe başlanmamış VEYA yapım işi durdurulmuş ve en az 6 aydır projenin bitirilmesini gerektirecek seviyede ekip ve ekipmanla devam edilmiyor ise maliklerin salt çoğunluğu (>%50) ile fesih başvurusu yapılabilir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      'Kanun m.6/14 uyarınca idari fesih başvurusunda Başkanlıkça gecikme/durma durumunun tespit edilmesi üzerine müteahhide kaç gün ihtar süresi verilir ve bu sürede işe başlanmazsa tapudaki sözleşme şerhi nasıl silinir?',
      [
        '15 gün süre verilir; süre sonunda asliye hukuk mahkemesinde şerh terkin davası açılır.',
        '30 gün süre verilir; ayrıca ihtara gerek kalmaksızın sürenin bittiği tarih itibarıyla sözleşmeler resen feshedilmiş sayılır ve şerhler maliklerin veya Başkanlığın talebi üzerine terkin edilir.',
        '60 gün süre verilir; müteahhidin yazılı muvafakati olmadan tapudaki şerh terkin edilemez.',
        '90 gün süre verilir; süre sonunda yalnız ileriye etkili fesih için arabulucuya gidilir.'
      ],
      1,
      'Kanun m.6/14 uyarınca Başkanlıkça müteahhide 30 gün süre verilerek ihtar edilir; işe başlanmaz/devam edilmezse ayrıca ihtara gerek kalmaksızın 30 günlük sürenin bitiminde sözleşmeler resen feshedilmiş sayılır ve sicildeki sözleşme şerhleri maliklerin veya Başkanlığın talebiyle terkin edilir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '7471 sayılı Kanunla eklenen 6306 sayılı Kanun m.6/15 uyarınca, Kanun kapsamındaki uygulamalar ve karar süreçlerinde faaliyet göstermek üzere Başkanlıkça lisanslandırılacak danışmanlık kuruluşlarında istihdamı mecburi olan 6 meslek disiplini hangisidir?',
      [
        'İnşaat mühendisi, harita mühendisi, mimar, şehir plancısı, değerleme uzmanı ve hukukçu',
        'İnşaat mühendisi, makine mühendisi, elektrik mühendisi, iç mimar, mali müşavir ve emlak danışmanı',
        'Jeoloji mühendisi, jeofizik mühendisi, çevre mühendisi, mimar, sosyolog ve iktisatçı',
        'Yalnızca inşaat mühendisi, mimar ve yeminli mali müşavir'
      ],
      0,
      'Kanun m.6/15 ikinci cümlesi uyarınca lisanslandırılacak kuruluşlarda; 1) İnşaat mühendisi, 2) Harita mühendisi, 3) Mimar, 4) Şehir plancısı, 5) Değerleme uzmanı ve 6) Hukukçu istihdam edilmesi mecburidir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '6306 sayılı Kanun m.6/15’e göre lisanslandırılacak kentsel dönüşüm danışmanlık kuruluşlarının şartları, personel sayısı ve çalışma esasları kim tarafından çıkarılacak yönetmelikle belirlenir ve bu hükmün yürürlük tarihi (7471 s.K.) nasıl düzenlenmiştir?',
      [
        'Adalet Bakanlığı yönetmeliğiyle – Yayımı tarihinde yürürlüğe girmiştir.',
        'Kentsel Dönüşüm Başkanlığınca hazırlanacak yönetmelikle belirlenir ve denetlenir – 7471 sayılı Kanunun yayımından 1 yıl sonra (9/11/2024 tarihinde) yürürlüğe girmiştir.',
        'Ticaret Bakanlığı tebliğiyle – 1/1/2027 tarihinde yürürlüğe girecektir.',
        'TMMOB yönetmeliğiyle – Yayımından 6 ay sonra yürürlüğe girmiştir.'
      ],
      1,
      'Kanun m.6/15 ve dipnot 19 uyarınca kuruluşların şartları ve çalışma usulleri Başkanlıkça hazırlanacak yönetmelikle belirlenir, denetim yetkisi Başkanlığa aittir ve bu fıkra 7471 sayılı Kanunun yayımından 1 yıl sonra (9/11/2024) yürürlüğe girmiştir.',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/11–16 • Satış, Fesih ve Danışmanlık',
      '6306 sayılı Kanun m.6/16 uyarınca riskli yapı bulunan bir taşınmazda 4721 sayılı Türk Medeni Kanunu hükümlerine göre "ortaklığın giderilmesi" davası açılabilmesi hangi aşamadan sonra mümkündür ve 6306 uygulamasına etkisi nedir?',
      [
        'Bina yıkılmadan önce açılır ve açıldığı anda 6306 kapsamındaki pay satışını durdurur.',
        'Hiçbir aşamada ortaklığın giderilmesi davası açılamaz.',
        'Yapıların yıktırılmasından sonra arsa haline gelen taşınmazda açılabilir; ancak dava açılmış olması 6306 kapsamında paydaşların salt çoğunluğu ile karar alınmasına ve işlem yapılmasına engel teşkil etmez.',
        'Ancak yeni binanın yapı kullanma izni alındıktan sonra açılabilir.'
      ],
      2,
      'Kanun m.6/16 lafzına göre; "Bu Kanun kapsamındaki yapıların yıktırılmasından sonra arsa haline gelen taşınmazda ortaklığın giderilmesi için 4721 sayılı Kanun hükümlerine göre dava açılabilir. Ancak, ortaklığın giderilmesi için dava açılmış olması... salt çoğunluk ile karar alınmasına ve bu karara göre işlem yapılmasına engel teşkil etmez."',
      'kanun-m6-13-16'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      '6306 sayılı Kanun Madde 6/A-1 uyarınca aşağıdaki durumlardan hangisinde dönüşüm uygulamaları maliklerin ve ilgililerin muvafakati aranmaksızın Kentsel Dönüşüm Başkanlığınca resen yapılabilir veya yaptırılabilir?',
      [
        'Bina yaşı 15’i geçen ancak herhangi bir hasar veya yıkılma riski bulunmayan tüm apartmanlarda',
        'Salt çoğunluğun sağlandığı standart kat karşılığı parsel uygulamalarında',
        'Yalnızca sit alanı ilan edilmiş tarihi ahşap konaklarda',
        'Yıkılacak derecede riskli olan yapıların bulunduğu alanlar ile kendiliğinden çöken veya zemin kayması, heyelan, su baskını, kaya düşmesi, yangın, patlama gibi sebeplerle ağır hasar gören veya ağır hasar görme riski bulunan yapıların bulunduğu alanlarda'
      ],
      3,
      'Kanun m.6/A-1 uyarınca yıkılacak derecede riskli yapıların bulunduğu alanlar ile kendiliğinden çöken veya heyelan, zemin kayması, su baskını, kaya düşmesi, yangın, patlama gibi nedenlerle ağır hasar gören/risk taşıyan alanlarda malik muvafakati aranmaksızın Başkanlıkça resen uygulama yapılabilir.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      'Kanun Madde 6/A-2 kapsamında Başkanlıkça resen yapılan riskli yapı tespitinin masrafları nereden karşılanır ve acilen boşaltılması/yıktırılması gerektiği belirlenen binaların hukuki statüsü nedir?',
      [
        'Masraflar Dönüşüm Projeleri Özel Hesabından karşılanır; acilen boşaltılması ve yıktırılması gerektiği belirlenen binalar ayrıca karot raporu beklenmeksizin "riskli yapı olarak kabul edilir".',
        'Masraflar kiracılardan peşin alınır; binalar orta hasarlı yapı sayılır.',
        'Masraflar belediye bütçesinden karşılanır; maliklerin %100 onayı olmadan riskli kabul edilemez.',
        'Masraflar DASK tarafından ödenir; Sulh Hukuk Mahkemesi tespiti şarttır.'
      ],
      0,
      'Kanun m.6/A-2 (7410 ve 7471 s.K. değişikliği) uyarınca bu maddedeki riskli yapı tespiti masrafları Dönüşüm Projeleri Özel Hesabından karşılanır; arsanın tehlikeli durumu veya binadaki hasar/tahribat bakımından acilen boşaltılması ve yıktırılması gerektiği belirlenen binalar doğrudan riskli yapı kabul edilir.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      'Madde 6/A-2 ve 6/A-3 uyarınca resen riskli olarak tespit/kabul edilen yapılarda tebligat yerine geçen muhtarlık ilan süresi, itiraz süresi, teknik heyet karar süresi ve kimlere taşınma yardımı yapılabileceği aşağıdakilerin hangisinde doğru verilmiştir?',
      [
        '15 gün ilan – 15 gün itiraz – 15 gün karar | Yalnızca maliklere',
        '2 gün muhtarlık ilanı (şahsen tebliğ sayılır) – 2 gün itiraz – 3 gün teknik heyet kararı | Maliklere, kiracılara ve yapıda ikamet eden sınırlı ayni hak sahiplerine taşınma yardımı yapılabilir.',
        '7 gün ilan – 3 gün itiraz – 7 gün karar | Yalnızca kiracılara',
        '10 gün ilan – 5 gün itiraz – 5 gün karar | Hiç kimseye taşınma yardımı yapılmaz.'
      ],
      1,
      'Kanun m.6/A-2 ve 3 uyarınca kapıya asılan ve muhtarlıkta 2 gün ilan edilen listeyle şahsen tebliğ yapılmış sayılır; 2 gün içinde itiraz edilebilir, heyet 3 gün içinde karar verir. Malik, kiracı ve ikamet eden sınırlı ayni hak sahiplerine taşınma yardımı (Yön. m.16/5\'e göre 3 aylık defaten) yapılabilir.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      '6306 sayılı Kanun Madde 6/A-5’e göre resen uygulama yapılacak alanda dönüşüme dâhil edilen kamu ve özel mülkiyetteki bütün taşınmazlar tapuda kimin adına tescil olunur; inşaat ruhsatı ve hak sahiplerine devir yapılıncaya kadar kat irtifakı/mülkiyeti kimin adına kurulur?',
      [
        'Büyükşehir Belediyesi adına',
        'TOKİ Başkanlığı adına',
        'Başkanlığın talebine istinaden Hazine adına tescil olunur; ruhsat, kat irtifakı ve kat mülkiyeti de devir yapılıncaya kadar Hazine adına kurulur.',
        'İhaleyi kazanan müteahhit şirket adına'
      ],
      2,
      'Kanun m.6/A-5 uyarınca uygulama yapılacak alandaki dönüşüme dâhil kamu ve özel tüm taşınmazlar Başkanlığın talebiyle Hazine adına tescil olunur; yeni yapı ruhsatı ile devir yapılıncaya kadar kat irtifakı ve kat mülkiyeti Hazine adına kurulur.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      '7471 sayılı Kanunla Madde 6/A-5 sonuna eklenen cümleye göre, Madde 6/A kapsamındaki acil resen dönüşüm uygulamalarında ihale sürecini hızlandırmak için hangi istisna getirilmiştir?',
      [
        'Uygulama projesi aranmaksızın ihaleye çıkılabilir.',
        'Yaklaşık maliyet hesaplanmaksızın sözleşme imzalanabilir.',
        'Teminat mektubu alınmaksızın iş teslim edilebilir.',
        'Zemin etüdü yapılmaksızın temel atılabilir.'
      ],
      0,
      'Kanun m.6/A-5 son cümlesi (Ek: 7/11/2023-7471/11 md.) uyarınca; "Bu madde kapsamında yürütülen uygulamalarda uygulama projesi aranmaksızın ihaleye çıkılabilir."',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      'Madde 6/A uygulama alanı sınırları içindeki taşınmazlarla ilgili daha önceden özel müteahhitlerle imzalanmış inşaat sözleşmeleri ve bu sözleşmelere istinaden müteahhide devredilmiş tapular hakkında Madde 6/A-6’ya göre ne işlem yapılır?',
      [
        'Önceki müteahhit sözleşmeleri aynen devam eder; Başkanlık o alana giremez.',
        'Sözleşmeler mahkeme kararıyla feshedilene kadar beklenir; müteahhide devredilen tapular müteahhitte kalır.',
        'Sözleşmeler, uygulamanın Başkanlıkça yürütülmesinin uygun görüldüğü tarih itibarıyla muvafakat aranmaksızın feshedilmiş sayılır; müteahhidin yaptığı işler için Başkanlıkla mahsuplaşma yapılır ve müteahhide devredilmiş taşınmazlardan oluşan yeni taşınmazlar eski malikleri adına resen tescil olunur.',
        'Müteahhidin ödediği kira yardımları maliklerden iki katı olarak geri alınır.'
      ],
      2,
      'Kanun m.6/A-6 uyarınca önceki sözleşmeler Başkanlıkça uygun görüldüğü tarihte resen feshedilmiş sayılır ve şerhleri terkin edilir; yapılan işler için Başkanlıkla mahsuplaşılır (kira yardımı hariç ödemeler genel hükümlere göre talep edilebilir) ve müteahhide devredilen tapulardan oluşan yeni taşınmazlar eski malikleri adına resen tescil edilir.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      '6306 sayılı Kanun Madde 6/A-7 uyarınca hak sahipliği çalışmalarında hak sahibinin borçlanmasının gerekmesi durumunda tapuda ferağ (mülkiyet devri) ne zaman verilir?',
      [
        'Borçlanma sözleşmesi imzalandığı gün peşinen ferağ verilir.',
        'Borçlanma bedelinin %25’i ödendiğinde ferağ verilir.',
        'Anahtar tesliminden itibaren 1 yıl sonra borç bitmese de ferağ verilir.',
        'Borçlanma bedeli üzerinden sözleşme yapılır ve borçlanma bedelinin tamamı ödenmeden tapuda ferağı verilmez.'
      ],
      3,
      'Kanun m.6/A-7 üçüncü cümlesi (7471 s.K. değişikliği) uyarınca; hak sahibinin borçlanmasının gerekmesi durumunda borçlanma bedeli üzerinden hak sahibi ile sözleşme yapılır ve borçlanma bedelinin tamamı ödenmeden tapuda ferağı verilmez.',
      'kanun-m6a'
    ],
    [
      'Madde 6/A • Resen Uygulama Hükümleri',
      'Madde 6/A-7’ye göre hak sahibine düşecek bağımsız bölümün Başkanlıkça belirlenen süreler içerisinde hak sahibince teslim alınmaması durumunda aşağıdakilerden hangisi gerçekleşir?',
      [
        'Hak sahibinin o bağımsız bölüm üzerindeki hakkı sona erer; dönüşüm öncesi taşınmazının güncellenmiş değeri adına açılacak vadeli hesaba yatırılır (takyidatlar bedel üzerinde devam eder) ve Hazine adına kayıtlı bağımsız bölüm Başkanlığa devredilir.',
        'Bağımsız bölüm 10 yıl boyunca boş bekletilir.',
        'Hak sahibinin mülkiyet hakkı hiçbir bedel ödenmeksizin tamamen Hazineye irat kaydedilir.',
        'Bağımsız bölüm resen apartman yönetimine devredilir.'
      ],
      0,
      'Kanun m.6/A-7 son cümleleri uyarınca belirlenen sürede teslim alınmayan bağımsız bölüm üzerindeki hak sona erer; önceki taşınmazın güncellenmiş değeri hak sahibi adına vadeli hesaba yatırılır, takyidatlar bedel üzerinde devam ettirilip tapudan resen silinir ve Hazine adına kayıtlı bağımsız bölüm Başkanlığa devredilir.',
      'kanun-m6a'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      '6306 sayılı Kanun m.7/1 uyarınca genel bütçenin (B) işaretli cetvelinde Başkanlık bütçesine ödenek öngörülmesine esas alınan "2872 sayılı Çevre Kanunu idari para cezaları/çevre katkı payı" ile "6831 sayılı Orman Kanunu 2/B satış gelirleri" oranları hangisinde doğru verilmiştir?',
      [
        'Çevre gelirlerinin %25’i – 2/B satış gelirlerinin %50’sini geçmemek üzere belirlenen oranı',
        'Çevre gelirlerinin %50’si – 2/B satış gelirlerinin %90’ını geçmemek üzere Cumhurbaşkanı kararı ile belirlenen oranı',
        'Çevre gelirlerinin tamamı (%100) – 2/B satış gelirlerinin %10’u',
        'Çevre gelirlerinin %10’u – 2/B satış gelirlerinin %30’u'
      ],
      1,
      'Kanun m.7/1-a ve b bentleri uyarınca; Çevre Kanunu gereğince çevre katkı payı ve idari para cezası olarak tahsil edilen tutarın %50\'si ile 2/B orman dışına çıkarılan yerlerin satış gelirlerinin %90\'ını geçmemek üzere Cumhurbaşkanı kararıyla belirlenen oranı karşılığı ödenek öngörülür.',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      'Kanun m.7/2 ve m.7/4 hükümlerine göre; yıl içi gelir gerçekleşmeleri karşılığı Başkanlık bütçesine ödenek eklemeye yetkili makam ile Dönüşüm Projeleri Özel Hesabından yapılacak kullanımların yılı yatırım programı ile ilişkisi nasıldır?',
      [
        'Hazine Müsteşarı yetkilidir – Yılı yatırım programına alınmadan harcama yapılamaz.',
        'TBMM Plan ve Bütçe Komisyonu yetkilidir – Yalnızca yatırım programındaki projelere harcanır.',
        'Cumhurbaşkanı yetkilidir – Bu madde kapsamındaki ödenekler ve Dönüşüm Projeleri Özel Hesabından yapılacak kullanımlar yılı yatırım programı ile ilişkilendirilmez.',
        'Sayıştay Başkanı yetkilidir – Harcamalar 657 sayılı Kanun tavanına tabidir.'
      ],
      2,
      'Kanun m.7/2 uyarınca bütçe ödenek tutarını aşan yıl içi gelir gerçekleşmeleri karşılığı ödenek eklemeye Cumhurbaşkanı yetkilidir. Madde 7/4 son cümlesi uyarınca bu ödenekler ve Özel Hesap kullanımları yılı yatırım programı ile ilişkilendirilmez.',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      '7471 sayılı Kanunla 6306 sayılı Kanun m.7/5-d bendine eklenen hükme göre; İller Bankası A.Ş.’nin (Hazine ve faiz gelirleri dışındaki) faaliyetlerinden elde edeceği kârın yüzde kaçı ve hangi tarihe kadar Dönüşüm Projeleri Özel Hesabına aktarılır?',
      [
        'Kârın %50’si – Hesap dönemini takip eden yılın Mayıs ayı sonuna kadar',
        'Kârın %10’u – Hesap dönemini takip eden yılın Aralık ayı sonuna kadar',
        'Kârın %25’i – Her üç ayda bir peşin olarak',
        'Kârın %75’i – İki yılda bir Ocak ayı sonunda'
      ],
      0,
      'Kanun m.7/5-d ve son cümlesi uyarınca İller Bankası A.Ş.\'nin Hazine ve faiz gelirleri dışındaki faaliyetlerinden elde edeceği kârın %50\'si Dönüşüm Projeleri Özel Hesabına gelir kaydedilir ve hesap dönemini takip eden yılın Mayıs ayı sonuna kadar Başkanlık muhasebe birimine aktarılır.',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      '7471 sayılı Kanunla eklenen m.7/5-e ve f bentleri uyarınca "Tapu ve Kadastro Genel Müdürlüğü (TKGM) Döner Sermaye İşletmesi" ile "Bakanlık Döner Sermaye İşletmesi" gelirlerinden Dönüşüm Projeleri Özel Hesabına aktarılan paylar nedir?',
      [
        'TKGM gelirinin %50’si – Bakanlık döner sermayesinin %50’si',
        'TKGM gelirinin %5’i – Bakanlık döner sermayesinin %15’i',
        'TKGM gelirinin %20’si – Bakanlık döner sermayesinin tamamı',
        'TKGM Döner Sermaye gelirinin %10’u – Bakanlık Döner Sermaye gelirinin %30’unu aşmamak üzere Bakanlıkça belirlenecek miktarı'
      ],
      3,
      'Kanun m.7/5-e ve f bentleri uyarınca; TKGM Döner Sermaye İşletmesi gelirinin %10\'u ile Bakanlık Döner Sermaye İşletmesi gelirinin %30\'unu aşmamak üzere Bakanlıkça belirlenecek miktar Dönüşüm Projeleri Özel Hesabına gelir kaydedilir.',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      '6306 sayılı Kanun m.7/6 uyarınca hak sahiplerince bankalardan kullanılacak faiz destekli dönüşüm kredileri, 6362 sayılı Sermaye Piyasası Kanunu (m.57) ve 6502 sayılı Tüketicinin Korunması Hakkında Kanun (m.32) kapsamında hangi kredi türünden sayılır?',
      [
        'Ticari işletme rotatif kredisi',
        'Konut finansmanı amaçlı kredilerden sayılır',
        'Tüketici ihtiyaç kredisi',
        'Zirai kalkınma kredisi'
      ],
      1,
      'Kanun m.7/6 son cümlesi uyarınca hak sahiplerince bankalardan kullanılacak faiz destekli krediler, 6362 s.K. m.57 ile 6502 s.K. m.32\'de belirtilen "konut finansmanı amaçlı kredilerden" sayılır (bu sayede BSMV/KKDF ve ipotek avantajlarından yararlanır).',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      'Kanun m.7/7’ye göre Kentsel Dönüşüm Başkanlığı; Dönüşüm Projeleri Özel Hesabının gelirlerinin tahsili, hibe veya borç verme programlarında kullanımı, muhasebeleştirilmesi ve denetimine ilişkin usul ve esasları hangi kurumların uygun görüşünü alarak belirler?',
      [
        'Sayıştay Başkanlığı ile İçişleri Bakanlığının',
        'Merkez Bankası ile BDDK’nın',
        'Strateji ve Bütçe Başkanlığı ile Hazine ve Maliye Bakanlığının',
        'Türkiye Belediyeler Birliği ile İller Bankasının'
      ],
      2,
      'Kanun m.7/7 (7471 s.K. değişikliği) uyarınca Başkanlık, Özel Hesabın işleyişine ilişkin usul ve esasları "Strateji ve Bütçe Başkanlığı ile Hazine ve Maliye Bakanlığının" uygun görüşünü alarak belirlemeye yetkilidir.',
      'kanun-m7-gelir'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      '6306 sayılı Kanun m.7/9 son cümlesine göre; Bakanlık, Başkanlık, TOKİ, İller Bankası A.Ş. ve İdarenin ortak olduğu şirketler tarafından yürütülen iş ve işlemlerde vergi, harç ve ücret muafiyetlerinin uygulanabilmesi hangi koşula bağlıdır?',
      [
        'Adı geçen kurumların, o şirketin sermayesinin yarısından fazlasına (>%50) sahip olmalarına',
        'Şirketin borsada işlem gören halka açık bir şirket olmasına',
        'Şirketin en az 10 yıllık müteahhitlik karnesine sahip olmasına',
        'Şirketin sermayesinin %100’ünün Hazineye ait olmasına'
      ],
      0,
      'Kanun m.7/9 son cümlesi uyarınca; uygulamalar Bakanlık, Başkanlık, TOKİ, İller Bankası A.Ş. ve İdarenin "sermayesinin yarısından fazlasına sahip oldukları şirketleri" tarafından yürütülüyor ise bu şirketlerce yapılan işlemlerde de aynı vergi, harç ve ücret muafiyetleri uygulanır.',
      'kanun-m7-muafiyet'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      'Aşağıdaki vergi veya mali yükümlülüklerden hangisi 6306 sayılı Kanun m.7/9’da açıkça sayılan tam istisna (muafiyet) kalemleri arasında YER ALMAZ?',
      [
        'Tapu ve noter harçları ile döner sermaye ücreti',
        'Düzenlenecek kâğıtlara ilişkin damga vergisi ve veraset ve intikal vergisi',
        'Kullandırılan krediler dolayısıyla lehe alınacak paralarda banka ve sigorta muameleleri vergisi (BSMV)',
        'Müteahhit şirketin elde ettiği ticari kazanç üzerinden ödeyeceği Kurumlar Vergisi / Gelir Vergisi'
      ],
      3,
      'Kanun m.7/9\'da noter harcı, tapu harcı, belediye harç/ücretleri, veraset ve intikal vergisi, döner sermaye ücreti, damga vergisi ve kredilerde BSMV açıkça istisna tutulmuştur; müteahhidin ticari kârı üzerinden ödeyeceği Gelir/Kurumlar Vergisi muafiyet kapsamında değildir.',
      'kanun-m7-muafiyet'
    ],
    [
      'Madde 7 • Dönüşüm Gelirleri ve Muafiyetler',
      'Kanun m.7/12 uyarınca Bakanlık, Kanun kapsamındaki uygulamalarda kullanılmak üzere Dönüşüm Projeleri Özel Hesabından hangi üç kuruma kaynak aktarabilir ve İller Bankası A.Ş.’ye aktarılan kaynak nasıl izlenir?',
      [
        'Yalnızca özel bankalara aktarabilir; banka bilançosuna kâr yazılır.',
        'TOKİ, İdare ve İller Bankası A.Ş.’ye kaynak aktarabilir; İller Bankasına aktarılan kaynak Bankanın gelir ve gider hesapları ile ilişkilendirilmeksizin Özel Hesabın işleyiş esasları çerçevesinde kullanılır.',
        'AFAD, Kızılay ve DASK’a aktarabilir.',
        'Sadece büyükşehir belediyelerine borç olarak aktarabilir.'
      ],
      1,
      'Kanun m.7/12 uyarınca Bakanlık Özel Hesaptan TOKİ, İdare ve İller Bankası A.Ş.\'ye kaynak aktarabilir; İller Bankasına aktarılan kaynak Bankanın kendi gelir-gider hesaplarıyla ilişkilendirilmeden Özel Hesap usul ve esaslarına göre kullanılır.',
      'kanun-m7-muafiyet'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      '6306 sayılı Kanun m.8/2 uyarınca Bakanlık, Başkanlık, TOKİ, İller Bankası A.Ş. ve İdarenin; bağlı/ilgili kuruluşlar ve kamu idareleriyle protokol akdederek "ortak hizmet uygulamaları" suretiyle gerçekleştirecekleri harita, etüt, proje, kamulaştırma, mikro bölgeleme ve dönüşüm işleri hangi kanunlara tabi değildir?',
      [
        '5237 sayılı Türk Ceza Kanununa',
        '4721 sayılı Türk Medeni Kanununa',
        '2886 sayılı Devlet İhale Kanununa ve 4734 sayılı Kamu İhale Kanununa',
        '2577 sayılı İdari Yargılama Usulü Kanununa'
      ],
      2,
      'Kanun m.8/2 uyarınca kamu kurumlarıyla akdedilecek protokoller çerçevesindeki ortak hizmet uygulamaları 2886 sayılı Devlet İhale Kanununa ve 4734 sayılı Kamu İhale Kanununa tabi olmaksızın gerçekleştirilebilir.',
      'kanun-m8-9'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      'Kanun m.8/4 ve m.8/5 hükümlerine göre; özel bilgi ve ihtisas gerektiren konularda çalıştırılacak sözleşmeli personelin unvan, sayı ve ücretlerini belirleyen makam ile valilik/belediyelerden Başkanlık emrinde geçici görevlendirilen personele tanınan istisna hangisidir?',
      [
        'Cumhurbaşkanı belirler – Geçici görevlendirilen personel hakkında 657 sayılı Kanun ek 8/1-d bendindeki süre sınırlaması uygulanmaz.',
        'Çalışma Bakanı belirler – Geçici görevlendirme en fazla 6 ay yapılabilir.',
        'Belediye Meclisi belirler – Geçici görevlendirilenlerin maaşı kesilir.',
        'Devlet Personel Başkanlığı belirler – Yılda en fazla 30 gün görevlendirilebilir.'
      ],
      0,
      'Kanun m.8/4 uyarınca sözleşmeli personelin unvan, sayı ve ücretleri Cumhurbaşkanınca belirlenir; m.8/5 uyarınca diğer kamu kurumlarından Başkanlık emrinde geçici görevlendirilenler hakkında 657 s.K. ek m.8/1-d süre sınırlaması uygulanmaz.',
      'kanun-m8-9'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      '6306 sayılı Kanun m.8/6 metnine göre yapı ruhsatı alınmadan önce müteahhidin yaptırmak zorunda olduğu "bina tamamlama sigortasının" kapsam ve uygulama esaslarını belirleyen makam ile alternatif "diğer teminat ve şartları" belirleyen makam sırasıyla hangisidir?',
      [
        'Ticaret Bakanlığı – Belediyeler Birliği',
        'Kentsel Dönüşüm Başkanlığı – Tapu ve Kadastro Genel Müdürlüğü',
        'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı – TOKİ',
        'Hazine ve Maliye Bakanlığı (Yönetmelikte SEDDK) – Kentsel Dönüşüm Başkanlığı'
      ],
      3,
      'Kanun m.8/6 lafzına göre yapı ruhsatı alınmadan önce kapsamı, koşulları ve uygulama esasları Hazine ve Maliye Bakanlığınca (Yön. m.13/9-ğ\'de SEDDK) belirlenen bina tamamlama sigortası yaptırılması veya Başkanlıkça belirlenen diğer teminat ve şartların (%6 teminat) sağlanması zorunludur.',
      'kanun-m8-9'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      '6306 sayılı Kanun m.8/8 uyarınca riskli yapı itirazlarını inceleyen teknik heyetlerde "üniversiteler tarafından görevlendirilen" üyelere ödenecek günlük huzur hakkı tutarı ve aylık tavan gün sayısı nedir?',
      [
        '(2.000) gösterge × memur aylık katsayısı – Ayda en fazla 10 gün',
        '(4.000) gösterge × memur aylık katsayısı – Bir ayda fiilen görev yapılan gün sayısının 5’i aşması hâlinde aşan günler için huzur hakkı ödenmez.',
        '(10.000) gösterge × memur aylık katsayısı – Gün sınırı yoktur.',
        'Net asgari ücretin onda biri – Ayda en fazla 3 gün'
      ],
      1,
      'Kanun m.8/8 uyarınca teknik heyetlerde üniversitelerce görevlendirilenlere fiilen görev yaptıkları her gün için (4.000) gösterge × memur aylık katsayısı tutarında huzur hakkı ödenir; ayda 5 günü aşan günler için ödeme yapılmaz.',
      'kanun-m8-9'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      'Kanun m.8/9’a göre TRT ile ulusal, bölgesel ve yerel yayın yapan özel televizyon ve radyoların afet risklerinin azaltılması ve kentsel dönüşüm konularında yapmak zorunda oldukları eğitici yayınların aylık süresi ve zorunlu saat dilimi nedir?',
      [
        'Ayda en az 30 dakika – Gece 00:00–06:00 saatleri arasında',
        'Ayda en az 60 dakika – Yalnızca hafta sonları 06:00–08:00 arasında',
        'Ayda en az 90 dakika – Asgari 30 dakikası 17:00–22:00 saatleri arasında olmak üzere, 08:00–22:00 saatleri arasında (bedelsiz ve RTÜK denetiminde)',
        'Yılda toplam 45 dakika – Saat sınırı olmaksızın'
      ],
      2,
      'Kanun m.8/9 uyarınca TRT ve özel TV/radyolar ayda en az 90 dakika (asgari 30 dakikası 17:00–22:00 prime-time saatlerinde olmak üzere 08:00–22:00 arasında) bedelsiz eğitici yayın yapmak zorundadır; bu saatler dışındaki yayınlar 90 dakikaya sayılmaz ve denetimi RTÜK yapar.',
      'kanun-m8-9'
    ],
    [
      'Madde 8–9 ve Son Hükümler',
      '6306 sayılı Kanun m.9/1 ile m.23 ve m.24 hükümlerine göre; 7269 sayılı Afet Kanununun uygulanmakta olduğu alanlarda 6306 sayılı Kanunun uygulanabilirliği ve 2981 sayılı İmar Affı Kanununun yürürlükten kalkma süresi hakkında hangisi doğrudur?',
      [
        '7269 sayılı Kanunun uygulanıyor olması 6306 sayılı Kanunun uygulanmasına engel teşkil etmez; 2981 sayılı Kanun ise 6306 sayılı Kanunun yayımı tarihinden 11 yıl sonra yürürlükten kaldırılmıştır.',
        '7269 sayılı Kanun uygulanan yerde 6306 sayılı Kanun kesinlikle uygulanamaz.',
        '2981 sayılı Kanun süresiz olarak yürürlükte bırakılmıştır.',
        'Her iki kanun da 2012 yılında aynı gün yürürlükten kaldırılmıştır.'
      ],
      0,
      'Kanun m.9/1 uyarınca 7269 sayılı Kanunun uygulanıyor olması 6306\'nın uygulanmasına engel değildir. Madde 23 ve m.24/1-a (7139 s.K. değişikliği) uyarınca 2981 sayılı İmar ve Gecekondu Kanunu, 6306\'nın yayımından (31/5/2012) 11 yıl sonra yürürlükten kaldırılmıştır.',
      'kanun-m8-9'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '6306 sayılı Kanun Ek Madde 1/2-b uyarınca; kamu düzeni veya güvenliğinin olağan hayatı durduracak şekilde bozulduğu yerlerde ilan edilen riskli alanlarda (Ek m.1/1-a) kamu kaynağı kullanılarak gerçekleştirilen mal/hizmet alımları ve yapım işleri 4734 sayılı Kamu İhale Kanununun hangi usulüne tabi işlerden sayılır?',
      [
        '4734 s.K. Madde 19 (Açık İhale Usulü)',
        '4734 s.K. Madde 20 (Belli İstekliler Arasında İhale Usulü)',
        '4734 s.K. Madde 22 (Doğrudan Temin limiti içi alım)',
        '4734 s.K. Madde 21/1-b (Doğal afet, salgın, can/mal kaybı tehlikesi gibi ani ve beklenmeyen olaylara dayalı Pazarlık Usulü)'
      ],
      3,
      'Kanun Ek Madde 1/2-b uyarınca Ek m.1/1-a kapsamında belirlenen riskli alanlarda kamu kaynağıyla yapılan her türlü mal/hizmet alımı ve yapım işleri, 4734 sayılı Kamu İhale Kanunu m.21/1-b bendinde belirtilen (ivedi pazarlık usulü) hâllere dayanan işlerden sayılır.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '7471 sayılı Kanunla eklenen Ek Madde 2 uyarınca; Kentsel Dönüşüm Başkanlığı tarafından yapılacak/yaptırılacak yapılara mimari, statik, tesisat fennî mesuliyetinin Başkanlıkça üstlenilmesi ve mülkiyetin belgelenmesi kaydıyla başkaca belge istenmeksizin hangi sürede ve neye göre ruhsat/iskân verilir?',
      [
        '60 gün içinde kesin uygulama projesine göre yapı ruhsatı – 60 gün içinde iskân',
        'Müracaat tarihinden itibaren 30 gün içinde avan projeye göre yapı ruhsatı – Tamamlanmasının akabinde 30 gün içinde yapı kullanma izni',
        '15 gün içinde vaziyet planına göre geçici ruhsat – 90 gün içinde iskân',
        '90 gün içinde yapı denetim onaylı projeyle ruhsat – 45 gün içinde iskân'
      ],
      1,
      'Kanun Ek Madde 2/1 uyarınca Başkanlıkça yapılacak/yaptırılacak yapılara fennî mesuliyetin Başkanlıkça üstlenilmesi ve mülkiyetin belgelenmesi kaydıyla müracaattan itibaren 30 gün içinde "avan projeye göre" yapı ruhsatı ve tamamlanınca 30 gün içinde yapı kullanma izni verilir.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '7471 sayılı Kanunla eklenen Ek Madde 3 uyarınca aşağıdakilerden hangisi Kentsel Dönüşüm Başkanlığının Kanunda açıkça sayılan gelir kalemleri arasında yer alır?',
      [
        'Belediyelerin topladığı çevre temizlik vergilerinin tamamı',
        'Tapu müdürlüklerince tahsil edilen emlak alım satım harçlarının %80’i',
        'Taahhütlerini tamamen veya kısmen yerine getirmeyen yüklenicilerden alınan tazminatlar ile gelir kaydedilen teminatlar (ayrıca Hazine yardımları, bağışlar, hizmet ücretleri ve taşınır gelirleri)',
        'Noterlerin tahsil ettiği vekâletname harçlarının yarısı'
      ],
      2,
      'Kanun Ek Madde 3/1-d bendi uyarınca; taahhütlerini tamamen veya kısmen yerine getirmeyen yüklenicilerden alınan tazminatlar ile gelir kaydedilen teminatlar (Hazine yardımları, bağışlar, bilgi/belge hizmet ücretleri ve taşınır gelirleriyle birlikte) Başkanlığın öz gelirlerindendir.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '4/12/2025 tarihli ve 7566 sayılı Kanunun 33. maddesiyle Ek Madde 4’te yapılan güncel değişiklik uyarınca, 6306 sayılı Kanun kapsamında açılan "Dönüşüm Projeleri Özel Hesabı" hangi tarih itibarıyla kapatılacaktır?',
      [
        '31/12/2027 tarihi itibarıyla kapatılır (hak ve yükümlülükleri Kentsel Dönüşüm Başkanlığına devredilir).',
        '31/12/2025 tarihi itibarıyla kapatılmıştır.',
        '31/12/2030 tarihi itibarıyla kapatılır.',
        'Özel Hesap süresiz hale getirilmiş olup kapatılma hükmü kaldırılmıştır.'
      ],
      0,
      '7471 s.K. ile ilk eklendiğinde "31/12/2025" olan Özel Hesap kapanış tarihi, 4/12/2025 tarihli ve 7566 sayılı Kanun m.33 ile "31/12/2027" olarak değiştirilmiştir; bu tarihte hesap kapatılarak nakit ve hak/yükümlülükleri Başkanlık bütçesine devredilir.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '6306 sayılı Kanun Ek Madde 4/4 uyarınca, kapatılacak olan Dönüşüm Projeleri Özel Hesabına ilişkin hükümlerin uygulanmasında ortaya çıkabilecek tereddütleri gidermeye ve gerekli düzenlemeleri yapmaya hangi kurumların görüşü alınarak kim yetkilidir?',
      [
        'Danıştay 1. Dairesinin görüşüyle Çevre, Şehircilik ve İklim Değişikliği Bakanı',
        'Sayıştay Genel Kurulunun görüşüyle TOKİ Başkanı',
        'Bankalar Birliğinin görüşüyle İller Bankası Genel Müdürü',
        'Strateji ve Bütçe Başkanlığı ile Hazine ve Maliye Bakanlığının görüşlerinin alınması suretiyle Kentsel Dönüşüm Başkanlığı'
      ],
      3,
      'Kanun Ek Madde 4/4 uyarınca kapatılan özel hesaba ilişkin tereddütleri gidermeye ve düzenleme yapmaya Strateji ve Bütçe Başkanlığı ile Hazine ve Maliye Bakanlığının görüşlerini almak suretiyle Başkanlık yetkilidir.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '5/12/2024 tarihli ve 7534 sayılı Kanunla 6306 sayılı Kanuna eklenen Ek Madde 5 uyarınca Kentsel Dönüşüm Başkanlığına aşağıdaki alan ilanlarından hangilerinin hazırlık işlemlerini yürütme görevi verilmiştir?',
      [
        '2634 s.K. Turizm Merkezi ilanı ile 4737 s.K. Endüstri Bölgesi ilanı',
        '5393 sayılı Belediye Kanunu m.73 kapsamındaki "kentsel dönüşüm ve gelişim alanı" ilanı ile 5366 sayılı Kanun kapsamındaki "yenileme alanı" ilanına ilişkin hazırlık işlemleri',
        '2872 s.K. Özel Çevre Koruma Bölgesi ilanı ile Milli Park ilanı',
        '4562 s.K. Organize Sanayi Bölgesi ile Serbest Bölge ilanı'
      ],
      1,
      'Kanun Ek Madde 5/1 (Ek: 5/12/2024-7534/16 md.) uyarınca Kentsel Dönüşüm Başkanlığı; 5393 s. Belediye Kanunu m.73 kentsel dönüşüm ve gelişim alanı ilanı ile 5366 s.K. tarihi/kültürel yenileme alanı ilanına ilişkin gerekli hazırlık işlemlerini yürütür.',
      'kanun-ek1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '6306 sayılı Kanun Geçici Madde 1 uyarınca; 775, 5366, 5393 ve 4706 sayılı kanunlar kapsamındaki dönüşüm ve iyileştirme uygulamaları için TOKİ’ye, İdareye veya diğer kamu idarelerine tahsis/devredilmiş taşınmazlarda kaç yıl içinde uygulama başlatılmazsa tahsisler resen kaldırılır?',
      [
        '1 yıl içinde',
        '2 yıl içinde (tahsis resen kaldırılır, tapuda resen Hazine adına tescil ve talep üzerine Başkanlığa devredilir)',
        '5 yıl içinde',
        '10 yıl içinde'
      ],
      1,
      'Kanun Geçici Madde 1 uyarınca tahsisin yapıldığı veya mülkiyetin devredildiği tarihten itibaren 2 yıl içinde dönüşüm ve iyileştirme uygulaması başlatılmayan taşınmazların tahsis/devirleri iptal edilerek resen Hazine adına tescil ve talep üzerine Başkanlığa devredilir. (Not: Kanun m.3/5\'teki yeni devirlerde bu süre 3 yıldır; Geçici m.1 eski tahsisler için 2 yıl öngörmüştür).',
      'kanun-gecici1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '6306 sayılı Kanun Geçici Madde 3 ve Geçici Madde 4 hükümleri uyarınca "lisanslı kuruluşların 7153 s.K. öncesi uyarı cezaları" ile "m.6/14 idari fesihteki 1 yıl / 6 aylık sürelerin başlangıcı" hakkında aşağıdakilerden hangisi doğrudur?',
      [
        'Eski uyarı cezaları doğrudan lisans iptaline çevrilir; fesih süreleri 2024’ten önce işlemez.',
        'Eski fiillerde ağır olan ceza uygulanır; fesih süreleri iki kat olarak hesaplanır.',
        'Önceki fiillerde lehe olan hüküm uygulanır ve eski uyarı cezaları para cezası bakımından tekerrüre esas alınmaz (Geçici m.3); idari fesihteki 1 yıllık ve 6 aylık sürelerin hesabında ise maddenin yürürlüğe girmesinden önce geçen süreler de dikkate alınır (Geçici m.4).',
        'Geçiş hükümleri Anayasa Mahkemesince tamamen iptal edilmiştir.'
      ],
      2,
      'Geçici Madde 3 uyarınca 7153 s.K. öncesi lisanslı kuruluş fiillerinde lehe hüküm uygulanır ve eski uyarı cezaları idari para cezası tekerrürüne esas alınmaz. Geçici Madde 4 uyarınca m.6/14\'teki 1 yıllık ve 6 aylık idari fesih sürelerinin hesabında yürürlük öncesi geçen süreler de dikkate alınır.',
      'kanun-gecici1-5'
    ],
    [
      'Ek ve Geçici Maddeler (2016–2025)',
      '4/12/2025 tarihli ve 7566 sayılı Kanunla 6306 sayılı Kanuna eklenen Geçici Madde 5 uyarınca; Kentsel Dönüşüm Başkanlığının 31/12/2027 tarihine kadar kamu bankalarından yapabileceği "iç borçlanmanın" baz ölçütü ve azami üst sınırı nedir?',
      [
        'Taksitli toplam alacak miktarı esas alınır; anapara, faiz ve borçlanma giderlerinin toplamı muhasebe kayıtlarındaki taksitli toplam alacak miktarının %25’ini aşamaz.',
        'Genel bütçe vergi gelirleri esas alınır; toplam bütçenin %50’sine kadar dış borçlanma yapılabilir.',
        'Tapu harcı gelirleri esas alınır; yıllık gelirin 3 katına kadar özel bankalardan borçlanılabilir.',
        'Belediyelerin emlak vergisi alacakları esas alınır; %10 sınırıyla Merkez Bankasından borçlanılır.'
      ],
      0,
      'Kanun Geçici Madde 5/1 (Ek: 4/12/2025-7566/34 md.) uyarınca Başkanlık 31/12/2027\'ye kadar sermayesinin yarısından fazlası kamuya ait bankalardan taksitli toplam alacak miktarı esas alınarak iç borçlanma yapabilir; anapara, faiz ve giderler toplamı taksitli toplam alacak miktarının %25\'ini aşamaz.',
      'kanun-gecici1-5'
    ]
  ];

  if (typeof window.register6306TabletQuestions === 'function') {
    window.register6306TabletQuestions('kanun2', RAW_KANUN_2_40);
  }
})();