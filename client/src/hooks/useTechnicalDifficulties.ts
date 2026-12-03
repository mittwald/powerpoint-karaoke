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
  /**
   * "warning": announced, but not happening yet (easy mode only).
   * "active": the effect is on screen.
   */
  phase: "warning" | "active";
  /** Random number in [0, 1) fixed for this occurrence (e.g. a zoom target). */
  seed: number;
  /** Length of the current phase. */
  durationMs: number;
  /** Time left in the current phase. */
  remainingMs: number;
}

interface PhaseState {
  difficulty: TechnicalDifficulty;
  phase: "warning" | "active";
  seed: number;
  durationMs: number;
  endsAt: number;
}

interface UseTechnicalDifficultiesOptions {
  enabled: boolean;
  isRunning: boolean;
  /** Announce each difficulty this long before it starts (0 = no warning). */
  warningMs: number;
}

/**
 * Schedules random technical difficulties while the presentation is running.
 * Leaving the running part (back to the title slide, or reaching the closing
 * slide) ends the current difficulty and pauses the schedule; resuming starts
 * a fresh countdown to the next one.
 */
export function useTechnicalDifficulties({
  enabled,
  isRunning,
  warningMs,
}: UseTechnicalDifficultiesOptions): ActiveTechnicalDifficulty | null {
  const [state, setState] = useState<PhaseState | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const previousId = useRef<TechnicalDifficulty["id"] | null>(null);

  useEffect(() => {
    if (!enabled || !isRunning) {
      setState(null);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;

    const startPhase = (
      difficulty: TechnicalDifficulty,
      seed: number,
      phase: PhaseState["phase"],
      durationMs: number,
      onEnd: () => void,
    ) => {
      setState({ difficulty, phase, seed, durationMs, endsAt: performance.now() + durationMs });
      timeout = setTimeout(onEnd, durationMs);
    };

    const scheduleNext = (delayMs: number) => {
      timeout = setTimeout(() => {
        const difficulty = pickDifficulty(previousId.current);
        previousId.current = difficulty.id;
        const seed = Math.random();

        const activate = () =>
          startPhase(difficulty, seed, "active", randomBetween(DURATION_MS), () => {
            setState(null);
            scheduleNext(randomBetween(GAP_MS));
          });

        if (warningMs > 0) {
          startPhase(difficulty, seed, "warning", warningMs, activate);
        } else {
          activate();
        }
      }, delayMs);
    };

    scheduleNext(randomBetween(FIRST_DELAY_MS));
    return () => clearTimeout(timeout);
  }, [enabled, isRunning, warningMs]);

  // Tick for the countdown while a difficulty is announced or active.
  useEffect(() => {
    if (!state) return;
    setNow(performance.now());
    const interval = setInterval(() => setNow(performance.now()), TICK_MS);
    return () => clearInterval(interval);
  }, [state]);

  if (!state) return null;
  return {
    difficulty: state.difficulty,
    phase: state.phase,
    seed: state.seed,
    durationMs: state.durationMs,
    // `now` may still be from before this phase began (the tick catches up a
    // frame later), so cap the countdown at the phase length.
    remainingMs: Math.min(state.durationMs, Math.max(0, state.endsAt - now)),
  };
}
