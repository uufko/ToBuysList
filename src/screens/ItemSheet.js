import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {CATEGORIES} from '../logic/categories';
import {
  formatMoney,
  itemTotal,
  parseNumber,
  priceUnit,
  stepFor,
  UNITS,
} from '../logic/quantity';
import {tidy} from '../logic/text';
import {Button, Chip, Field, IconButton, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {page} from './page';

const show = value => (value === null ? '' : String(value).replace('.', ','));

const ItemSheet = ({item, onSave, onDelete, onClose}) => {
  const theme = useTheme();
  const [name, setName] = useState(item.name);
  const [qty, setQty] = useState(show(item.qty));
  const [unit, setUnit] = useState(item.unit);
  const [price, setPrice] = useState(show(item.price));
  const [category, setCategory] = useState(item.category);

  const qtyValue = parseNumber(qty);
  const priceValue = price.trim() ? parseNumber(price) : null;
  const problem = !tidy(name)
    ? 'Ürün adını yaz.'
    : !(qtyValue > 0)
    ? 'Miktar 0’dan büyük bir sayı olmalı.'
    : price.trim() && priceValue === null
    ? 'Fiyatı 12,50 gibi yaz.'
    : null;
  const total = problem
    ? 0
    : itemTotal({qty: qtyValue, unit, price: priceValue});

  const step = direction => {
    const size = stepFor(unit);
    const next = (qtyValue ?? 0) + direction * size;
    setQty(show(Math.round(Math.max(size, next) * 1000) / 1000));
  };
  const save = () =>
    !problem &&
    onSave({
      ...item,
      name: tidy(name),
      qty: qtyValue,
      unit,
      price: priceValue || null,
      category,
    });

  return (
    <Sheet
      title="Ürünü düzenle"
      onClose={onClose}
      footer={
        <>
          <Button quiet label="Sil" onPress={onDelete} />
          <Button
            label="Kaydet"
            dimmed={!!problem}
            onPress={save}
            style={page.fill}
          />
        </>
      }>
      <Field
        value={name}
        onChangeText={setName}
        accessibilityLabel="Ürün adı"
        placeholder="Ürün adı"
        maxLength={60}
      />
      <View style={styles.amount}>
        <IconButton name="minus" label="Azalt" onPress={() => step(-1)} />
        <Field
          value={qty}
          onChangeText={setQty}
          keyboardType="decimal-pad"
          accessibilityLabel="Miktar"
          selectTextOnFocus
          maxLength={8}
          style={styles.qty}
        />
        <IconButton name="plus" label="Artır" onPress={() => step(1)} />
      </View>
      <View style={page.wrap}>
        {UNITS.map(key => (
          <Chip
            key={key}
            label={key}
            selected={key === unit}
            onPress={() => setUnit(key)}
          />
        ))}
      </View>
      <Txt kind="label" color={theme.muted} style={styles.gap}>
        1 {priceUnit(unit)} fiyatı (₺)
      </Txt>
      <Field
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        accessibilityLabel={`1 ${priceUnit(unit)} fiyatı`}
        placeholder="0,00"
        maxLength={10}
      />
      {(problem || total > 0) && (
        <Txt
          kind="label"
          accessibilityLiveRegion="polite"
          color={problem ? theme.error : theme.ink}>
          {problem ?? `Tutar: ${formatMoney(total)}`}
        </Txt>
      )}
      <Txt kind="label" color={theme.muted} style={styles.gap}>
        Reyon
      </Txt>
      <View style={page.wrap}>
        {CATEGORIES.map(({key, label}) => (
          <Chip
            key={key}
            label={label}
            selected={key === category}
            onPress={() => setCategory(key)}
          />
        ))}
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  amount: {flexDirection: 'row', alignItems: 'center', marginLeft: -12},
  qty: {width: 88, textAlign: 'center'},
  gap: {marginTop: 8},
});

export default ItemSheet;
