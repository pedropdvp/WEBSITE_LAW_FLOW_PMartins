---
name: Institutional Authority
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#45464e'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#75777e'
  outline-variant: '#c5c6ce'
  surface-tint: '#515e7f'
  primary: '#0a1835'
  on-primary: '#ffffff'
  primary-container: '#202d4b'
  on-primary-container: '#8895b8'
  inverse-primary: '#b9c6ec'
  secondary: '#505d83'
  on-secondary: '#ffffff'
  secondary-container: '#c6d3ff'
  on-secondary-container: '#4e5a80'
  tertiary: '#241700'
  on-tertiary: '#ffffff'
  tertiary-container: '#3e2a00'
  on-tertiary-container: '#af915c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#b9c6ec'
  on-primary-fixed: '#0c1b38'
  on-primary-fixed-variant: '#394666'
  secondary-fixed: '#dae2ff'
  secondary-fixed-dim: '#b8c5f1'
  on-secondary-fixed: '#0b1a3c'
  on-secondary-fixed-variant: '#39466a'
  tertiary-fixed: '#ffdea8'
  tertiary-fixed-dim: '#e4c288'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5a4316'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
  accent-gold: '#9B7E4B'
  accent-gold-light: '#C4A66E'
  deep-navy: '#141D32'
  sand-neutral: '#F4F1EA'
  border-subtle: '#E2E5EB'
typography:
  display-hero:
    fontFamily: Source Serif 4
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Source Serif 4
    fontSize: 34px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Source Serif 4
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Source Serif 4
    fontSize: 26px
    fontWeight: '500'
    lineHeight: 34px
  headline-sm:
    fontFamily: Source Serif 4
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Work Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Work Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Work Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.06em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-desktop: 2.5rem
  margin: 1.25rem
  margin-desktop: 4rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  space-2xl: 4rem
  space-3xl: 6rem
---

## Brand & Style

This design system establishes an institutional, prestigious aesthetic for an established law firm with two decades of legal standing across Portugal and Lusophone jurisdictions. The visual posture balances timeless European judicial gravity with modern international clarity. 

The aesthetic is firmly anchored in **Editorial Corporate Minimalism**:
- **Tone:** Authoritative, measured, discreet, and intellectually rigorous.
- **Audience:** Institutional corporations, cross-border investors, private clients, and international legal partners requiring discretion and definitive counsel.
- **Visual Tenets:** Generous, intentional white space; disciplined structural grids; restrained architectural typography; and quiet, high-contrast clarity that rejects ephemeral design trends in favor of institutional endurance.

## Colors

The palette is derived from deep diplomatic navies, warm structural slates, and an understated bronze-gold accent reflecting distinction without ostentation.

- **Primary (`#202D4B`):** Deep institutional navy. Used for core structural anchors, prominent typography, active navigation states, and primary callouts.
- **Secondary (`#374468`):** Muted slate navy. Used for secondary hierarchy elements, subtle backgrounds, and supportive metadata.
- **Tertiary / Accent (`#9B7E4B`):** Refined antique bronze-gold. Used sparingly for rule lines, key milestones, pull quote accents, and selective focus indicators. Avoid high-saturation golden tones.
- **Neutral Surface (`#F8F9FA` / `#F4F1EA`):** Warm, parchment-inspired light neutrals provide resting space and prevent clinical starkness.
- **Contrast & Accessibility:** All interactive text pairings strictly satisfy WCAG AAA contrast ratios against primary containers and WCAG AA against neutral backgrounds.

## Typography

The typographic system creates an immediate editorial cadence:
- **Headlines (`Source Serif 4`):** An authoritative, balanced serif delivering clarity and tradition without being archaic. Titles and sectional headings command respect through optical weight and modest tracking.
- **Body & Labels (`Work Sans`):** A disciplined, legible grotesque sans-serif that ensures effortless scanning of complex legal texts, practice areas, directory listings, and contract clauses.
- **Labeling Style:** All categorizations, practice area tags, and jurisdiction labels use uppercase styling with open letter spacing (`0.06em` to `0.08em`) to mimic editorial publication indices.

## Layout & Spacing

The spatial discipline adheres to an architectural 12-column grid system configured for editorial reading comfort:
- **Desktop (>= 1200px):** 12 columns, `gutter-desktop: 2.5rem`, `margin-desktop: 4rem`. Max container bound at `1320px` to maintain strict line length controls for legal prose (max 65-75 characters per line).
- **Tablet (768px - 1199px):** 8 columns, `gutter: 1.5rem`, `margin: 2rem`. Multi-column practice listings reflow into dual columns.
- **Mobile (< 768px):** 4 columns, `gutter: 1rem`, `margin: 1.25rem`. Complex modular tables collapse into stacked cards with top-bordered division.
- **Vertical Rhythm:** Generous vertical intervals (`space-2xl` and `space-3xl`) isolate sections, conveying calm deliberation rather than content congestion.

## Elevation & Depth

To uphold an institutional and grounded demeanor, the system eliminates heavy, decorative drop shadows in favor of **structural planes, delicate borders, and low-contrast surface differentiation**:
- **Layer 0 (Base):** Canvas `#F8F9FA` or stark white `#FFFFFF`.
- **Layer 1 (Cards & Modules):** Pure white `#FFFFFF` resting on `#F8F9FA`, demarcated by a 1px border of `#E2E5EB`.
- **Layer 2 (Overlays & Menus):** High-density modal surfaces with an ultra-soft, architectural ambient shadow: `0 8px 24px -4px rgba(32, 45, 75, 0.08)`.
- **Accent Division:** Subtle 1px dividing lines in `#E2E5EB` or `#9B7E4B` (tertiary accent) at 30% opacity replace traditional box shadows to organize dense judicial documentation.

## Shapes

The geometric posture uses strict soft discipline (`roundedness: 1`):
- **Base Geometry:** Standard containers, input fields, and action buttons utilize a minimal `0.25rem` (4px) corner radius.
- **Structural Integrity:** Large panels, modals, and institutional cards retain crisp, almost architectural rectilinearity (`rounded-lg: 0.5rem` max).
- **Zero Pill Shapes:** Rounded pill shapes are deliberately omitted to preserve formal authority and prevent an informal consumer software aesthetic.

## Components

### Buttons
- **Primary:** Filled `#202D4B` navy background, white text (`Work Sans` 14px Medium), 4px border radius. Micro-transition on hover to `#374468`. No heavy shadows.
- **Secondary:** Transparent background, 1px solid border `#202D4B`, text `#202D4B`. Hover fills to `#F4F1EA`.
- **Text / Inline:** Undecorated navy text accompanied by a fine horizontal arrow or trailing indicator that translates 4px horizontally on hover.

### Cards (Practice Areas & Lawyer Directory)
- Crisp white surfaces encased in a 1px `#E2E5EB` hairline border.
- Cards feature top rule highlights: a dormant 1px rule in `#E2E5EB` that expands into a 2px `#9B7E4B` bronze-gold accent on keyboard focus or hover.
- Photography of attorneys utilizes desaturated, warm-lit editorial framing with fixed aspect ratios (4:5).

### Form Elements & Text Inputs
- Inputs feature a white canvas, 1px `#E2E5EB` perimeter, and clean 12px vertical padding.
- Focused state replaces the perimeter with a 1px `#202D4B` border and an accessible, non-offset outline. Labels sit permanently above inputs in `label-sm` uppercase.

### Chips & Badges
- Compact rectangular forms with `0.25rem` corners.
- Tone-on-tone execution: `#202D4B` at 6% opacity background with `#202D4B` text for international hubs (e.g., "LISBON", "PORTO").

### Section Dividers & Editorial Accents
- Fine 1px hairline rules with optional central bronze pips or left-aligned section numerals (e.g., "01 / PRACTICE").