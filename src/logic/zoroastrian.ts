/**
 * The Shahenshahi Zoroastrian calendar used by most Parsis in India:
 * 12 months of 30 days, then 5 Gatha days; 365 days, no leap day, so New Year
 * (Navroz) slips one Gregorian day earlier after every 29 February.
 *
 * Anchor: Navroz fell on 16 August 2023, beginning YZ 1393 (Yazdegerdi era).
 * Checked against the Rawalpindi Parsi cemetery plaque: "the month of Tir …
 * January 1898" -> 1-12 Jan 1898 fall in Mah Tir, YZ 1267.
 */
export const MONTHS = [
  'Fravardin', 'Ardibehesht', 'Khordad', 'Tir', 'Amardad', 'Shehrevar',
  'Meher', 'Avan', 'Adar', 'Dae', 'Bahman', 'Aspandarmad',
] as const;

export const DAYS = [
  'Hormazd', 'Bahman', 'Ardibehesht', 'Shehrevar', 'Aspandarmad', 'Khordad', 'Amardad', 'Dae-pa-Adar',
  'Adar', 'Avan', 'Khorshed', 'Mohor', 'Tir', 'Gosh', 'Dae-pa-Meher', 'Meher', 'Srosh', 'Rashne',
  'Fravardin', 'Behram', 'Ram', 'Govad', 'Dae-pa-Din', 'Din', 'Ashishvangh', 'Ashtad', 'Asman',
  'Zamyad', 'Mareshpand', 'Aneran',
] as const;

export const GATHAS = ['Ahunavad', 'Ushtavad', 'Spentomad', 'Vohukhshathra', 'Vahishtoisht'] as const;

const DAY_MS = 86_400_000;
const ANCHOR = Date.UTC(2023, 7, 16); // 16 Aug 2023
const ANCHOR_YZ = 1393;

/** Navroz (Gregorian, UTC midnight) of a given YZ year. */
export function navrozOf(yz: number): Date {
  return new Date(ANCHOR + (yz - ANCHOR_YZ) * 365 * DAY_MS);
}

export interface ZDate {
  yz: number;
  dayOfYear: number; // 1..365
  month?: (typeof MONTHS)[number];
  monthIndex?: number; // 0..11
  roz?: number; // 1..30
  dayName?: string;
  gatha?: (typeof GATHAS)[number];
}

export function toZoroastrian(y: number, m: number, d: number): ZDate {
  const t = Date.UTC(y, m - 1, d);
  const k = Math.floor((t - ANCHOR) / DAY_MS);
  const yearsBack = Math.floor(k / 365);
  const yz = ANCHOR_YZ + yearsBack;
  const dayIndex = k - yearsBack * 365; // 0..364
  const out: ZDate = { yz, dayOfYear: dayIndex + 1 };
  if (dayIndex < 360) {
    out.monthIndex = Math.floor(dayIndex / 30);
    out.month = MONTHS[out.monthIndex];
    out.roz = (dayIndex % 30) + 1;
    out.dayName = DAYS[dayIndex % 30];
  } else {
    out.gatha = GATHAS[dayIndex - 360];
  }
  return out;
}

export function formatZ(z: ZDate): string {
  return z.gatha ? `${z.gatha} Gatha, YZ ${z.yz}` : `Roz ${z.roz} (${z.dayName}), Mah ${z.month}, YZ ${z.yz}`;
}
