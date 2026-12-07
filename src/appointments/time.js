// Dates are local ISO strings ("2026-10-16"), times are "HH:MM".

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const pad = (n) => String(n).padStart(2, '0');
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (iso, n) => {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
};
/** Monday of the week containing `iso`. */
export const weekStart = (iso) => addDays(iso, -((parseDate(iso).getDay() + 6) % 7));
/** 'mon'…'sun' for a date. */
export const dayKey = (iso) => DAYS[(parseDate(iso).getDay() + 6) % 7];
export const fmtDate = (iso) => iso.split('-').reverse().join('.');
export const today = () => isoDate(new Date());

/** Absolute minutes, for comparing date+time ranges. */
export const stamp = (date, time) => Math.round(parseDate(date).getTime() / 60000) + toMin(time);
export const overlaps = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;
