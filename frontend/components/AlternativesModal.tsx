import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { apiOrigin } from '../lib/client/api';
import { money, unitPrice } from '../lib/client/format';
import { storeName } from '../lib/stores/registry';
import type { ProductOffer, StoreId } from '../lib/types';
import { colors, font } from './ui';

export interface AlternativesTarget {
  store: StoreId;
  query: string;
  excluded: string[];
}

/** Lists what a store actually sells for an item so the user can pick the right product by hand. */
export function AlternativesModal({
  target,
  onPick,
  onClose,
}: {
  target: AlternativesTarget | null;
  onPick: (offer: ProductOffer) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [offers, setOffers] = useState<ProductOffer[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = async (query: string) => {
    if (!target || !query.trim()) return;
    setOffers(null);
    setError(null);
    try {
      const params = new URLSearchParams({ store: target.store, q: query.trim(), exclude: target.excluded.join(',') });
      const response = await fetch(`${apiOrigin()}/api/alternatives?${params}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error);
      setOffers(json.offers);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo buscar');
      setOffers([]);
    }
  };

  useEffect(() => {
    if (target) {
      setText(target.query);
      search(target.query);
    }
  }, [target]);

  return (
    <Modal visible={target !== null} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title} accessibilityRole="header">Elegir en {target ? storeName(target.store) : ''}</Text>
          <View style={styles.searchRow}>
            <TextInput style={styles.input} value={text} onChangeText={setText} onSubmitEditing={() => search(text)} returnKeyType="search" accessibilityLabel="Buscar producto" autoCorrect={false} />
            <Pressable style={({ pressed }) => [styles.searchButton, pressed && styles.searchPressed]} onPress={() => search(text)} accessibilityRole="button">
              <Text style={styles.searchButtonText}>Buscar</Text>
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 420 }}>
            {offers === null ? <ActivityIndicator style={{ margin: 24 }} color={colors.ink} /> : null}
            {error ? <Text style={styles.empty}>{error}</Text> : null}
            {offers && offers.length === 0 && !error ? <Text style={styles.empty}>No hay resultados.</Text> : null}
            {offers?.map((offer) => (
              <Pressable key={offer.id} style={({ pressed }) => [styles.option, pressed && styles.optionPressed]} onPress={() => onPick(offer)} accessibilityRole="button">
                <Text style={styles.optionName}>{offer.name}</Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.optionPrice}>{money(offer.price)}</Text>
                  {unitPrice(offer) ? <Text style={styles.optionUnit}>{unitPrice(offer)}</Text> : null}
                </View>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable onPress={onClose} style={styles.close} accessibilityRole="button">
            <Text style={styles.closeText}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(22,34,107,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    padding: 20,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  title: { ...font.bold, fontSize: 19, color: colors.text, marginBottom: 12 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  input: { ...font.regular, flex: 1, borderWidth: 1, borderColor: colors.line, borderRadius: 4, paddingHorizontal: 12, minHeight: 44, fontSize: 15, color: colors.text },
  searchButton: { backgroundColor: colors.ink, borderRadius: 6, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  searchPressed: { backgroundColor: colors.inkPressed },
  searchButtonText: { ...font.bold, color: colors.onInk, fontSize: 15 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12 },
  optionPressed: { backgroundColor: colors.inkTint },
  optionName: { ...font.regular, flex: 1, color: colors.text, fontSize: 15 },
  optionPrice: { ...font.bold, ...font.figures, color: colors.text, fontSize: 15 },
  optionUnit: { ...font.regular, ...font.figures, fontSize: 12, color: colors.muted },
  empty: { ...font.regular, color: colors.muted, textAlign: 'center', margin: 24, fontSize: 15 },
  close: { alignItems: 'center', justifyContent: 'center', marginTop: 12, minHeight: 44 },
  closeText: { ...font.medium, color: colors.ink, fontSize: 15 },
});
