# AchizzyFX Academy — System Build Enhancement Plan

## Executive Summary

Comprehensive upgrade plan for the AchizzyFX Academy platform (React 19 + Vite 8 + Tailwind CSS v4) to achieve premium trading platform quality — matching TradingView/Bloomberg Terminal visual fidelity while maintaining the existing dark glass-morphism identity.

**Current State (Post Phase 1-3):**
- 7 portal pages with unified GlassCard system + design token hierarchy
- Canvas particle hero + ambient orb backgrounds
- 29 keyframe animations defined, 13 utility classes, scroll-reveal system
- Rich token system: 181 lines (surface/border/text/glass/spacing/radius/motion)

**Critical Gaps Found:**
- **UI library: 1 component** (dropdown-menu). 8+ Radix packages installed but unused (dialog, tabs, select, tooltip, progress, avatar, separator, label)
- **Zero data visualization** — no charts, no charting library, all "charts" are CSS divs
- **1 custom hook** in src/hooks/ (useScrollReveal). No useDebounce, useMediaQuery, useClickOutside, etc.
- **sonner, cva, @tanstack/react-table** installed but unused
- **uiStore.ts** is dead code (never imported)
- **Hardcoded mock data** in admin pages, LiveDesk, ToolkitHub, CurriculumMap, LessonPlayer

---

## Phase 4: UI Component Library Foundation
**Priority: P0 (Blocking everything else) | Est: 8-10h**

The packages are already installed. We just need shadcn-style wrappers with our dark gold/emerald theme.

### 4.1 Core Primitives (shadcn-style, using installed Radix)

| Component | Package (installed) | Est. Lines | Notes |
|-----------|---------------------|------------|-------|
| `Button` | cva (installed) | ~80 | Variants: gold, outline, ghost, destructive. Sizes: sm, md, lg. |
| `Input` | — | ~40 | Glass-styled, gold focus ring, error state |
| `Textarea` | — | ~30 | Same styling as Input |
| `Badge` | — | ~30 | Variants: default, bull, bear, tier, outline |
| `Dialog` | @radix-ui/react-dialog | ~100 | Glass-morphic overlay, gold border, animated entrance |
| `Select` | @radix-ui/react-select | ~120 | Dark dropdown, gold highlight, check icon |
| `Tabs` | @radix-ui/react-tabs | ~80 | Gold active indicator, glass panel |
| `Tooltip` | @radix-ui/react-tooltip | ~50 | Dark glass tooltip, gold border |
| `Progress` | @radix-ui/react-progress | ~40 | Gold gradient fill, glass track |
| `Avatar` | @radix-ui/react-avatar | ~40 | Gold initial fallback, emerald online dot |
| `Separator` | @radix-ui/react-separator | ~15 | Gold/subtle variants |
| `Label` | @radix-ui/react-label | ~20 | Mono uppercase tracking style |

### 4.2 Composite Components

| Component | Purpose | Est. Lines |
|-----------|---------|------------|
| `StatCard` | Icon + label + value + trend (used in dashboard, journal) | ~50 |
| `EmptyState` | Icon + title + description + optional CTA | ~40 |
| `Skeleton` | Shimmer loading placeholder (uses existing shimmer keyframe) | ~40 |
| `PageHeader` | Title + subtitle + optional action slot | ~30 |
| `ErrorBoundary` | React error boundary with glass-styled fallback | ~50 |
| `Toast` (sonner) | Wire up installed sonner with dark theme | ~30 |

### 4.3 Replace Inline Patterns
After building the library, replace all inline button/input/select styling across portal pages with the new components. This eliminates ~200+ lines of duplicated styling.

### Files to Create:
```
src/components/ui/button.tsx          (~80 lines)
src/components/ui/input.tsx           (~40 lines)
src/components/ui/textarea.tsx        (~30 lines)
src/components/ui/badge.tsx           (~30 lines)
src/components/ui/dialog.tsx          (~100 lines)
src/components/ui/select.tsx          (~120 lines)
src/components/ui/tabs.tsx            (~80 lines)
src/components/ui/tooltip.tsx         (~50 lines)
src/components/ui/progress.tsx        (~40 lines)
src/components/ui/avatar.tsx          (~40 lines)
src/components/ui/separator.tsx       (~15 lines)
src/components/ui/label.tsx           (~20 lines)
src/components/ui/stat-card.tsx       (~50 lines)
src/components/ui/empty-state.tsx     (~40 lines)
src/components/ui/skeleton.tsx        (~40 lines)
src/components/ui/page-header.tsx     (~30 lines)
src/components/ui/error-boundary.tsx  (~50 lines)
src/components/ui/toast.tsx           (~30 lines) — sonner theme wrapper
```

### Files to Modify:
```
src/pages/portal/SignalsPage.tsx      (replace inline select, button)
src/pages/portal/JournalPage.tsx      (replace inline form inputs, button)
src/pages/portal/BillingPage.tsx      (replace inline buttons, toggle)
src/pages/portal/AutoTradePage.tsx    (replace inline buttons)
src/pages/portal/AccountPage.tsx      (replace inline inputs, button)
src/pages/portal/DeskDashboard.tsx    (use StatCard, PageHeader)
src/App.tsx                           (add Toaster from sonner)
```

### Cleanup:
```
src/stores/uiStore.ts                 (DELETE — dead code, never imported)
```

---

## Phase 5: Custom Hooks Library
**Priority: P0 | Est: 3-4h**

### 5.1 Essential Hooks

| Hook | Purpose | Est. Lines |
|------|---------|------------|
| `useDebounce<T>(value, delay)` | Debounce expensive operations (search, filter) | ~20 |
| `useMediaQuery(query)` | Responsive logic (mobile detection, breakpoint checks) | ~25 |
| `useClickOutside(ref, handler)` | Close dropdowns/modals on outside click | ~20 |
| `useLocalStorage<T>(key, initial)` | Persist state across sessions | ~25 |
| `useClipboard()` | Copy-to-clipboard with feedback timeout | ~25 |
| `useCountdown(targetDate)` | Countdown timer for sessions/deadlines | ~20 |
| `useIntersectionObserver(ref, options)` | Standalone visibility detection | ~25 |
| `useKeyboardShortcut(keys, handler)` | Global keyboard shortcuts (Cmd+K, etc.) | ~30 |

### Files to Create:
```
src/hooks/useDebounce.ts              (~20 lines)
src/hooks/useMediaQuery.ts            (~25 lines)
src/hooks/useClickOutside.ts          (~20 lines)
src/hooks/useLocalStorage.ts          (~25 lines)
src/hooks/useClipboard.ts             (~25 lines)
src/hooks/useCountdown.ts             (~20 lines)
src/hooks/useIntersectionObserver.ts  (~25 lines)
src/hooks/useKeyboardShortcut.ts      (~30 lines)
```

---

## Phase 6: Financial Data Visualization System
**Priority: P1 | Est: 8-10h**

### 6.1 Lightweight Charts Integration
- Install `lightweight-charts` (TradingView's open-source charting library, ~45KB gzipped)
- Build `<TradingChart>` component wrapping the library
- Support candlestick, line, and area chart types
- Dark theme matching our token system (surface-0 background, gold/emerald accents)
- Responsive resize handling with ResizeObserver

### 6.2 Streaming Price Display (Tick-Flash Pattern)
- Create `<PriceTicker>` component with tick-flash animation
- Green flash on price increase, red flash on decrease
- Use CSS `@property` for animatable custom properties (smooth number transitions)
- Tabular numbers font-feature: `'tnum'` for aligned decimal columns
- WebSocket-ready interface (consume from signal engine SSE/WS)

### 6.3 Sparkline Components
- `<Sparkline>` — inline 60x20px mini chart for signal cards
- `<TrendIndicator>` — directional arrow with momentum coloring
- `<MiniChart>` — 7-day P&L sparkline for journal entries
- All canvas-based for performance (no SVG overhead at scale)

### 6.4 Signal Card Enhancement
- Add price chart thumbnail to expanded signal view
- Show entry/SL/TP levels as horizontal lines on chart
- Confidence meter: radial progress with gold gradient
- Score visualization: horizontal bar with color-coded zones

### Files to Create:
```
src/components/charts/TradingChart.tsx      (~200 lines)
src/components/charts/Sparkline.tsx          (~80 lines)
src/components/charts/PriceTicker.tsx        (~100 lines)
src/components/charts/TrendIndicator.tsx     (~50 lines)
src/components/charts/ConfidenceMeter.tsx    (~70 lines)
src/hooks/useChart.ts                        (~60 lines)
src/hooks/usePriceStream.ts                  (~80 lines)
```

### Files to Modify:
```
src/pages/portal/SignalsPage.tsx             (add chart to expanded view)
src/pages/portal/DeskDashboard.tsx           (add sparklines to QuickStats)
src/pages/portal/JournalPage.tsx             (add P&L sparkline to stats)
src/styles/tokens.css                        (add chart color tokens)
```

---

## Phase 7: Advanced Animation & Micro-Interaction System
**Priority: P1 | Est: 6-8h**

### 7.1 CSS @property Animations
Register animatable custom properties for smooth transitions CSS can't normally interpolate:

```css
@property --glass-opacity {
  syntax: '<number>';
  inherits: false;
  initial-value: 0.6;
}
@property --glow-intensity {
  syntax: '<percentage>';
  inherits: false;
  initial-value: 0%;
}
@property --shimmer-position {
  syntax: '<percentage>';
  inherits: false;
  initial-value: -100%;
}
```

### 7.2 Micro-Interaction Library

| Animation | Trigger | Duration | Use Case |
|-----------|---------|----------|----------|
| `tick-flash` | Price change | 300ms | Price ticker background |
| `pulse-glow` | Signal active | 2s loop | Live indicator dots |
| `shimmer` | Loading state | 1.5s | Skeleton placeholders (already defined — wire to component) |
| `slide-reveal` | Expand/collapse | 250ms | Signal detail panels |
| `counter-flip` | Number change | 400ms | Stat value updates |
| `ripple` | Button click | 500ms | CTA button feedback |
| `stagger-in` | List mount | 50ms/item | Signal list items |

### 7.3 View Transitions API
Page-to-page transitions for portal navigation:
```typescript
document.startViewTransition(() => { navigate(newPath); });
```

### 7.4 Scroll-Driven Animations
Replace IntersectionObserver with native scroll-driven animations where supported:
```css
.reveal-on-scroll {
  animation: reveal-up linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 100%;
}
```
Fallback to existing `useScrollReveal` hook for unsupported browsers.

### Files to Create:
```
src/styles/properties.css                    (~60 lines)
src/styles/micro-interactions.css            (~120 lines)
src/styles/view-transitions.css              (~40 lines)
src/components/shared/AnimatedNumber.tsx     (~50 lines)
src/hooks/useViewTransition.ts               (~30 lines)
```

### Files to Modify:
```
src/styles/animations.css                    (add new keyframes)
src/index.css                                (import new style files)
src/components/layout/PortalLayout.tsx       (wrap Outlet in view transition)
src/pages/portal/SignalsPage.tsx             (add stagger-in to list)
```

---

## Phase 8: Performance Optimization (INP Focus)
**Priority: P1 | Est: 5-6h**

Based on 2026 INP optimization research (VIPER framework):

### 8.1 React 19 Concurrent Patterns

**useOptimistic for Signal Interactions:**
```typescript
const [optimisticExpanded, setOptimisticExpanded] = useOptimistic(
  expandedId, (_, newId) => newId
);
```

**useTransition for Filter Changes:**
```typescript
const [isPending, startTransition] = useTransition();
function handleDirectionChange(dir: string) {
  setDirection(dir);        // urgent: update select visual
  startTransition(() => {
    loadSignals();           // non-urgent: refetch filtered data
  });
}
```

**useDeferredValue for Large Lists:**
```typescript
const deferredSignals = useDeferredValue(signals);
```

### 8.2 CSS Containment
```css
.signal-card { contain: layout style; }
.glass-card { contain: layout style paint; }
.sidebar { contain: layout; }
```

### 8.3 Content-Visibility for Off-Screen Sections
```css
.portal-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;
}
```

### 8.4 Code Splitting
- React.lazy for all portal routes (currently all loaded upfront)
- Dynamic import for chart components (heavy, ~45KB)
- Preload critical route chunks on hover

### 8.5 Bundle Optimization
- Tree-shake lucide-react (import only used icons — already done)
- Remove unused deps: @tanstack/react-table (not used anywhere)
- Audit with `npx vite-bundle-visualizer`

### Files to Create:
```
src/hooks/useOptimisticSignal.ts             (~40 lines)
src/hooks/useSchedulerYield.ts               (~25 lines)
src/utils/performance.ts                     (~50 lines)
```

### Files to Modify:
```
src/pages/portal/SignalsPage.tsx             (useOptimistic + useTransition)
src/pages/portal/JournalPage.tsx             (useTransition for form submit)
src/pages/portal/BillingPage.tsx             (useTransition for checkout)
src/styles/base.css                          (add containment rules)
src/App.tsx                                  (React.lazy for routes)
```

---

## Phase 9: Accessibility & Semantic Enhancement
**Priority: P2 | Est: 4-5h**

### 9.1 WCAG AA Compliance
- All text already meets 4.5:1 (#CFD9D4 on #07130D = 11.2:1)
- Add `aria-live` regions for streaming price updates
- Ensure all interactive elements have accessible names

### 9.2 Semantic HTML
```tsx
<nav aria-label="Portal navigation">...</nav>
<main aria-label="Trading desk content">...</main>
<section aria-labelledby="signals-heading">...</section>
<div role="status" aria-live="polite">  // streaming updates
```

### 9.3 Keyboard Navigation
- Signal cards: keyboard-expandable (Enter/Space)
- Arrow key navigation for signal list
- Skip-to-content link
- Tab trap management for Dialog/Select (Radix handles this)

### 9.4 Reduced Motion
Already handled in animations.css — extend to cover new animations.

### Files to Modify:
```
src/components/layout/PortalLayout.tsx       (semantic landmarks, skip link)
src/pages/portal/SignalsPage.tsx             (aria-expanded, keyboard nav)
src/pages/portal/DeskDashboard.tsx           (aria-live for stats)
```

---

## Phase 10: Tailwind CSS v4 Advanced Features
**Priority: P2 | Est: 3-4h**

### 10.1 @theme Directive Enhancement
```css
@theme {
  --color-bull: #18b76b;
  --color-bear: #DC2626;
  --color-neutral: #93A29B;
  --color-chart-grid: rgba(212, 175, 55, 0.08);
  --color-chart-crosshair: rgba(212, 175, 55, 0.5);
  --color-chart-volume: rgba(24, 183, 107, 0.3);
}
```

### 10.2 Custom Utility Generation
```css
@utility tick-flash-* {
  animation: tick-flash var(--duration-300) ease-out;
  background-color: color-mix(in srgb, --value(--color-*) 15%, transparent);
}
@utility glass-* {
  background: var(--glass-bg);
  backdrop-filter: blur(--value(--glass-blur-*));
  border: 1px solid var(--glass-border);
}
```

### 10.3 Contextual Components
```css
[data-direction="bull"] { --signal-accent: var(--color-bull); }
[data-direction="bear"] { --signal-accent: var(--color-bear); }
.signal-card { border-left: 2px solid var(--signal-accent); }
```

### Files to Modify:
```
src/styles/tokens.css                        (expand @theme block)
src/styles/utilities.css                     (new: custom utilities)
src/index.css                                (import utilities.css)
```

---

## Phase 11: Real-Time Data Architecture
**Priority: P2 | Est: 6-8h**

### 11.1 WebSocket/SSE Client
```typescript
// src/lib/realtime.ts
export class SignalStream {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<Function>>();
  connect() { /* ... */ }
  subscribe(event: string, callback: Function) { /* ... */ }
  unsubscribe(event: string, callback: Function) { /* ... */ }
}
```

### 11.2 React Integration
```typescript
// src/hooks/useSignalStream.ts
export function useSignalStream() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<...>('connecting');
  // ...
  return { signals, connectionStatus };
}
```

### 11.3 Connection Status Indicator
Add to PortalLayout header (replaces static "DESK ONLINE" badge).

### Files to Create:
```
src/lib/realtime.ts                          (~120 lines)
src/hooks/useSignalStream.ts                 (~80 lines)
src/hooks/useConnectionStatus.ts             (~40 lines)
src/components/shared/ConnectionIndicator.tsx (~40 lines)
```

---

## Phase 12: Landing Page Enhancement
**Priority: P3 | Est: 4-5h**

### 12.1 Section Alternation (Light ↔ Dark)
Match main site pattern: Hero (dark) → Features (light #F7F6F1) → Testimonials (dark) → CTA (dark)

### 12.2 Interactive Feature Showcase
Tab-based feature explorer (Signals / Auto-Trade / Academy) with animated previews.

### 12.3 Social Proof Section
Animated counter, rotating testimonials, partner logos.

### Files to Modify:
```
src/pages/public/LandingPage.tsx             (major restructure)
src/components/public/FeatureShowcase.tsx    (new)
src/components/public/TestimonialCarousel.tsx (new)
src/components/public/StatsCounter.tsx       (new)
```

---

## Phase 13: Mobile Refinement
**Priority: P3 | Est: 3-4h**

### 13.1 Gesture Support
- Swipe-to-refresh on signals list
- Swipe-to-expand signal cards
- Long-press for quick actions

### 13.2 Bottom Sheet Pattern
Replace full-page modals with bottom sheets on mobile (uses Radix Dialog).

### 13.3 Haptic Feedback
```typescript
if ('vibrate' in navigator) navigator.vibrate(10);
```

### Files to Create:
```
src/components/mobile/BottomSheet.tsx        (~120 lines)
src/components/mobile/PullToRefresh.tsx      (~80 lines)
src/hooks/useSwipeGesture.ts                 (~50 lines)
src/hooks/useHaptic.ts                       (~20 lines)
```

---

## Implementation Priority & Timeline

| Phase | Priority | Est. Hours | Dependencies | Sprint |
|-------|----------|------------|--------------|--------|
| **4. UI Component Library** | **P0** | **8-10h** | **None** | **1** |
| **5. Custom Hooks** | **P0** | **3-4h** | **None** | **1** |
| 6. Data Visualization | P1 | 8-10h | Phase 4 (Button, Badge for chart UI) | 2 |
| 7. Animation System | P1 | 6-8h | Phase 4 (Skeleton component) | 2 |
| 8. Performance (INP) | P1 | 5-6h | Phase 5 (useDebounce for search) | 2-3 |
| 9. Accessibility | P2 | 4-5h | Phase 4 (Dialog, Select handle focus trap) | 3 |
| 10. Tailwind v4 Advanced | P2 | 3-4h | None | 3 |
| 11. Real-Time Data | P2 | 6-8h | Phase 6 (chart display) | 3-4 |
| 12. Landing Enhancement | P3 | 4-5h | Phase 7 (animations) | 4 |
| 13. Mobile Refinement | P3 | 3-4h | Phase 4 (Dialog for bottom sheet) | 4 |

**Total Estimated Effort: 50-63 hours across 4 sprints**

---

## Quick Wins (Do First in Sprint 1)

These require zero new code, just wiring up what's already installed:

1. **Wire up sonner Toast** — add `<Toaster />` to App.tsx with dark theme (5 min)
2. **Delete uiStore.ts** — dead code, never imported (1 min)
3. **Replace @tanstack/react-table** — not used anywhere, remove from package.json (1 min)
4. **Use existing `shimmer` keyframe** — create Skeleton component (15 min)
5. **Use existing `counterTick` keyframe** — create AnimatedNumber component (20 min)

---

## Lighthouse Targets

| Metric | Current (est.) | Target |
|--------|----------------|--------|
| Performance | ~85 | 95+ |
| Accessibility | ~90 | 100 |
| Best Practices | ~90 | 100 |
| SEO | ~95 | 100 |
| INP | Unknown | < 150ms |

---

## Research Sources

- [Financial UI Patterns](https://www.mdskills.ai/skills/financial-ui-patterns) — tick-flash, semantic tokens
- [INP Optimization 2026](https://stanetskyi.com/blog/inp-optimization-patterns-2026/) — VIPER framework, React 19 patterns
- [Tailwind v4 Design Systems](https://reallygood.work/writing/how-to-use-tailwind-v4-to-superpower-your-design-system/) — @theme, @utility, contextual components
- [React 19 Concurrency](https://dev.to/a1guy/react-19-concurrency-deep-dive-mastering-usetransition-and-starttransition-for-smoother-uis-51eo) — useTransition, startTransition
- [React 19 useOptimistic](https://www.rubrik.com/blog/technology/26/4/async-react-streamlining-ux-with-useroptimistic-use-api-and-useformstatus) — zero-latency UX
- [CSS Animation Techniques](https://medium.com/@orami98/css-animation-techniques-that-will-transform-your-website-in-2025-95a499de9382) — scroll-driven, view transitions, @property
- [Modern CSS Techniques 2026](https://purecss.com/) — pure CSS interactive patterns
- [React 19 Transitions Guide](https://stacknotice.com/blog/react-19-transitions-guide-2026) — useTransition vs useDeferredValue
