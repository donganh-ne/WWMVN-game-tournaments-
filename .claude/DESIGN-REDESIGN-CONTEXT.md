# Frontend Redesign — Session Context

**Date:** 2026-05-20  
**Branch:** main  
**Goal:** Rebuild the GVG Tournament frontend with a Wuxia/Xianxia aesthetic inspired by Where Winds Meet (燕云十六声).

---

## Design Pivot (2026-05-20)

The original plan of "premium esports" was replaced with **Dark Eastern Fantasy (Wuxia/Xianxia)** at the user's request. Reference: Where Winds Meet.

### Design DNA
- **Vibe:** Ethereal Glass + Editorial Luxury — deep ink blacks, gold accents, jade translucency
- **Color:** Ink & Gold palette (20 tokens) — warm, not cold cyber-esports
- **Typography:** Playfair Display (hero), Cormorant Garamond (headings), DM Sans (body)
- **Shapes:** rounded-3xl cards (worn stone), rounded-full buttons (prayer beads), rounded-full badges (seal stamps)
- **Animation:** Tai chi pacing — slow, deliberate, ink-diffusion, scroll-unfurling

---

## What We Did (2026-05-20 Session)

### Phase 1: Foundation ✓

| File | What Changed |
|------|-------------|
| `src/app/globals.css` | Complete Wuxia design system — 20+ color tokens (ink, gold, vermillion, jade), custom easing, noise grain, prefers-reduced-motion, scroll-reveal utilities, gold focus-visible rings, backward-compatible legacy aliases |
| `src/app/layout.tsx` | Playfair Display + Cormorant Garamond + DM Sans from next/font/google, skip-to-content link, color-scheme: dark, noise grain overlay |
| `src/components/layout/Navbar.tsx` | Floating glass pill with gold border, ink-brush SVG hamburger, staggered mobile menu with framer-motion, ARIA attributes, usePathname active states |
| `package.json` | Added framer-motion dependency |

### Phase 2: Hero Pages ✓

| File | What Changed |
|------|-------------|
| `src/app/page.tsx` | Cinematic Jianghu entrance — video hero with ink-wash overlays, vermillion seal badge, Playfair Display gold title, button-in-button CTAs, qi-pulse scroll indicator, below-fold bento grid (sword/scroll/temple) |
| `src/app/events/page.tsx` | Tournament Hall — Double-Bezel hero card, seal-stamp status badges, featured event with vermillion badge, prayer-bead gold CTA, bento grid |

### Phase 3: Core Pages ✓

| File | What Changed |
|------|-------------|
| `src/app/bxh/page.tsx` | Hall of Heroes — gold header, top-3 gold/silver/bronze accents, gold gradient progress bars, parchment table, jade sidebar |
| `src/app/login/page.tsx` | Gate of Entry — Double-Bezel scroll-form, gold-rimmed inputs, prayer-bead button, autocomplete attributes |
| `src/app/dang-ky/page.tsx` | Sect Registry — Double-Bezel scroll-form, accessible success dialog (role=dialog, aria-modal), autocomplete on all fields |
| `src/app/change-password/page.tsx` | Scroll-form card, autocomplete attributes |
| `src/app/events/[id]/EventDetailClient.tsx` | Scroll of Records — status badge updates, gold-rimmed banner, blockquote styling |
| `src/app/vod/page.tsx` | Memory Pool — gold-rimmed cards, gold play button, prayer-bead CTA, Cormorant Garamond headings |
| `src/app/my-team/page.tsx` | Your Sect — gold-rimmed form, seal badges |
| `src/app/admin/page.tsx` | Heavenly Court — gold/vermilion/jade/azure stat cards |

### Phase 4: Polish ✓ (2026-05-20)

| File | What Changed |
|------|-------------|
| `src/components/atmosphere/FloatingParticles.tsx` | Ambient floating embers — gold/jade qi particles, CSS-animated, respects prefers-reduced-motion |
| `src/components/atmosphere/MountainDivider.tsx` | Ink-wash mountain silhouette SVG dividers — near/far/both variants with gold mist |
| `src/app/layout.tsx` | Added FloatingParticles for global ambient atmosphere |
| `src/app/page.tsx` | Added MountainDivider between hero and features, and at page bottom |

### Image CLS Audit ✓
- All 11 `<Image>` usages have proper `fill` + `sizes` or explicit `width`/`height`
- Only 1 `<img>` tag (admin preview) — no CLS risk
- Next.js default lazy loading handles below-fold images

### Remaining (low priority)
- brand-guidelines consistency check
- Add mountain dividers to other pages (events, bxh)
- Add particle density variants per page

---

## Backward Compatibility

All old CSS token names (bg-bg-dark, text-accent-cyan, etc.) have backward-compatible aliases mapping to the new Wuxia palette. Admin pages (events/create, events/manage, users) and VOD/team sub-components benefit automatically.

### Token Mapping

| Old Token | → New Wuxia Color |
|-----------|-------------------|
| `--color-bg-dark` | `#0a0d14` (ink-dark) |
| `--color-bg-card` | `#0f141f` (ink-surface) |
| `--color-bg-card-hover` | `#151b28` (ink-elevated) |
| `--color-border-dark` | `rgba(184,147,78,0.08)` (gold hairline) |
| `--color-accent-blue` | `#4a90b8` (qi-azure) |
| `--color-accent-purple` | `#b8934e` (gold-primary) |
| `--color-accent-cyan` | `#40916c` (jade-light) |
| `--color-accent-green` | `#2d6a4f` (jade) |
| `--color-accent-orange` | `#d4b96c` (gold-light) |
| `--color-accent-red` | `#b5382a` (vermilion) |
| `--color-text-primary` | `#e0d8cc` (mist-white) |
| `--color-text-secondary` | `#9a948c` (mist-gray) |
| `--color-text-muted` | `#5c5650` (stone-gray) |

---

## Accessibility Gains
- Skip-to-content link on every page
- `color-scheme: dark` on html
- `prefers-reduced-motion: reduce` kills all animations
- Gold `focus-visible` rings globally
- Hamburger: `aria-label`, `aria-expanded`
- Mobile menu: `role="dialog"`, `aria-modal`
- Success popup: `role="dialog"`, `aria-modal`
- Form inputs: `autocomplete` attributes added

---

## To Continue

> Continue the Wuxia frontend redesign from `.claude/DESIGN-REDESIGN-CONTEXT.md`. Start Phase 4: add floating ember particles, mountain silhouette SVG dividers, and run the web-design-guidelines compliance audit.

Or rebuild any specific page that needs more attention.
