import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Auto-advance never gives a slide less than this, even in overtime. */
const MIN_SLIDE_BUDGET_MS = 5_000;
const TICK_MS = 200;

interface UsePresentationTimerOptions {
  currentSlide: number;
  slideCount: number;
  totalMs: number;
  autoAdvance: boolean;
  onAdvance: () => void;
}

export interface PresentationTimerState {
  /** Whether the clock has ever run (the presenter left the title slide). */
  hasStarted: boolean;
  /** Whether the clock is ticking right now. */
  isRunning: boolean;
  /** Remaining presentation time; negative in overtime. */
  totalRemainingMs: number;
  /** Time budget for the current slide, or null where slides have none. */
  slideBudgetMs: number | null;
  /** Remaining time for the current slide; negative when it ran over. */
  slideRemainingMs: number | null;
}

interface SlideEntry {
  index: number;
  elapsedAtEntryMs: number;
  budgetMs: number;
}

/**
 * Presentation clock. It runs while a content slide is shown: it starts when
 * the presenter leaves the title slide and stops on the closing slide.
 *
 * Each slide's budget is the remaining time divided by the slides still to
 * come (up to the closing slide), computed when the slide is entered. Without
 * manual navigation every slide gets the same share; after skipping or going
 * back, the rest of the time is redistributed so that auto-advance still
 * reaches the closing slide when the time is up.
 */
export function usePresentationTimer({
  currentSlide,
  slideCount,
  totalMs,
  autoAdvance,
  onAdvance,
}: UsePresentationTimerOptions): PresentationTimerState {
  const lastSlide = slideCount - 1;
  const isRunning = currentSlide >= 1 && currentSlide < lastSlide;

  // Elapsed time = accumulated running time + time since the clock (re)started.
  const clock = useRef<{ accumulatedMs: number; runningSince: number | null }>({
    accumulatedMs: 0,
    runningSince: null,
  });
  const [now, setNow] = useState(() => performance.now());
  const [hasStarted, setHasStarted] = useState(false);
  const [slideEntry, setSlideEntry] = useState<SlideEntry | null>(null);

  const elapsedAt = (time: number) =>
    clock.current.accumulatedMs +
    (clock.current.runningSince !== null ? time - clock.current.runningSince : 0);

  // Start/stop the clock and compute the budget whenever the slide changes.
  // Layout effect: the new budget must be in place before the slide paints.
  useLayoutEffect(() => {
    const time = performance.now();
    const c = clock.current;
    if (isRunning && c.runningSince === null) {
      c.runningSince = time;
      setHasStarted(true);
    } else if (!isRunning && c.runningSince !== null) {
      c.accumulatedMs += time - c.runningSince;
      c.runningSince = null;
    }

    const elapsedMs = elapsedAt(time);
    // On the title slide, preview the budget of the first content slide.
    const slidesLeft = lastSlide - Math.max(currentSlide, 1);
    setSlideEntry(
      slidesLeft > 0
        ? {
            index: currentSlide,
            elapsedAtEntryMs: elapsedMs,
            budgetMs: Math.max(MIN_SLIDE_BUDGET_MS, (totalMs - elapsedMs) / slidesLeft),
          }
        : null,
    );
    setNow(time);
  }, [currentSlide, isRunning, lastSlide, totalMs]);

  // Re-render a few times per second while the clock runs.
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => setNow(performance.now()), TICK_MS);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Auto-advance once the current slide's budget is used up.
  const onAdvanceRef = useRef(onAdvance);
  onAdvanceRef.current = onAdvance;
  useEffect(() => {
    if (!autoAdvance || !isRunning || !slideEntry || slideEntry.index !== currentSlide) {
      return;
    }
    const timeout = setTimeout(() => onAdvanceRef.current(), slideEntry.budgetMs);
    return () => clearTimeout(timeout);
  }, [autoAdvance, isRunning, slideEntry, currentSlide]);

  const elapsedMs = elapsedAt(now);
  const entry = slideEntry && slideEntry.index === currentSlide ? slideEntry : null;

  return {
    hasStarted,
    isRunning,
    totalRemainingMs: totalMs - elapsedMs,
    slideBudgetMs: entry && currentSlide < lastSlide ? entry.budgetMs : null,
    slideRemainingMs:
      entry && currentSlide < lastSlide
        ? isRunning
          ? entry.budgetMs - (elapsedMs - entry.elapsedAtEntryMs)
          : entry.budgetMs
        : null,
  };
}
