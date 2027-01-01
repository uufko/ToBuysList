# Alışveriş Listesi

İnternetsiz çalışan alışveriş listesi (React Native). "2 kg elma, süt" yazınca miktarı ayırır, ürünü reyonuna koyar; birden çok liste, tahmini tutar, geçmiş ve paylaşma.

![Alışveriş Listesi ekranları](store/gorseller/ozet.png)

## Geliştirme

Node 22.11+, JDK 17 ve Android SDK 37 gerekir.

```sh
npm ci
npm start            # Metro
npm run android      # hata ayıklama sürümü
npm test && npm run lint
```

## Yapı

- `src/logic/`: miktar ayrıştırma, reyon tahmini, gruplama ve paylaşım metni (arayüzden bağımsız)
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

Simgeler: [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0). Yazı tipi: Indie Flower (SIL OFL 1.1).
