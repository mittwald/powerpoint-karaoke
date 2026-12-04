/**
 * Playback settings only affect how a presentation is shown, not what is
 * generated, so they travel in the presentation URL instead of the database.
 * A shared link keeps the presenter's settings; old links get the defaults.
 */

export const DEFAULT_PRESENTATION_MINUTES = 10;
export const MIN_PRESENTATION_MINUTES = 1;
export const MAX_PRESENTATION_MINUTES = 60;

export interface PlaybackSettings {
  presentationMinutes: number;
  autoAdvance: boolean;
  technicalDifficulties: boolean;
}

export function playbackSettingsToSearch(settings: PlaybackSettings): string {
  const params = new URLSearchParams({ minutes: String(settings.presentationMinutes) });
  if (settings.autoAdvance) {
    params.set("autoAdvance", "1");
  }
  if (settings.technicalDifficulties) {
    params.set("glitches", "1");
  }
  return params.toString();
}

export function playbackSettingsFromSearch(search: string): PlaybackSettings {
  const params = new URLSearchParams(search);
  const minutes = Number(params.get("minutes"));
  const presentationMinutes =
    Number.isFinite(minutes) && minutes >= MIN_PRESENTATION_MINUTES
      ? Math.min(minutes, MAX_PRESENTATION_MINUTES)
      : DEFAULT_PRESENTATION_MINUTES;

  return {
    presentationMinutes,
    autoAdvance: params.get("autoAdvance") === "1",
    technicalDifficulties: params.get("glitches") === "1",
  };
}
