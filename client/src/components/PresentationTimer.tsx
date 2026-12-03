import type { CSSProperties } from "react";
import type { PresentationTimerState } from "@/hooks/usePresentationTimer";
import {
  getOvertimeLevel,
  getOvertimeMessage,
  getOvertimeMessageKey,
  getSkullCount,
} from "@/lib/overtime";
import styles from "./PresentationTimer.module.css";

const CRITICAL_MS = 30_000;
const WARNING_MS = 60_000;
/** The timer starts escalating this long before the end (or at half time). */
const MAX_RAMP_MS = 3 * 60_000;

type Stage = "calm" | "notice" | "warning" | "critical" | "overtime";

function formatTime(ms: number): string {
  const negative = ms < 0;
  // Count down in whole seconds (show 0:01 until the last second is over),
  // count overtime up from 0:00.
  const totalSeconds = negative ? Math.floor(-ms / 1000) : Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${negative ? "-" : ""}${minutes}:${seconds}`;
}

function getStage(remainingMs: number, intensity: number): Stage {
  if (remainingMs < 0) return "overtime";
  if (remainingMs <= CRITICAL_MS) return "critical";
  if (remainingMs <= WARNING_MS) return "warning";
  return intensity > 0 ? "notice" : "calm";
}

interface PresentationTimerProps {
  timer: PresentationTimerState;
  totalMs: number;
}

export default function PresentationTimer({ timer, totalMs }: PresentationTimerProps) {
  const { totalRemainingMs, slideBudgetMs, slideRemainingMs } = timer;

  const rampMs = Math.min(totalMs / 2, MAX_RAMP_MS);
  const intensity = Math.min(1, Math.max(0, 1 - totalRemainingMs / rampMs));
  const stage = getStage(totalRemainingMs, intensity);

  const overtimeLevel = getOvertimeLevel(totalRemainingMs);
  const skullCount = getSkullCount(totalRemainingMs);
  const overtimeMessage = getOvertimeMessage(totalRemainingMs);

  const slideFraction =
    slideBudgetMs && slideRemainingMs !== null
      ? Math.min(1, Math.max(0, slideRemainingMs / slideBudgetMs))
      : 0;

  return (
    <div
      className={styles.timer}
      data-stage={stage}
      data-level={overtimeLevel || undefined}
      style={{ "--intensity": intensity } as CSSProperties}
      role="timer"
      aria-label="Remaining presentation time"
      data-testid="presentation-timer"
    >
      <div
        className={styles.total}
        data-text={formatTime(totalRemainingMs)}
        data-testid="timer-total"
      >
        {formatTime(totalRemainingMs)}
      </div>

      {slideRemainingMs !== null && (
        <div
          className={styles.slide}
          data-overdue={slideRemainingMs < 0 || undefined}
          data-testid="timer-slide"
        >
          <span className={styles.slideLabel}>Slide</span>
          <span className={styles.slideTime}>{formatTime(slideRemainingMs)}</span>
          <span className={styles.slideBar} aria-hidden>
            <span
              className={styles.slideBarFill}
              style={{ transform: `scaleX(${slideFraction})` }}
            />
          </span>
        </div>
      )}

      {skullCount > 0 && (
        <div className={styles.skulls} aria-hidden data-testid="timer-skulls">
          {Array.from({ length: skullCount }, (_, index) => (
            <span key={index} className={styles.skull}>
              💀
            </span>
          ))}
        </div>
      )}

      {overtimeMessage && (
        <div
          key={getOvertimeMessageKey(totalRemainingMs)}
          className={styles.message}
          data-testid="timer-message"
        >
          {overtimeMessage}
        </div>
      )}
    </div>
  );
}
