---
name: Notarik
description: Photograph a receipt, get a categorized expense and a calm running recap — near-zero typing.
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(0.145 0 0)"
  primary: "oklch(0.841 0.238 128.85)"
  primary-foreground: "oklch(0.405 0.101 131.063)"
  secondary: "oklch(0.967 0.001 286.375)"
  muted: "oklch(0.97 0 0)"
  muted-foreground: "oklch(0.556 0 0)"
  border: "oklch(0.922 0 0)"
  input: "oklch(0.922 0 0)"
  destructive: "oklch(0.577 0.245 27.325)"
  surface: "oklch(0.985 0.003 285)"
  surface-2: "oklch(0.965 0.005 285)"
  ink: "oklch(0.24 0.028 285)"
  cat-groceries: "oklch(0.6 0.12 150)"
  cat-dining: "oklch(0.66 0.15 50)"
  cat-transport: "oklch(0.58 0.13 245)"
  cat-shopping: "oklch(0.56 0.16 305)"
  cat-bills: "oklch(0.57 0.18 20)"
  cat-other: "oklch(0.6 0.018 285)"
  success: "oklch(0.58 0.12 150)"
  warning: "oklch(0.74 0.15 75)"
  danger: "oklch(0.56 0.2 24)"
typography:
  sans:
    fontFamily: "Inter, var(--font-sans), system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  heading:
    fontFamily: "Inter, var(--font-sans), system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  label:
    fontFamily: "Inter, var(--font-sans), system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "22px"
  control: "calc(var(--radius) * 2.6)"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  input:
    backgroundColor: "{colors.input}"
    rounded: "{rounded.control}"
    height: "36px"
  card:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.control}"
---

# Design System: Notarik

## Overview

**Creative North Star: "The Calm Ledger"**

Notarik removes the data-entry chore that kills the spending-tracking habit. The interface should feel like the opposite of the spreadsheet it replaces: unhurried, legible, and trustworthy. The numbers are the product, so the visual system stays out of their way.

**Implementation stack (current):**

- **UI kit:** [shadcn/ui](https://ui.shadcn.com) — `base-luma` style, `neutral` base color, CSS variables in `app/globals.css`
- **Primitives:** Base UI (`@base-ui/react`) under shadcn components
- **Styling:** Tailwind CSS v4 + `tw-animate-css`
- **Icons:** Tabler (`@tabler/icons-react`) in app and shadcn surfaces; hand-rolled SVGs in `components/icons.tsx` for receipt-flow affordances
- **Theme:** `next-themes` — light mode default, system theme off, `.dark` tokens defined but not the primary experience

**Key characteristics:**

- Calm, legible, trust-first — data leads, chrome recedes
- **Single type family:** Inter everywhere (no serif display layer)
- **Restrained color:** neutral ground + one lime primary accent for actions and selection
- **Domain colors:** fixed category hues and budget semantics live outside the shadcn palette
- Mobile-first: photo → extraction → review on a phone
- Honesty as a design value: estimates look like estimates, errors are plain-language

This system rejects crypto/neon dashboards, glassmorphism, and spreadsheet drudgery (gridlines everywhere, flat gray hierarchy).

## Colors

Strategy: **Restrained** — neutral ground, one saturated accent for primary actions. Anchor hue after shadcn install: **lime / yellow-green** (not the original indigo sketch).

### Token layers

Two layers coexist in `app/globals.css`. Know which one you are touching:

| Layer | Where | Used for |
|-------|--------|----------|
| **shadcn semantic** | `:root` / `.dark` CSS variables (`--primary`, `--foreground`, `--muted`, …) | Buttons, inputs, cards, alerts, dialogs — anything using `bg-primary`, `text-muted-foreground`, etc. |
| **Notarik domain** | `@theme` block (`--color-surface`, `--color-cat-*`, `--color-success`, …) | Panels, category chart/list colors, budget status, legacy `text-ink` / `bg-surface` utilities |

`@theme inline` maps shadcn variables into Tailwind color utilities. **Primary in the UI is the shadcn lime token**, not the older indigo values still commented in the top `@theme` block.

### Primary (shadcn)

| Token | OKLCH | Role |
|-------|-------|------|
| `--primary` | `oklch(0.841 0.238 128.85)` | Primary buttons, brand mark fill, active nav, links |
| `--primary-foreground` | `oklch(0.405 0.101 131.063)` | Text and icons on primary fill |
| `--ring` | `oklch(0.708 0 0)` | Focus rings on shadcn controls (neutral gray) |

### Neutrals (shadcn + Notarik)

| Token | OKLCH | Role |
|-------|-------|------|
| `--background` | white (light) / `oklch(0.145 0 0)` (dark) | Page ground |
| `--foreground` | `oklch(0.145 0 0)` (light) | Primary text |
| `--muted-foreground` | `oklch(0.556 0 0)` | Secondary text, captions, metadata — ≥4.5:1 on white |
| `--border` / `--input` | `oklch(0.922 0 0)` | Borders and input fills |
| `--color-surface` | `oklch(0.985 0.003 285)` | Tinted panels (auth aside, nav areas) |
| `--color-surface-2` | `oklch(0.965 0.005 285)` | Nested fill / hover on custom surfaces |
| `--color-ink` | `oklch(0.24 0.028 285)` | Legacy body emphasis where `foreground` is not used |

Ground is **pure white**, not warm cream/sand. Panel tints lean slightly cool (hue ~285).

### Category hues (Notarik domain)

Fixed, color-blind-conscious set — used in recap chart, category chips, and list accents:

| Category | OKLCH |
|----------|-------|
| Groceries | `oklch(0.6 0.12 150)` |
| Dining | `oklch(0.66 0.15 50)` |
| Transport | `oklch(0.58 0.13 245)` |
| Shopping | `oklch(0.56 0.16 305)` |
| Bills | `oklch(0.57 0.18 20)` |
| Other | `oklch(0.6 0.018 285)` |

### Semantic / status

| Token | OKLCH | Role |
|-------|-------|------|
| `--destructive` (shadcn) | `oklch(0.577 0.245 27.325)` | Errors, delete actions |
| `--color-success` | `oklch(0.58 0.12 150)` | Budget on track / remaining |
| `--color-warning` | `oklch(0.74 0.15 75)` | Budget near limit |
| `--color-danger` | `oklch(0.56 0.2 24)` | Budget over / deficit |

Chart series (`--chart-1` … `--chart-5`) follow shadcn defaults (blue-violet ramp) if Recharts needs them; the donut recap uses category tokens instead.

### Named rules

**The One Voice Rule.** Primary lime appears on primary actions, selection, and the brand mark — not as ambient decoration.

**The Honest-Money Rule.** Projections and estimates stay muted and labelled; they do not use primary fill as if they were facts.

## Typography

**Family:** [Inter](https://fonts.google.com/specimen/Inter) via `next/font/google`, exposed as `--font-sans`.

**Heading alias:** `--font-heading` resolves to the same Inter stack (`@theme inline`). There is **no serif display font** in the current build. `font-heading` means semibold Inter with tighter tracking, not a separate typeface.

**Character:** Single sans throughout — product UI density and familiarity over editorial contrast. Money uses **tabular lining figures** via the `.nums` utility (`font-variant-numeric: tabular-nums lining-nums`).

### Hierarchy (fixed rem scale)

| Role | Classes / size | Use |
|------|----------------|-----|
| Page title | `text-2xl font-semibold tracking-tight` | Auth titles, major section openers |
| Section heading | `font-heading text-xl` – `text-2xl` | Transactions, Recap, Review card |
| Emphasis figure | `font-heading text-3xl` – `text-4xl` + `.nums` | Budget total, editable receipt total |
| Body | `text-sm` – `text-base`, `leading-relaxed` | Descriptions, line items; prose ≤65–75ch |
| Label | `text-xs` – `text-sm font-medium` | Field labels, metadata. **Sentence case** — no tracked all-caps eyebrows |
| Control | `text-sm font-medium` | Buttons, toggles |

### Named rules

**The Tabular-Figures Rule.** Every monetary value uses `.nums` so columns align and totals scan cleanly.

## Elevation

**Flat by default.** Depth comes from tonal layering (`background` vs `surface` vs `muted`) more than shadow.

- **Cards:** `shadow-md` + `ring-1 ring-foreground/5` at rest (shadcn `Card`) — light lift, not heavy chrome
- **Inputs:** `bg-input/50`, focus via `ring-3 ring-ring/30` — state-driven, not ambient glow
- **Dialogs:** shadcn overlay + centered panel; no glassmorphism
- **Global focus:** `:focus-visible` outline uses `var(--color-primary)` in base layer (lime) with 2px offset

**Motion:** `tw-animate-css` for enter/exit; custom `--ease-out-quint` available. All motion respects `prefers-reduced-motion: reduce` (instant transitions).

**Z-index scale:** `--z-sticky: 100`, `--z-modal: 500`, `--z-toast: 600`.

### Named rules

**The Flat-By-Default Rule.** Shadow and ring respond to component state; they are not decorative wallpaper.

## Components

Built on shadcn `base-luma` — pill-heavy radii (`rounded-3xl` / `rounded-4xl` on inputs, buttons, cards).

### shadcn primitives (`components/ui/`)

| Component | Notes |
|-----------|--------|
| **Button** | Variants: `default` (primary fill), `outline`, `secondary`, `ghost`, `destructive`, `link`. Sizes `xs`–`lg`. Active press: `translate-y-px`. |
| **Input** | Pill shape, `bg-input/50`, invalid state via `aria-invalid` |
| **Card** | Rounded container, optional header/title/description/footer slots |
| **Alert** | Default + `destructive`; used for inline form errors |
| **Dialog** | Modal pattern with Tabler close icon |
| **Select, Label, Badge, Progress, Skeleton** | Standard shadcn/base-luma styling |
| **Sonner** | Bottom-center toasts, `richColors` enabled |

### App components (domain)

| Component | Notes |
|-----------|--------|
| **ReceiptUploader** | Core add-receipt entry; camera + file upload |
| **ReviewCard** | Post-extraction edit surface; large `.nums` total |
| **TransactionList** | Searchable list, collapsible line items, category color dots |
| **Recap + DonutChart** | Category breakdown; hand-built SVG donut using `categoryMeta` colors |
| **BudgetPanel** | Monthly cap, progress bar, per-category read-only breakdown |
| **Projection** | Muted estimate copy per PRODUCT.md §8c |
| **AuthShell** | Split auth layout: `bg-surface` marketing panel + form column |
| **MonthSelector, BackupBar, ProcessingState, CameraCapture** | Supporting flow UI |

**Icon convention:** Tabler at 1.6 stroke in feature components; custom icons match that weight in `components/icons.tsx`.

## Do's and Don'ts

### Do

- Use **shadcn semantic tokens** (`primary`, `foreground`, `muted-foreground`, `destructive`) for interactive UI
- Use **category tokens** (`bg-cat-*`, `var(--color-cat-*)`) only for category meaning in charts, chips, and list accents
- Apply **`.nums`** on every IDR amount
- Keep body and muted text **≥4.5:1** on their backgrounds
- Ship honest states: skeleton loaders during extraction, teaching empty states, plain-language errors (`lib/auth-errors.ts` pattern)
- Label projections as estimates and keep them visually muted
- Design mobile-first for the receipt capture → review path

### Don't

- Don't reintroduce a **serif display** layer without revisiting this document — the current system is single-family Inter
- Don't assume **indigo** is still the primary accent; shadcn theme uses **lime**
- Don't mix token layers blindly (`text-primary-ink` vs `text-primary-foreground` — prefer shadcn `primary-foreground` on new work)
- Don't ship crypto/neon dashboards, glassmorphism, or hype-y chart chrome
- Don't use warm cream/sand page backgrounds
- Don't use tracked all-caps eyebrows, numbered section markers, gradient text, or colored side-stripe borders
- Don't let primary fill leak into decoration — if lime covers more than ~10% of a screen, something is wrong
