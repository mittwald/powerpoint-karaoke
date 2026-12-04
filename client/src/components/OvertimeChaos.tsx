import { useMemo, type CSSProperties } from "react";
import { MAX_RAIN_DROPS, type OvertimeLevel } from "@/lib/overtime";
import styles from "./OvertimeChaos.module.css";

/** The first drops are plain skulls; the rest of the junk joins later. */
const SKULLS_ONLY = 6;
const DEBRIS = ["💀", "☠️", "⚰️", "🪦", "💀", "🔥"];

/** Deterministic pseudo-random number in [0, 1) so drops don't jump on re-render. */
function random(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// Fixed per index: when the rain gets denser, existing drops keep falling
// undisturbed and new ones are simply added.
const DROPS = Array.from({ length: MAX_RAIN_DROPS }, (_, index) => ({
  emoji: index < SKULLS_ONLY ? "💀" : DEBRIS[Math.floor(random(index) * DEBRIS.length)],
  style: {
    left: `${4 + random(index + 100) * 92}%`,
    fontSize: `${1.5 + random(index + 200) * 2.5}rem`,
    animationDuration: `${4 + random(index + 300) * 5}s`,
    // A positive delay: a newly added drop starts at the top of the screen
    // instead of popping up halfway down.
    animationDelay: `${random(index + 400) * 1.5}s`,
    "--spin": `${(random(index + 500) - 0.5) * 720}deg`,
    "--rest-y": `${5 + random(index + 600) * 80}vh`,
  } as CSSProperties,
}));

interface OvertimeChaosProps {
  level: OvertimeLevel;
  dropCount: number;
}

/**
 * Full-screen overtime effects on top of the slides (but below the controls,
 * and never catching clicks): skulls and other debris raining down from the
 * first second of overtime, getting denser over time, and a heartbeat
 * vignette from level 2.
 */
export default function OvertimeChaos({ level, dropCount }: OvertimeChaosProps) {
  const drops = useMemo(() => DROPS.slice(0, dropCount), [dropCount]);

  if (level < 1) return null;

  return (
    <div className={styles.chaos} data-level={level} aria-hidden data-testid="overtime-chaos">
      {level >= 2 && <div className={styles.vignette} />}
      {drops.map((drop, index) => (
        <span key={index} className={styles.drop} style={drop.style}>
          {drop.emoji}
        </span>
      ))}
    </div>
  );
}
