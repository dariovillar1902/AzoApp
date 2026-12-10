import { View, Text, Image, ScrollView, ActivityIndicator, Linking, Pressable, StatusBar, StyleSheet, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { apiOrigin } from '../../lib/client/api';
import { Ionicons } from '@expo/vector-icons';
import { colors, CONTENT_WIDTH, font, MarginPct, MarginRow } from '../../components/ui';

interface Discount {
  id: string;
  title: string;
  description: string;
  bankName: string;
  category: string;
  amount: number | null;
  currency: string;
  validDays: string[];
  url: string | null;
  imageUrl: string | null;
  expirationDate: string | null;
  stores: string[] | null;
}

export default function DiscountDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDiscount();
    }
  }, [id]);

  const fetchDiscount = async () => {
    try {
      const response = await fetch(`${apiOrigin()}/api/discounts/${encodeURIComponent(String(id))}`);
      if (response.ok) {
        const data = await response.json();
        setDiscount(data);
      }
    } catch (error) {
      console.error("Error fetching discount details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.ink} />
      </View>
    );
  }

  if (!discount) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>No encontramos este beneficio.</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.textButton}>
          <Text style={styles.textButtonLabel}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.band}>
          <View style={styles.bandInner}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            >
              <Ionicons name="arrow-back" size={22} color={colors.onInk} />
            </Pressable>
            <Text style={styles.bandMeta}>
              {discount.bankName} · {discount.category}
            </Text>
            <Text style={styles.title} accessibilityRole="header">
              {discount.title}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.sheet}>
            <MarginRow
              marginWidth={96}
              margin={
                discount.amount != null ? (
                  discount.currency === '%' ? (
                    <MarginPct pct={discount.amount} suffix="% off" />
                  ) : (
                    <Text style={styles.amountValue}>${discount.amount}</Text>
                  )
                ) : discount.category === 'Promoción' ? (
                  <Text style={styles.promoText}>PROMO</Text>
                ) : null
              }
            >
              {discount.imageUrl ? (
                <Image source={{ uri: discount.imageUrl }} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
              ) : null}
              <Text style={styles.sectionHeader}>Detalle</Text>
              <Text style={styles.description}>
                {discount.description || "Aprovechá este beneficio exclusivo presentando tu tarjeta o credencial al momento de pagar. Consultá los términos y condiciones en el sitio web."}
              </Text>

              {discount.stores && discount.stores.length > 0 && (
                <>
                  <Text style={styles.sectionHeader}>Aplica en</Text>
                  <View style={styles.tags}>
                    {discount.stores.map((store) => (
                      <View key={store} style={styles.tag}>
                        <Text style={styles.tagText}>{store}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              <Text style={styles.sectionHeader}>Días válidos</Text>
              {discount.validDays && discount.validDays.length > 0 ? (
                <View style={styles.tags}>
                  {discount.validDays.map((day) => (
                    <View key={day} style={[styles.tag, styles.dayTag]}>
                      <Text style={[styles.tagText, styles.dayText]}>{day}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.description}>Válido todos los días (sujeto a verificación)</Text>
              )}
            </MarginRow>
          </View>
        </View>
      </ScrollView>

      {discount.url ? (
        <View style={styles.actionBar}>
          <Pressable
            onPress={() => Linking.openURL(discount.url!)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          >
            <Text style={styles.actionText}>Ir al sitio web</Text>
            <Ionicons name="open-outline" size={20} color={colors.onInk} style={{ marginLeft: 8 }} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg, padding: 24 },
  scrollView: { flex: 1 },
  band: { backgroundColor: colors.ink, paddingTop: Platform.OS === 'web' ? 20 : 52, paddingBottom: 28 },
  bandInner: { width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center', paddingHorizontal: 16 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButtonPressed: { backgroundColor: 'rgba(255,255,255,0.12)' },
  bandMeta: { ...font.medium, color: colors.onInkMuted, fontSize: 14 },
  title: { ...font.bold, fontSize: 26, lineHeight: 32, color: colors.onInk, marginTop: 4, letterSpacing: -0.3 },
  content: { padding: 16, width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center' },
  sheet: { backgroundColor: colors.card, borderRadius: 6, borderWidth: 1, borderColor: colors.line, padding: 18 },
  amountValue: { ...font.bold, ...font.figures, fontSize: 25, color: colors.ink },
  promoText: { ...font.bold, color: colors.warn, fontSize: 16 },
  image: { width: '100%', height: 180, borderRadius: 4, marginBottom: 16, backgroundColor: colors.bg },
  sectionHeader: { ...font.bold, fontSize: 16, color: colors.text, marginBottom: 6 },
  description: { ...font.regular, fontSize: 15, color: colors.muted, lineHeight: 23, marginBottom: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tag: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  tagText: { ...font.medium, color: colors.text, fontSize: 13 },
  dayTag: { backgroundColor: colors.inkTint, borderColor: colors.inkTint },
  dayText: { color: colors.ink, textTransform: 'capitalize' },
  errorText: { ...font.regular, color: colors.muted, fontSize: 16 },
  textButton: { marginTop: 12, minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  textButtonLabel: { ...font.medium, color: colors.ink, fontSize: 15, textDecorationLine: 'underline' },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  action: {
    backgroundColor: colors.ink,
    minHeight: 52,
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
  },
  actionPressed: { backgroundColor: colors.inkPressed },
  actionText: { ...font.bold, color: colors.onInk, fontSize: 17 },
});
