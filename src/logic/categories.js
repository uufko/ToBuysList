import {fold} from './text';

// Market içindeki dolaşma sırasına yakın dizilir.
export const CATEGORIES = [
  {
    key: 'fruit',
    label: 'Meyve ve sebze',
    words:
      'elma armut muz portakal mandalina limon çilek kiraz vişne üzüm karpuz kavun şeftali kayısı erik incir nar ayva kivi ananas avokado domates salatalık hıyar biber patlıcan kabak patates soğan sarımsak havuç ıspanak marul roka maydanoz dereotu nane brokoli karnabahar lahana pırasa kereviz pancar bezelye bamya enginar semizotu mantar turp meyve sebze zencefil yeşillik fesleğen',
  },
  {
    key: 'bakery',
    label: 'Fırın',
    words: 'ekme simit poğaça börek pide lavaş bazlama yufka açma kruvasan galeta kek pasta',
  },
  {
    key: 'dairy',
    label: 'Süt ve kahvaltılık',
    words:
      'süt sütü yoğur peynir kaşar tereyağ yumurta krema kayma labne zeytin bal balı reçel kefir ayran margarin tahin pekmez lor tulum',
  },
  {
    key: 'meat',
    label: 'Et ve balık',
    words:
      'et eti kıyma tavu kuşbaşı köfte sucuk sucuğ salam sosis pastırma bali balı balığ balık hindi kuzu dana biftek pirzola bonfile somon hamsi ton karides',
  },
  {
    key: 'pantry',
    label: 'Temel gıda',
    words:
      'un unu şeker tuz pirinç pirinc bulgur makarna mercime nohut fasulye yağı yağ zeytinyağı salça sirke baharat karabiber kimyon pulbiber maya kabartma irmik nişasta erişte şehriye konserve turşu ketçap mayonez hardal çorba sos kakao vanilya yulaf gevre mısır susam',
  },
  {
    key: 'drink',
    label: 'İçecek',
    words:
      'su suyu çay çayı kahve kahvesi kola gazoz soda maden meyvesuyu limonata nektar şalgam bira şarap içece',
  },
  {
    key: 'snack',
    label: 'Atıştırmalık',
    words:
      'çikolata bisküvi gofret cips çerez fındı fıstı ceviz badem leblebi kuruyemiş çekirde sakız şekerleme lokum kraker kurabiye jelibon',
  },
  {
    key: 'frozen',
    label: 'Donuk',
    words: 'dondurma donuk dondurulmuş pizza mantı milföy buz',
  },
  {
    key: 'cleaning',
    label: 'Temizlik',
    words:
      'deterjan sabun yumuşatıcı çamaşır bulaşık sünger bez bezi temizleyici havlu kağıdı kağıt kâğıt kâğıdı peçete paspas süpürge tablet sirkeli kireç',
  },
  {
    key: 'care',
    label: 'Kişisel bakım',
    words:
      'şampuan macun fırçası krem kremi losyon deodorant parfüm tıraş jilet ped pedi pamu mendil duş kolonya roll ilaç vitamin makyaj rimel ruj bebek çocuk',
  },
  {
    key: 'home',
    label: 'Ev ve diğer işler',
    words:
      'poşet ampul pil pili mum folyo streç kibrit çakma bardak bardağ tabak tabağ tencere tava çatal kaşı bıça defter kalem bant mama maması kum kumu çiçek saksı',
  },
  {key: 'other', label: 'Diğer', words: ''},
];

const KEYWORDS = new Map();
CATEGORIES.forEach(({key, words}) =>
  fold(words)
    .split(' ')
    .forEach(word => {
    if (word && !KEYWORDS.has(word)) {
      KEYWORDS.set(word, key);
    }
  }),
);
// Birden çok kelimeyle anlam değiştirenler. Karşılaştırma aksansızdır:
// "kiyma" yazan da doğru reyonu bulur.
const PHRASES = [
  ['diş (macun|fırça)', 'care'],
  ['(el|yüz|nemlendirici|güneş) krem', 'care'],
  ['krem peynir|krema', 'dairy'],
  ['bebek bezi', 'care'],
  ['(ıslak|kağıt|kâğıt) mendil', 'care'],
  ['(zeytin|ayçiçek|mısır|sıvı) ?yağ', 'pantry'],
  ['(alüminyum|pişirme) ', 'home'],
  ['(toz|kesme|küp) şeker', 'pantry'],
  ['(ton|konserve) balı', 'meat'],
  ['(tavuk|et|sebze) suyu', 'pantry'],
  ['(kedi|köpek|kuş) ', 'home'],
  ['yer fıstı|antep fıstı', 'snack'],
  ['taze fasulye|taze soğan|taze mısır', 'fruit'],
  ['çamaşır suyu', 'cleaning'],
].map(([pattern, key]) => [new RegExp(fold(pattern)), key]);

const lookup = word => {
  // Ek almış kelime ("domatesler") kökünden bulunur; kısa kökler tam eşleşmeli.
  for (let size = word.length; size >= 2; size--) {
    const key = KEYWORDS.get(word.slice(0, size));
    if (key && (size === word.length || size >= 4)) {
      return key;
    }
  }
  return null;
};

// Türkçede asıl ad sonda olduğu için ("elma sirkesi") sondan başa bakılır.
export const guessCategory = name => {
  const text = fold(name);
  const phrase = PHRASES.find(([pattern]) => pattern.test(text));
  if (phrase) {
    return phrase[1];
  }
  for (const word of text.split(/[^a-z]+/).reverse()) {
    const key = word && lookup(word);
    if (key) {
      return key;
    }
  }
  return 'other';
};

const LABELS = new Map(CATEGORIES.map(c => [c.key, c.label]));
export const isCategory = key => LABELS.has(key);
export const categoryLabel = key => LABELS.get(key) ?? LABELS.get('other');
