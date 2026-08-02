# Design System

## Direction

Quiet observatory notebook in clear morning light: precise instruments, spacious annotation, and one deliberate cobalt mark. Product-first and restrained; no starfield wallpaper, glass panels, gradients, or ornamental zodiac imagery.

## Color

Use OKLCH tokens only.

- `--bg: oklch(1 0 0)` — page background.
- `--surface: oklch(0.965 0.008 230)` — grouped controls and evidence regions.
- `--surface-strong: oklch(0.925 0.014 230)` — selected/raised neutral surface.
- `--ink: oklch(0.19 0.025 230)` — primary text.
- `--muted: oklch(0.46 0.028 230)` — secondary text.
- `--primary: oklch(0.45 0.086 230)` — primary action and selected state.
- `--primary-hover: oklch(0.39 0.096 230)`.
- `--accent: oklch(0.53 0.17 18)` — limited attention/status accent.
- `--success: oklch(0.43 0.11 155)`; `--warning: oklch(0.55 0.13 75)`; `--danger: oklch(0.46 0.18 25)`.
- Text on saturated fills is white.

## Typography

Use one system sans stack for interface clarity: `Inter, ui-sans-serif, system-ui, sans-serif`. Fixed product scale from 0.8125rem to 2.5rem. Headings balance; prose wraps prettily and stays under 70ch. Dynamic values use tabular numerals.

## Layout

Content width is 72rem with reading copy capped at 42rem. Desktop uses a stable two-column reading/evidence composition; narrow viewports stack evidence after the interpretation. Spacing follows a 4px base with meaningful jumps between journey stages. Minimum interactive target is 44px.

## Components

- Primary buttons use solid cobalt, white text, 10px radius, explicit hover/focus/active/disabled states, and `scale(0.96)` on press.
- Secondary controls use the neutral surface and a compact shadow, never border plus wide shadow.
- Inputs use visible labels, persistent help/error text, 10px radius, and a strong focus ring.
- Reading surfaces rely on typography and spacing; reserve cards for bounded objects such as the daily reading.
- Evidence appears in an inline expandable region with fact type, plain-language meaning, and provenance.
- Follow-up uses two or three fixed chips; there is no free-text chat box.
- Motion communicates expansion, selection, and completion in 150–220ms and is removed under reduced-motion preference.

## Content

Lead with plain meaning, then technical terms. Label natal facts, current transits, and user context. Never imply certainty, urgency, diagnosis, professional advice, or concrete future events.
