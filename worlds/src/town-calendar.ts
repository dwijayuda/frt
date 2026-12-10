export type CivilDate = Readonly<{year: number; month: number; day: number}>;
export const CALENDAR_VERSION = 'town-gregorian-2028-v1';
export const SLOTS_PER_DAY = 4;
export const CALENDAR_START: CivilDate = Object.freeze({year: 2028, month: 2, day: 28});
const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const dayLength = 86_400_000;

export function leapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12) throw Error('Invalid calendar month');
  return month === 2 ? (leapYear(year) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function serial(date: CivilDate): number {
  if (!Number.isInteger(date.day) || date.day < 1 || date.day > daysInMonth(date.year, date.month)) throw Error('Invalid calendar date');
  const utc = new Date(0);
  utc.setUTCFullYear(date.year, date.month - 1, date.day);
  return utc.valueOf() / dayLength;
}

const epoch = serial(CALENDAR_START);

export function calendarAt(tick: number) {
  if (!Number.isSafeInteger(tick) || tick < 0) throw Error('Invalid calendar slot');
  const elapsed = Math.max(0, tick - 1);
  const dayIndex = Math.floor(elapsed / SLOTS_PER_DAY);
  const utc = new Date((epoch + dayIndex) * dayLength);
  if (!Number.isFinite(utc.valueOf()) || utc.getUTCFullYear() > 9999) throw Error('Calendar date out of range');
  return {
    date: {year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate()},
    dayIndex, slot: elapsed % SLOTS_PER_DAY, weekday: utc.getUTCDay(), weekdayName: weekday[utc.getUTCDay()],
  };
}

export function calendarTick(date: CivilDate, slot = 0): number {
  const day = serial(date) - epoch;
  if (day < 0 || !Number.isInteger(slot) || slot < 0 || slot >= SLOTS_PER_DAY) throw Error('Invalid calendar slot');
  return SLOTS_PER_DAY * day + slot + 1;
}

export function dateKey(date: CivilDate): string {
  return [String(date.year).padStart(4, '0'), String(date.month).padStart(2, '0'), String(date.day).padStart(2, '0')].join('-');
}

export function parseDateKey(value: string): CivilDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Enter a calendar date');
  const [year,month,day] = value.split('-').map(Number);
  const date = {year,month,day};
  serial(date);
  return date;
}

export function ageOn(birth: CivilDate, date: CivilDate): number {
  if (serial(date) < serial(birth)) throw Error('Date precedes birth');
  const birthday = Math.min(birth.day, daysInMonth(date.year, birth.month));
  const hadBirthday = date.month > birth.month || (date.month === birth.month && date.day >= birthday);
  return date.year - birth.year - (hadBirthday ? 0 : 1);
}

export const CALENDAR_LIMIT = calendarTick({year: 2033, month: 2, day: 28}, 3);

export const GENERATIONS_LIMIT = calendarTick({year: 2058, month: 2, day: 28}, 3);
