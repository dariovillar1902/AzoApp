# Product

<!-- impeccable:product-schema 1 -->

> Written without an interview: the session that produced it had no way to ask
> the owner. Facts come from the README, the code and the redesign brief.
> Lines marked **(assumption)** are inferences to confirm.

## Platform

web

The same Expo Router codebase (`frontend/`) also ships to iOS/Android through
Expo Go; the web build (Vercel, `expo export --platform web`) is the surface
this record describes. Styling is React Native `StyleSheet`, so anything the
web build gets must also render on native.

## Users

Shoppers in Buenos Aires (AMBA) who hold several bank cards and wallets
(Banco Nación, Santander, Ciudad, BBVA, Mercado Pago, MODO…) and want to
squeeze every published discount out of the weekly shop. Typical scene: at
home, the night before or the morning of, writing the list on the phone; then
in the store, checking items off. **(assumption)** Includes older relatives
of the owner (the "jubilados" segment exists), so legibility matters more
than density.

## Product Purpose

You type what you need to buy; AzoApp tells you **where and when** to buy
each thing using only the discounts of the banks, cards and wallets you
actually have. A list is split by store and day, with the promo, its cap and
the total. Success: the user pays less without having to read bank promo
calendars.

## Positioning

Not a catalogue of discounts: a planner. It prices the real basket in
Carrefour, Coto, Día, Jumbo, Disco, Vea, ChangoMás, Farmacity, Farmaplus,
Farmaonline, Farmatodo and Mercado Libre, applies the best promo the user
owns per store and per day (respecting caps, minimums and validity) and
moves items between stores to clear minimums. Bank promos alone, filtered by
the user's own medios, are one tab ("Explorar"), not the product.

## Operating Context

- Four tabs: **Mi lista** (planner), **Semana** (my promos day by day),
  **Explorar** (live bank benefits + curated catalogue), **Mis medios**
  (settings, reintegros, backup). Plus a discount detail route.
- Data is money: totals, discounts, caps ("tope"), minimums, per-unit prices.
  Everything is in ARS, formatted `$12.345`.
- Days are relative: "hoy", "mañana", "jueves 22/10".
- Promos marked "Verificar" must be confirmed in the bank app before paying.
- Settings and history live on the device (AsyncStorage); no accounts.

## Capabilities and Constraints

- Spanish (Argentina, voseo) UI copy; keep its meaning.
- API routes in `frontend/app/api/*` and the .NET backend are out of scope
  for visual work.
- Notifications only work on native; web shows a fallback message.
- No brand assets exist (no logo, no fonts). App display name in `app.json`
  is "Beneficios"; product name in copy is "AzoApp".

## Brand Commitments

None recorded beyond the name "AzoApp" and the Rioplatense voice of the copy.

## Evidence on Hand

- Real promo catalogue: `frontend/lib/benefits/catalog.ts` (with sources and
  review date).
- Live benefits from Santander, Ciudad, BBVA and Coto.
- No testimonials, metrics or savings claims exist; none may be invented.

## Product Principles

1. The number is the interface: totals, savings and caps must be the first
   thing read, aligned and comparable.
2. Only what you own: never show a promo as yours unless your medios qualify.
3. Honest uncertainty: "Verificar", "sin respuesta", "precio estimado" stay
   visible, never hidden to look cleaner.
4. One decision per card: where, when, how to pay, how much.

## Accessibility & Inclusion

**(assumption)** Older users: body text never below 13px, tap targets at
least 44px, strong contrast on money figures, no meaning carried by colour
alone (discount chips also carry the % text).
