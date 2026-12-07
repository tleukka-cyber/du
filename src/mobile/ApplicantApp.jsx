import { useMemo, useState } from "react";
import { Button, SegmentedControl, Switch, Text, UnstyledButton } from "@mantine/core";
import {
  Bell, Briefcase, CalendarClock, CalendarDays, ChevronLeft, ChevronRight, Clock, Folder, GraduationCap,
  HeartHandshake, Home, ListOrdered, Megaphone, Menu as MenuIcon, MapPin, Search, User, X,
} from "lucide-react";
import Mascot from "./Mascot";
import {
  CATEGORIES, SCENARIOS, SPECIALISTS, bookingDays, dateKey, dayMonth, dayMonthFull, initials, parseKey, seedFor,
  shortDate, shortName, slotsFor, weekday,
} from "./data";

const ICONS = { briefcase: Briefcase, heart: HeartHandshake, cap: GraduationCap };
const STATUS = {
  planned: { label: "Запланирована", color: "green" },
  noshow: { label: "Неявка", color: "orange" },
  cancelled: { label: "Отменена", color: "red" },
};
const SERVICES = [
  { id: "dorm", title: "Общежитие", Icon: Home },
  { id: "docs", title: "Документы для ознакомления", Icon: Folder },
  { id: "calendar", title: "Академический календарь", Icon: CalendarDays },
  { id: "schedule", title: "Расписание занятий", Icon: ListOrdered },
  { id: "appointments", title: "Запись на приём", Icon: CalendarClock },
];
const STORIES = ["story1.png", "story2.png", "story3.png", "story4.png"]; // экспорт из Figma, подписи уже на картинках
const catOf = sp => CATEGORIES.find(c => c.id === sp.cat);
const byTime = (a, b) => (a.date + a.start).localeCompare(b.date + b.start);
const asset = f => `/assets/mobile/${f}`;

// Прототип мобильного приложения (сторона заявителя): Главная / Меню → Запись на приём → выбор → подтверждение → успех.
export default function ApplicantApp() {
  const [scenario, setScenario] = useState("normal");
  return (
    <div className="du-m-stage">
      <div className="du-m-controls">
        <Text size="xs" c="dimmed" fw={600}>Демо-данные</Text>
        <SegmentedControl size="xs" orientation="vertical" value={scenario} onChange={setScenario}
          data={SCENARIOS.map(s => ({ value: s.id, label: s.label }))} />
      </div>
      <Phone key={scenario} scenario={scenario} />
    </div>
  );
}

function Phone({ scenario }) {
  const [bookings, setBookings] = useState(() => seedFor(scenario));
  const [tab, setTab] = useState("home"); // home | menu
  const [screen, setScreen] = useState(null); // null | appointments | history
  const [back, setBack] = useState(null); // куда вернуться из history
  const [open, setOpen] = useState(null); // запись в нижней шторке
  const [cat, setCat] = useState(null); // категория в модалке записи
  const noSlots = scenario === "noSlots";

  const planned = bookings.filter(b => b.status === "planned").sort(byTime);
  const past = bookings.filter(b => b.status !== "planned").sort((a, b) => byTime(b, a));
  const go = (s, from) => { setBack(from); setScreen(s); };

  let content;
  if (screen === "history") {
    content = (
      <>
        <NavHeader title="Мои записи" onBack={() => setScreen(back)} />
        <main className="du-m-body">
          {!planned.length && !past.length ? (
            <EmptyState title="Записей пока нет" text="Здесь будут ваши запланированные и прошедшие записи на приём"
              action={<Button onClick={() => setScreen("appointments")}>Записаться на приём</Button>} />
          ) : (
            <>
              <section>
                <Text fw={700} fz={20} lh="24px" mb={16}>Запланированные</Text>
                {planned.length ? (
                  <div className="du-m-list">{planned.map(b => <BookingCard key={b.id} b={b} onOpen={setOpen} />)}</div>
                ) : <EmptyCard text="Нет запланированных записей" />}
              </section>
              <section>
                <Text fw={700} fz={20} lh="24px" mb={16}>Неактуальные</Text>
                {past.length ? (
                  <div className="du-m-list">{past.map(b => <BookingCard key={b.id} b={b} onOpen={setOpen} />)}</div>
                ) : <EmptyCard text="Здесь появятся прошедшие и отменённые записи" />}
              </section>
            </>
          )}
        </main>
      </>
    );
  } else if (screen === "appointments") {
    content = (
      <>
        <NavHeader title="Записи" onBack={() => setScreen(null)} />
        <main className="du-m-body">
          <section>
            <div className="du-m-sechead">
              <Text fw={700} fz={20} lh="24px">Мои записи</Text>
              <UnstyledButton className="du-m-link" onClick={() => go("history", "appointments")}>Все</UnstyledButton>
            </div>
            {planned.length ? <BookingCard b={planned[0]} onOpen={setOpen} /> : (
              <EmptyCard text="Нет активных записей. Выберите категорию ниже, чтобы записаться" />
            )}
          </section>
          <section>
            <Text fw={700} fz={20} lh="24px">Записаться на приём</Text>
            <Text size="sm" c="dimmed" mt={4}>Выберите категорию</Text>
            <div className="du-m-list" style={{ marginTop: 16 }}>
              {CATEGORIES.map(c => {
                const Icon = ICONS[c.icon];
                const n = SPECIALISTS.filter(s => s.cat === c.id).length;
                return (
                  <UnstyledButton key={c.id} className="du-m-card du-m-cat" onClick={() => setCat(c)}>
                    <span className="du-m-icon"><Icon size={22} /></span>
                    <div className="du-m-grow">
                      <Text size="sm" fw={500}>{c.title}</Text>
                      <Text size="xs" c="dimmed">{n} {plural(n, "специалист", "специалиста", "специалистов")}</Text>
                    </div>
                    <ChevronRight size={20} color="var(--mantine-color-brand-6)" />
                  </UnstyledButton>
                );
              })}
            </div>
          </section>
        </main>
      </>
    );
  } else if (tab === "menu") {
    content = (
      <>
        <AppHeader title="Меню сервисов" />
        <main className="du-m-body du-m-white">
          <div className="du-m-search"><Search size={18} /><span>Поиск по сервисам</span></div>
          <div className="du-m-services">
            {SERVICES.map(({ id, title, Icon }) => (
              <UnstyledButton key={id} className="du-m-service" onClick={() => id === "appointments" && setScreen("appointments")}>
                <span className="du-m-icon du-m-icon-sm"><Icon size={20} /></span>
                <Text size="sm" fw={600}>{title}</Text>
              </UnstyledButton>
            ))}
          </div>
        </main>
        <TabBar tab={tab} onTab={setTab} />
      </>
    );
  } else {
    content = (
      <>
        <AppHeader title="Появились вопросы?" />
        <main className="du-m-body du-m-home-body">
          <div className="du-m-stories">
            {STORIES.map(img => <div key={img} className="du-m-story" style={{ backgroundImage: `url(${asset(img)})` }} />)}
          </div>
          <section className="du-m-widget">
            <div className="du-m-sechead" style={{ marginBottom: 12 }}>
              <Text fw={700} size="md">Ближайшая запись</Text>
              <UnstyledButton className="du-m-link" onClick={() => go("history", null)}>Все</UnstyledButton>
            </div>
            {planned.length ? <BookingCard b={planned[0]} onOpen={setOpen} /> : (
              <>
                <Text size="sm" c="dimmed" mb={12}>У вас нет запланированных записей на приём</Text>
                <Button fullWidth size="md" onClick={() => setScreen("appointments")}>Записаться на приём</Button>
              </>
            )}
          </section>
          <section className="du-m-card du-m-news">
            <div className="du-m-tabs"><span><ListOrdered size={16} /> Расписание</span><span data-active><Megaphone size={16} /> Объявления</span></div>
            <div className="du-m-sechead" style={{ margin: 0 }}>
              <div>
                <Text fw={600} size="md">Объявления</Text>
                <Text size="xs" c="dimmed">События и обновления</Text>
              </div>
              <span className="du-m-arrow"><ChevronRight size={20} /></span>
            </div>
          </section>
          <section className="du-m-card du-m-news">
            <Text size="sm" c="dimmed">16 сентября 2025</Text>
            <Text fw={600} size="md">Изменения в расписании студентов магистратуры</Text>
            <Text size="sm" lineClamp={2}>Студентам необходимо перепроверить все свои дисциплины на наличие в них проблем или несостыковок.</Text>
          </section>
        </main>
        <TabBar tab={tab} onTab={setTab} />
      </>
    );
  }

  return (
    <div className="du-m-phone">
      <StatusBar />
      {content}
      <HomeIndicator />
      {open && (
        <BookingSheet
          booking={open}
          onClose={() => setOpen(null)}
          onCancel={() => {
            setBookings(bs => bs.map(b => (b.id === open.id ? { ...b, status: "cancelled" } : b)));
            setOpen(null);
          }}
        />
      )}
      {cat && (
        <BookFlow
          cat={cat}
          noSlots={noSlots}
          taken={new Set(planned.map(b => b.id))}
          onClose={() => setCat(null)}
          onBooked={b => setBookings(bs => [...bs.filter(x => x.id !== b.id), b])}
        />
      )}
    </div>
  );
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

function AppHeader({ title }) {
  return (
    <header className="du-m-header du-m-appheader">
      <img src={asset("fox.png")} alt="" width={44} height={44} />
      <Text fw={600} size="md" className="du-m-grow">{title}</Text>
      <Bell size={22} color="var(--mantine-color-gray-6)" />
    </header>
  );
}

function NavHeader({ title, onBack }) {
  return (
    <header className="du-m-header">
      <UnstyledButton aria-label="Назад" className="du-m-iconbtn" onClick={onBack}><ChevronLeft size={24} /></UnstyledButton>
      <Text fw={600} size="md">{title}</Text>
      <span className="du-m-iconbtn"><X size={24} /></span>
    </header>
  );
}

function TabBar({ tab, onTab }) {
  const items = [["home", "Главная", Home], ["menu", "Меню", MenuIcon], ["profile", "Профиль", User]];
  return (
    <nav className="du-m-tabbar">
      {items.map(([id, label, Icon]) => (
        <UnstyledButton key={id} className="du-m-tabbtn" data-active={tab === id || undefined} onClick={() => id !== "profile" && onTab(id)}>
          <Icon size={22} />
          <span>{label}</span>
        </UnstyledButton>
      ))}
    </nav>
  );
}

function BookingCard({ b, onOpen }) {
  const st = STATUS[b.status];
  const inactive = b.status !== "planned";
  return (
    <UnstyledButton className="du-m-card du-m-booking" onClick={() => onOpen(b)}>
      <div className="du-m-grow">
        <Text fw={600} size="sm">{catOf(b.specialist).title}</Text>
        <Text size="xs" c="dimmed" truncate>{shortName(b.specialist.name)}</Text>
        {inactive && <span className="du-m-badge" data-color={st.color} style={{ marginTop: 8 }}>{st.label}</span>}
      </div>
      <div className="du-m-when">
        <Text fw={600} size="sm" c={inactive ? "dimmed" : undefined}>{shortDate(parseKey(b.date))}</Text>
        <Text size="xs" c="dimmed">{b.start}–{b.end}</Text>
      </div>
      <ChevronRight size={20} color="var(--mantine-color-brand-6)" />
    </UnstyledButton>
  );
}

function EmptyCard({ text }) {
  return (
    <div className="du-m-card du-m-empty">
      <CalendarDays size={24} color="var(--mantine-color-gray-5)" />
      <Text size="sm" c="dimmed" ta="center">{text}</Text>
    </div>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <div className="du-m-emptystate">
      <img src={asset("fox-reading.png")} alt="" width={120} height={142} />
      <Text fw={700} size="lg" ta="center">{title}</Text>
      <Text size="sm" c="dimmed" ta="center">{text}</Text>
      {action}
    </div>
  );
}

function StatusBar() {
  return (
    <div className="du-m-status">
      <span>9:41</span>
      <span className="du-m-notch" />
      <span className="du-m-status-r">●●● ▲ ▬</span>
    </div>
  );
}
const HomeIndicator = () => <div className="du-m-home" />;

function Sheet({ tall, onClose, children }) {
  return (
    <div className="du-m-overlay" onClick={onClose}>
      <div className="du-m-sheet" data-tall={tall || undefined} onClick={e => e.stopPropagation()}>
        <div className="du-m-handle" />
        {children}
      </div>
    </div>
  );
}

function SheetHead({ title, onBack, onClose }) {
  return (
    <div className="du-m-sheethead">
      {onBack && (
        <UnstyledButton aria-label="Назад" onClick={onBack} className="du-m-iconbtn"><ChevronLeft size={22} /></UnstyledButton>
      )}
      <Text fw={600} size="lg" className="du-m-grow" ta={onBack ? "center" : "left"}>{title}</Text>
      <UnstyledButton aria-label="Закрыть" onClick={onClose} className="du-m-iconbtn"><X size={22} color="var(--mantine-color-gray-6)" /></UnstyledButton>
    </div>
  );
}

function InfoRows({ rows }) {
  return (
    <div className="du-m-info">
      {rows.map(([Icon, label, value]) => (
        <div key={label} className="du-m-inforow">
          <Icon size={18} color="var(--mantine-color-gray-6)" />
          <Text size="sm" c="dimmed" className="du-m-infolabel">{label}</Text>
          <Text size="sm" fw={600} ta="right" className="du-m-grow">{value}</Text>
        </div>
      ))}
    </div>
  );
}

const bookingRows = b => {
  const d = parseKey(b.date);
  return [
    [User, "Специалист", shortName(b.specialist.name)],
    [MapPin, "Кабинет", b.specialist.room],
    [CalendarDays, "Дата", `${weekday(d)}, ${dayMonthFull(d)}`],
    [Clock, "Время", `${b.start}–${b.end}`],
  ];
};

function BookingSheet({ booking, onClose, onCancel }) {
  const [confirm, setConfirm] = useState(false);
  const st = STATUS[booking.status];
  const planned = booking.status === "planned";
  return (
    <Sheet onClose={onClose}>
      <SheetHead title={catOf(booking.specialist).title} onClose={onClose} />
      <div className="du-m-sheetbody">
        <span className="du-m-badge" data-color={st.color}>{st.label}</span>
        <InfoRows rows={bookingRows(booking)} />
        {confirm && (
          <Text size="sm" c="dimmed">Отменить запись? Время освободится, и его смогут занять другие.</Text>
        )}
      </div>
      {planned && (
        <div className="du-m-actions">
          {confirm ? (
            <>
              <Button size="lg" variant="light" fullWidth onClick={() => setConfirm(false)}>Нет</Button>
              <Button size="lg" color="red" fullWidth onClick={onCancel}>Да, отменить</Button>
            </>
          ) : (
            <Button size="lg" variant="light" color="red" fullWidth onClick={() => setConfirm(true)}>Отменить запись</Button>
          )}
        </div>
      )}
    </Sheet>
  );
}

function BookFlow({ cat, noSlots, taken, onClose, onBooked }) {
  const days = useMemo(() => bookingDays(), []);
  const people = SPECIALISTS.filter(s => s.cat === cat.id);
  const hasSlots = p => days.some(d => slotsFor(p, d, taken, noSlots).length);
  const firstDay = p => days.find(d => slotsFor(p, d, taken, noSlots).length) ?? days[0];
  const [sp, setSp] = useState(() => people.find(hasSlots) ?? people[0]);
  const [day, setDay] = useState(() => firstDay(sp));
  const [slot, setSlot] = useState(null);
  const [done, setDone] = useState(null);
  const slots = slotsFor(sp, day, taken, noSlots);
  const spFree = hasSlots(sp);

  if (done) {
    return (
      <Sheet tall onClose={onClose}>
        <UnstyledButton aria-label="Закрыть" onClick={onClose} className="du-m-iconbtn du-m-close"><X size={22} color="var(--mantine-color-gray-6)" /></UnstyledButton>
        <div className="du-m-sheetbody du-m-success">
          <Mascot />
          <Text fw={700} fz={20} lh="24px" ta="center">Вы успешно записаны на приём!</Text>
          <InfoRows rows={bookingRows(done)} />
          <div className="du-m-switchrow">
            <div className="du-m-grow">
              <Text size="sm" fw={500}>Уведомить до встречи</Text>
              <Text size="xs" c="dimmed">Напомним за 1 час до приёма</Text>
            </div>
            <Switch size="md" checked={done.notify} onChange={e => {
              const nb = { ...done, notify: e.currentTarget.checked };
              setDone(nb); onBooked(nb);
            }} />
          </div>
        </div>
        <div className="du-m-actions">
          <Button size="lg" fullWidth onClick={onClose}>Готово</Button>
        </div>
      </Sheet>
    );
  }

  if (slot) {
    return (
      <Sheet tall onClose={onClose}>
        <SheetHead title="Подтверждение" onBack={() => setSlot(null)} onClose={onClose} />
        <div className="du-m-sheetbody du-m-center">
          <InfoRows rows={[[HeartHandshake, "Категория", cat.title], ...bookingRows(slot)]} />
          <Text size="sm" c="dimmed" ta="center">Проверьте данные записи</Text>
        </div>
        <div className="du-m-actions">
          <Button size="lg" variant="light" fullWidth onClick={() => setSlot(null)}>Назад</Button>
          <Button size="lg" fullWidth onClick={() => {
            const b = { ...slot, status: "planned", notify: true };
            onBooked(b); setDone(b);
          }}>Подтвердить</Button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet tall onClose={onClose}>
      <SheetHead title={cat.title} onClose={onClose} />
      <Text size="sm" fw={600} px={16} mt={4}>Специалист</Text>
      <div className="du-m-hscroll">
        {people.map(p => (
          <UnstyledButton key={p.id} className="du-m-person" data-active={p.id === sp.id || undefined}
            onClick={e => { setSp(p); setDay(firstDay(p)); e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" }); }}>
            <span className="du-m-avatar">{initials(p.name)}</span>
            <Text size="sm" fw={500} lh="20px">{shortName(p.name)}</Text>
          </UnstyledButton>
        ))}
      </div>
      {spFree && (
        <>
          <div className="du-m-labelrow">
            <Text size="sm" fw={600}>Дата</Text>
            <Text size="xs" c="dimmed">Запись открыта на 14 дней вперёд</Text>
          </div>
          {/* только дни со свободными окнами */}
          <div className="du-m-hscroll">
            {days.filter(d => slotsFor(sp, d, taken, noSlots).length).map(d => (
              <UnstyledButton key={dateKey(d)} className="du-m-day" data-active={dateKey(d) === dateKey(day) || undefined}
                onClick={() => setDay(d)}>
                <span className="du-m-day-wd">{weekday(d)}</span>
                <span className="du-m-day-d">{dayMonth(d)}</span>
              </UnstyledButton>
            ))}
          </div>
        </>
      )}
      <div className="du-m-slots">
        {spFree ? (
          <>
            <Text size="sm" fw={600}>Время · {slots.length} {plural(slots.length, "свободное окно", "свободных окна", "свободных окон")}</Text>
            {slots.map(s => (
              <UnstyledButton key={s.id} className="du-m-slot" onClick={() => setSlot(s)}>
                <Clock size={18} color="var(--mantine-color-gray-6)" />
                <Text fw={600} size="sm" className="du-m-grow">{s.start}–{s.end}</Text>
                <ChevronRight size={18} color="var(--mantine-color-brand-6)" />
              </UnstyledButton>
            ))}
          </>
        ) : (
          <EmptyState
            title="Нет свободного времени"
            text={noSlots || !people.some(hasSlots)
              ? "Все окна на ближайшие 14 дней заняты. Загляните позже — расписание обновляется ежедневно"
              : "У этого специалиста все окна на ближайшие 14 дней заняты. Выберите другого специалиста"}
          />
        )}
      </div>
    </Sheet>
  );
}
