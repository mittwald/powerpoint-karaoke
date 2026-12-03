/**
 * Timer settings only affect how a presentation is shown, not what is
 * generated, so they travel in the presentation URL instead of the database.
 * A shared link keeps the presenter's settings; old links get the defaults.
 */

export const DEFAULT_PRESENTATION_MINUTES = 10;
export const MIN_PRESENTATION_MINUTES = 1;
export const MAX_PRESENTATION_MINUTES = 60;

export interface TimerSettings {
  presentationMinutes: number;
  autoAdvance: boolean;
}

export function timerSettingsToSearch(settings: TimerSettings): string {
  const params = new URLSearchParams({ minutes: String(settings.presentationMinutes) });
  if (settings.autoAdvance) {
    params.set("autoAdvance", "1");
  }
  return params.toString();
}

export function timerSettingsFromSearch(search: string): TimerSettings {
  const params = new URLSearchParams(search);
  const minutes = Number(params.get("minutes"));
  const presentationMinutes =
    Number.isFinite(minutes) && minutes >= MIN_PRESENTATION_MINUTES
      ? Math.min(minutes, MAX_PRESENTATION_MINUTES)
      : DEFAULT_PRESENTATION_MINUTES;

  return {
    presentationMinutes,
    autoAdvance: params.get("autoAdvance") === "1",
  };
}
