import { useMemo, type CSSProperties } from "react";
import type { OvertimeLevel } from "@/lib/overtime";
import styles from "./OvertimeChaos.module.css";

const DEBRIS = ["💀", "☠️", "⚰️", "🪦", "💀", "🔥"];
const RAIN_COUNT: Record<OvertimeLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 14, 4: 36 };

/** Deterministic pseudo-random number in [0, 1) so drops don't jump on re-render. */
function random(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface OvertimeChaosProps {
  level: OvertimeLevel;
}

/**
 * Full-screen overtime effects on top of the slides (but below the controls,
 * and never catching clicks): a heartbeat vignette from level 2, and from
 * level 3 skulls, coffins and gravestones raining down.
 */
export default function OvertimeChaos({ level }: OvertimeChaosProps) {
  const drops = useMemo(
    () =>
      Array.from({ length: RAIN_COUNT[level] }, (_, index) => ({
        emoji: DEBRIS[Math.floor(random(index) * DEBRIS.length)],
        style: {
          left: `${random(index + 100) * 100}%`,
          fontSize: `${1.5 + random(index + 200) * 2.5}rem`,
          animationDuration: `${4 + random(index + 300) * 5}s`,
          animationDelay: `${-random(index + 400) * 9}s`,
          "--spin": `${(random(index + 500) - 0.5) * 720}deg`,
        } as CSSProperties,
      })),
    [level],
  );

  if (level < 2) return null;

  return (
    <div className={styles.chaos} data-level={level} aria-hidden data-testid="overtime-chaos">
      <div className={styles.vignette} />
      {drops.map((drop, index) => (
        <span key={index} className={styles.drop} style={drop.style}>
          {drop.emoji}
        </span>
      ))}
    </div>
  );
}
