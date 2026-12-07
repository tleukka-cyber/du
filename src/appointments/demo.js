import { addDays, dayKey, stamp, overlaps, toMin, fromMin, today } from './time';

/** Booking is open at most this many days ahead (today included). */
export const BOOKING_DAYS = 14;
export const bookingLastDay = () => addDays(today(), BOOKING_DAYS - 1);

// Demo directory of university employees; no backend. The first five rows are the ones from the Figma mock.
const DESIGN = [
  ['Мухамедрахимов Диас Диасулы', 'dias.mukhamedrakhimov@astanait.edu.kz', 'ДИТ', 'Психолог'],
  ['Манап Айдос Темирланулы', 'aidos.manap@astanait.edu.kz', 'ДМиСО', 'Психолог'],
  ['Аубакиров Исхан Бауыржанович', 'iskhan.aubakirov@astanait.edu.kz', 'Школа креативной индустрии', 'Психолог'],
  ['Абраменков Сергей Сергеевич', 'sergey.abramenkov@astanait.edu.kz', 'Школа цифрового государственного управления', 'Психолог'],
  ['Шарипова Амира Ердаулетовна', 'amira.sharipova@astanait.edu.kz', 'ЮД', 'Психолог'],
];

const SURNAMES = [['Ахметов', 'akhmetov'], ['Бекова', 'bekova'], ['Жумабаев', 'zhumabayev'], ['Касымова', 'kassymova'], ['Нурланов', 'nurlanov'], ['Оспанова', 'ospanova'], ['Сейткали', 'seitkali'], ['Тулегенова', 'tulegenova'], ['Утепов', 'utepov'], ['Есенова', 'yessenova'], ['Иванов', 'ivanov'], ['Ким', 'kim']];
const NAMES = [['Арман', 'arman'], ['Дана', 'dana'], ['Ерлан', 'yerlan'], ['Айгерим', 'aigerim'], ['Тимур', 'timur'], ['Мадина', 'madina'], ['Нурсултан', 'nursultan'], ['Жанна', 'zhanna'], ['Руслан', 'ruslan'], ['Асель', 'assel']];
const DEPARTMENTS = ['ДИТ', 'ДМиСО', 'ЮД', 'Школа креативной индустрии', 'Школа цифрового государственного управления', 'Школа вычислительных наук', 'Офис-регистратор'];
export const POSITIONS = ['Психолог', 'Эдвайзер', 'Декан', 'Специалист офис-регистратора', 'Карьерный консультант'];

const generated = Array.from({ length: 44 }, (_, i) => {
  const [surname, surnameEn] = SURNAMES[i % SURNAMES.length];
  const [name, nameEn] = NAMES[(i * 7) % NAMES.length];
  return [`${surname} ${name}`, `${nameEn}.${surnameEn}${i > 11 ? i : ''}@astanait.edu.kz`, DEPARTMENTS[(i * 3) % DEPARTMENTS.length], POSITIONS[i % POSITIONS.length]];
});

export const EMPLOYEES = [...DESIGN, ...generated].map(([name, email, department, position], i) => ({ id: `e${i + 1}`, name, email, department, position }));

// The last 12 employees are not hosts yet, so «Добавить» has someone to offer.
export const INITIAL_HOSTS = EMPLOYEES.slice(0, -12).map((e) => e.id);

// Applicants (Figma «История»): name + position.
const VISITORS = [
  ['Иванов Петр Сергеевич', 'Студент'], ['Смирнова Анна Викторовна', 'Декан'], ['Кузнецов Дмитрий Александрович', 'Студент'],
  ['Петрова Елена Михайловна', 'Дизайнер'], ['Волкова Ольга Петровна', 'Мобилограф'], ['Сериков Ерлан Маратович', 'Студент'],
  ['Ахметова Дана Нурлановна', 'Эдвайзер'], ['Ли Виктор Алексеевич', 'Студент'], ['Омарова Алия Ерболовна', 'Магистрант'],
];

const DEFAULT_HOURS = { mon: [['08:00', '12:00'], ['15:00', '18:00']], tue: [['08:00', '12:00'], ['15:00', '18:00']], wed: [['08:00', '12:00'], ['15:00', '18:00']], thu: [['08:00', '12:00'], ['15:00', '18:00']], fri: [['08:00', '12:00'], ['15:00', '18:00']] };

const DESIGN_OFF = [
  { startDate: '2026-10-22', startTime: '10:00', endDate: '2026-10-22', endTime: '18:00', reason: 'Командировка' },
  { startDate: '2026-10-07', startTime: '10:00', endDate: '2026-10-09', endTime: '18:00', reason: 'Срочно нужно было уехать, прошу убрать записи в это время' },
  { startDate: '2026-09-29', startTime: '10:00', endDate: '2026-09-29', endTime: '18:00', reason: 'Деловая встреча с представителями Nazarbayev University' },
];

function rng(seed) {
  let a = seed * 2654435761 + 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Topics of appointments (Figma table component 81:16011 «Тема обращения»).
const TOPICS = ['Консультация', 'Вопросы адаптации', 'Учебные вопросы', 'Личная консультация'];

/** Deterministic demo data for a host: settings, weekly hours, unavailability and appointments. */
export function seedHost(id) {
  const index = Number(id.slice(1)) - 1;
  const rand = rng(index + 1);
  const settings = {
    format: 'offline',
    room: `C1.${2 + (index % 3)}.${200 + index * 7}`,
    minDuration: '30',
    maxDuration: '60',
    audience: ['student', 'employee'],
    degree: 'all',
    position: 'all',
  };
  const hours = Object.fromEntries(Object.entries(DEFAULT_HOURS).map(([day, periods]) => [day, periods.map(([start, end]) => ({ start, end }))]));
  const off = (index === 0 ? DESIGN_OFF : DESIGN_OFF.filter((_, i) => (i + index) % 2 === 0)).map((o, i) => ({ id: `${id}-off${i}`, ...o }));

  const hasUpcoming = index % 3 !== 2;
  const appointments = [];
  // past five weeks + the open booking window; seeded from today so the demo stays current
  const now = today();
  for (let date = addDays(now, -35), last = bookingLastDay(); date <= last; date = addDays(date, 1)) {
    const periods = hours[dayKey(date)];
    if (!periods) continue;
    const upcoming = date >= now;
    if (upcoming && !hasUpcoming) continue;
    const count = rand() < 0.8 ? 1 + Math.floor(rand() * 4) : 0;
    const taken = [];
    for (let k = 0; k < count; k++) {
      const period = periods[Math.floor(rand() * periods.length)];
      // half-hour starts too: a 60-min booking at 10:30 spans two hour rows (10:30–11:30)
      const startMin = toMin(period.start) + 30 * Math.floor(rand() * ((toMin(period.end) - toMin(period.start)) / 30));
      const length = rand() < 0.5 ? 30 : 60;
      const start = fromMin(startMin);
      const end = fromMin(Math.min(startMin + length, toMin(period.end)));
      const a = stamp(date, start);
      const b = stamp(date, end);
      if (taken.some(([x, y]) => overlaps(a, b, x, y))) continue;
      if (off.some((o) => overlaps(a, b, stamp(o.startDate, o.startTime), stamp(o.endDate, o.endTime)))) continue;
      taken.push([a, b]);
      const [visitor, position] = VISITORS[Math.floor(rand() * VISITORS.length)];
      const r = rand();
      const status = upcoming ? (r < 0.15 ? 'cancelled' : r < 0.55 ? 'pending' : 'confirmed') : r < 0.2 ? 'cancelled' : 'done';
      const topic = TOPICS[Math.floor(rand() * TOPICS.length)];
      appointments.push({ id: `${id}-a${appointments.length}`, visitor, position, topic, date, start, end, status });
    }
  }
  return { settings, hours, off, appointments };
}
