/**
 * Simulated technical difficulties. Each one has a visual effect on the slide
 * (CSS in TechnicalDifficulties.module.css, keyed by id; some also render an
 * overlay) and a label for the status pill.
 */

export const TECHNICAL_DIFFICULTIES = [
  { id: "no-signal", label: "No signal" },
  { id: "upside-down", label: "Projector mounted by an intern" },
  { id: "spinning", label: "Gyroscope malfunction" },
  { id: "video-glitch", label: "HDMI handshake failed" },
  { id: "mirrored", label: "Rear projection mode" },
  { id: "blue-screen", label: "Your slides ran into a problem" },
  { id: "keystone", label: "Keystone correction" },
  { id: "dying-lamp", label: "Projector lamp dying" },
  { id: "buffering", label: "Buffering…" },
  { id: "inverted", label: "Dark mode, but wrong" },
  { id: "aspect-ratio", label: "Wrong aspect ratio" },
  { id: "zoom", label: "Accidental zoom" },
  { id: "speaker-notes", label: "Speaker notes on the wrong screen" },
] as const;

export type TechnicalDifficultyId = (typeof TECHNICAL_DIFFICULTIES)[number]["id"];
export type TechnicalDifficulty = (typeof TECHNICAL_DIFFICULTIES)[number];

/** Delay before the first difficulty once the presentation is running. */
export const FIRST_DELAY_MS: [number, number] = [10_000, 25_000];
/** Pause between the end of one difficulty and the start of the next. */
export const GAP_MS: [number, number] = [20_000, 50_000];
/** How long a difficulty lasts. */
export const DURATION_MS: [number, number] = [3_000, 5_000];

export function randomBetween([min, max]: [number, number]): number {
  return min + Math.random() * (max - min);
}

/** A random difficulty, never the same one twice in a row. */
export function pickDifficulty(previous: TechnicalDifficultyId | null): TechnicalDifficulty {
  const candidates = TECHNICAL_DIFFICULTIES.filter((d) => d.id !== previous);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/** In easy mode, each difficulty is announced this long before it starts. */
export const EASY_MODE_WARNING_MS = 3_000;
