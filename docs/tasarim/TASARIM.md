# Listelerim: genel liste uygulaması tarifi
Kullanıcı alışveriş listesini her tür listeye uyan bir uygulamaya çeviriyor. Bu dosya önceki alışveriş tarifinin yerine geçer.
Referans: `ana.dc.html`, `genel-liste.dc.html`, `liste-ici.dc.html` (alışveriş türü), `yeni-liste.dc.html`. Yazı tipi: Schibsted Grotesk (400, 500, 600, 700).

| Ad | Açık | Koyu |
|---|---|---|
| zemin | #FFFFFF | #111312 |
| yazı | #1A1C1B | #ECEFED |
| ikincil yazı | #5F6562 | #9BA39F |
| giriş alanı | #EFF2F0 | #222624 |
| ana düğme / yazısı | #1A1C1B / #FFFFFF | #ECEFED / #111312 |
| işaretsiz halka | #8A938E | #747D78 |
| hata | #B3261E | #FF9A92 |

Liste renkleri. "Dolu" alanın üstündeki yazı iki görünümde de beyaz:

| Liste rengi | Dolu | Yumuşak / yazısı (açık) | Yumuşak / yazısı (koyu) |
|---|---|---|---|
| tomato | #A33324 | #FBE4DF / #7A2115 | #3D1D18 / #F3B3A8 |
| eggplant | #54397A | #ECE5F5 / #3F2A5C | #2C2140 / #CDB8EA |
| leaf | #1F5A3A | #DFEEE4 / #1A4A30 | #17301F / #A5D6B4 |
| citrus | #8A4B0F | #FAE8D2 / #653608 | #38260F / #EBC08A |
| sea | #1F4F7D | #E0EBF6 / #183E63 | #16293C / #A6CBEE |
| berry | #84325A | #F8E3EB / #642344 | #3A1A29 / #EDB0C9 |

## Liste türleri
| Tür (`kind`) | Madde ayrıntısı | Farkı |
|---|---|---|
| `simple` Sade liste | not | maddeler ve isteğe bağlı bölümler |
| `todo` Yapılacaklar | not, tarih | açık maddeler tarihe göre, tarihsizler sonda |
| `shopping` Alışveriş | miktar, birim, fiyat, reyon | bugünkü davranışın tamamı |
| `trip` Yolculuk | not, tarih | Belgeler, Çanta, Evden çıkmadan bölümleriyle başlar |

- Miktar ayrıştırma ("2 süt"), ürün önerileri, katalog, aynı ürünü birleştirme, reyon tahmini, tutar ve "Alışverişi bitir" yalnızca `shopping` türünde çalışır. "3 film izle" diğer türlerde olduğu gibi kalır ve alışveriş kataloğuna girmez.
- Diğer türlerde tamamlananlar listede kalır; menüde "Tamamlananları sil" vardır ve geri alınabilir.
- Tür sonradan değiştirilebilir. Yeni türde görünmeyen bilgiler silinmez, geri dönünce yerindedir.
- Tarih yalnızca gösterilir, bildirim gönderilmez. Seçim: Bugün, Yarın, Hafta sonu ya da takvimden gün. Geçmiş tarih hata renginde yazılır.

## Veri
- Listeye `kind` ve `sections: [{id, name}]`, maddeye `note`, `due` ('YYYY-AA-GG' ya da null, yerel gün) ve `sectionId` eklenir.
- Kayıt anahtarı değişmez. `kind` alanı olmayan kayıtlı listeler ve geçmiş `shopping` sayılır; 1.x taşıması da `shopping` üretir. Hiçbir kullanıcı verisi kaybolmaz.
- Okuma sırasında yeni alanlar da mevcut alanlar gibi doğrulanır. Silinmiş bölüme bağlı madde bölümsüz görünür.
- Testler: eski kaydın `shopping` olarak açılması, tür değiştirip geri dönünce bilgilerin durması, sade listede miktar ayrıştırılmaması, tarih sıralaması.

## Listelerim ekranı
- İlk liste dolu renkli büyük kart: ad, kalan sayısı ve ilk üç açık madde. Maddeler buradan işaretlenir. Kartın kalanına dokununca liste açılır.
- Diğerleri iki sütun yumuşak renkli kart (150). Dar ekranda ya da büyük yazıda tek sütun.
- Liste menüsünde "Başa al" vardır; büyük kartı bu belirler.
- Hepsi bittiyse "Tamamlandı", boşsa "Henüz madde yok" yazar. Hiç liste yoksa ekran doğrudan "Yeni liste" çağrısını gösterir.
- "Yeni liste" altta sabit, üstü kayar.

## Liste içi
- Başlık alanı listenin dolu rengi, alt köşeler 28, durum çubuğunun altına uzanır. "2 / 8 tamamlandı"; alışverişte "2 / 6 alındı" ve fiyat varsa tutar.
- Bölüm başlıkları, onay işareti ve ekleme düğmesi listenin rengini alır. Koyu görünümde başlık ve işaret için koyu "yumuşak yazısı" rengi kullanılır.
- Satır 52, ad 19, yuvarlak onay 28. Sol alan işaretler, sağdaki bilgiye dokununca düzenleme açılır. Sağda bilgi yoksa düzenleme uzun basmayla ve erişilebilirlik eylemiyle açılır.
- Tamamlananlar üstü çizili ve soluk, daraltılabilir.
- Ekleme alanı 60'lık hap: "Madde ekle", alışverişte "Ürün ekle". Alışverişte alan boşken düğme katalogu açar.

## Yeni liste
- Ad alanı seçilen renkte ve odakta açılır. Altı renk, dört tür, "Listeyi oluştur". Ad boşsa düğme soluk durur, basınca ad alanına odaklanır.
- Aynı ekran "Listeyi düzenle" için de kullanılır.

## Metinler
- "Ürün" yalnızca alışveriş türünde geçer, diğerlerinde "madde". Ekran başlığı "Listelerim".
- Uygulamanın adı "Listelerim". `strings.xml` içindeki `app_name` değişti; mağaza metni, tanıtım görseli ve README de bu adı kullanır. Paket kimliği ve React Native bileşen adı değişmez.
- Mağaza metni, gizlilik metni ve README genel liste uygulamasına göre güncellenir.

## Simge
- Kullanıcı seçti ve dosyaları yerinde: uyarlanabilir simge, tek renkli sürüm, eski Android PNG'leri, arka plan rengi ve `store/gorseller/simge-512.png`. Kaynak `simge.svg`. Yeniden çizme ya da eski betikle üzerine yazma.
- Mağaza tanıtım görseli eski simgeyi gösteriyorsa bununla yenilenir.

## Ortak kurallar
- Bu, kullanıcının onayladığı tasarımdır. Daha önce denenen renk, yazı tipi ve düzenlerin yerine geçer.
- Yalnızca görünüm değişir. Store, mantık, reklam, erişilebilirlik etiketleri, geri alma ve hata davranışları aynen kalır. Reklam davranışı ve boşlukları korunur.
- Yanındaki `.dc.html` dosyaları 390x844 referans ekranlardır. Ölçü, renk ve metinler satır içi stillerde yazılıdır; px değerlerini dp olarak al. Örnek kişi ve ürünler yalnızca temsilidir.
- Ayırıcı çizgi, gölge, gradyan, gri kutu içinde kutu yok. Ayrım boşlukla ve yazı boyuyla yapılır. Her ekranda tek bir renkli alan öne çıkar.
- Kenar boşluğu 24. Dokunma alanı en az 44 (ekran klavyesi hariç). Yazı tipi büyütüldüğünde ve dar ekranda metin kesilmez, ekran kayar.
- Simgeler 24x24 çizgi simge, kalınlık 1.8-2. Mevcut Lucide simgeleri kullanılabilir.
- Yazı tipi statik TTF olarak eklenir, lisansı `docs/lisanslar` altına konur. Kullanılmayan eski yazı tipleri silinir.
- Burada çizilmeyen ekranlar ve alt sayfalar aynı renk, yazı ve köşe değerleriyle güncellenir: 36'lık başlık, 60 yüksekliğinde hap düğme, üst köşesi 28 alt sayfa.
- Bitince: testler, lint, açık ve koyu görünümde emülatör ekran görüntüsü. Görüntüyü referansla yan yana karşılaştır.
