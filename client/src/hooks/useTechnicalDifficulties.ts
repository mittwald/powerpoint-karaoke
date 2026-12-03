import { useEffect, useRef, useState } from "react";
import {
  DURATION_MS,
  FIRST_DELAY_MS,
  GAP_MS,
  pickDifficulty,
  randomBetween,
  type TechnicalDifficulty,
} from "@/lib/technicalDifficulties";

const TICK_MS = 200;

export interface ActiveTechnicalDifficulty {
  difficulty: TechnicalDifficulty;
  /** Random number in [0, 1) fixed for this occurrence (e.g. a zoom target). */
  seed: number;
  durationMs: number;
  remainingMs: number;
}

interface ActiveState {
  difficulty: TechnicalDifficulty;
  seed: number;
  durationMs: number;
  endsAt: number;
}

/**
 * Schedules random technical difficulties while the presentation is running.
 * Leaving the running part (back to the title slide, or reaching the closing
 * slide) ends the current difficulty and pauses the schedule; resuming starts
 * a fresh countdown to the next one.
 */
export function useTechnicalDifficulties(
  enabled: boolean,
  isRunning: boolean,
): ActiveTechnicalDifficulty | null {
  const [active, setActive] = useState<ActiveState | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const previousId = useRef<TechnicalDifficulty["id"] | null>(null);

  useEffect(() => {
    if (!enabled || !isRunning) {
      setActive(null);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;

    const scheduleNext = (delayMs: number) => {
      timeout = setTimeout(() => {
        const difficulty = pickDifficulty(previousId.current);
        previousId.current = difficulty.id;
        const durationMs = randomBetween(DURATION_MS);
        setActive({
          difficulty,
          seed: Math.random(),
          durationMs,
          endsAt: performance.now() + durationMs,
        });
        timeout = setTimeout(() => {
          setActive(null);
          scheduleNext(randomBetween(GAP_MS));
        }, durationMs);
      }, delayMs);
    };

    scheduleNext(randomBetween(FIRST_DELAY_MS));
    return () => clearTimeout(timeout);
  }, [enabled, isRunning]);

  // Tick for the countdown while a difficulty is active.
  useEffect(() => {
    if (!active) return;
    setNow(performance.now());
    const interval = setInterval(() => setNow(performance.now()), TICK_MS);
    return () => clearInterval(interval);
  }, [active]);

  if (!active) return null;
  return {
    difficulty: active.difficulty,
    seed: active.seed,
    durationMs: active.durationMs,
    remainingMs: Math.max(0, active.endsAt - now),
  };
}
