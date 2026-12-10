---
name: AzoApp
description: The almacén's libreta written in birome; where, when and how much, with the cards you own.
colors:
  birome-ink: "#1F2F8F"
  birome-ink-pressed: "#16226B"
  ink-tint: "#E8EBF7"
  ink-tint-pressed: "#D7DCF0"
  on-ink: "#FFFFFF"
  on-ink-muted: "#C8CEEE"
  margin-red: "#C92F36"
  resaltador: "#FFE14D"
  graphite: "#1E2128"
  graphite-muted: "#525A68"
  graphite-faint: "#6A7180"
  rule: "#D8DDEA"
  page: "#F2F4F9"
  sheet: "#FFFFFF"
  verify-rust: "#8A3A0C"
  verify-rust-bg: "#FCE4D3"
  error: "#A8232A"
  error-bg: "#FCE9E9"
typography:
  display:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: "34px"
    letterSpacing: "-0.4px"
  total:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    fontFeature: "tnum"
  headline:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: "23px"
  title:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: "22px"
  body:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
  detail:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  label:
    fontFamily: "Encode Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
rounded:
  field: "4px"
  sheet: "6px"
  sheet-top: "10px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.birome-ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sheet}"
    padding: "0 24px"
    height: "44px"
  button-primary-pressed:
    backgroundColor: "{colors.birome-ink-pressed}"
  button-secondary:
    backgroundColor: "{colors.ink-tint}"
    textColor: "{colors.birome-ink}"
    rounded: "{rounded.sheet}"
    padding: "0 12px"
    height: "40px"
  button-secondary-pressed:
    backgroundColor: "{colors.ink-tint-pressed}"
  chip-filter:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.sheet}"
    padding: "0 14px"
    height: "36px"
  chip-filter-selected:
    backgroundColor: "{colors.birome-ink}"
    textColor: "{colors.on-ink}"
  badge-brand:
    backgroundColor: "{colors.ink-tint}"
    textColor: "{colors.birome-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.field}"
    padding: "2px 7px"
  badge-warn:
    backgroundColor: "{colors.verify-rust-bg}"
    textColor: "{colors.verify-rust}"
    typography: "{typography.label}"
    rounded: "{rounded.field}"
    padding: "2px 7px"
  badge-neutral:
    backgroundColor: "{colors.page}"
    textColor: "{colors.graphite-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.field}"
    padding: "2px 7px"
  card-sheet:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.sheet}"
    padding: "16px"
  input-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.field}"
    padding: "10px"
  header-band:
    backgroundColor: "{colors.birome-ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.display}"
    padding: "28px 16px 20px"
---

# Design System: AzoApp

## Overview

**Creative North Star: "La Libreta de Almacén"**

AzoApp is the corner store's ruled notebook, written in birome. Every entry reads the way a shopkeeper's page does: the margin says *when*, the body says *what and with which card*, and a right-hand money column says *how much*. The shell is birome-blue ink on a cool white page; a red margin rule divides the "when" from the "what"; a single stroke of resaltador yellow sits behind the one figure worth reading first.

The system is flat and ruled rather than layered. Sheets are white rectangles with barely softened corners and 1px rules; depth comes from the ink band and the page tone, never from shadows. Density is moderate and legibility-first: the audience includes older shoppers, so body sizes stay at 15px, every amount uses tabular figures, and nothing is labelled twice.

The world explicitly refuses the category default of slate-navy headers, rounded white cards with drop shadows and green "% OFF" pills.

**Key Characteristics:**
- Birome-blue header band with a flat bottom edge on every screen; the same ink marks the active tab and the primary action.
- The red margin rule: a 2px vertical divider inside an entry, between the margin column and the body.
- Right-aligned tabular money column; totals closed by a double rule.
- Discount figures on a fixed three-step magnitude ramp (20 / 25 / 30px).
- One sans family (Encode Sans on web, system face on native) in three weights.
- Flat sheets, 6px corners, 1px rules, no shadows.

## Colors

A two-ink notebook: birome blue for structure and action, margin red for the rule and the money saved, graphite for reading, one highlighter used once.

### Primary
- **Birome Ink** (birome-ink): the committed shell colour. Header band, active tab rule and tint, primary buttons, selected chips, margin-column days and discount figures, the plan total, links, caret and focus ring. Pressed state deepens to **Birome Ink Pressed**.
- **Ink Tint** (ink-tint): the soft paper-blue wash for secondary buttons, "brand" badges (promo chips, "Comprado", live-source tags), info notices, day tags and pressed list rows. Pressed secondary surfaces step to **Ink Tint Pressed**.

### Secondary
- **Margin Red** (margin-red): the margin rule (at 85% opacity) and money saved ("Ahorrás …", "más barato" lines and their icons). Nothing else.

### Tertiary
- **Resaltador** (resaltador): highlighter yellow. Sits only behind the plan's savings figure, and as the web text-selection colour.

### Neutral
- **Graphite** (graphite): body text, store names, line prices, stop totals.
- **Graphite Muted** (graphite-muted): secondary text, branch addresses, conditions, field labels, neutral badge text.
- **Graphite Faint** (graphite-faint): inactive tab tint, placeholders, checked-off items, meta lines.
- **Rule** (rule): every 1px border and row divider; switch track when off.
- **Page** (page): the screen ground and image placeholders.
- **Sheet** (sheet): cards, sheets, fields, the tab bar and bottom action bar.
- **On Ink / On Ink Muted**: title and subtitle text inside the header band.
- **Verify Rust** on **Verify Rust Bg**: the "Verificar" and "Vence" badges, warnings ("Sin respuesta de…") and non-percentage promo text.
- **Error** on **Error Bg**: error notices only.

### Named Rules
**The One Highlight Rule.** Resaltador yellow appears behind exactly one figure per screen: the plan's savings amount. Promo chips, badges and totals never wear it.

**The Red Is For The Margin Rule.** Margin red marks the margin rule and money saved. It is never a button, a badge fill, a card edge or an error colour.

## Typography

**Display Font:** Encode Sans (web, self-hosted variable woff2, weights 100–900) with system-ui, -apple-system, Segoe UI, Roboto, sans-serif
**Body Font:** the same family
**Native:** iOS and Android fall back to the platform system face (no custom font is loaded on native).

**Character:** One workhorse grotesque with slightly squared, shop-sign proportions. Weight, not family, carries hierarchy: 400 to read, 600 to label, 800 to state.

### Hierarchy
- **Display** (800, 28px, 34px, -0.4px): header-band screen titles. The discount detail title runs a step smaller (26px / 32px, -0.3px).
- **Total** (800, 32px, tabular): the plan total, in birome ink, closed by a double rule.
- **Headline** (800, 18px, 23px): store names in stop entries and stop amounts.
- **Title** (800, 17px, 22px): section titles, summary label, promo merchants; 16px for list-row titles.
- **Body** (400, 15px, 20px): list lines, settings rows, inputs (the list textarea runs 16px / 24px).
- **Detail** (400, 13px, 18px): conditions, branches, product names, hints.
- **Label** (600, 12px, 16px): badges and tab labels.
- **Discount ramp** (800, tabular, -0.5px): 20px below 15%, 25px for 15–29%, 30px from 30%; the "%" suffix drops to 600 / 14px.

### Named Rules
**The Tabular Money Rule.** Every amount, percentage and date figure uses tabular numerals so columns of money line up.

**The Said-Once Rule.** No small-caps kickers or eyebrows above titles. The header band carries a title and at most one line of context.

## Layout

A single centred column, max 760px, with 16px gutters, on every tab, the plan and the discount detail. The header band runs full-bleed, its content aligned to the same 760px column. The alternatives sheet narrows to 640px.

Entries use the margin layout: a fixed margin column (64–76px: 72 for days, 64 for Semana figures, 76 for Explorar figures), a 2px margin rule, then the flexible body with 12px left padding. Amounts sit right-aligned at the top of the body row; line prices hold a 72px minimum right column.

Rhythm is 4 / 8 / 12 / 16 / 20px. Cards stack with 12px gaps; inside a sheet, rows are separated by 1px rules, not gaps. Touch targets are at least 44px (icon buttons 44×44, primary 44px tall, bottom action 52px). Explorar is one continuous sheet of ruled rows rather than a stack of cards. The header band pads 28px top on web, 56px on native to clear the status bar. The bottom tab bar is 66px.

## Elevation & Depth

Flat. There are no shadows anywhere. Depth is tonal: the birome band sits above the page, white sheets sit on the cool page tone, 1px rules separate everything else. Emphasis comes from border weight: the plan summary sheet trades its 1px rule for a 1.5px birome-ink border. The only overlay is the alternatives modal, a white sheet over a birome-tinted scrim (rgba(22,34,107,0.45)).

### Named Rules
**The Ruled-Not-Raised Rule.** Separate with a 1px rule or a tone step, never a shadow.

## Shapes

Square-ish. Sheets, buttons and chips take a 6px corner; fields, badges, thumbnails and images 4px; the bottom modal sheet 10px on its top corners only. Cap meters are 8px bars with a 2px corner and a 1px ink outline. Totals close with two 1.5px rules, 2px apart, in the total's own colour. The margin rule is a 2px vertical line that never touches the sheet edge.

## Components

### Buttons
- **Shape:** gently squared (6px).
- **Primary:** birome ink, white 800 text at 15px, 44px tall, 24px horizontal padding, 120px minimum width ("Planificar", "Leer comprobantes"). The discount detail's bottom action runs 52px tall with 17px text.
- **Pressed / Disabled:** pressed deepens to birome-ink-pressed; disabled drops to 45% opacity. Web focus is a 2px birome-ink outline at 2px offset.
- **Secondary:** ink tint, birome-ink 600 text, 40–44px tall, leading 16px icon ("Compartir", "Cerca mío"); pressed steps to ink-tint-pressed.
- **On-ink icon buttons:** 44×44, transparent, 1px white border at 35% opacity; pressed fills white at 12%.
- **Text links:** birome ink, 600, underlined. The reject action ("No es esto") is muted, unlined and kept apart from "Elegir otro".

### Chips
- **Filter chips** (Semana medios, Explorar filters): white sheet, 1px rule border, graphite 600 text, 36px tall; selected inverts to birome ink with white text.
- **Day pills** (inside the header band): 1px white border at 28%, on-ink-muted text; selected becomes a white pill with birome-ink 800 text.

### Badges
- **Brand:** ink tint with birome-ink text. Promo chips on stops, "Comprado" on bought stores, "En vivo de Coto", "Del sitio del banco".
- **Warn:** verify-rust on its tint. "Verificar", "Vence dd/mm".
- **Neutral:** page tone, rule border, muted text. "Confirmada".

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** white sheet on the page tone.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px rule; the plan summary takes a 1.5px birome-ink border.
- **Internal Padding:** 16px (18px for the summary and detail sheets).

### Inputs / Fields
- **Style:** white, 1px rule border, 4px corner, 10px padding, graphite text; label above in 13px muted 600. Placeholder graphite-faint.
- **Focus:** birome-ink caret and 2px birome-ink focus outline (web).
- **Search:** white 44px field inside the header band, 6px corner, leading muted search icon.
- **Switch:** birome-ink track when on, rule track when off, white thumb.

### Navigation
- **Header band:** full-bleed birome ink, flat bottom edge, title in display weight, one muted context line, optional right-hand icon action.
- **Tab bar:** white, 1px rule top border, 66px. Active tab: birome-ink icon (filled variant) and label, with a 2px birome-ink rule along the top of the icon slot. Inactive: graphite-faint, outline icons. Labels 12px / 600.

### Margin Entry (signature)
The notebook entry. Left: the margin column holds the day ("hoy", "lunes 14/12"; words over seven letters shorten to three, "mié."; stacked in birome ink, 800 / 15px over 600 / 13px tabular) or the discount figure on the magnitude ramp. Then the 2px margin-red rule. Right: the body, with the title left and the amount right-aligned. Stop entries close their amount with the double rule; bought stops stay visible and gain a "Comprado" badge.

### Ledger Total (signature)
A right-aligned tabular amount closed by two hairline rules in its own colour. Birome ink at 32px for the plan total, graphite at 20px for stop totals.

### Cap Meter
An 8px outlined bar: used part solid birome ink, remaining part white. State is carried by fill versus empty, not by hue.

## Do's and Don'ts

### Do:
- **Do** open every screen with the full-bleed birome-ink header band, flat bottom edge, content aligned to the 760px column.
- **Do** lay promo and stop entries out as margin entries: when in the margin, a 2px margin-red rule, what in the body, amount right-aligned.
- **Do** set every amount in tabular figures and close totals with the double rule.
- **Do** size discount figures from the fixed ramp (20 / 25 / 30px at <15%, 15–29%, 30%+).
- **Do** use ink-tint "brand" badges for promo chips and status stamps; verify-rust on its tint for "Verificar".
- **Do** present long lists as ruled rows inside one white sheet.
- **Do** keep touch targets at 44px minimum.

### Don't:
- **Don't** put resaltador yellow behind anything except the plan's savings figure.
- **Don't** use the red margin rule as a card's left edge stripe; it is an interior column divider.
- **Don't** add drop shadows, elevation or glow to sheets, buttons or the header.
- **Don't** add eyebrows, kickers or small-caps labels above titles.
- **Don't** use green "% OFF" pills, slate-navy headers or rounded shadowed cards; that is the category default this world refuses.
- **Don't** carry state by hue alone; cap meters and checked items change form (fill, strike-through).
- **Don't** use margin red for errors or buttons; errors use the error pair.
