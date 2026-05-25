# Jakada UI Theme Specification

Based on `ui-inspo-app-theme.png` and `ui-inspo-operator-dashboard.png`.

---

## 1. Color Palette

### Primary Colors
| Token | HEX | Usage |
|-------|-----|-------|
| `--color-primary` | `#00E5A0` | Primary actions, active states, highlights, links |
| `--color-primary-dark` | `#00C896` | Primary hover/active states |
| `--color-primary-light` | `rgba(0, 229, 160, 0.15)` | Subtle backgrounds, tag fills, icon containers |

### Background & Surface Colors
| Token | HEX | Usage |
|-------|-----|-------|
| `--color-bg` | `#0D0D0D` | App and dashboard background |
| `--color-surface` | `#141414` | Cards, panels, sidebars |
| `--color-surface-elevated` | `#1A1A1A` | Elevated cards, modals, dropdowns |
| `--color-surface-overlay` | `#222222` | Hover states, selected items |

### Border & Stroke Colors
| Token | HEX | Usage |
|-------|-----|-------|
| `--color-border` | `#2A2A2A` | Subtle borders, dividers |
| `--color-border-active` | `#00E5A0` | Active/focused borders, icon hexagon outlines |

### Text Colors
| Token | HEX | Usage |
|-------|-----|-------|
| `--color-text-primary` | `#FFFFFF` | Primary text |
| `--color-text-secondary` | `#8A8A8A` | Secondary text, metadata, subtitles |
| `--color-text-disabled` | `#444444` | Disabled text |
| `--color-text-accent` | `#00E5A0` | Links, "See more", active labels |

### Status Colors
| Token | HEX | Usage |
|-------|-----|-------|
| `--color-success` | `#00E5A0` | Available, success states (same as primary) |
| `--color-warning` | `#F5A623` | Pending, caution states |
| `--color-danger` | `#FF4D4D` | Critical alerts, SOS trigger, errors |
| `--color-info` | `#4DA6FF` | Informational states |

---

## 2. Typography

### Font Family
- **Primary:** `Inter` (Google Fonts)
- **Fallback:** `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`

### Type Scale
| Style | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 32px | 700 | 1.2 | Splash screen titles |
| H1 | 24px | 700 | 1.3 | Screen titles |
| H2 | 20px | 600 | 1.3 | Section headers |
| H3 | 18px | 600 | 1.4 | Card titles |
| Body Large | 16px | 400 | 1.5 | Primary body text |
| Body | 14px | 400 | 1.5 | Default text |
| Caption | 12px | 400 | 1.4 | Labels, timestamps, coordinates |
| Small | 10px | 500 | 1.4 | Badges, tags |

### Font Weights
- `400` - Regular (body)
- `500` - Medium (labels, tags)
- `600` - Semibold (headers)
- `700` - Bold (titles)

---

## 3. Spacing System

### Base Unit: 4px
| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Tight spacing, icon gaps |
| `--space-sm` | 8px | Element gaps, inline spacing |
| `--space-md` | 16px | Standard padding, card gaps |
| `--space-lg` | 24px | Section padding, list gaps |
| `--space-xl` | 32px | Screen padding, major sections |
| `--space-2xl` | 48px | Large separations |

### Layout
- **Screen padding:** 16px (mobile), 24px (dashboard)
- **Card padding:** 16px
- **Button padding:** 10px vertical, 20px horizontal
- **Input padding:** 10px 14px
- **Sidebar width:** 56px collapsed, 240px expanded
- **Max content width:** 600px (mobile), 1280px (dashboard)

---

## 4. Components

### Buttons

#### Primary Button
```css
background: var(--color-primary);
color: #000000;
border-radius: 8px;
padding: 10px 20px;
font-weight: 600;
font-size: 14px;
/* Hover: background var(--color-primary-dark) */
/* Active: scale 0.98 */
```

#### Secondary / Ghost Button
```css
background: transparent;
color: var(--color-text-primary);
border: 1px solid var(--color-border);
border-radius: 8px;
padding: 10px 20px;
/* Hover: border-color var(--color-primary), color var(--color-primary) */
```

#### SOS / Panic Button
```css
background: var(--color-danger);
color: white;
border-radius: 50%;
width: 120px;
height: 120px;
box-shadow: 0 0 32px rgba(255, 77, 77, 0.5);
/* Pulsing glow animation when active */
```

### Tags / Badges
```css
/* As seen in image 1 — outlined pill tags */
background: transparent;
border: 1px solid var(--color-primary);
color: var(--color-primary);
border-radius: 20px;
padding: 4px 12px;
font-size: 12px;
font-weight: 500;
```

### Icon Containers
```css
/* Hexagon style as seen in image 1 */
background: var(--color-primary-light);
border: 1.5px solid var(--color-primary);
border-radius: 14px; /* or clip-path for true hexagon */
color: var(--color-primary);
```

### Inputs
```css
background: var(--color-surface-elevated);
border: 1px solid var(--color-border);
border-radius: 8px;
padding: 10px 14px;
color: var(--color-text-primary);
font-size: 14px;
/* Focus: border-color var(--color-primary) */
/* Placeholder: color var(--color-text-secondary) */
```

### Cards / Panels
```css
background: var(--color-surface);
border-radius: 12px;
padding: 16px;
border: 1px solid var(--color-border);
/* No heavy shadows — rely on border and background contrast */
```

### Sidebar (Operator Dashboard)
```css
background: var(--color-surface);
border-right: 1px solid var(--color-border);
width: 56px; /* collapsed */
/* Active icon: color var(--color-primary) */
/* Inactive icon: color var(--color-text-secondary) */
```

---

## 5. Map Styling

### Operator Dashboard Map
- Style: Dark map tiles (near-black roads, dark grey areas — as seen in image 2)
- Background: `#0D0D0D`
- Road color: `#1C1C1C` to `#2A2A2A`
- Active route/path: White or `--color-primary` stroke
- Waypoint markers: White pin with teal accent
- Selected/active marker: `--color-primary` highlight

### Mobile Map
- Same dark tile style for consistency
- User location: `--color-primary` dot with glow ring
- Incident marker: `--color-danger` pin with pulse animation

---

## 6. Animations & Transitions

### Durations
| Token | Value | Usage |
|-------|-------|-------|
| `--duration-fast` | 150ms | Hover states, micro-interactions |
| `--duration-normal` | 250ms | Transitions, button clicks |
| `--duration-slow` | 350ms | Screen transitions, modals |

### Easing
- **Default:** `cubic-bezier(0.4, 0, 0.2, 1)`
- **Spring:** `cubic-bezier(0.175, 0.885, 0.32, 1.275)` (modals)

### Common Animations
```css
/* Glow pulse — for SOS button and active alerts */
@keyframes glowPulse {
  0%, 100% { box-shadow: 0 0 16px rgba(255, 77, 77, 0.4); }
  50% { box-shadow: 0 0 40px rgba(255, 77, 77, 0.8); }
}

/* Teal glow pulse — for active responder markers */
@keyframes tealPulse {
  0%, 100% { box-shadow: 0 0 8px rgba(0, 229, 160, 0.3); }
  50% { box-shadow: 0 0 24px rgba(0, 229, 160, 0.7); }
}

/* Fade in */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide up */
@keyframes slideUp {
  from { transform: translateY(16px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

---

## 7. Platform-Specific Notes

### Mobile (Civilian / Responder)
- Touch targets minimum 44px
- Bottom safe area padding for gesture navigation
- Vibration feedback on SOS trigger
- Dark theme throughout — consistent with operator dashboard

### Operator Dashboard
- Responsive breakpoints: 768px, 1024px, 1440px
- Collapsible icon sidebar (56px) with expand option
- Breadcrumb navigation as seen in image 2 (Dashboard > Mission > Add Mission)
- Top bar: breadcrumb left, user profile right

---

## 8. Icons

### Icon Style
- **Style:** Outlined, sharp (consistent with the minimal dark aesthetic)
- **Size:** 20px default, 16px compact, 24px prominent
- **Color:** `--color-text-secondary` inactive, `--color-primary` active

### Key Icons
- SOS/Panic: Custom red circle
- Location/Waypoint: `location_on` pin
- Responder: `person`
- Alert: `notifications_active`
- Dashboard: `home`
- Shield/Mission: `shield`
- Settings: `settings`
- Camera: `photo_camera`

---

## 9. CSS Variables Reference

```css
:root {
  /* Primary */
  --color-primary: #00E5A0;
  --color-primary-dark: #00C896;
  --color-primary-light: rgba(0, 229, 160, 0.15);

  /* Backgrounds */
  --color-bg: #0D0D0D;
  --color-surface: #141414;
  --color-surface-elevated: #1A1A1A;
  --color-surface-overlay: #222222;

  /* Borders */
  --color-border: #2A2A2A;
  --color-border-active: #00E5A0;

  /* Text */
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #8A8A8A;
  --color-text-disabled: #444444;
  --color-text-accent: #00E5A0;

  /* Status */
  --color-success: #00E5A0;
  --color-warning: #F5A623;
  --color-danger: #FF4D4D;
  --color-info: #4DA6FF;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;

  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 350ms;
}
```

---

## Notes
- The entire platform uses a **dark theme** — both mobile and operator dashboard
- **Teal/green (`#00E5A0`)** is the single primary accent color for all active, interactive, and highlighted states
- **Red (`#FF4D4D`)** is reserved exclusively for the SOS button and critical danger states
- No light mode — the dark aesthetic is intentional for both outdoor mobile use and long operator monitoring sessions
- Hexagonal icon containers on mobile are a key visual motif from the inspiration