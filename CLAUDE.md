Always use Context7 MCP when I need library/API documentation, code generation, setup or configuration steps without me having to explicitly ask.

## Project Overview

Guitar music theory training app with interactive exercises. React + Vite, Bulma CSS framework, `@moonwave99/fretboard.js` for fretboard rendering.

## Build & Run

- `npm run dev` — dev server
- `npx vite build` — production build (do NOT use `npm run build` which runs `tsc -b` with no tsconfig)
- `npm run build-bulma` — rebuild `src/index.css` from `src/index.scss` (Bulma + overrides)
- `npm run lint` — ESLint (flat config, single quotes, simple-import-sort)
- `postinstall` runs `patch-package` to apply fretboard.js fixes

## Architecture

- `src/App.jsx` — hash-based routing, sidebar nav, exercise list
- `src/index.scss` → `src/index.css` — Bulma variable overrides, built via sass CLI
- `src/components/` — shared UI components (Fretboard wrapper, ExerciseLayout, etc.)
- `src/exercises/` — one component per exercise, each self-contained with its own generation logic
- `src/utils/` — music theory helpers, feedback computation, device detection

## Guitar Theory

- 12 chromatic notes: C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab, A, A#/Bb, B
- Each fret up = one semitone higher: string 6 fret 0 = E, fret 1 = F, fret 2 = F#/Gb
- Strings numbered 1 (high E) to 6 (low E) — higher string number = lower pitch
- Standard tuning: E4, B3, G3, D3, A2, E2
- "Up" = higher pitch, "Down" = lower pitch
- Playability constraint: target fret within ~4-5 frets of start when crossing strings

## Key Patterns

**Fretboard component** (`src/components/Fretboard.jsx`):
- Imperative ref API — parent calls `ref.current.setDots(dots)` and `ref.current.clear()`
- Dot `variant` string determines color: `correct`, `wrong`, `missed`, `fixed`, `preview`, `removable` (default = no variant)
- Fret windowing via coordinate transformation (NOT crop mode — crop mode's getDotOffset shifts viewport when hover dots change)
- `computeFretWindow(minFret, maxFret)` returns `{ startFret, visibleFretCount }` — dots are transformed by subtracting startFret before passing to fretboard.js, adding it back in event handlers

**Exercise generation**:
- NEVER use retry loops — always compute valid ranges deterministically
- Pick independent random values first, then constrain dependent values to valid ranges
- Example: pick letter + accidental + degree, compute valid offset range, then pick offset

**Styling**:
- `src/index.scss` overrides Bulma Sass variables (colors, fonts)
- `src/App.css` for project-specific CSS that can't be handled via Bulma variables
- Prefer Bulma classes over custom CSS
- fretboard.js reads Bulma CSS custom properties for theme colors

## fretboard.js Patches

Applied via `patches/@moonwave99+fretboard.js+0.2.13.patch`:
1. Mouse coordinate detection (`getBoundingClientRect` fix)
2. String/fret hit detection (midpoint instead of endpoint)
3. `highlightAreas` dotOffset in width/height calculation
4. Throttle function signature fix

## Code Style

- No comments unless TODO/FIXME
- Never duplicate state — derive from existing config
- Inline functions/variables unless used more than once
- No over-engineering or speculative abstractions
