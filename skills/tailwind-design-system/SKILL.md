---
name: tailwind-design-system
description: Build scalable design systems with Tailwind CSS v4 CSS-first configuration, dual-layer design tokens, dark-premium glass-morphism aesthetics, Radix UI integration, and CVA component variants. Use when creating component libraries, implementing design systems, or standardizing UI patterns across projects.
---

# Tailwind Design System (v4)

Build production-ready design systems with Tailwind CSS v4's CSS-first configuration, dual-layer token architecture, dark-premium glass-morphism aesthetics, Radix UI semantic bridging, and type-safe CVA component variants.

## Use this skill when

- Creating or extending a component library with Tailwind CSS v4
- Implementing design tokens with the @theme directive (no tailwind.config.js)
- Building dark-first premium UIs with glass-morphism, gradients, and glow effects
- Bridging semantic tokens to Radix UI component expectations
- Setting up CVA (class-variance-authority) component variant systems
- Migrating from Tailwind v3 JS config to v4 CSS-first configuration
- Standardizing spacing, typography, shadow, and color scales across a codebase
- Implementing runtime theming via CSS custom properties with compile-time Tailwind utilities

## Do not use this skill when

- The task is unrelated to Tailwind CSS, design tokens, or component architecture
- The project uses Tailwind v3 with tailwind.config.js and has no migration plan
- You need a different domain or tool outside this scope

## Instructions

- Clarify goals, constraints, and required inputs before generating code.
- Always use Tailwind v4 CSS-first patterns -- never generate tailwind.config.js.
- Follow the dual-layer token architecture: @theme for compile-time, :root for runtime, @theme inline for bridging.
- Default to dark-first design. Light mode is the override, not the baseline.
- Use semantic token names (e.g. `bg-primary`, `text-muted-foreground`) -- never raw hex values in components.
- If detailed examples are required, open `resources/implementation-playbook.md`.

## Resources

- `resources/implementation-playbook.md` for detailed patterns, component code, and migration checklists.

---

## 1. Tailwind v4: CSS-First Configuration

Tailwind v4 eliminates `tailwind.config.js`. All configuration lives in CSS using the `@theme` directive. The engine is powered by Lightning CSS for dramatically faster builds.

### Entry point (app.css / globals.css)

```css
/* Single import replaces tailwind.config.js + @tailwind directives */
@import "tailwindcss";

/* That's it. No @tailwind base/components/utilities. No config file. */
```

### Key differences from v3

| v3 (old) | v4 (new) |
|---|---|
| `tailwind.config.ts` | `@theme { }` in CSS |
| `@tailwind base;` | `@import "tailwindcss";` |
| `@tailwind components;` | Automatic |
| `@tailwind utilities;` | Automatic |
| `darkMode: 'class'` | `@variant dark (&:is(.dark *))` or automatic via `prefers-color-scheme` |
| `theme.extend.colors` | `@theme { --color-*: ... }` |
| `plugins: [require('...')]` | `@plugin "..."` |
| PostCSS + autoprefixer | Lightning CSS (built-in) |
| Content detection config | Automatic content detection |

### Automatic content detection

v4 auto-detects source files. No `content` array needed. Override only when necessary:

```css
@source "../shared-lib/components/**/*.tsx";
```

---

## 2. Dual-Layer Token Architecture

The design system uses three CSS layers working together:

```
Layer 1: @theme           → Compile-time tokens (baked into Tailwind utilities)
Layer 2: :root            → Runtime tokens (CSS custom properties for theming)
Layer 3: @theme inline    → Bridge (maps :root vars to Tailwind utility names)
```

### Layer 1: @theme -- Compile-Time Tokens

These are design constants that Tailwind compiles directly into utility classes. They do NOT change at runtime.

```css
@import "tailwindcss";

@theme {
  /* ── Brand Palette ── */
  --color-ink: #07130D;
  --color-ink-panel: #0B1C15;
  --color-ink-deep: #040A07;
  --color-gold: #D4AF37;
  --color-gold-soft: #E8CC6E;
  --color-gold-deep: #A8872B;
  --color-emerald: #18B76B;
  --color-emerald-soft: #3DD68C;
  --color-emerald-deep: #0E8A4E;

  /* ── Neutral / Surface Palette ── */
  --color-surface: #0A0F0D;
  --color-surface-elevated: #111A15;
  --color-border-subtle: rgba(212, 175, 55, 0.12);
  --color-border-default: rgba(212, 175, 55, 0.2);
  --color-border-strong: rgba(212, 175, 55, 0.35);

  /* ── Typography ── */
  --font-display: 'Sora', 'Inter', system-ui, sans-serif;
  --font-body: 'Inter', 'Noto Sans', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  /* ── Spacing (4px grid) ── */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
  --spacing-3xl: 64px;

  /* ── Shadows ── */
  --shadow-glow-gold: 0 0 20px rgba(212, 175, 55, 0.15), 0 0 60px rgba(212, 175, 55, 0.05);
  --shadow-glow-emerald: 0 0 20px rgba(24, 183, 107, 0.15), 0 0 60px rgba(24, 183, 107, 0.05);
  --shadow-card: 0 4px 24px rgba(0, 0, 0, 0.4);
  --shadow-elevated: 0 8px 32px rgba(0, 0, 0, 0.5);

  /* ── Transitions ── */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 250ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 400ms cubic-bezier(0.4, 0, 0.2, 1);

  /* ── Border Radius ── */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;
}
```

**What this gives you in components:**

```html
<!-- These utilities are auto-generated from @theme -->
<div class="bg-ink text-gold font-display shadow-glow-gold rounded-lg p-md">
  <p class="font-body text-emerald-soft">Content</p>
</div>
```

### Layer 2: :root -- Runtime Theming Tokens

These CSS custom properties hold values that CAN change at runtime (theme switches, user preferences). They use `var()` references to @theme tokens where possible.

```css
:root {
  /* ── Gradients (composed from @theme colors) ── */
  --gradient-gold: linear-gradient(135deg, var(--color-gold-deep), var(--color-gold) 40%, var(--color-gold-soft));
  --gradient-emerald: linear-gradient(135deg, var(--color-emerald-deep), var(--color-emerald) 40%, var(--color-emerald-soft));
  --gradient-ink: linear-gradient(180deg, var(--color-ink), var(--color-ink-deep));

  /* ── Portal Semantic Tokens (Radix/Tailwind bridge) — DARK PREMIUM DEFAULT ── */
  --background: #060d0a;
  --foreground: #E8E6E1;
  --card: rgba(11, 28, 21, 0.85);
  --card-foreground: #E8E6E1;
  --popover: rgba(11, 28, 21, 0.95);
  --popover-foreground: #E8E6E1;
  --primary: var(--color-gold);
  --primary-foreground: var(--color-ink);
  --secondary: var(--color-ink-panel);
  --secondary-foreground: var(--color-gold-soft);
  --muted: rgba(212, 175, 55, 0.08);
  --muted-foreground: rgba(232, 230, 225, 0.6);
  --accent: var(--color-emerald);
  --accent-foreground: var(--color-ink);
  --destructive: #EF4444;
  --destructive-foreground: #FFFFFF;
  --border: var(--color-border-subtle);
  --input: var(--color-border-default);
  --ring: var(--color-gold);
  --radius: 10px;

  /* ── Chart / Data Viz tokens ── */
  --chart-1: var(--color-gold);
  --chart-2: var(--color-emerald);
  --chart-3: var(--color-gold-soft);
  --chart-4: var(--color-emerald-soft);
  --chart-5: var(--color-gold-deep);

  /* ── Sidebar tokens ── */
  --sidebar: var(--color-ink-panel);
  --sidebar-foreground: var(--foreground);
  --sidebar-primary: var(--color-gold);
  --sidebar-border: var(--color-border-subtle);
  --sidebar-ring: var(--color-gold);
}
```

### Layer 3: @theme inline -- The Bridge

`@theme inline` maps :root CSS variables into Tailwind's utility namespace WITHOUT generating static CSS values. This is the critical bridge that lets Radix-style semantic names work as Tailwind classes.

```css
@theme inline {
  /* Bridge :root semantic tokens → Tailwind utilities */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* Bridge radius */
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}
```

**Why `inline` matters:** Without `inline`, Tailwind would resolve `var(--background)` at build time and bake in `#060d0a`. With `inline`, the utility `bg-background` compiles to `background-color: var(--background)`, preserving runtime reactivity.

### Complete file structure

```css
@import "tailwindcss";

/* Layer 1: Compile-time design constants */
@theme {
  --color-ink: #07130D;
  /* ... brand palette, fonts, spacing, shadows, radii ... */
}

/* Layer 2: Runtime semantic tokens */
:root {
  --background: #060d0a;
  --primary: var(--color-gold);
  /* ... full Radix-compatible semantic set ... */
}

/* Layer 3: Bridge semantic tokens → Tailwind utilities */
@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
  /* ... all semantic bridges ... */
}
```

---

## 3. Dark-First Design System

Dark mode is the DEFAULT. The entire palette is designed for dark premium aesthetics first. There is no `.dark` class toggle -- dark IS the baseline.

### Design principles

- **Ink backgrounds** (#07130D, #0B1C15, #060d0a) create depth without pure black
- **Gold accents** (#D4AF37) for primary actions, highlights, and interactive elements
- **Emerald accents** (#18B76B) for success states, secondary highlights, and data viz
- **Subtle borders** using rgba gold tints (0.12-0.35 opacity) for premium glass effect
- **Layered surfaces** via opacity variations, not different hues

### Usage in components

```html
<!-- Dark premium card -->
<div class="bg-card border border-border rounded-lg p-lg shadow-card backdrop-blur-xl">
  <h2 class="font-display text-xl text-foreground">Dashboard</h2>
  <p class="font-body text-sm text-muted-foreground">Analytics overview</p>
</div>

<!-- Gold CTA button -->
<button class="bg-primary text-primary-foreground font-display font-semibold
               rounded-md px-lg py-sm
               shadow-glow-gold hover:shadow-elevated
               transition-shadow duration-base">
  Get Started
</button>

<!-- Emerald success indicator -->
<div class="bg-emerald/10 border border-emerald/20 rounded-md p-md">
  <span class="text-emerald font-body text-sm">Operation successful</span>
</div>
```

---

## 4. Glass-Morphism Patterns

The design system uses glass-morphism extensively for cards, overlays, and elevated surfaces.

### Glass card

```css
/* Define a reusable glass utility via @utility (v4 pattern, replaces @apply in @layer) */
@utility glass-card {
  background: rgba(11, 28, 21, 0.85);
  backdrop-filter: blur(16px) saturate(1.2);
  border: 1px solid rgba(212, 175, 55, 0.12);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
}

@utility glass-elevated {
  background: rgba(11, 28, 21, 0.95);
  backdrop-filter: blur(24px) saturate(1.4);
  border: 1px solid rgba(212, 175, 55, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

@utility glass-subtle {
  background: rgba(212, 175, 55, 0.04);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(212, 175, 55, 0.08);
}
```

### Glass in components

```html
<!-- Navigation bar -->
<nav class="glass-elevated fixed top-0 inset-x-0 z-50 px-xl py-sm
            flex items-center justify-between">
  <span class="font-display text-gold text-lg">Academy</span>
  <div class="flex gap-md">
    <a class="text-muted-foreground hover:text-gold transition-colors duration-fast">Courses</a>
    <a class="text-muted-foreground hover:text-gold transition-colors duration-fast">Pricing</a>
  </div>
</nav>

<!-- Feature card with glow border on hover -->
<div class="glass-card rounded-lg p-lg group
            hover:border-gold/30 hover:shadow-glow-gold
            transition-all duration-base">
  <div class="w-10 h-10 rounded-md bg-gold/10 flex items-center justify-center mb-md">
    <span class="text-gold text-xl">*</span>
  </div>
  <h3 class="font-display text-foreground text-lg mb-xs">Advanced Trading</h3>
  <p class="font-body text-muted-foreground text-sm">Master technical analysis</p>
</div>
```

### Border glow effect

```html
<!-- Input with gold glow on focus -->
<input class="w-full bg-ink-panel border border-border rounded-md
              px-md py-sm text-foreground font-body
              placeholder:text-muted-foreground
              focus:border-gold/40 focus:shadow-glow-gold focus:outline-none
              transition-all duration-fast" />
```

---

## 5. Radix UI Integration

The semantic token layer (`:root` + `@theme inline`) is designed to bridge directly with Radix UI component expectations. Radix components use CSS variables like `--background`, `--primary`, etc. -- our token architecture provides these natively.

### How the bridge works

```
Radix Dialog expects: var(--background), var(--foreground), var(--border)
                ↓
@theme inline maps: --color-background → var(--background)
                ↓
:root defines: --background: #060d0a
                ↓
Tailwind utility: bg-background → background-color: var(--background) → #060d0a
```

### Radix Dialog with design tokens

```tsx
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'

const DialogOverlay = forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm',
      'data-[state=open]:animate-in data-[state=closed]:animate-out',
      'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...props}
  />
))

const DialogContent = forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Content
    ref={ref}
    className={cn(
      'glass-elevated fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg',
      'translate-x-[-50%] translate-y-[-50%] gap-lg p-xl rounded-lg',
      'data-[state=open]:animate-in data-[state=closed]:animate-out',
      'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
      'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
      'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
      className
    )}
    {...props}
  >
    {children}
  </DialogPrimitive.Content>
))
```

### Radix-compatible token checklist

All of these MUST be defined in `:root` and bridged in `@theme inline`:

- `--background` / `--foreground`
- `--card` / `--card-foreground`
- `--popover` / `--popover-foreground`
- `--primary` / `--primary-foreground`
- `--secondary` / `--secondary-foreground`
- `--muted` / `--muted-foreground`
- `--accent` / `--accent-foreground`
- `--destructive` / `--destructive-foreground`
- `--border` / `--input` / `--ring`
- `--radius` (base radius, with sm/md/lg/xl computed in @theme inline)

---

## 6. CVA (Class Variance Authority) Patterns

Use CVA for type-safe component variants. Always pair with the `cn()` utility (clsx + tailwind-merge).

### Utility function

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Button with dark-premium variants

```typescript
// components/ui/button.tsx
import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-sm whitespace-nowrap rounded-md',
  'font-display text-sm font-medium',
  'transition-all duration-fast',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:    'bg-primary text-primary-foreground shadow-glow-gold hover:shadow-elevated hover:brightness-110',
        secondary:  'bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80',
        outline:    'border border-border bg-transparent text-foreground hover:bg-muted hover:text-gold',
        ghost:      'text-muted-foreground hover:bg-muted hover:text-gold',
        destructive:'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        link:       'text-gold underline-offset-4 hover:underline',
        glass:      'glass-card text-foreground hover:border-gold/30 hover:shadow-glow-gold',
      },
      size: {
        default: 'h-10 px-lg py-sm',
        sm:      'h-9 rounded-md px-md text-xs',
        lg:      'h-12 rounded-lg px-xl text-base',
        icon:    'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
)
Button.displayName = 'Button'

export { Button, buttonVariants }
```

### Card compound component

```typescript
// components/ui/card.tsx
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Card = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('glass-card rounded-lg text-card-foreground', className)}
      {...props}
    />
  )
)

const CardHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-sm p-lg', className)} {...props} />
  )
)

const CardTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('font-display text-xl font-semibold leading-none tracking-tight text-foreground', className)} {...props} />
  )
)

const CardDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('font-body text-sm text-muted-foreground', className)} {...props} />
  )
)

const CardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-lg pt-0', className)} {...props} />
  )
)

export { Card, CardHeader, CardTitle, CardContent, CardDescription }
```

---

## 7. Performance: Tailwind v4 Engine

### Lightning CSS

v4 uses Lightning CSS instead of PostCSS. This is automatic -- no configuration needed. Benefits:

- 2-10x faster builds
- Native CSS nesting support
- Automatic vendor prefixing
- Smaller output via modern CSS features

### Zero-config content detection

v4 automatically scans your source files for class usage. No `content` array required.

### @utility directive (replaces @apply in @layer)

```css
/* v4: Use @utility for custom utility classes */
@utility glass-card {
  background: rgba(11, 28, 21, 0.85);
  backdrop-filter: blur(16px) saturate(1.2);
  border: 1px solid rgba(212, 175, 55, 0.12);
}

/* Custom variant */
@variant hover-focus (&:is(:hover, :focus-visible)) {
  /* Usage: hover-focus:text-gold */
}
```

### @variant directive (replaces darkMode config)

```css
/* Dark variant -- use if you need a light/dark toggle */
@variant dark (&:is(.dark *));

/* Or use prefers-color-scheme */
@variant dark (@media (prefers-color-scheme: dark));
```

### Plugins (v4 syntax)

```css
/* v4: @plugin replaces plugins array in tailwind.config.js */
@plugin "tailwindcss-animate";
@plugin "@tailwindcss/forms";
```

---

## 8. Enterprise Patterns

### Token naming conventions

```
--color-{category}-{shade}

Categories:
  Brand:     ink, ink-panel, ink-deep, gold, gold-soft, gold-deep, emerald, emerald-soft, emerald-deep
  Surface:   surface, surface-elevated
  Semantic:  background, foreground, primary, secondary, muted, accent, destructive
  Border:    border-subtle, border-default, border-strong
  State:     success (emerald), warning (gold), error (destructive), info (emerald-soft)

Naming rules:
  - NEVER use raw colors in components (no text-blue-500)
  - ALWAYS use semantic names (text-primary, bg-muted)
  - Shade modifiers: -soft (lighter), -deep (darker)
  - Opacity modifiers: use Tailwind's /opacity syntax (bg-gold/10)
```

### Spacing scale (4px grid)

```
--spacing-xs:   4px   (0.25rem)
--spacing-sm:   8px   (0.5rem)
--spacing-md:  16px   (1rem)
--spacing-lg:  24px   (1.5rem)
--spacing-xl:  32px   (2rem)
--spacing-2xl: 48px   (3rem)
--spacing-3xl: 64px   (4rem)

Usage in components: p-md, gap-lg, m-xl, space-y-sm
```

### Responsive breakpoints

Tailwind v4 default breakpoints (no config needed):

```
sm:   640px    → Large phones landscape
md:   768px    → Tablets
lg:   1024px   → Small laptops
xl:   1280px   → Desktops
2xl:  1536px   → Large monitors
```

### Typography scale

```
Display font (headings): font-display → Sora
Body font (text):        font-body    → Inter
Mono font (code):        font-mono    → JetBrains Mono

Size hierarchy:
  text-xs   → Captions, labels
  text-sm   → Secondary text, descriptions
  text-base → Body text (default)
  text-lg   → Section headers
  text-xl   → Card titles
  text-2xl  → Page subtitles
  text-3xl  → Page titles
  text-4xl+ → Hero headings
```

### Component file structure

```
src/
  components/
    ui/           ← Primitive components (Button, Card, Input, Dialog)
    layout/       ← Layout components (Container, Grid, Sidebar)
    sections/     ← Page sections (Hero, Features, Pricing)
  lib/
    utils.ts      ← cn() utility
  styles/
    tokens.css    ← Dual-layer token architecture (the full @theme + :root + @theme inline)
    app.css       ← Entry point: @import "tailwindcss" + @utility definitions
```

### Migration checklist (v3 → v4)

- [ ] Remove `tailwind.config.ts` / `tailwind.config.js`
- [ ] Replace `@tailwind base; @tailwind components; @tailwind utilities;` with `@import "tailwindcss";`
- [ ] Move `theme.extend.*` values into `@theme { }` blocks
- [ ] Move `:root` CSS variables into the runtime layer (keep as-is)
- [ ] Add `@theme inline { }` bridge for all semantic tokens
- [ ] Replace `@apply` in `@layer` with `@utility` directives
- [ ] Replace `darkMode: 'class'` with `@variant dark (&:is(.dark *));`
- [ ] Replace `plugins: [require('...')]` with `@plugin "..."`
- [ ] Remove PostCSS config if it only contained tailwindcss + autoprefixer
- [ ] Verify all utility classes still resolve (especially custom colors)
- [ ] Test runtime theme switching (CSS vars should still work)

---

## Best Practices

### Do's

- **Use @theme for design constants** -- compile-time safety, auto-generated utilities
- **Use :root + @theme inline for semantic tokens** -- runtime theming with Tailwind integration
- **Default to dark** -- the entire palette is designed dark-first
- **Use semantic names** -- `bg-primary`, `text-muted-foreground`, never raw hex
- **Compose with CVA** -- type-safe variants, no string concatenation
- **Use glass utilities** -- `glass-card`, `glass-elevated` for premium surfaces
- **Forward refs** -- enable composition with Radix primitives
- **Test both layers** -- verify @theme tokens AND :root overrides work correctly

### Don'ts

- **Don't create tailwind.config.js** -- v4 is CSS-first
- **Don't use @apply** -- use @utility instead
- **Don't hardcode hex values in components** -- route everything through tokens
- **Don't skip the @theme inline bridge** -- without it, runtime theming breaks
- **Don't use arbitrary values like `bg-[#D4AF37]`** -- extend @theme instead
- **Don't forget backdrop-blur performance** -- limit to 2-3 glass layers visible at once
- **Don't mix HSL and hex approaches** -- this system uses hex in @theme, var() in :root
- **Don't nest @utility inside @layer** -- @utility is its own top-level directive in v4
