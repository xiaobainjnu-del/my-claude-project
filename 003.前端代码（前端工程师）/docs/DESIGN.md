---
name: Serene Ledger
colors:
  surface: '#f7f9fe'
  surface-dim: '#d8dadf'
  surface-bright: '#f7f9fe'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f9'
  surface-container: '#eceef3'
  surface-container-high: '#e6e8ed'
  surface-container-highest: '#e0e2e7'
  on-surface: '#181c20'
  on-surface-variant: '#41474e'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eff1f6'
  outline: '#72787f'
  outline-variant: '#c1c7cf'
  surface-tint: '#30628a'
  primary: '#30628a'
  on-primary: '#ffffff'
  primary-container: '#a2d2ff'
  on-primary-container: '#275b82'
  inverse-primary: '#9bcbf8'
  secondary: '#7c5264'
  on-secondary: '#ffffff'
  secondary-container: '#ffc8dd'
  on-secondary-container: '#7b5163'
  tertiary: '#40627b'
  on-tertiary: '#ffffff'
  tertiary-container: '#aed1ef'
  on-tertiary-container: '#385a73'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cde5ff'
  primary-fixed-dim: '#9bcbf8'
  on-primary-fixed: '#001d32'
  on-primary-fixed-variant: '#104a70'
  secondary-fixed: '#ffd8e6'
  secondary-fixed-dim: '#edb8cc'
  on-secondary-fixed: '#301020'
  on-secondary-fixed-variant: '#623b4c'
  tertiary-fixed: '#cae6ff'
  tertiary-fixed-dim: '#a8cbe8'
  on-tertiary-fixed: '#001e2f'
  on-tertiary-fixed-variant: '#274a63'
  background: '#f7f9fe'
  on-background: '#181c20'
  surface-variant: '#e0e2e7'
  text-primary: '#4A4E69'
  text-secondary: '#8E9AAF'
  status-income: '#81C784'
  status-expense: '#EF5350'
  status-warning: '#FFB74D'
  divider: '#E2E8F0'
  card-surface: '#E3F2FD'
typography:
  hero-amount:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  hero-amount-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  page-title:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  list-primary:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 28px
  button-text:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-standard:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  helper-caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  chart-data:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  touch-target-min: 48px
  list-item-height: 64px
  gutter: 1rem
  margin-mobile: 1.25rem
  margin-desktop: 2.5rem
  card-padding: 1.5rem
---

## Brand & Style

The design system is centered on the concept of **Accessible Serenity**. It rejects the cold, data-dense aesthetics of traditional financial software in favor of a nurturing, lifestyle-oriented experience. The brand personality is empathetic, patient, and clear, designed to alleviate the "math anxiety" often associated with personal accounting.

### Design Style: Modern Soft-Minimalism
The system utilizes a refined **Minimalist** approach blended with **Tactile** elements to ensure clarity for all ages.
- **High Legibility:** Information density is intentionally low to prevent cognitive overload.
- **Warmth:** A palette of soft pastels replaces harsh grays and high-contrast blacks.
- **Directness:** Every interface element has a clear, singular purpose with "short-path" interaction logic.
- **Senior-Friendly Defaults:** Accessibility is not a toggle but the foundation, with large touch targets and generous leading.

## Colors

The color palette is designed to evoke a "warm, quiet, and pleasant" atmosphere. It uses a soft-tone logic where even functional status colors (red/green) are slightly desaturated to maintain harmony with the pastel brand colors.

- **Primary Blue (#A2D2FF):** Used for the most important actions, branding, and core navigation. It represents stability and trust.
- **Accent Pink (#FFC8DD):** Reserved for the Floating Action Button and critical calls to action, providing a warm, high-visibility contrast.
- **Neutral Background (#F8FAFF):** A tinted off-white that reduces screen glare, making long-term reading more comfortable for older eyes.
- **Text Strategy:** Avoids pure black. `#4A4E69` (Blue-Grey) provides sufficient contrast for WCAG accessibility while feeling softer and more integrated into the palette.

## Typography

The typography system uses **Plus Jakarta Sans** for its friendly, open counters and modern geometric feel. To ensure the design system is senior-friendly, the "Large" scale is treated as the standard implementation.

### Key Principles
- **Minimum Sizing:** No critical information or labels should fall below **16px** in standard views.
- **Numerical Clarity:** Finance apps rely on numbers; the Hero/Amount style uses a tighter letter-spacing and heavier weight to ensure financial totals are the most prominent element on the screen.
- **Hierarchy through Weight:** Use Medium (500) and SemiBold (600) weights to differentiate headers from body text, rather than relying solely on color or size.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a heavy emphasis on vertical breathing room to accommodate larger touch targets.

### Layout Model
- **Grid:** A 4-column grid for mobile and 12-column grid for desktop.
- **Margins:** Generous side margins (20px+) to prevent content from feeling "trapped" against the screen edges.
- **Safe Zones:** Ensure all interactive elements (buttons, toggles) are contained within the 48px touch-target minimum to assist users with limited dexterity.

### Responsive Behavior
- **Mobile:** Single-column card stacks. Bottom navigation is mandatory for thumb-reachability.
- **Tablet/Desktop:** Content is centered with a max-width of 800px for the primary ledger view to maintain eye-tracking comfort. Sidebars may emerge for category filtering.

## Elevation & Depth

This design system uses a **Tonal Layering** approach combined with **Ambient Shadows** to define hierarchy without visual clutter.

- **Surface Levels:** 
  - **Level 0 (Background):** `#F8FAFF` (Global canvas).
  - **Level 1 (Cards):** `#E3F2FD` or White with a very soft, diffused shadow (Blur: 20px, Spread: 0, Opacity: 5% of Text Primary).
  - **Level 2 (Floating Action):** The Pink FAB uses a more pronounced shadow with a subtle tint of the primary blue to "lift" it off the page.
- **Interactions:** Use "Inner Glow" or subtle shifts in saturation rather than heavy "pressed" shadows to indicate button states.

## Shapes

The shape language is consistently **Rounded**, reinforcing the friendly and non-threatening brand persona. 

- **Cards & Containers:** Use a `1rem` (16px) radius to create a soft, organic feel.
- **Buttons:** Primary buttons should be **Pill-shaped** (fully rounded) to clearly distinguish them as interactive elements.
- **Input Fields:** Use a `0.75rem` (12px) radius to strike a balance between the structure of a form and the softness of the brand.
- **Icons:** Use rounded caps and joins in all iconography to match the typeface and corner radii.

## Components

### Buttons
- **Primary:** Pill-shaped, `#A2D2FF` background with White text. Height: 56px for main actions.
- **Secondary:** Pill-shaped, `#BDE0FE` background with Text Primary.
- **Floating Action (FAB):** Circular, `#FFC8DD` background, containing a white `+` icon. Positioned at bottom-right with high elevation.

### Cards
- **Transaction Card:** White background, `1rem` corner radius, soft shadow. Should include a large icon (24dp+) on the left, label in List-Primary, and amount in SemiBold.
- **Balance Card:** Primary Ultra-Light (`#E3F2FD`) background, used at the top of the home screen to house the Hero-Amount.

### Inputs
- **Numeric Entry:** Large, clear digits. Field backgrounds should be slightly darker than the page background to indicate "editability." Minimum tap height: 56px.

### Lists
- **Density:** Enforced 64dp height. Each item must have a `divider` border at the bottom, except for the last item in a card.

### Charts
- **Ring/Pie Charts:** Use the Categorical Palette provided. Lines should be thick (4px+) for visibility. Legends must be interactive (toggleable) and paired with text for accessibility.