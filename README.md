# Listelerim

İnternetsiz çalışan genel liste uygulaması (React Native). Dört liste türü var: sade liste, yapılacaklar (tarihli), alışveriş ve yolculuk (hazır bölümlü). Alışverişte "2 kg elma, süt" yazınca miktarı ayırır, ürünü reyonuna koyar, tahmini tutarı gösterir ve geçmişi saklar.

![Listelerim ekranları](store/gorseller/ozet.png)

## Geliştirme

Node 22.11+, JDK 17 ve Android SDK 37 gerekir.

```sh
npm ci
npm start            # Metro
npm run android      # hata ayıklama sürümü
npm test && npm run lint
```

## Yapı

- `src/logic/`: liste türleri, tarihler, miktar ayrıştırma, reyon tahmini, gruplama ve paylaşım metni (arayüzden bağımsız)
- `src/store/`: Redux durumu, kalıcı kayıt ve 1.x verisinin taşınması
- `src/screens/`, `src/ui/`: ekranlar ve ortak bileşenler

## Yayın paketi

İmza bilgileri depoda tutulmaz. `%USERPROFILE%\.gradle\gradle.properties` içine yaz:

```properties
MYAPP_UPLOAD_STORE_FILE=C:/yol/upload.keystore
MYAPP_UPLOAD_STORE_PASSWORD=...
MYAPP_UPLOAD_KEY_ALIAS=...
MYAPP_UPLOAD_KEY_PASSWORD=...
```

```sh
cd android && ./gradlew bundleRelease
# android/app/build/outputs/bundle/release/app-release.aab
```

Bu bilgiler yoksa paket imzasız üretilir. Mağaza metinleri ve beyanlar `store/`, yapılacaklar `docs/BACKLOG.md`, gizlilik politikası `docs/gizlilik.md` içinde.

Simgeler: [Lucide](https://lucide.dev) (ISC) ve tasarımdaki çizimler. Yazı tipi: [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) (OFL). Lisanslar `docs/lisanslar` içinde, tasarım tarifi `docs/tasarim/TASARIM.md` dosyasında.
