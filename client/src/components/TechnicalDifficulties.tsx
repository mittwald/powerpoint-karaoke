import type { CSSProperties, PropsWithChildren } from "react";
import { LoadingSpinner } from "@mittwald/flow-react-components";
import type { ActiveTechnicalDifficulty } from "@/hooks/useTechnicalDifficulties";
import styles from "./TechnicalDifficulties.module.css";

const SPEAKER_NOTES = [
  "Don't mention the budget.",
  "Smile. Pretend you understand this graph.",
  "If anyone asks about the timeline, fake a coughing fit.",
  "Joke goes here. (Find a joke.)",
  "Confidence > content.",
  "Do NOT click next before the CEO stops laughing.",
  "Nobody reads these slides anyway.",
];

/** The `offset`-th item after a seed-based start; distinct for offsets < length. */
function pick<T>(items: readonly T[], seed: number, offset = 0): T {
  const start = Math.floor(seed * items.length);
  return items[(start + offset) % items.length];
}

interface DifficultyProps {
  active: ActiveTechnicalDifficulty | null;
}

/**
 * Wraps the slides and applies the current difficulty's effect to them
 * (rotation, filters, zoom, …). Timer, controls and pill stay outside.
 */
export function TechnicalDifficultyScreen({
  active,
  children,
}: PropsWithChildren<DifficultyProps>) {
  // An announced (warning) difficulty does not touch the slide yet.
  const current = active?.phase === "active" ? active : null;
  const seed = current?.seed ?? 0;
  return (
    <div
      className={styles.screen}
      data-difficulty={current?.difficulty.id}
      style={
        {
          "--zoom-x": `${15 + seed * 70}%`,
          "--zoom-y": `${15 + ((seed * 3.7) % 1) * 70}%`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Extra elements for difficulties that need more than a CSS effect. */
export function TechnicalDifficultyOverlay({ active }: DifficultyProps) {
  if (!active || active.phase !== "active") return null;
  const { difficulty, seed, durationMs, remainingMs } = active;
  const progress = 1 - remainingMs / durationMs;

  switch (difficulty.id) {
    case "no-signal":
      return (
        <div className={`${styles.overlay} ${styles.noSignal}`} aria-hidden>
          <div className={styles.bounceX}>
            <div className={styles.bounceY}>
              <div className={styles.noSignalLabel}>
                NO SIGNAL
                <small>HDMI 2</small>
              </div>
            </div>
          </div>
        </div>
      );

    case "blue-screen":
      return (
        <div className={`${styles.overlay} ${styles.blueScreen}`} aria-hidden>
          <div className={styles.blueScreenContent}>
            <div className={styles.sadFace}>:(</div>
            <p>
              Your slides ran into a problem and need to restart. We're just
              collecting some embarrassing info, and then we'll restart for you.
            </p>
            <p>{Math.min(100, Math.floor(progress * 100))}% complete</p>
            <p className={styles.stopCode}>Stop code: PRESENTER_NOT_PREPARED</p>
          </div>
        </div>
      );

    case "buffering":
      return (
        <div className={`${styles.overlay} ${styles.buffering}`} aria-hidden>
          <LoadingSpinner color="light-static" />
          <span>Buffering… 99%</span>
        </div>
      );

    case "video-glitch":
      return (
        <div className={`${styles.overlay} ${styles.glitch}`} aria-hidden>
          <span className={styles.tear} />
          <span className={styles.tear} />
          <span className={styles.tear} />
        </div>
      );

    case "speaker-notes":
      return (
        <div className={`${styles.overlay} ${styles.notesBackdrop}`} aria-hidden>
          <div className={styles.notes}>
            <div className={styles.notesHeader}>
              <span>Speaker notes</span>
              <span>Presenter view · do not share</span>
            </div>
            <ul>
              <li>{pick(SPEAKER_NOTES, seed)}</li>
              <li>{pick(SPEAKER_NOTES, seed, 1)}</li>
              <li>{pick(SPEAKER_NOTES, seed, 2)}</li>
            </ul>
          </div>
        </div>
      );

    default:
      return null;
  }
}

/**
 * Status pill, styled like the timer: announces an upcoming difficulty (easy
 * mode) and counts down the remaining duration of the current one.
 */
export function TechnicalDifficultyPill({ active }: DifficultyProps) {
  if (!active) return null;
  const isWarning = active.phase === "warning";
  return (
    <div
      className={styles.pill}
      data-phase={active.phase}
      role="status"
      data-testid="technical-difficulty"
    >
      <span className={styles.pillIcon} aria-hidden>
        ⚠️
      </span>
      <span>
        {isWarning && <span className={styles.pillPrefix}>Incoming: </span>}
        {active.difficulty.label}
      </span>
      <span className={styles.pillTime}>{Math.ceil(active.remainingMs / 1000)}s</span>
    </div>
  );
}
