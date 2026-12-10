import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font } from './ui';
import { sourceName } from '../lib/benefits/sources';
import { dayLabel, money, promoConditions, promoHeadline } from '../lib/client/format';
import type { priceInsight } from '../lib/client/priceHistory';
import type { OtherShop } from '../lib/planner/otherShops';
import type { PlanResponse } from '../lib/planner/service';
import { STORES, storeName } from '../lib/stores/registry';

type IconName = keyof typeof Ionicons.glyphMap;

const KIND_LABEL: Record<'super' | 'farmacia' | 'online', { icon: IconName; label: string }> = {
  super: { icon: 'cart-outline', label: 'En súper' },
  farmacia: { icon: 'medkit-outline', label: 'En farmacia' },
  online: { icon: 'cube-outline', label: 'Online' },
};

const SHOP_ICON: Record<OtherShop['kind'], IconName> = {
  combustible: 'car-outline',
  farmacia: 'medkit-outline',
  rubro: 'storefront-outline',
};

function IconLine({ icon, color = colors.muted, children }: { icon: IconName; color?: string; children: ReactNode }) {
  return (
    <View style={styles.iconLine}>
      <Ionicons name={icon} size={14} color={color} style={styles.icon} />
      <View style={styles.flex}>{children}</View>
    </View>
  );
}

/** Best option at each other kind of store: the pharmacy when a supermarket wins, Mercado Libre, and so on. */
export function OtherKindOption({ plan, days }: { plan: PlanResponse['items'][number]; days: PlanResponse['days'] }) {
  if (!plan.best) return null;
  const bestKind = STORES[plan.best.store].kind;
  const others = (['super', 'farmacia', 'online'] as const)
    .filter((kind) => kind !== bestKind)
    .map((kind) => plan.options.find((o) => STORES[o.store].kind === kind))
    .filter((o) => o !== undefined);
  return (
    <>
      {others.map((o) => {
        const kind = KIND_LABEL[STORES[o.store].kind];
        return (
          <IconLine key={o.store} icon={kind.icon}>
            <Text style={styles.detail}>
              {kind.label}: {storeName(o.store)} {dayLabel(o.day, days)} · {money(o.cost)}
              {o.promotion ? ` (${o.promotion.promotion.discountPct}% off)` : ''}
            </Text>
          </IconLine>
        );
      })}
    </>
  );
}

/** Fuel stations, neighborhood shops and pharmacies we can't price, with the promo that would apply. */
export function OtherShopsList({ shops, days }: { shops: OtherShop[]; days: PlanResponse['days'] }) {
  return (
    <View style={styles.shops}>
      {shops.map((o) => {
        const highlight = o.cheaper && o.owned;
        return (
          <View key={o.promotion.id} style={[styles.shop, !o.owned && styles.notOwned]}>
            <IconLine icon={SHOP_ICON[o.kind]} color={highlight ? colors.margin : colors.muted}>
              <Text style={[styles.detail, highlight && styles.cheaper]}>
                {o.label}: {o.promotion.discountPct}% {dayLabel(o.day, days)}
                {o.saving > 0
                  ? o.kind === 'combustible'
                    ? ` · ahorrás ${money(o.saving)} sobre ${money(o.baseAmount)}`
                    : ` · ~${money(o.estimatedCost)}${o.cheaper ? ' (más barato que las cadenas)' : ''}`
                  : o.promotion.minPurchase
                    ? ` · mínimo ${money(o.promotion.minPurchase)}`
                    : ''}
              </Text>
              <Text style={styles.meta}>
                {o.owned
                  ? `${o.promotion.payment ?? promoHeadline(o.promotion)} · ${promoConditions(o.promotion)}`
                  : `Si tuvieras ${o.promotion.requires.map(sourceName).join(' + ')} · ${promoConditions(o.promotion)}`}
                {o.promotion.notes ? ` · ${o.promotion.notes}` : ''}
                {o.kind !== 'combustible' && o.saving > 0 ? ' · precio estimado con el de las cadenas' : ''}
              </Text>
            </IconLine>
          </View>
        );
      })}
    </View>
  );
}

export function PriceNote({ insight }: { insight: ReturnType<typeof priceInsight> }) {
  const parts: string[] = [];
  if (insight.changePct !== undefined) parts.push(insight.changePct > 0 ? `↑ subió ${insight.changePct}%` : `↓ bajó ${-insight.changePct}%`);
  if (insight.lowest) parts.push(`mín. visto ${money(insight.lowest.price)} el ${insight.lowest.date.slice(8)}/${insight.lowest.date.slice(5, 7)}`);
  if (parts.length === 0 && !insight.inflatedListPrice) return null;
  return (
    <Text style={styles.priceNote}>
      {parts.join(' · ')}
      {insight.inflatedListPrice ? <Text style={styles.verify}>{parts.length ? ' · ' : ''}“precio antes” inflado</Text> : null}
    </Text>
  );
}

export function OtherDays({ stop, days }: { stop: PlanResponse['stops'][number]; days: PlanResponse['days'] }) {
  const [open, setOpen] = useState(false);
  const differs = stop.byDay.some((q) => Math.abs(q.total - stop.total) > 0.5);
  if (!differs) return null;
  return (
    <View style={styles.otherDays}>
      <Pressable onPress={() => setOpen(!open)} style={styles.toggle} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.toggleText}>Si no podés ese día</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={colors.ink} />
      </Pressable>
      {open
        ? stop.byDay.map((q) => (
            <View key={q.day.date} style={styles.dayRow}>
              <Text style={styles.dayLabel}>{dayLabel(q.day, days)}</Text>
              <Text style={styles.dayValue}>{money(q.total)}</Text>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  iconLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 },
  icon: { marginTop: 2 },
  detail: { ...font.regular, color: colors.muted, fontSize: 13, lineHeight: 18 },
  cheaper: { ...font.medium, color: colors.margin },
  shops: { marginTop: 6 },
  shop: { marginTop: 2 },
  notOwned: { opacity: 0.7 },
  meta: { ...font.regular, color: colors.faint, fontSize: 12, lineHeight: 16, marginTop: 1 },
  priceNote: { ...font.regular, ...font.figures, color: colors.muted, fontSize: 12, marginTop: 2 },
  verify: { ...font.medium, color: colors.warn },
  otherDays: { marginTop: 10 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 4 },
  toggleText: { ...font.medium, color: colors.ink, fontSize: 13 },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.line },
  dayLabel: { ...font.regular, color: colors.muted, fontSize: 13 },
  dayValue: { ...font.medium, ...font.figures, color: colors.text, fontSize: 13 },
});
