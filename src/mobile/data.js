// Демо-данные мобильного прототипа «Запись на приём» (сторона заявителя). Бэкенда нет.

export const BOOKING_DAYS = 14;

export const CATEGORIES = [
  { id: "manager", title: "Менеджер департамента", icon: "briefcase" },
  { id: "psych", title: "Психолог", icon: "heart" },
  { id: "advisor", title: "Эдвайзер", icon: "cap" },
];

export const SPECIALISTS = [
  { id: "m1", cat: "manager", name: "Сериков Ерлан Маратович", room: "C1.3.210" },
  { id: "m2", cat: "manager", name: "Ахметова Дана Серікқызы", room: "C1.3.212" },
  { id: "m3", cat: "manager", name: "Ким Владислав Олегович", room: "C1.3.215", busy: true },
  { id: "p1", cat: "psych", name: "Манап Айдос Темирланулы", room: "C1.2.330" },
  { id: "p2", cat: "psych", name: "Аубакиров Исхан Бауыржанович", room: "C1.2.331" },
  { id: "p3", cat: "psych", name: "Нурланова Аружан Ериковна", room: "C1.2.332" },
  { id: "p4", cat: "psych", name: "Иванова Мария Сергеевна", room: "C1.2.334" },
  { id: "a1", cat: "advisor", name: "Мухамедрахимов Диас Диасулы", room: "C1.1.120" },
  { id: "a2", cat: "advisor", name: "Жумабекова Алия Нуржановна", room: "C1.1.122" },
  { id: "a3", cat: "advisor", name: "Оспанов Тимур Ерланович", room: "C1.1.124" },
];

const HOURS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const pad = n => String(n).padStart(2, "0");
export const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addMin = (t, m) => {
  const [h, mm] = t.split(":").map(Number);
  const x = h * 60 + mm + m;
  return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`;
};

const WD = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MON = ["янв.", "февр.", "мар.", "апр.", "мая", "июня", "июля", "авг.", "сент.", "окт.", "нояб.", "дек."];
const MON_FULL = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
export const weekday = d => WD[d.getDay()];
export const dayMonth = d => `${d.getDate()} ${MON[d.getMonth()]}`;
export const dayMonthFull = d => `${d.getDate()} ${MON_FULL[d.getMonth()]}`;
export const shortDate = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
export const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };

// Дни окна записи: с завтрашнего дня на BOOKING_DAYS вперёд.
export function bookingDays(today = new Date()) {
  const out = [];
  for (let i = 1; i <= BOOKING_DAYS; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    out.push(d);
  }
  return out;
}

// Свободные слоты специалиста на день: детерминированно из id специалиста и даты, выходные пустые.
// busy — у специалиста нет свободного времени в окне записи (пустое состояние).
export function slotsFor(sp, day, taken, noSlots = false) {
  if (noSlots || sp.busy || day.getDay() === 0 || day.getDay() === 6) return [];
  const key = dateKey(day);
  const out = [];
  for (const t of HOURS) {
    if (hash(sp.id + key + t) % 3 !== 0) continue;
    const id = `${sp.id}|${key}|${t}`;
    if (taken.has(id)) continue;
    out.push({ id, specialist: sp, date: key, start: t, end: addMin(t, 30) });
  }
  return out;
}

// Инициалы для аватара и короткое ФИО: «Аубакиров И.Б.».
export const initials = name => name.split(" ").slice(0, 2).map(w => w[0]).join("");
export const shortName = name => { const [f, ...r] = name.split(" "); return `${f} ${r.map(w => w[0] + ".").join("")}`; };

// status: planned — запланирована, cancelled — отменена, noshow — неявка.
// Сценарии демо-данных: обычный, нет активных записей, записей нет совсем, нет свободного времени.
export const SCENARIOS = [
  { id: "normal", label: "С данными" },
  { id: "noActive", label: "Нет активных записей" },
  { id: "none", label: "Записей нет совсем" },
  { id: "noSlots", label: "Нет свободного времени" },
];

export function seedFor(scenario) {
  const all = seedBookings();
  if (scenario === "noActive") return all.filter(b => b.status !== "planned");
  if (scenario === "none") return [];
  return all;
}

export function seedBookings(today = new Date()) {
  const days = bookingDays(today).filter(d => d.getDay() !== 0 && d.getDay() !== 6);
  const ago = n => dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
  const sp = id => SPECIALISTS.find(s => s.id === id);
  const b = (id, date, start, end, status, notify = false) => ({ id: `${id}|${date}|${start}`, specialist: sp(id), date, start, end, status, notify });
  return [
    b("p1", dateKey(days[1]), "15:00", "15:30", "planned", true),
    b("a2", dateKey(days[3]), "10:30", "11:00", "planned"),
    b("m1", ago(6), "11:00", "11:30", "noshow"),
    b("p3", ago(13), "14:00", "14:30", "cancelled"),
    b("a1", ago(20), "09:30", "10:00", "cancelled"),
  ];
}
