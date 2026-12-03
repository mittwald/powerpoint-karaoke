/**
 * Overtime escalation. The longer a presenter overruns, the more unhinged
 * the presentation gets; each level adds effects on top of the previous one.
 */

export const SKULL_INTERVAL_MS = 10_000;
const MAX_SKULLS = 40;
const MESSAGE_INTERVAL_MS = 4_000;

export type OvertimeLevel = 0 | 1 | 2 | 3 | 4;

/** Overtime level for the remaining presentation time (negative = overtime). */
export function getOvertimeLevel(remainingMs: number): OvertimeLevel {
  if (remainingMs >= 0) return 0;
  const overtimeMs = -remainingMs;
  if (overtimeMs < 30_000) return 1;
  if (overtimeMs < 60_000) return 2;
  if (overtimeMs < 120_000) return 3;
  return 4;
}

export function getSkullCount(remainingMs: number): number {
  if (remainingMs >= 0) return 0;
  return Math.min(MAX_SKULLS, 1 + Math.floor(-remainingMs / SKULL_INTERVAL_MS));
}

const MESSAGES: Record<Exclude<OvertimeLevel, 0>, string[]> = {
  1: [
    "Time's up.",
    "Wrap it up.",
    "Any second now…",
    "That was the last slide, right?",
  ],
  2: [
    "The audience is aging.",
    "We had a deal.",
    "Your slides want to go home.",
    "Somebody get the hook.",
  ],
  3: [
    "This is not a TED talk.",
    "Security has been notified.",
    "The coffee is getting cold.",
    "Plot twist: nobody asked.",
  ],
  4: [
    "Please. Stop. Talking.",
    "The building closes at six.",
    "Your grandchildren will finish this talk.",
    "It is over. Let it go.",
  ],
};

/** Snarky message for the current overtime; rotates every few seconds. */
export function getOvertimeMessage(remainingMs: number): string | null {
  const level = getOvertimeLevel(remainingMs);
  if (level === 0) return null;
  const messages = MESSAGES[level];
  const index = Math.floor(-remainingMs / MESSAGE_INTERVAL_MS) % messages.length;
  return messages[index];
}

/** Changes whenever the message rotates; use as a React key to re-animate. */
export function getOvertimeMessageKey(remainingMs: number): number {
  return Math.floor(-remainingMs / MESSAGE_INTERVAL_MS);
}
