---
version: 1
slug: "frontend"
primary_target: "frontend"
related_targets: []
---

# AzoApp web app (all four tabs + discount detail)

Scope: `frontend/` Expo Router app as rendered on the web (same code ships to Expo Go). Mode: **Operate**. Visitor: Buenos Aires shopper planning the weekly shop with their own bank promos. Task: paste a list, read where/when/how much, check items off; browse my promos by day; browse bank benefits; toggle my medios.

Constraints: keep every feature, copy meaning, data flow and test. RN StyleSheet only (must render on native too). No invented savings claims.

Decided without the owner (no answer channel in this run): direction taken as assigned by the roll; the decision page was not served.

## Direction contract

THESIS: AzoApp is the almacén's libreta written in birome: every card is a notebook entry where the margin says *when*, the body says *what and with which card*, and a right-hand money column says *how much*. It refuses the category default of slate-navy headers, rounded white cards and green "% OFF" pills.

OWN-WORLD: Cool white page (#F4F6FB ground, #FFFFFF sheets), birome-blue ink (#1F2F8F) as the committed shell colour (header band and active tab), margin red (#D3343A) only for the margin rule and money saved, graphite (#22252B) body text, resaltador yellow (#FFE14D) behind the single best figure. Square-ish sheets (radius 6), 1px rules, no drop shadows. One workhorse sans (system), tabular figures for every amount.

STORY: The visitor sees their list, presses Planificar, and reads one total, the money saved and one entry per store; each entry tells day, card and amount at a glance. They check items off in the store, mark "Ya compré acá", and come back to Semana to see which day carries which promo.

FIRST VIEWPORT: Birome-blue header band, flat bottom edge: small caps eyebrow, screen title, one-line context. Below, a white sheet with the list textarea, and a toolbar row: "Menos paradas" switch, barcode button, primary "Planificar" (birome-blue, full contrast). After planning, the total sheet leads: big tabular total, red "Ahorrás $X", stop count, actions. Tab bar bottom, active tab in birome blue with a 2px top rule.

FORM: Libreta de almacén / cuaderno (Argentine notebook ruled with a red margin), position 3 of 7 on the ordered list; seed: 022f2407c54c3a78. Signature move: the red margin rule. Stop cards and promo cards carry a vertical red rule at their left; the margin column to its left holds the day ("hoy", "jue 22/10") in birome ink; amounts sit in a right-aligned tabular column, and a stop total is double-underlined. Raises: from the star atlas, a fixed 3-step magnitude ramp for discount figures (<15%, 15-29%, 30%+); from the Saville catalog, nothing labelled twice; from the developer console, the reject action ("No es esto") kept apart from "Elegir otro"; from the ticket wallet, bought stores stay visible and get stamped "Comprado" instead of disappearing; from the emission rail, cap meters carry state by form (used part hatched/solid vs remaining) not hue alone.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
