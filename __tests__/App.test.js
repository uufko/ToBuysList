import React from 'react';
import {BackHandler, Share, TextInput} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

const wait = () => act(() => new Promise(r => setTimeout(r, 30)));
let app;
const open = async () => {
  await act(async () => {
    app = renderer.create(<App />);
  });
  await wait();
};
const texts = node =>
  typeof node === 'string'
    ? [node]
    : (Array.isArray(node) ? node : node?.children ?? []).flatMap(texts);
const has = text => texts(app.toJSON()).join('').includes(text);
const nodeText = n =>
  n.children.flatMap(c => (typeof c === 'string' ? c : nodeText(c))).join('');
const press = async label => {
  const buttons = app.root.findAll(n => n.props.onPress);
  const node =
    buttons.find(n => n.props.accessibilityLabel === label) ??
    buttons.find(n => nodeText(n) === label);
  if (!node) {
    throw new Error(`Düğme yok: ${label}`);
  }
  await act(async () => node.props.onPress());
  await wait();
};
const field = label =>
  app.root
    .findAllByType(TextInput)
    .find(n => n.props.accessibilityLabel === label);
const type = (label, text) =>
  act(async () => field(label).props.onChangeText(text));
const add = async (text, label = 'Ürün ekle') => {
  await type(label, text);
  await press('Listeye ekle');
};
const KIND = {
  simple: 'Sade liste, Yalnızca maddeler ve bölümler',
  todo: 'Yapılacaklar, Maddelere tarih eklenir',
  shopping: 'Alışveriş, Miktar, fiyat ve reyonlar',
  trip: 'Yolculuk, Hazır bölümlerle başlar',
};
const create = async (name, kind) => {
  await press('Yeni liste');
  await type('Liste adı', name);
  await press(KIND[kind]);
  await press('Listeyi oluştur');
};
const start = async () => {
  await open();
  await create('Pazar', 'shopping');
};
const labels = text =>
  app.root.findAll(n => n.props.accessibilityLabel === text).length;

beforeEach(() => AsyncStorage.clear());
afterEach(async () => {
  await act(async () => app?.unmount());
  await new Promise(r => setTimeout(r, 30));
});

test('liste kurulur, ürünler eklenir, alınır ve alışveriş biter', async () => {
  await start();
  await add('2 kg elma, süt');
  expect(has('Meyve ve sebze')).toBe(true);
  expect(has('0 / 2 alındı')).toBe(true);
  await press('Elma, 2 kg');
  expect(has('1 / 2 alındı')).toBe(true);
  expect(labels('Alınanlar, 1 ürün') > 0).toBe(true);
  await press('Alışverişi bitir');
  expect(has('0 / 1 alındı')).toBe(true);
  await press('Geri al');
  expect(has('1 / 2 alındı')).toBe(true);
  await press('Alışverişi bitir');
  await press('Listelerime dön');
  expect(
    app.root.findAll(n => n.props.accessibilityLabel === 'Pazar, 1 kaldı'),
  ).not.toHaveLength(0);
  await press('Geçmiş alışverişler');
  expect(has('1 ürün')).toBe(true);
});

test('fiyat girilince tutar hesaplanır, hatalı fiyat kaydedilmez', async () => {
  await start();
  await add('500 g kıyma');
  await press('Kıyma ürününü düzenle');
  await type('1 kg fiyatı', 'abc');
  await press('Kaydet');
  expect(has('Fiyatı 12,50 gibi yaz.')).toBe(true);
  await type('1 kg fiyatı', '600');
  await press('Kaydet');
  expect(has('Tahmini 300,00 ₺')).toBe(true);
});

test('öneriye dokununca eklenir ve öneriden düşer', async () => {
  await start();
  await press('Ekmek');
  expect(has('0 / 1 alındı')).toBe(true);
  await type('Ürün ekle', 'süt, yum');
  await press('Yumurta');
  expect(has('0 / 3 alındı')).toBe(true);
  expect(field('Ürün ekle').props.value).toBe('');
});

test('ürün ve liste silme geri alınır, liste paylaşılır ve kopyalanır', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({});
  await start();
  await add('süt');
  await press('Süt ürününü düzenle');
  await press('Sil');
  expect(has('Ne alacaksın?')).toBe(true);
  await press('Geri al');
  expect(has('0 / 1 alındı')).toBe(true);

  await press('Liste seçenekleri');
  await press('Listeyi paylaş');
  expect(share.mock.calls[0][0].message).toContain('▢ Süt');
  await press('Liste seçenekleri');
  await press('Listeyi kopyala');
  expect(has('Pazar (kopya)')).toBe(true);
  await press('Liste seçenekleri');
  await press('Listeyi sil');
  expect(
    app.root.findAll(
      n => n.props.accessibilityLabel === 'Pazar (kopya), 1 kaldı',
    ),
  ).toHaveLength(0);
  await press('Geri al');
  await press('Pazar (kopya), 1 kaldı');
  expect(has('0 / 1 alındı')).toBe(true);
});

test('ürünlerim: ekler, siler ve geri alır', async () => {
  await AsyncStorage.multiSet([
    ['copyList', '["BAL","ELMA"]'],
    ['product', '["ELMA"]'],
    ['number', '[2]'],
  ]);
  await open();
  await press('Alınacaklar, 1 kaldı');
  await press('Ürünlerim');
  await press('Bal');
  await press('Bal, listede 1 adet');
  expect(has('2 adet')).toBe(true);
  await press('Elma ürününü ürünlerimden sil');
  await press('Elma silindi, geri al');
  await press('Kapat');
  expect(has('0 / 2 alındı')).toBe(true);
});

test('geri tuşu listeden ana ekrana döner', async () => {
  const spy = jest.spyOn(BackHandler, 'addEventListener');
  await start();
  await act(async () => expect(spy.mock.calls.at(-1)[1]()).toBe(true));
  await wait();
  expect(has('Listelerim')).toBe(true);
});

test('okuma hatasında yeniden denenebilir', async () => {
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('disk'));
  await open();
  expect(has('Listelerin okunamadı')).toBe(true);
  await press('Yeniden dene');
  expect(has('İlk listeni oluştur')).toBe(true);
});

test('ad boşken liste oluşmaz', async () => {
  await open();
  await press('Yeni liste');
  await press('Listeyi oluştur');
  expect(field('Liste adı')).toBeDefined();
  await press('Vazgeç');
  expect(has('İlk listeni oluştur')).toBe(true);
});

test('yapılacaklar: tarih seçilir, tamamlananlar silinir ve geri alınır', async () => {
  await open();
  await create('İşler', 'todo');
  await add('3 film izle', 'Madde ekle');
  await add('fatura, kira', 'Madde ekle');
  expect(has('3 film izle')).toBe(true);
  expect(has('Fatura, kira')).toBe(true);
  expect(has('Alışverişi bitir')).toBe(false);

  const row = app.root.findAll(
    n => n.props.onLongPress && n.props.accessibilityLabel === 'Fatura, kira',
  )[0];
  await act(async () => row.props.onLongPress());
  await press('Yarın');
  await type('Not', 'banka');
  await press('Kaydet');
  // Tarihli madde öne geçer.
  const all = texts(app.toJSON()).join('|');
  expect(all.indexOf('Fatura, kira')).toBeLessThan(all.indexOf('3 film izle'));
  await press('Fatura, kira maddesini düzenle');
  await press('Tarihi kaldır');
  await press('Kaydet');
  expect(labels('Fatura, kira, banka')).toBeGreaterThan(0);

  await press('3 film izle');
  expect(has('1 / 2 tamamlandı')).toBe(true);
  await press('Liste seçenekleri');
  await press('Tamamlananları sil');
  expect(has('0 / 1 tamamlandı')).toBe(true);
  await press('Geri al');
  expect(has('1 / 2 tamamlandı')).toBe(true);
});

test('yolculuk: bölüme eklenir, bölüm silinip geri alınır', async () => {
  await open();
  await create('Tatil', 'trip');
  ['Belgeler', 'Çanta', 'Evden çıkmadan'].forEach(name =>
    expect(has(name)).toBe(true),
  );
  await press('Çanta');
  await add('mayo', 'Madde ekle');
  await press('Liste seçenekleri');
  await press('Bölümleri düzenle');
  await press('Çanta bölümünü sil');
  expect(labels('Mayo')).toBeGreaterThan(0);
  await press('Çanta silindi, geri al');
  await type('Yeni bölüm', 'Yolda');
  await press('Bölüm ekle');
  await press('Kapat');
  expect(has('Yolda')).toBe(true);
});

test('tür değişince bilgiler durur; başa alınan liste büyük kart olur', async () => {
  await start();
  await add('2 kg elma');
  await press('Liste seçenekleri');
  await press('Listeyi düzenle');
  await press(KIND.simple);
  await press('Kaydet');
  expect(has('0 / 1 tamamlandı')).toBe(true);
  expect(has('2 kg')).toBe(false);
  await press('Liste seçenekleri');
  await press('Listeyi düzenle');
  await press(KIND.shopping);
  await press('Kaydet');
  expect(labels('Elma, 2 kg')).toBeGreaterThan(0);
  await press('Listelerime dön');

  await create('Boş', 'simple');
  await press('Listelerime dön');
  expect(labels('Elma, 2 kg')).toBe(0);
  await press('Pazar, 1 kaldı');
  await press('Liste seçenekleri');
  await press('Başa al');
  await press('Listelerime dön');
  // Büyük karttaki madde buradan işaretlenir ve geri alınır.
  await press('Elma, 2 kg');
  expect(labels('Pazar, Tamamlandı')).toBeGreaterThan(0);
  await press('Geri al');
  expect(labels('Pazar, 1 kaldı')).toBeGreaterThan(0);
  expect(labels('Boş, Henüz madde yok')).toBeGreaterThan(0);
});
