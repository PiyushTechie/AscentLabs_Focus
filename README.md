# Focus — Pomodoro Study Timer

A clean, distraction-free Pomodoro study timer built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS** and managed exclusively with **`pnpm`**.

## Features

- **Configurable Focus & Break Durations:** Adjust focus and break lengths (1–120 minutes) via steppers, direct input, or quick presets (`25 / 5`, `50 / 10`).
- **Start, Pause, Reset & Mode Switching:** Full playback controls with an SVG circular progress ring, `tabular-nums` monospace countdown, live browser tab title (`24:59 · Focus — Focus`), and automatic switching between **Focus** and **Break** sessions.
- **Today's Stats (Date-Keyed Persistence):** Tracks **today's completed focus sessions** and **total focus time** in `localStorage` keyed by your local calendar date (`YYYY-MM-DD`), resetting cleanly each new day.
- **Going Further Extras:**
  - **Redmi-Style Focus Ambience (6 Soundscapes):** Choose between **Forest**, **Summer Night**, **Beach**, **Summer Rain**, **Stove Fire**, or **None**, synthesized via Web Audio API with a volume slider—automatically playing during active Focus sessions and fading out on pause or break.
  - **Session-End Chime:** Synthesized two-tone Web Audio API chime when a session finishes (zero external audio files), with a mute toggle and **Test** button.
  - **Daily Streak:** Tracks consecutive active study days in `localStorage`.
  - **Auto-Start & Keyboard Shortcuts:** Optional auto-start for the next session, plus `Space` (start/pause) and `R` (reset).

## Tech Stack

- **Package Manager:** `pnpm`
- **Framework:** React 19 + TypeScript + Vite
- **UI & Styling:** Tailwind CSS v4, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge` (shadcn-style primitives in `src/components/ui/`)
- **Testing & Linting:** Vitest, React Testing Library, `oxlint`

## Getting Started (`pnpm`)

### Prerequisites

- Node.js 20+
- `pnpm` (`npm install -g pnpm` if not already installed)

### Install & Run

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Build, Lint & Test

```bash
# Run unit & component tests
pnpm test

# Run linter
pnpm lint

# Type-check and build for production
pnpm build
```

## Sample Output

When running `pnpm test`:

```text
 ✓ src/test/pomodoro.test.tsx (6 tests)
   ✓ time & streak utilities (3)
   ✓ Focus Pomodoro App (3)
     ✓ allows changing focus and break lengths
     ✓ starts, pauses, resets, and cleans up intervals without leaks
     ✓ switches from focus to break and tracks today sessions, focus time, and streak
```

When open in the browser, the interface displays:
- **Header:** `Focus — Pomodoro Study Timer` with a live **Daily Streak** badge (`0 days streak` → `1 day streak`).
- **Timer Card:** Segmented **Focus / Break** tabs, a 248px SVG progress ring, `25:00` countdown, and **Reset / Start (Pause) / Switch** controls.
- **Stats Row:** Three bento cards for **Sessions** (completed today), **Focus Time** (total today), and **Streak** (consecutive active days).
- **Session Settings Card:** Focus & Break duration steppers, `25 / 5` & `50 / 10` presets, **End-of-session chime** toggle + **Test** button, and **Auto-start next session** toggle.

## Project Structure

```text
src/
├── components/
│   ├── ui/                 # 21st.dev / shadcn-style primitives (Button, Card, Badge, Switch, SegmentedTabs)
│   ├── SessionSettings.tsx # Duration steppers, presets, chime & auto-start toggles
│   ├── StatsPanel.tsx      # Today's sessions, total focus time, and daily streak cards
│   ├── TimerControls.tsx   # Start/Pause, Reset, and Skip/Switch controls
│   └── TimerDisplay.tsx    # SVG progress ring, countdown, and document.title sync
├── hooks/
│   └── usePomodoro.ts      # Timer state, interval cleanup, mode switching, localStorage persistence
├── types/
│   └── pomodoro.ts         # Shared TypeScript interfaces
├── utils/
│   ├── sound.ts            # Web Audio API completion chime
│   └── time.ts             # Formatting and date-keyed streak helpers
└── test/
    └── pomodoro.test.tsx   # Unit and component tests
```
