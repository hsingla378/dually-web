// Port of DuallyCore/VolumeTaper.swift, so the simulated sliders move like the app's: the first
// three quarters of the track cover 0–100 % on a square-law curve, the last quarter boosts up to
// 400 % (+12 dB) linearly in decibels, and 100 % sits on a detent.

export const UNITY = 0.75;
export const MAX_GAIN = 4;
const DETENT = 0.015;

export function gainForPosition(position: number): number {
  const p = Math.min(Math.max(position, 0), 1);
  if (Math.abs(p - UNITY) < DETENT) return 1;
  if (p <= UNITY) return (p / UNITY) ** 2;
  return MAX_GAIN ** ((p - UNITY) / (1 - UNITY));
}

export function positionForGain(gain: number): number {
  const g = Math.min(Math.max(gain, 0), MAX_GAIN);
  if (g <= 1) return Math.sqrt(g) * UNITY;
  return UNITY + ((1 - UNITY) * Math.log(g)) / Math.log(MAX_GAIN);
}

/** The number next to the slider: loudness percent up to 100, gain percent above. */
export function percentForGain(gain: number): number {
  const g = Math.max(gain, 0);
  return g <= 1 ? Math.round(Math.sqrt(g) * 100) : Math.round(g * 100);
}

/** The gain for a displayed percent, the inverse of percentForGain. */
export function gainForPercent(percent: number): number {
  return percent <= 100 ? (percent / 100) ** 2 : percent / 100;
}
