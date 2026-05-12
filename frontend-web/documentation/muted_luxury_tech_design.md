---
name: Muted Luxury Tech
colors:
  surface: '#fcf8ff'
  surface-dim: '#dcd9e0'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f2fa'
  surface-container: '#f0ecf4'
  surface-container-high: '#eae7ef'
  surface-container-highest: '#e5e1e9'
  on-surface: '#1b1b21'
  on-surface-variant: '#474651'
  inverse-surface: '#303036'
  inverse-on-surface: '#f3eff7'
  outline: '#777682'
  outline-variant: '#c8c5d3'
  surface-tint: '#5654a8'
  primary: '#1a146b'
  on-primary: '#ffffff'
  primary-container: '#312e81'
  on-primary-container: '#9c9af4'
  inverse-primary: '#c3c0ff'
  secondary: '#1b6b51'
  on-secondary: '#ffffff'
  secondary-container: '#a6f2d1'
  on-secondary-container: '#237157'
  tertiary: '#401800'
  on-tertiary: '#ffffff'
  tertiary-container: '#622900'
  on-tertiary-container: '#f6853e'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#100563'
  on-primary-fixed-variant: '#3e3c8f'
  secondary-fixed: '#a6f2d1'
  secondary-fixed-dim: '#8bd6b6'
  on-secondary-fixed: '#002116'
  on-secondary-fixed-variant: '#00513b'
  tertiary-fixed: '#ffdbca'
  tertiary-fixed-dim: '#ffb68e'
  on-tertiary-fixed: '#331200'
  on-tertiary-fixed-variant: '#763300'
  background: '#fcf8ff'
  on-background: '#1b1b21'
  surface-variant: '#e5e1e9'
typography:
  h1:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.02em
  h2:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: 0.015em
  h3:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
    letterSpacing: '0'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.08em
  stats-tabular:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 0.5rem
  sm: 1rem
  md: 1.5rem
  lg: 2.5rem
  xl: 4rem
  gutter: 24px
  container-max: 1440px
---

## Brand & Style

This design system embodies a "Muted Luxury Tech" aesthetic, blending the precision of high-end productivity software with the spacious, intentional feel of a premium editorial publication. The target audience consists of high-performing professionals and recruitment specialists who value clarity, institutional trust, and a calm working environment.

The visual style is a sophisticated evolution of **Corporate Modernism** mixed with **Minimalism**. It prioritizes a high-fidelity finish through subtle tonal shifts rather than aggressive shadows or loud patterns. The emotional response is one of "focused serenity"—reducing cognitive load while maintaining an air of exclusivity and professional rigor.

## Colors

The palette is anchored in a soft, atmospheric base of Lavender White, which provides a more refined and less clinical environment than pure white. 

- **Primary (Indigo Ink):** Used for core actions, branding, and authoritative highlights.
- **Success/Hiring (Emerald Slate):** A desaturated, sophisticated green for positive growth and recruitment statuses.
- **Urgency/Tenders (Amber Copper):** An earthy, premium orange-brown used to signal time-sensitive tasks without inducing panic.
- **Neutral/Borders:** We utilize a very specific Light Gray (#E5E7EB) for structural definition, ensuring the UI feels structured but lightweight.

## Typography

The typography strategy employs a dual-font system to achieve an editorial rhythm. **Plus Jakarta Sans** is reserved for headings; its soft curves and semi-bold weights are paired with slightly increased letter spacing to create an airy, premium feel. 

**Inter** handles all functional and body text, ensuring maximum legibility across dense data. All numerical data, particularly in dashboards or tender lists, must use `tabular-nums` settings to ensure vertical alignment in columns, maintaining the system's professional precision.

## Layout & Spacing

This design system utilizes a **Fixed Grid** philosophy for desktop, centered within the viewport to maintain an editorial "magazine" look. The standard layout uses a 12-column grid with generous 24px gutters.

The spacing rhythm is intentional and expansive. Information is grouped using large white-space gaps (`lg` and `xl` units) to separate distinct workstreams, while internal card padding remains tight and professional (`sm` or `md`). This "macro-spacious, micro-dense" approach allows for high data density within clear, breathable sections.

## Elevation & Depth

Elevation in this system is achieved through **Tonal Layering** rather than traditional drop shadows. 

1.  **Base:** The background (#F5F3FF) acts as the canvas.
2.  **Surface:** Primary content cards sit on white (#FFFFFF) with a 1px soft border (#E5E7EB).
3.  **Active/Elevated:** Elements requiring focus or secondary navigation use the Elevated Surface (#EDE9FE).

**Shadows:** Shadows are strictly prohibited in a static state. A soft, highly diffused ambient shadow (10% opacity Indigo) may only be applied during a `hover` state to signify interactivity.

## Shapes

The shape language is "Soft Professional." We avoid the playfulness of fully rounded pill shapes and the harshness of sharp corners. 

A consistent 0.25rem (4px) radius is applied to standard components like inputs and small buttons. Larger containers, such as dashboard cards or modal overlays, use a 0.5rem (8px) radius. This subtle rounding maintains the "Tech" aspect of the brand while the soft Lavender White colors handle the "Luxury" aspect.

## Components

- **Buttons:** 
    - *Primary:* Solid Indigo Ink (#312E81) with white text. 
    - *Secondary:* Ghost style with Indigo text and no border until hover.
    - *Warning:* Amber Copper (#B45309) outline buttons with 1px borders.
- **Input Fields:** Minimalist editorial style. No full bounding box; instead, use a 1px bottom border (#E5E7EB) that darkens to Indigo Ink on focus. Labels sit in `label-caps` typography above the line.
- **Cards:** White background, 1px soft border, no shadow. On hover, the border transitions to a slightly darker gray and a subtle 200ms shadow fade-in is permitted.
- **Chips/Badges:** Use the Success (Emerald) and Urgency (Amber) colors with 10% opacity backgrounds and 100% opacity text for a "tinted" look.
- **Transitions:** All interactive states (hover, focus, active) must use a smooth ease-in-out transition between 160ms and 220ms. No "snapping" effects.
- **Data Tables:** No vertical lines. Use subtle horizontal dividers and `stats-tabular` Inter for all numerical values.