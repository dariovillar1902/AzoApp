import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Share, StatusBar, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AlternativesModal, type AlternativesTarget } from '../../components/AlternativesModal';
import { ScannerModal } from '../../components/ScannerModal';
import { PlanView, type Line, type Stop } from '../../components/PlanView';
import { Card, colors, CONTENT_WIDTH, font, Header, Notice } from '../../components/ui';
import { capPeriodKey } from '../../lib/benefits/eligibility';
import { offerKey, offerNameKey } from '../../lib/core/exclusions';
import { normalizeText } from '../../lib/core/normalize';
import { apiOrigin } from '../../lib/client/api';
import { dayLabel, money, promoHeadline } from '../../lib/client/format';
import { usePersistentJson, usePersistentState, useSettings, type Refinement } from '../../lib/client/profile';
import { recordPlan, type PriceHistory } from '../../lib/client/priceHistory';
import { planToText } from '../../lib/client/shareText';
import { reminderMessage, remindVisit } from '../../lib/client/reminders';
import { parseShoppingList } from '../../lib/planner/parseList';
import type { PlanResponse } from '../../lib/planner/service';
import type { Branch } from '../../lib/stores/branches';
import { storeName } from '../../lib/stores/registry';
import * as Location from 'expo-location';
import type { ProductOffer, StoreId } from '../../lib/types';

const refinementKey = (query: string) => normalizeText(query);

const PLACEHOLDER = 'Escribí lo que necesitás, uno por línea:\n2 leche entera 1l\nyerba 1kg\nfilet de merluza\nibuprofeno 400\nnafta $40000';
/** ARS a store visit has to save to be worth it when "menos paradas" is on. */
const FEWER_STOPS_PENALTY = 3000;

export default function ListScreen() {
  const { settings, update } = useSettings();
  const [text, setText] = usePersistentState('azoapp.list.v1', '');
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [picking, setPicking] = useState<(AlternativesTarget & { itemQuery: string }) | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [branches, setBranches] = useState<Partial<Record<StoreId, Branch>>>({});

  const loadBranches = async (location: { lat: number; lon: number }) => {
    try {
      const json = await fetch(`${apiOrigin()}/api/branches?lat=${location.lat}&lon=${location.lon}`).then((r) => r.json());
      if (json.branches) setBranches(json.branches);
    } catch {
      // Nearby branches are a nice-to-have; the plan stands without them.
    }
  };

  const locateMe = async () => {
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        setNotice('Sin permiso de ubicación: activalo en Ajustes → AzoApp (o Expo Go) → Ubicación.');
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const location = { lat: position.coords.latitude, lon: position.coords.longitude };
      update({ location });
      await loadBranches(location);
      setNotice('Listo: te muestro la sucursal más cercana de cada cadena.');
    } catch {
      setNotice('No se pudo obtener tu ubicación.');
    }
  };
  const [history, updateHistory] = usePersistentJson<PriceHistory>('azoapp.prices.v1', {});

  // `refinements` is passed explicitly after a correction because settings update asynchronously.
  const runPlan = async (refinements = settings.refinements) => {
    setLoading(true);
    setError(null);
    try {
      const items = parseShoppingList(text).map((item) => ({ ...item, ...refinements[refinementKey(item.query)] }));
      const response = await fetch(`${apiOrigin()}/api/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          sources: settings.sources,
          audiences: settings.audiences,
          stores: settings.stores,
          storePenalty: settings.fewerStops ? FEWER_STOPS_PENALTY : 0,
          capUsage: settings.capUsage,
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Error al planificar');
      setPlan(json);
      setChecked(new Set());
      updateHistory((prev) => recordPlan(prev, json, json.days[0].date));
      if (settings.location) loadBranches(settings.location);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const refine = (itemQuery: string, change: (current: Refinement) => Refinement) => {
    const key = refinementKey(itemQuery);
    const refinements = { ...settings.refinements, [key]: change(settings.refinements[key] ?? {}) };
    update({ refinements });
    runPlan(refinements);
  };

  const rejectLine = (line: Line) => {
    setNotice(`Descarté "${line.offer.name}" en ${storeName(line.offer.site)}. Buscando otra opción…`);
    refine(line.item.query, (r) => ({
      ...r,
      excludedOfferIds: [...(r.excludedOfferIds ?? []), offerKey(line.offer), offerNameKey(line.offer)],
    }));
  };

  const pickOffer = (offer: ProductOffer) => {
    if (!picking) return;
    const { store, itemQuery } = picking;
    setPicking(null);
    refine(itemQuery, (r) => ({ ...r, queryBySite: { ...r.queryBySite, [store]: offer.name } }));
  };

  /** After paying, count the promo's discount against its cap so later plans don't promise it again. */
  const recordPurchase = (stop: Stop) => {
    const applied = stop.promotion;
    const key = applied && capPeriodKey(applied.promotion, stop.day);
    if (!applied || !key) {
      setNotice(`Listo: ${storeName(stop.store)} marcado como comprado.`);
    } else {
      update({ capUsage: { ...settings.capUsage, [key]: (settings.capUsage[key] ?? 0) + applied.discount } });
      setNotice(`Registrado: usaste ${money(applied.discount)} del tope de ${promoHeadline(applied.promotion)}.`);
    }
    setChecked((prev) => new Set([...prev, ...stop.lines.map((l) => `${stop.store}:${l.itemIndex}`)]));
  };

  const remind = async (stop: Stop) => {
    const promo = stop.promotion;
    const body = promo
      ? `${promoHeadline(promo.promotion)}${promo.promotion.payment ? ` · ${promo.promotion.payment}` : ''}. Ahorro ${money(promo.discount)}.`
      : `${stop.lines.length} productos, ${money(stop.total)}.`;
    const result = await remindVisit(stop.day, `Hoy: ${storeName(stop.store)}`, body).catch(() => 'unsupported' as const);
    setNotice(reminderMessage(result, `el ${dayLabel(stop.day, plan!.days)}`));
  };

  const share = async () => {
    if (!plan) return;
    const message = planToText(plan);
    try {
      if (Platform.OS === 'web' && !(navigator as Navigator & { share?: unknown }).share) {
        await navigator.clipboard.writeText(message);
        setNotice('Plan copiado al portapapeles.');
      } else {
        await Share.share({ message });
      }
    } catch {
      setNotice('No se pudo compartir.');
    }
  };

  const toggleCheck = (key: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const resetRefinements = () => {
    update({ refinements: {} });
    runPlan({});
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Header title="Mi lista" subtitle={`Dónde y cuándo comprar con tus ${settings.sources.length} bancos, tarjetas y billeteras`} />

        <View style={styles.body}>
          <Card>
            <Text nativeID="list-label" style={styles.inputLabel}>
              Lo que necesitás, uno por línea
            </Text>
            <TextInput
              style={[styles.input, { height: Math.max(140, ((text || PLACEHOLDER).split('\n').length + 1) * 24) }]}
              multiline
              placeholder={PLACEHOLDER}
              placeholderTextColor={colors.faint}
              value={text}
              onChangeText={setText}
              textAlignVertical="top"
              accessibilityLabelledBy="list-label"
              accessibilityLabel="Lista de compras"
            />
            <View style={styles.row}>
              <View style={styles.switchRow}>
                <Switch
                  value={settings.fewerStops}
                  onValueChange={(v) => update({ fewerStops: v })}
                  trackColor={{ true: colors.ink, false: colors.line }}
                  thumbColor={colors.card}
                  {...(Platform.OS === 'web' ? { activeThumbColor: colors.card } : {})}
                  accessibilityLabel="Menos paradas"
                />
                <Text style={styles.switchLabel}>Menos paradas</Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => setScanning(true)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Escanear código de barras"
                  style={({ pressed }) => [styles.scanButton, pressed && styles.scanPressed]}
                >
                  <Ionicons name="barcode-outline" size={22} color={colors.ink} />
                </Pressable>
                <Pressable
                  onPress={() => runPlan()}
                  disabled={loading || text.trim().length === 0}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, text.trim().length === 0 && styles.buttonDisabled]}
                >
                  {loading ? <ActivityIndicator color={colors.onInk} /> : <Text style={styles.buttonText}>Planificar</Text>}
                </Pressable>
              </View>
            </View>
            {loading ? <Text style={styles.hint}>Buscando precios en {settings.stores.length} cadenas…</Text> : null}
          </Card>

          {error ? <Notice text={error} tone="error" /> : null}

          {notice ? (
            <Pressable onPress={() => setNotice(null)} accessibilityRole="button" accessibilityHint="Tocá para cerrar">
              <Notice text={notice} />
            </Pressable>
          ) : null}

          {plan ? (
            <PlanView
              plan={plan}
              history={history}
              branches={branches}
              onLocate={locateMe}
              checked={checked}
              onToggleCheck={toggleCheck}
              onReject={rejectLine}
              onChoose={(stop, line) =>
                setPicking({
                  store: stop.store,
                  query: line.item.queryBySite?.[stop.store] ?? line.item.query,
                  itemQuery: line.item.query,
                  excluded: line.item.excludedOfferIds ?? [],
                })
              }
              onBought={recordPurchase}
              onRemind={remind}
              onShare={share}
              onResetRefinements={Object.keys(settings.refinements).length > 0 ? resetRefinements : undefined}
            />
          ) : null}
        </View>
      </ScrollView>
      <AlternativesModal target={picking} onPick={pickOffer} onClose={() => setPicking(null)} />
      <ScannerModal
        visible={scanning}
        onClose={() => setScanning(false)}
        onScanned={(code) => {
          setScanning(false);
          setText(text.trim() ? `${text.trimEnd()}\n${code}` : code);
          setNotice(`Código ${code} agregado a la lista.`);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 16, width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center' },
  inputLabel: { ...font.medium, color: colors.muted, fontSize: 13, marginBottom: 6 },
  input: {
    ...font.regular,
    minHeight: 140,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    padding: 10,
    backgroundColor: colors.card,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 12 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  switchLabel: { ...font.medium, color: colors.text, fontSize: 14 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 'auto' },
  scanButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: colors.inkTint },
  scanPressed: { backgroundColor: '#D7DCF0' },
  button: { backgroundColor: colors.ink, height: 44, paddingHorizontal: 24, borderRadius: 6, minWidth: 120, alignItems: 'center', justifyContent: 'center' },
  buttonPressed: { backgroundColor: colors.inkPressed },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { ...font.bold, color: colors.onInk, fontSize: 15 },
  hint: { ...font.regular, color: colors.muted, marginTop: 10, fontSize: 13 },
});
