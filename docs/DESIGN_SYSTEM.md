# Design System Reference

## Existing Workspace Design File

Inspection of the workspace detected an existing design specification at the repository root:

- [`DESIGN.md`](../DESIGN.md) (`name: Notion`, `version: alpha`)

Per project rules, [`DESIGN.md`](../DESIGN.md) is **preserved untouched** as the primary design token reference in the repository. No separate Vercel-inspired design specification file was found in the workspace.

## Design System Alignment for ScoreLoop (For Approval Before Phase 1 UI Implementation)

ScoreLoop combines the structural calm and precision of [`DESIGN.md`](../DESIGN.md) with the product's restrained fintech direction:

### 1. Surface and Ink (from `DESIGN.md` + Fintech Direction)
- **Canvas:** Near-white / Paper White (`#FFFFFF` / `#FAFAFA`)
- **Subtle Surfaces:** Warm off-white / light grey (`#F6F5F4` / `#F9F9F8`) for secondary panels and evidence boxes
- **Primary Ink:** Black (`#000000` / `#000000E5`) for strong typographic hierarchy
- **Secondary / Muted Ink:** `#615D59` and `#71717A` (checking WCAG AA 4.5:1 contrast on all white and grey surfaces)
- **Borders:** Fine `1px solid #0000001A` hairlines

### 2. Action & Brand Accents
- **Primary Action:** Clear, restrained interactive accent following either `DESIGN.md` (`#0075DE` with `#005BAB` hover and `2px solid #0075DE` focus ring) or high-contrast dark ink (`#111827`) paired with **restrained lime-green accents** inspired by Sure's brand (`#84CC16` / `#65A30D` for positive highlights/badges, paired with dark text on `#ECFCCB` / `#D0F4D8` soft tints to guarantee WCAG AA contrast).
- **Status Semantics:**
  - High severity / Report accuracy warning: restrained coral/red tint (`#FEF2F2` background, `#B91C1C` text, fine `#FECACA` border)
  - Medium severity: warm amber tint (`#FFFBEB` background, `#B45309` text)
  - Completed / Verified corrected: soft green tint (`#ECFCCB` or `#D0F4D8` background, `#166534` text)

### 3. Typography & Geometry (from `DESIGN.md`)
- **Font Family:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, sans-serif, with `tabular-nums` for all rupee amounts, percentages, and dates.
- **Radii:** `4px` (`rounded.xs`) for quiet ghost controls and tags, `8px` (`rounded.sm`) for primary/secondary buttons and inputs, `12px` (`rounded.md`) for workspace cards, and `9999px` (`rounded.full`) only for compact status pills.
- **Elevation:** Flat surfaces separated by `1px` hairlines (`#0000001A`), using `DESIGN.md`'s low-opacity multi-layer shadow only for floating interactive previews or focus states.

### 4. Visual Guardrails
- No purple gradients, neon glows, generic AI illustrations, excessive pill shapes, or fake animated score gauges.
- Desktop-first clarity (single readable workspace container, immediate visibility of the #1 priority action) with clean mobile reflow (375px+, minimum 44px tap targets, zero horizontal overflow).
