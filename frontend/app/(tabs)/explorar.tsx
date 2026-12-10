import { View, Text, FlatList, ActivityIndicator, Image, Pressable, StatusBar, StyleSheet, TextInput, useWindowDimensions } from 'react-native';
import { useEffect, useState, useMemo } from 'react';
import { apiOrigin } from '../../lib/client/api';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../lib/client/profile';
import { colors, CONTENT_WIDTH, font, Header, MarginPct, MarginRow, pctSize } from '../../components/ui';



interface Discount {
  id: string;
  title: string;
  bankName: string;
  category: string;
  amount: number | null;
  currency: string;
  imageUrl: string | null;
  stores: string[] | null;
  requires: string[];
}

const MINE = "Mis medios";
const ALL = "Todos";

/** From this width the bank filters wrap instead of scrolling sideways. */
const WIDE_SCREEN = 700;

/** "35% en changomas" -> "En changomas" when the margin already shows the 35%. */
function titleWithoutAmount(item: { title: string; amount: number | null; currency: string }): string {
  if (item.amount == null || item.currency !== '%') return item.title;
  const rest = item.title.replace(new RegExp(`^${item.amount}%\\s*`), '');
  return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : item.title;
}

/** Stores the title does not already name. */
function extraStores(item: { title: string; stores: string[] | null }): string[] {
  const title = item.title.toLowerCase();
  return (item.stores ?? []).filter((s) => !title.includes(s.toLowerCase()));
}

export default function HomeScreen() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBank, setSelectedBank] = useState(MINE);
  const { settings } = useSettings();
  const [searchQuery, setSearchQuery] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [scraping, setScraping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const router = useRouter();
  const wide = useWindowDimensions().width >= WIDE_SCREEN;

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const banks = useMemo(() => [MINE, ALL, ...new Set(discounts.map((d) => d.bankName))], [discounts]);

  const fetchDiscounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiOrigin()}/api/discounts`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setDiscounts(data.discounts);
      setFailed(data.failed ?? []);
      setLastUpdated(new Date(data.fetchedAt).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
    } catch {
      setError('No pude cargar los beneficios. Revisá la conexión y tocá ↺.');
    } finally {
      setLoading(false);
    }
  };

  const triggerScrape = async (): Promise<void> => {
    setScraping(true);
    await fetchDiscounts();
    setScraping(false);
  };

  const filteredDiscounts = useMemo(() => {
    const mine = selectedBank === MINE
      ? discounts.filter(d => d.requires.every(r => settings.sources.includes(r)))
      : selectedBank === ALL
      ? discounts
      : discounts.filter(d => d.bankName === selectedBank);
    if (!searchQuery) return mine;
    const lower = searchQuery.toLowerCase();
    return mine.filter(d => 
        d.title.toLowerCase().includes(lower) || 
        d.category.toLowerCase().includes(lower) ||
        d.bankName.toLowerCase().includes(lower)
    );
  }, [discounts, searchQuery, selectedBank, settings.sources]);

  const renderItem = ({ item }: { item: Discount }) => (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => router.push(`/discount/${encodeURIComponent(item.id)}`)}
      accessibilityRole="link"
      accessibilityLabel={`${item.title}, ${item.bankName}`}
    >
      <MarginRow margin={<DiscountFigure item={item} />} marginWidth={76}>
        <Text style={styles.bankName} numberOfLines={1}>
          {item.bankName}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {titleWithoutAmount(item)}
        </Text>
        <Text style={styles.categoryText} numberOfLines={1}>
          {[item.category, ...extraStores(item).slice(0, 3)].join(' · ')}
          {extraStores(item).length > 3 ? ` +${extraStores(item).length - 3} más` : ''}
        </Text>
      </MarginRow>
    </Pressable>
  );

  const status = scraping
    ? 'Actualizando descuentos…'
    : lastUpdated
      ? `Actualizado: ${lastUpdated}${failed.length > 0 ? ` · sin respuesta: ${failed.join(', ')}` : ''}`
      : 'Tocá ↺ para cargar descuentos';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Header
        title="Explorar"
        subtitle="Beneficios de bancos y clubes"
        right={
          <Pressable
            onPress={triggerScrape}
            disabled={scraping}
            accessibilityRole="button"
            accessibilityLabel="Actualizar beneficios"
            style={({ pressed }) => [styles.refreshButton, (pressed || scraping) && styles.refreshButtonActive]}
          >
            {scraping ? <ActivityIndicator size="small" color={colors.onInk} /> : <Ionicons name="refresh" size={20} color={colors.onInk} />}
          </Pressable>
        }
      >
        <Text style={styles.status} accessibilityLiveRegion="polite">
          {status}
        </Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            placeholder="Buscar por marca o rubro…"
            placeholderTextColor={colors.faint}
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Buscar beneficios"
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
      </Header>

      <View style={styles.filterContainer}>
        <FlatList
          data={banks}
          horizontal={!wide}
          key={wide ? 'wrap' : 'scroll'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filterListContent, wide && styles.filterWrap]}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSelectedBank(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedBank === item }}
              style={[styles.filterPill, selectedBank === item && styles.filterPillSelected]}
            >
              <Text style={[styles.filterText, selectedBank === item && styles.filterTextSelected]}>{item}</Text>
            </Pressable>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.ink} />
          <Text style={styles.loadingText}>Buscando descuentos…</Text>
        </View>
      ) : (
        <FlatList
          data={filteredDiscounts}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={[styles.listContent, filteredDiscounts.length > 0 && styles.sheet]}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>{error ?? 'No se encontraron descuentos'}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

/** The margin carries the figure: the discount on the magnitude ramp, plus the bank's image when it has one. */
function DiscountFigure({ item }: { item: Discount }) {
  return (
    <View style={styles.figure}>
      {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.thumb} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
      {item.amount == null ? (
        item.category === 'Promoción' ? <Text style={styles.promoText}>PROMO</Text> : null
      ) : item.currency === '%' ? (
        <MarginPct pct={item.amount} />
      ) : (
        <Text style={[styles.amountText, { fontSize: pctSize(0) }]}>${item.amount}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50, paddingHorizontal: 24 },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonActive: { backgroundColor: 'rgba(255,255,255,0.12)' },
  status: { ...font.regular, color: colors.onInkMuted, fontSize: 13, lineHeight: 18, marginTop: 6 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 6,
    paddingHorizontal: 12,
    marginTop: 14,
    minHeight: 44,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { ...font.regular, flex: 1, color: colors.text, paddingVertical: 10, fontSize: 15 },
  filterContainer: { paddingVertical: 12, width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center' },
  filterListContent: { paddingHorizontal: 16, gap: 8 },
  filterWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  filterPill: {
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  filterPillSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { ...font.medium, color: colors.text, fontSize: 14 },
  filterTextSelected: { color: colors.onInk },
  list: { width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center' },
  listContent: { marginHorizontal: 16, marginBottom: 100 },
  sheet: { backgroundColor: colors.card, borderRadius: 6, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  row: { paddingHorizontal: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowPressed: { backgroundColor: colors.inkTint },
  figure: { gap: 6 },
  thumb: { width: 56, height: 56, borderRadius: 4, backgroundColor: colors.bg },
  amountText: { ...font.bold, ...font.figures, color: colors.ink },
  promoText: { ...font.bold, color: colors.warn, fontSize: 14 },
  bankName: { ...font.medium, color: colors.muted, fontSize: 13 },
  cardTitle: { ...font.bold, fontSize: 16, color: colors.text, lineHeight: 21, marginTop: 2 },
  categoryText: { ...font.regular, fontSize: 13, color: colors.muted, marginTop: 6 },
  loadingText: { ...font.regular, color: colors.muted, marginTop: 16, fontSize: 15 },
  emptyText: { ...font.regular, color: colors.muted, fontSize: 15, textAlign: 'center' },
});
