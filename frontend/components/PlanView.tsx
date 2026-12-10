import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Card, colors, font, MarginDay, MarginRow, SectionTitle, Total } from './ui';
import { OtherDays, OtherKindOption, OtherShopsList, PriceNote } from './PlanDetails';
import { dayLabel, merchantName, money, promoConditions, promoHeadline, unitPrice } from '../lib/client/format';
import { priceInsight, type PriceHistory } from '../lib/client/priceHistory';
import type { PlanResponse } from '../lib/planner/service';
import { directionsUrl, type Branch } from '../lib/stores/branches';
import { storeName } from '../lib/stores/registry';
import type { StoreId } from '../lib/types';

export type Stop = PlanResponse['stops'][number];
export type Line = Stop['lines'][number];

export interface PlanViewProps {
  plan: PlanResponse;
  history: PriceHistory;
  branches: Partial<Record<StoreId, Branch>>;
  onLocate: () => void;
  checked: Set<string>;
  onToggleCheck: (key: string) => void;
  onReject: (line: Line) => void;
  onChoose: (stop: Stop, line: Line) => void;
  onBought: (stop: Stop) => void;
  onRemind: (stop: Stop) => void;
  onShare: () => void;
  onResetRefinements?: () => void;
}

export function PlanView(props: PlanViewProps) {
  const { plan } = props;
  return (
    <>
      <PlanSummary {...props} />

      {plan.stops.length > 0 ? <SectionTitle>Por tienda</SectionTitle> : null}
      {plan.stops.map((stop) => (
        <StopCard key={stop.store} stop={stop} {...props} />
      ))}

      {plan.notFound.length > 0 ? <SectionTitle>Fuera de las cadenas</SectionTitle> : null}
      {plan.notFound.map((index) => (
        <Card key={index}>
          <Text style={styles.lineQuery}>{plan.items[index].item.query}</Text>
          {(plan.otherShops?.[index] ?? []).length > 0 ? (
            <OtherShopsList shops={plan.otherShops[index]} days={plan.days} />
          ) : (plan.hints[index] ?? []).length > 0 ? (
            plan.hints[index].map((p) => (
              <Text key={p.id} style={styles.detail}>
                • {p.merchants.map(merchantName).join(', ')}: {promoHeadline(p)} — {promoConditions(p)}
              </Text>
            ))
          ) : (
            <Text style={styles.detail}>Probá con otra descripción (marca, tamaño).</Text>
          )}
        </Card>
      ))}

      {plan.items.some((i) => i.best) ? <SectionTitle>Por producto</SectionTitle> : null}
      {plan.items.map((itemPlan, i) =>
        itemPlan.best ? (
          <Card key={i}>
            <View style={styles.headRow}>
              <Text style={[styles.lineQuery, styles.flex]}>{itemPlan.item.query}</Text>
              <Text style={styles.bestPrice}>{money(itemPlan.best.cost)}</Text>
            </View>
            <Text style={styles.itemBest}>
              Mejor: {storeName(itemPlan.best.store)} {dayLabel(itemPlan.best.day, plan.days)}
              {itemPlan.best.promotion ? ` (${itemPlan.best.promotion.promotion.discountPct}% off)` : ''}
            </Text>
            {itemPlan.bestToday && itemPlan.bestToday.cost > itemPlan.best.cost + 0.5 ? (
              <Text style={styles.detail}>
                Hoy: {storeName(itemPlan.bestToday.store)} · {money(itemPlan.bestToday.cost)}
              </Text>
            ) : null}
            <Text style={styles.detail} numberOfLines={2}>
              {itemPlan.options
                .slice(1, 4)
                .map((o) => `${storeName(o.store)} ${money(o.cost)}${unitPrice(o.offer) ? ` (${unitPrice(o.offer)})` : ''}`)
                .join(' · ')}
            </Text>
            <OtherKindOption plan={itemPlan} days={plan.days} />
            {(plan.otherShops?.[i] ?? []).length > 0 ? <OtherShopsList shops={plan.otherShops[i]} days={plan.days} /> : null}
          </Card>
        ) : null,
      )}

      {plan.oneStop.length > 0 ? <SectionTitle>Todo en un solo lugar</SectionTitle> : null}
      {plan.oneStop.slice(0, 3).map((o) => (
        <Card key={o.store}>
          <MarginRow margin={<MarginDay label={dayLabel(o.day, plan.days)} />}>
            <View style={styles.headRow}>
              <View style={styles.flex}>
                <Text style={styles.store}>{storeName(o.store)}</Text>
                <Text style={styles.detail}>{o.missing > 0 ? `faltan ${o.missing}` : 'tiene todo'}</Text>
              </View>
              <Text style={styles.amount}>{money(o.total)}</Text>
            </View>
          </MarginRow>
        </Card>
      ))}
    </>
  );
}

function PlanSummary({ plan, onShare, onLocate, onResetRefinements }: PlanViewProps) {
  const savings = plan.listTotal - plan.total;
  const failed = plan.storesFailed.length;
  return (
    <Card style={styles.summary}>
      <View style={styles.headRow}>
        <View style={styles.flex}>
          <Text style={styles.summaryLabel}>Total estimado</Text>
          <Text style={styles.summaryNote}>
            {plan.stops.length} {plan.stops.length === 1 ? 'parada' : 'paradas'}
          </Text>
        </View>
        <Total value={money(plan.total)} size={32} color={colors.ink} />
      </View>
      {savings > 0 ? (
        <Text style={styles.savings}>
          Ahorrás <Text style={styles.savingsFigure}>{money(savings)}</Text> con tus promos
        </Text>
      ) : null}
      {failed > 0 ? (
        <View style={styles.warnRow}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.warn} />
          <Text style={styles.warnText}>Sin respuesta de: {plan.storesFailed.map(storeName).join(', ')}</Text>
        </View>
      ) : null}
      <View style={styles.summaryActions}>
        <SummaryAction icon="share-outline" label="Compartir" onPress={onShare} />
        <SummaryAction icon="location-outline" label="Cerca mío" onPress={onLocate} />
        {onResetRefinements ? <SummaryAction icon="refresh" label="Deshacer correcciones" onPress={onResetRefinements} /> : null}
      </View>
    </Card>
  );
}

function SummaryAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.secondary, pressed && styles.secondaryPressed]}>
      <Ionicons name={icon} size={16} color={colors.ink} />
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

function distance(meters: number): string {
  return meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1)} km`;
}

function StopCard({ stop, plan, branches, history, checked, onToggleCheck, onReject, onChoose, onBought, onRemind }: PlanViewProps & { stop: Stop }) {
  const branch = branches[stop.store];
  const bought = stop.lines.every((l) => checked.has(`${stop.store}:${l.itemIndex}`));
  return (
    <Card>
      <MarginRow margin={<MarginDay label={dayLabel(stop.day, plan.days)} />}>
        <View style={styles.headRow}>
          <View style={styles.flex}>
            <Text style={styles.store}>{storeName(stop.store)}</Text>
            {bought ? <Badge label="Comprado" tone="brand" /> : null}
          </View>
          <Total value={money(stop.total)} />
        </View>

        {branch ? (
          <Pressable onPress={() => Linking.openURL(directionsUrl(branch, Platform.OS))} accessibilityRole="link" style={styles.branchRow}>
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text style={styles.branch}>
              {branch.address ?? branch.name} · {distance(branch.distanceM)} · <Text style={styles.link}>Cómo llegar</Text>
            </Text>
          </Pressable>
        ) : null}

        {stop.promotion ? (
          <View style={styles.promoBox}>
            <Badge label={`−${money(stop.promotion.discount)} · ${promoHeadline(stop.promotion.promotion)}`} tone="brand" />
            <Text style={styles.detail}>
              {stop.promotion.promotion.payment ? `${stop.promotion.promotion.payment}. ` : ''}
              {promoConditions(stop.promotion.promotion)}
            </Text>
            {stop.promotion.promotion.confidence === 'verificar' ? (
              <View style={styles.warnRow}>
                <Ionicons name="alert-circle-outline" size={14} color={colors.warn} />
                <Text style={styles.verify}>Verificá en la app antes de pagar</Text>
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={styles.detail}>Sin promo con tus medios esta semana.</Text>
        )}
      </MarginRow>

      {stop.lines.map((line) => (
        <LineRow
          key={line.itemIndex}
          line={line}
          stop={stop}
          plan={plan}
          history={history}
          done={checked.has(`${stop.store}:${line.itemIndex}`)}
          onToggle={() => onToggleCheck(`${stop.store}:${line.itemIndex}`)}
          onReject={() => onReject(line)}
          onChoose={() => onChoose(stop, line)}
        />
      ))}

      <OtherDays stop={stop} days={plan.days} />

      <View style={styles.stopActions}>
        {stop.day.date !== plan.days[0].date ? (
          <Pressable onPress={() => onRemind(stop)} accessibilityRole="button" style={({ pressed }) => [styles.secondary, styles.flex, pressed && styles.secondaryPressed]}>
            <Ionicons name="notifications-outline" size={16} color={colors.ink} />
            <Text style={styles.secondaryText}>Recordarme</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => onBought(stop)} accessibilityRole="button" style={({ pressed }) => [styles.secondary, styles.flex, pressed && styles.secondaryPressed]}>
          <Ionicons name="bag-check-outline" size={16} color={colors.ink} />
          <Text style={styles.secondaryText}>Ya compré acá</Text>
        </Pressable>
      </View>
    </Card>
  );
}

interface LineRowProps {
  line: Line;
  stop: Stop;
  plan: PlanResponse;
  history: PriceHistory;
  done: boolean;
  onToggle: () => void;
  onReject: () => void;
  onChoose: () => void;
}

function LineRow({ line, plan, history, done, onToggle, onReject, onChoose }: LineRowProps) {
  const scanned = /^\d{8,14}$/.test(line.item.query);
  const cheaper = (plan.otherShops?.[line.itemIndex] ?? []).find((o) => o.owned && o.cheaper);
  return (
    <View style={styles.line}>
      <Pressable
        onPress={onToggle}
        hitSlop={8}
        style={styles.check}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`Tildar ${line.item.query}`}
      >
        <Ionicons name={done ? 'checkbox' : 'square-outline'} size={22} color={done ? colors.ink : colors.faint} />
      </Pressable>
      <View style={styles.flex}>
        <Pressable onPress={() => Linking.openURL(line.offer.url)} accessibilityRole="link">
          <Text style={[styles.lineQuery, done && styles.done]}>
            {line.item.quantity > 1 ? `${line.item.quantity}× ` : ''}
            {scanned ? (
              <>
                <Ionicons name="barcode-outline" size={14} color={colors.muted} /> {line.offer.name}
              </>
            ) : (
              line.item.query
            )}
          </Text>
          <Text style={styles.lineProduct} numberOfLines={1}>
            {line.isSubstitute ? '≈ ' : ''}
            {line.offer.name}
            {unitPrice(line.offer) ? ` · ${unitPrice(line.offer)}` : ''}
          </Text>
        </Pressable>
        <PriceNote insight={priceInsight(history, line.offer, plan.days[0].date)} />
        {cheaper ? (
          <View style={styles.cheaperRow}>
            <Ionicons name="bulb-outline" size={14} color={colors.margin} />
            <Text style={styles.cheaper}>
              Más barato en {cheaper.label} {dayLabel(cheaper.day, plan.days)}: ~{money(cheaper.estimatedCost)}
            </Text>
          </View>
        ) : null}
        {done ? null : (
          <View style={styles.lineActions}>
            <Pressable onPress={onChoose} hitSlop={6} accessibilityRole="button">
              <Text style={styles.link}>Elegir otro</Text>
            </Pressable>
            <Pressable onPress={onReject} hitSlop={6} accessibilityRole="button" style={styles.rejectRow}>
              <Ionicons name="close" size={14} color={colors.muted} />
              <Text style={styles.reject}>No es esto</Text>
            </Pressable>
          </View>
        )}
      </View>
      <Text style={[styles.linePrice, done && styles.done]}>{money(line.listCost)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  summary: { borderColor: colors.ink, borderWidth: 1.5, padding: 18 },
  summaryLabel: { ...font.bold, color: colors.text, fontSize: 17 },
  summaryNote: { ...font.regular, color: colors.muted, fontSize: 14, marginTop: 2 },
  savings: { ...font.bold, ...font.figures, color: colors.margin, fontSize: 16, marginTop: 10 },
  savingsFigure: { backgroundColor: colors.highlight, color: colors.margin, paddingHorizontal: 3 },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  warnText: { ...font.medium, color: colors.warn, fontSize: 13, flex: 1 },
  summaryActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.inkTint,
  },
  secondaryPressed: { backgroundColor: '#D7DCF0' },
  secondaryText: { ...font.medium, color: colors.ink, fontSize: 14 },
  store: { ...font.bold, fontSize: 18, lineHeight: 23, color: colors.text, marginBottom: 2 },
  amount: { ...font.bold, ...font.figures, fontSize: 18, color: colors.text },
  bestPrice: { ...font.bold, ...font.figures, fontSize: 16, color: colors.text },
  branchRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4, marginTop: 6 },
  branch: { ...font.regular, color: colors.muted, fontSize: 13, lineHeight: 18, flex: 1 },
  promoBox: { marginTop: 10, gap: 2 },
  detail: { ...font.regular, color: colors.muted, fontSize: 13, marginTop: 4, lineHeight: 18 },
  verify: { ...font.medium, color: colors.warn, fontSize: 13 },
  line: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: colors.line, marginTop: 10 },
  check: { marginRight: 10, marginTop: 1 },
  done: { textDecorationLine: 'line-through', color: colors.faint },
  lineQuery: { ...font.medium, color: colors.text, fontSize: 15, lineHeight: 20 },
  lineProduct: { ...font.regular, color: colors.muted, fontSize: 13, marginTop: 1 },
  linePrice: { ...font.medium, ...font.figures, color: colors.text, fontSize: 15, marginLeft: 10, minWidth: 72, textAlign: 'right' },
  cheaperRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4, marginTop: 3 },
  cheaper: { ...font.medium, color: colors.margin, fontSize: 13, flex: 1 },
  lineActions: { flexDirection: 'row', alignItems: 'center', gap: 28, marginTop: 6 },
  link: { ...font.medium, color: colors.ink, fontSize: 13, textDecorationLine: 'underline' },
  rejectRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  reject: { ...font.medium, color: colors.muted, fontSize: 13 },
  itemBest: { ...font.medium, color: colors.ink, fontSize: 14, marginTop: 4 },
  stopActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
});
