// Türkçe büyük/küçük harf kuralı cihaz dilinden bağımsızdır (i-İ, ı-I).
export const upperTr = text =>
  text.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
export const lowerTr = text =>
  text.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

export const tidy = text => text.normalize('NFC').trim().replace(/\s+/g, ' ');

// Aynı ürünü tanımak için: "SÜT", "Süt" ve "süt" aynı anahtardır.
export const keyOf = name => lowerTr(tidy(name));

export const sentence = text => {
  const clean = tidy(text);
  return clean && upperTr([...clean][0]) + [...clean].slice(1).join('');
};

// Aramada aksan farkını yok sayar: "cilek" yazan "çilek"i bulur.
export const fold = text =>
  lowerTr(text)
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const compareTr = (a, b) => a.localeCompare(b, 'tr');
