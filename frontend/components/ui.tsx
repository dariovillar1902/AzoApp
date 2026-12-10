import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

/**
 * "Libreta" palette: a notebook page written in birome. Birome blue is the
 * shell colour, margin red marks the margin rule and money saved, the
 * highlighter yellow sits behind the one figure worth reading first.
 */
export const colors = {
  ink: '#1F2F8F',
  inkPressed: '#16226B',
  inkTint: '#E8EBF7',
  onInk: '#FFFFFF',
  onInkMuted: '#C8CEEE',
  text: '#1E2128',
  muted: '#525A68',
  faint: '#6A7180',
  line: '#D8DDEA',
  bg: '#F2F4F9',
  card: '#FFFFFF',
  margin: '#C92F36',
  marginTint: '#FBEAEA',
  highlight: '#FFE14D',
  warn: '#7A5100',
  warnBg: '#FFF1BF',
  error: '#A8232A',
  errorBg: '#FCE9E9',
};

const family = Platform.select({
  web: '"Encode Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const font = {
  regular: { fontFamily: family, fontWeight: '400' } as TextStyle,
  medium: { fontFamily: family, fontWeight: '600' } as TextStyle,
  bold: { fontFamily: family, fontWeight: '800' } as TextStyle,
  /** Every amount: columns of money must line up. */
  figures: { fontVariant: ['tabular-nums'] } as TextStyle,
};

/** Width the content column never exceeds on wide screens. */
export const CONTENT_WIDTH = 760;

interface HeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  right?: ReactNode;
  /** Max width of the header content; match the column below it. */
  width?: number;
}

export function Header({ title, subtitle, children, right, width = CONTENT_WIDTH }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={[styles.headerInner, { maxWidth: width }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {right}
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {children}
      </View>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/**
 * A notebook entry: the margin (left of the red rule) holds the "when" or the
 * key figure; the body holds the rest.
 */
export function MarginRow({ margin, children, marginWidth = 72 }: { margin: ReactNode; children: ReactNode; marginWidth?: number }) {
  return (
    <View style={styles.marginRow}>
      <View style={[styles.marginCol, { width: marginWidth }]}>{margin}</View>
      <View style={styles.marginRule} />
      <View style={styles.marginBody}>{children}</View>
    </View>
  );
}

const MAX_MARGIN_WORD = 7;

/** "jueves 22/10" -> two short lines that fit the margin. */
export function MarginDay({ label }: { label: string }) {
  const [first, ...rest] = label.split(' ');
  // "miércoles" does not fit the margin column; three letters do.
  const day = first.length > MAX_MARGIN_WORD ? `${first.slice(0, 3)}.` : first;
  return (
    <View accessible accessibilityLabel={label}>
      <Text style={styles.marginDay}>{day}</Text>
      {rest.length > 0 ? <Text style={styles.marginDate}>{rest.join(' ')}</Text> : null}
    </View>
  );
}

/** Discount figures sit on a fixed three-step ramp so bigger discounts read first. */
export function pctSize(pct: number): number {
  if (pct >= 30) return 30;
  if (pct >= 15) return 25;
  return 20;
}

export function MarginPct({ pct, suffix = '%' }: { pct: number; suffix?: string }) {
  return (
    <Text style={[styles.marginPct, { fontSize: pctSize(pct), lineHeight: pctSize(pct) + 4 }]}>
      {pct}
      <Text style={styles.marginPctSuffix}>{suffix}</Text>
    </Text>
  );
}

/** The libreta total: an amount closed by a double rule. */
export function Total({ value, size = 20, color = colors.text }: { value: string; size?: number; color?: string }) {
  return (
    <View style={styles.total}>
      <Text style={[styles.totalText, { fontSize: size, color }]}>{value}</Text>
      <View style={[styles.totalRule, { backgroundColor: color }]} />
      <View style={[styles.totalRule, { backgroundColor: color, marginTop: 2 }]} />
    </View>
  );
}

type Tone = 'neutral' | 'good' | 'warn' | 'brand';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const palette = {
    neutral: { bg: colors.bg, fg: colors.muted, border: colors.line },
    good: { bg: colors.highlight, fg: colors.text, border: colors.highlight },
    warn: { bg: colors.warnBg, fg: colors.warn, border: colors.warnBg },
    brand: { bg: colors.inkTint, fg: colors.ink, border: colors.inkTint },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.badgeText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.section} accessibilityRole="header">
      {children}
    </Text>
  );
}

/** Inline message under an action: confirmation (dismissable) or error. */
export function Notice({ text, tone = 'info' }: { text: string; tone?: 'info' | 'error' }) {
  const isError = tone === 'error';
  return (
    <View style={[styles.notice, isError ? styles.noticeError : styles.noticeInfo]} accessibilityLiveRegion="polite">
      <Text style={[styles.noticeText, { color: isError ? colors.error : colors.ink }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.ink,
    paddingTop: Platform.OS === 'web' ? 28 : 56,
    paddingBottom: 20,
  },
  headerInner: { width: '100%', alignSelf: 'center', paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { ...font.bold, color: colors.onInk, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  subtitle: { ...font.regular, color: colors.onInkMuted, fontSize: 14, lineHeight: 20, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    marginBottom: 12,
  },
  marginRow: { flexDirection: 'row', alignItems: 'stretch' },
  marginCol: { paddingRight: 10 },
  marginRule: { width: 2, backgroundColor: colors.margin, opacity: 0.85 },
  marginBody: { flex: 1, minWidth: 0, paddingLeft: 12 },
  marginDay: { ...font.bold, color: colors.ink, fontSize: 15, lineHeight: 19 },
  marginDate: { ...font.medium, ...font.figures, color: colors.ink, fontSize: 13, lineHeight: 17 },
  marginPct: { ...font.bold, ...font.figures, color: colors.ink, letterSpacing: -0.5 },
  marginPctSuffix: { ...font.medium, fontSize: 14 },
  total: { alignSelf: 'flex-end', alignItems: 'stretch' },
  totalText: { ...font.bold, ...font.figures, textAlign: 'right' },
  totalRule: { height: 1.5, marginTop: 3 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4, borderWidth: 1, alignSelf: 'flex-start' },
  badgeText: { ...font.medium, fontSize: 12, lineHeight: 16 },
  section: { ...font.bold, fontSize: 17, color: colors.text, marginTop: 20, marginBottom: 10 },
  notice: { borderRadius: 6, padding: 12, marginBottom: 12, borderWidth: 1 },
  noticeInfo: { backgroundColor: colors.inkTint, borderColor: colors.inkTint },
  noticeError: { backgroundColor: colors.errorBg, borderColor: colors.errorBg },
  noticeText: { ...font.medium, fontSize: 14, lineHeight: 20 },
});
