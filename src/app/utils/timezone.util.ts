function offsetAt(utc: number, timeZone: string): string {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(utc)
    .find(p => p.type === 'timeZoneName')!.value;
  return name.replace('GMT', '') || 'Z';
}

function startOfDay(day: string, timeZone: string): number {
  const guess = Date.parse(`${day}T00:00:00Z`);
  const first = Date.parse(`${day}T00:00:00${offsetAt(guess, timeZone)}`);
  // checked twice so that daylight saving changes are handled
  return Date.parse(`${day}T00:00:00${offsetAt(first, timeZone)}`);
}

/** Start and end of the calendar day in the given timezone. */
export function siteDayRange(timeZone: string, at = Date.now()) {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone }).format(at); // YYYY-MM-DD
  const next = new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  return { from: startOfDay(day, timeZone), to: startOfDay(next, timeZone) - 1 };
}

/** The last N minutes. The same in every timezone. */
export function lastMinutesRange(minutes: number, now = Date.now()) {
  return { from: now - minutes * 60_000, to: now };
}

export function formatInZone(utc: number, timeZone: string | undefined, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { hourCycle: 'h23', ...options, timeZone }).format(utc);
}

/** e.g. "14:00" */
export const timeLabel = (utc: number, timeZone?: string) =>
  formatInZone(utc, timeZone, { hour: '2-digit', minute: '2-digit' });

/** e.g. "17 Dec, 14:00:05" */
export const dateTimeLabel = (utc: number, timeZone?: string) =>
  formatInZone(utc, timeZone, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** e.g. "02:05 PM", or "--" when there is no time yet. */
export const time12Label = (utc: number | null | undefined, timeZone?: string) =>
  utc == null ? '--' : formatInZone(utc, timeZone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h12' }).toUpperCase();