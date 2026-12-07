import { useEffect, useState } from "react";
import { ActionIcon, Box, Button, Group, Progress, SegmentedControl, Stack, Text, UnstyledButton } from "@mantine/core";
import { CalendarDays, ChevronLeft, ChevronRight, Clock2, Info, MousePointerClick, NotebookPen, UserRound } from "lucide-react";
import { useI18n } from "../../i18n";
import { BOOKING_DAYS, bookingLastDay } from "../../appointments/demo";
import { addDays, dayKey, fmtDate, fromMin, isoDate, parseDate, stamp, toMin, today, weekStart } from "../../appointments/time";
import { WORKDAYS } from "./HostHoursTab";
import { SectionTitle, StatusBadge, persist } from "./ui";

const PX = 1.6; // px per minute: Figma «Cell» 60 min = 96px
const GUTTER = 56;
const LOCALES = { ru: "ru-RU", kz: "kk-KZ", en: "en-GB" };
const LEGEND = [
  ["pending", "apStatusPending"],
  ["confirmed", "apStatusConfirmed"],
  ["done", "apLegendDone"],
  ["cancelled", "apLegendCancelled"],
  ["off", "apLegendOff"],
];

/** Visible part [from, to) of an unavailability on `date`, in minutes of the day, or null. */
function clipToDay(date, o) {
  const dayStart = stamp(date, "00:00");
  const from = Math.max(stamp(o.startDate, o.startTime), dayStart) - dayStart;
  const to = Math.min(stamp(o.endDate, o.endTime), dayStart + 24 * 60) - dayStart;
  return to > from ? [from, to] : null;
}

function useNowMinutes() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now.getHours() * 60 + now.getMinutes();
}

const active = (a) => a.status !== "cancelled";

/** Free / total office hours on the given days, counting only the open booking window and slots not yet started. */
function freeHours(host, days, nowMin) {
  const first = today();
  const last = bookingLastDay();
  let free = 0;
  let total = 0;
  for (const date of days) {
    if (date < first || date > last) continue;
    const offs = host.off.map((o) => clipToDay(date, o)).filter(Boolean);
    const appts = host.appointments.filter((a) => a.date === date && active(a));
    for (const p of host.hours[dayKey(date)] ?? []) {
      for (let m = toMin(p.start); m + 30 <= toMin(p.end); m += 30) {
        if (date === first && m < nowMin) continue;
        total += 30;
        const busy = appts.some((a) => toMin(a.start) < m + 30 && m < toMin(a.end)) || offs.some(([s, e]) => s < m + 30 && m < e);
        if (!busy) free += 30;
      }
    }
  }
  return { free: free / 60, total: total / 60 };
}

const hours = (n) => (Number.isInteger(n) ? n : n.toFixed(1));

/** Figma «Progress Item» (94:5356). */
function StatCard({ label, value }) {
  return (
    <Stack className="du-ap-stat" gap={0} justify="space-between" w={272}>
      <Text fz="sm" lh="20px">
        {label}
      </Text>
      <Text fz={32} lh="40px" fw={700}>
        {value}
      </Text>
    </Stack>
  );
}

/** Figma «Grade» (94:5363): free hours with a progress bar. */
function FreeCard({ label, free, total }) {
  return (
    <Stack className="du-ap-stat" gap={8} style={{ flex: 1, minWidth: 220 }}>
      <Text fz="sm" lh="20px">
        {label}
      </Text>
      <Box>
        <Group gap={4} align="baseline">
          <Text fz={20} lh="32px" fw={600}>
            {hours(free)}
          </Text>
          <Text fz="sm" c="dimmed">
            / {hours(total)}
          </Text>
        </Group>
        <Progress value={total ? (free / total) * 100 : 0} color="teal" size={6} radius={8} aria-label={label} />
      </Box>
    </Stack>
  );
}

/** Figma «Container» (92:5133): status colour key. */
function Legend() {
  const { t } = useI18n();
  return (
    <Group gap={16} wrap="wrap">
      <Group gap={4} wrap="nowrap">
        <Info size={16} color="var(--mantine-color-dimmed)" />
        <Text fz={12} lh="16px" c="dimmed">
          {t("apLegend")}
        </Text>
      </Group>
      {LEGEND.map(([status, key]) => (
        <Group key={status} gap={4} wrap="nowrap">
          <Box className="du-ap-swatch" data-status={status} />
          <Text fz={12} lh="16px">
            {t(key)}
          </Text>
        </Group>
      ))}
    </Group>
  );
}

/** Figma «Cell» (81:16713): appointment in the week grid. */
function WeekEvent({ a, top, height, selected, onSelect }) {
  const { t } = useI18n();
  return (
    <UnstyledButton
      className="du-ap-event"
      data-status={a.status}
      data-selected={selected || undefined}
      aria-pressed={selected}
      aria-label={`${a.start}–${a.end} ${a.visitor}, ${t(`apStatus${a.status[0].toUpperCase()}${a.status.slice(1)}`)}`}
      style={{ top, height }}
      onClick={onSelect}
    >
      <Text className="du-ap-event-time" fz="sm" lh="20px" truncate>
        {a.start} – {a.end}
      </Text>
      {height >= 44 && (
        <Text fz="sm" lh="20px" fw={600} truncate>
          {a.visitor}
        </Text>
      )}
    </UnstyledButton>
  );
}

/** Figma «Cell/Week» (81:16188), Disabled: unavailability. */
function OffCell({ reason, style }) {
  const { t } = useI18n();
  return (
    <Box className="du-ap-offcell" style={style} title={reason}>
      <Text fz={12} lh="16px" fw={600} c="var(--mantine-color-placeholder)" truncate>
        {t("apUnavailable")}
      </Text>
      <Group gap={4} wrap="nowrap">
        <Info size={12} style={{ flex: "none" }} />
        <Text fz={12} lh="16px" truncate>
          {reason}
        </Text>
      </Group>
    </Box>
  );
}

function WeekView({ host, days, selectedId, onSelect, nowMin }) {
  const { t } = useI18n();
  const todayIso = today();
  const lastOpen = bookingLastDay();
  const inView = host.appointments.filter((a) => a.date >= days[0] && a.date <= days[days.length - 1]);
  const edges = [
    ...WORKDAYS.flatMap((d) => (host.hours[d] ?? []).flatMap((p) => [toMin(p.start), toMin(p.end)])),
    ...inView.flatMap((a) => [toMin(a.start), toMin(a.end)]),
  ];
  const from = Math.floor(Math.min(8 * 60, ...edges) / 60) * 60;
  const to = Math.ceil(Math.max(18 * 60, ...edges) / 60) * 60;
  const y = (min) => (min - from) * PX;

  return (
    <Box className="du-ap-week" style={{ gridTemplateColumns: `${GUTTER}px repeat(${days.length}, minmax(120px, 1fr))` }}>
      <Box className="du-ap-week-corner" />
      {days.map((date) => (
        <Box key={date} className="du-ap-week-head" data-today={date === todayIso || undefined}>
          <Text fz={12} lh="16px" c="dimmed">
            {t("apDayShort")[dayKey(date)]}
          </Text>
          <Text fz="sm" lh="20px" fw={600}>
            {fmtDate(date).slice(0, 5)}
          </Text>
        </Box>
      ))}

      <Box className="du-ap-week-gutter" style={{ height: y(to) }}>
        {Array.from({ length: (to - from) / 60 + 1 }, (_, i) => from + i * 60).map((m) => (
          <Text key={m} fz={11} c="dimmed" className="du-ap-hour" style={{ top: y(m) }}>
            {fromMin(m)}
          </Text>
        ))}
      </Box>

      {days.map((date) => {
        const notOpen = date > lastOpen;
        return (
          <Box key={date} className="du-ap-week-day du-ap-closed" style={{ height: y(to), "--hour": `${60 * PX}px` }}>
            {(host.hours[dayKey(date)] ?? []).map((p) => (
              <Box
                key={p.start}
                className="du-ap-free"
                data-not-open={notOpen || undefined}
                style={{ top: y(toMin(p.start)), height: (toMin(p.end) - toMin(p.start)) * PX }}
              >
                {notOpen && (
                  <Text fz={12} lh="16px" c="dimmed" p={6}>
                    {t("apNotOpen")}
                  </Text>
                )}
              </Box>
            ))}
            {host.off.map((o) => {
              const r = clipToDay(date, o);
              if (!r) return null;
              const [s, e] = [Math.max(r[0], from), Math.min(r[1], to)];
              return e > s ? <OffCell key={o.id} reason={o.reason} style={{ top: y(s), height: (e - s) * PX }} /> : null;
            })}
            {inView
              .filter((a) => a.date === date)
              .map((a) => (
                <WeekEvent
                  key={a.id}
                  a={a}
                  top={y(toMin(a.start)) + 1}
                  height={(toMin(a.end) - toMin(a.start)) * PX - 2}
                  selected={a.id === selectedId}
                  onSelect={() => onSelect(a.id)}
                />
              ))}
            {date === todayIso && nowMin >= from && nowMin <= to && <Box className="du-ap-now" style={{ top: y(nowMin) }} />}
          </Box>
        );
      })}
    </Box>
  );
}

/** Figma «Cell/Week» (81:16188) for success / warning / error, plus «done» in primary. */
function MonthEvent({ a, selected, onSelect }) {
  const { t } = useI18n();
  const statusKey = `apStatus${a.status[0].toUpperCase()}${a.status.slice(1)}`;
  return (
    <UnstyledButton className="du-ap-mevent" data-status={a.status} data-selected={selected || undefined} aria-pressed={selected} onClick={onSelect}>
      <Text className="du-ap-event-time" fz={12} lh="16px" fw={600} truncate>
        {a.start} · {a.visitor}
      </Text>
      <Group gap={4} wrap="nowrap">
        <NotebookPen size={12} style={{ flex: "none" }} />
        <Text fz={12} lh="16px" truncate>
          {a.topic}
        </Text>
      </Group>
      <Group gap={4} wrap="nowrap">
        <Info size={12} style={{ flex: "none" }} />
        <Text fz={12} lh="16px" truncate>
          {t(statusKey)}
        </Text>
      </Group>
    </UnstyledButton>
  );
}

function MonthView({ host, month, selectedId, onSelect, onOpenWeek }) {
  const { t } = useI18n();
  const todayIso = today();
  const lastOpen = bookingLastDay();
  const first = `${month}-01`;
  const start = weekStart(first);
  const lastDay = isoDate(new Date(parseDate(first).getFullYear(), parseDate(first).getMonth() + 1, 0));
  const weeks = [];
  for (let w = start; w <= lastDay; w = addDays(w, 7)) weeks.push(WORKDAYS.map((_, i) => addDays(w, i)));

  return (
    <Box className="du-ap-month" style={{ gridTemplateColumns: `repeat(${WORKDAYS.length}, minmax(150px, 1fr))` }}>
      {WORKDAYS.map((d) => (
        <Box key={d} className="du-ap-month-head">
          <Text fz={12} lh="16px" c="dimmed">
            {t("apDay")[d]}
          </Text>
        </Box>
      ))}
      {weeks.flat().map((date) => {
        const inMonth = date.startsWith(month);
        const appts = host.appointments.filter((a) => a.date === date).sort((a, b) => toMin(a.start) - toMin(b.start));
        const offs = host.off.filter((o) => clipToDay(date, o));
        const hasHours = (host.hours[dayKey(date)] ?? []).length > 0;
        const notOpen = date > lastOpen && hasHours;
        const shown = appts.slice(0, 2);
        return (
          <Box key={date} className="du-ap-month-day" data-outside={!inMonth || undefined} data-today={date === todayIso || undefined}>
            <UnstyledButton className="du-ap-month-date" onClick={() => onOpenWeek(date)} aria-label={fmtDate(date)}>
              {Number(date.slice(8))}
            </UnstyledButton>
            <Stack gap={4}>
              {offs.map((o) => (
                <OffCell key={o.id} reason={o.reason} />
              ))}
              {shown.map((a) => (
                <MonthEvent key={a.id} a={a} selected={a.id === selectedId} onSelect={() => onSelect(a.id)} />
              ))}
              {appts.length > shown.length && (
                <Button variant="subtle" size="compact-xs" fw={400} onClick={() => onOpenWeek(date)} style={{ alignSelf: "flex-start" }}>
                  {t("apMoreEvents")(appts.length - shown.length)}
                </Button>
              )}
              {notOpen && appts.length === 0 && (
                <Text fz={12} lh="16px" c="dimmed">
                  {t("apNotOpen")}
                </Text>
              )}
            </Stack>
          </Box>
        );
      })}
    </Box>
  );
}

/** Figma «Confirmation container» (81:16167): details of the selected appointment, right of the calendar. */
function DetailsPanel({ a, onStatus }) {
  const { t, lang } = useI18n();
  if (!a) {
    return (
      <Stack className="du-ap-details" gap={8} align="center" ta="center" py={24}>
        <MousePointerClick size={24} color="var(--mantine-color-dimmed)" />
        <Text fz="sm" lh="20px" c="dimmed">
          {t("apPickEvent")}
        </Text>
      </Stack>
    );
  }
  const longDate = new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" }).format(parseDate(a.date));
  const future = stamp(a.date, a.end) > stamp(today(), fromMin(new Date().getHours() * 60 + new Date().getMinutes()));
  const row = (Icon, text) => (
    <Group gap={4} wrap="nowrap">
      <Icon size={16} style={{ flex: "none" }} />
      <Text fz="sm" lh="20px" truncate>
        {text}
      </Text>
    </Group>
  );
  return (
    <Stack className="du-ap-details" gap={8}>
      <Text fz={16} lh="24px" fw={600}>
        {longDate}
      </Text>
      <Stack gap={4}>
        {row(Clock2, `${a.start} - ${a.end}`)}
        {row(UserRound, a.visitor)}
        {row(NotebookPen, a.topic)}
      </Stack>
      {a.status === "pending" && future ? (
        <Stack gap={8}>
          <Button fullWidth h={40} fz={16} fw={400} radius="md" onClick={() => persist(() => onStatus(a.id, "confirmed"), t("apConfirmed"), t)}>
            {t("apConfirmBooking")}
          </Button>
          <Button fullWidth h={40} fz={16} fw={400} radius="md" variant="light" color="red" onClick={() => persist(() => onStatus(a.id, "cancelled"), t("apBookingCancelled"), t)}>
            {t("apCancelBooking")}
          </Button>
        </Stack>
      ) : a.status === "confirmed" && future ? (
        <Stack gap={8} align="flex-start">
          <StatusBadge status={a.status} />
          <Button fullWidth h={40} fz={16} fw={400} radius="md" variant="light" color="red" onClick={() => persist(() => onStatus(a.id, "cancelled"), t("apBookingCancelled"), t)}>
            {t("apCancelBooking")}
          </Button>
        </Stack>
      ) : (
        <StatusBadge status={a.status} />
      )}
    </Stack>
  );
}

/** «Расписание» — Figma 92:4712 (header, stats, legend) + week / month calendar built from the Cell components. */
export default function HostScheduleTab({ host, onStatus }) {
  const { t, lang } = useI18n();
  const [mode, setMode] = useState("week");
  const [anchor, setAnchor] = useState(today);
  const [selectedId, setSelectedId] = useState(null);
  const nowMin = useNowMinutes();
  const todayIso = today();

  const week = weekStart(anchor);
  const weekDays = WORKDAYS.map((_, i) => addDays(week, i));
  const month = anchor.slice(0, 7);
  const monthDays = (() => {
    const out = [];
    for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) out.push(d);
    return out;
  })();
  const periodDays = mode === "week" ? Array.from({ length: 7 }, (_, i) => addDays(week, i)) : monthDays;
  const countIn = (days) => host.appointments.filter((a) => active(a) && days.includes(a.date)).length;
  const { free, total } = freeHours(host, periodDays, nowMin);
  const selected = host.appointments.find((a) => a.id === selectedId) ?? null;

  const shift = (dir) => {
    if (mode === "week") setAnchor(addDays(anchor, 7 * dir));
    else {
      const d = parseDate(`${month}-01`);
      setAnchor(isoDate(new Date(d.getFullYear(), d.getMonth() + dir, 1)));
    }
  };
  const label =
    mode === "week"
      ? `${fmtDate(weekDays[0])} – ${fmtDate(weekDays[weekDays.length - 1])}`
      : new Intl.DateTimeFormat(LOCALES[lang], { month: "long", year: "numeric" }).format(parseDate(`${month}-01`));

  return (
    <Stack gap="16px">
      <SectionTitle
        icon={CalendarDays}
        line
        right={
          <SegmentedControl
            size="xs"
            radius="xl"
            value={mode}
            onChange={setMode}
            data={[
              { value: "week", label: t("apWeekMode") },
              { value: "month", label: t("apMonthMode") },
            ]}
          />
        }
      >
        {t("apTabSchedule")}
      </SectionTitle>

      <Group gap={12} align="stretch" wrap="wrap">
        <StatCard label={t("apStatToday")} value={countIn([todayIso])} />
        <StatCard label={mode === "week" ? t("apStatWeek") : t("apStatMonth")} value={countIn(periodDays)} />
        <FreeCard label={t("apStatFree")} free={free} total={total} />
      </Group>

      <Group justify="space-between" gap={16} wrap="wrap">
        <Legend />
        <Group gap={8} wrap="nowrap">
          <Button variant="light" size="compact-sm" radius="md" fw={400} onClick={() => setAnchor(todayIso)}>
            {t("apToday")}
          </Button>
          <ActionIcon variant="default" radius="xl" size={32} aria-label={mode === "week" ? t("apPrevWeek") : t("apPrevMonth")} onClick={() => shift(-1)}>
            <ChevronLeft size={18} />
          </ActionIcon>
          <Text fz="sm" lh="20px" miw={170} ta="center" fw={600} tt={mode === "month" ? "capitalize" : undefined}>
            {label}
          </Text>
          <ActionIcon variant="default" radius="xl" size={32} aria-label={mode === "week" ? t("apNextWeek") : t("apNextMonth")} onClick={() => shift(1)}>
            <ChevronRight size={18} />
          </ActionIcon>
        </Group>
      </Group>

      <Text fz={12} lh="16px" c="dimmed">
        {t("apBookingWindow")(BOOKING_DAYS, fmtDate(bookingLastDay()))}
      </Text>

      <Box className="du-ap-schedule">
        <Box className="du-ap-schedule-main">
          {mode === "week" ? (
            <WeekView host={host} days={weekDays} selectedId={selectedId} onSelect={setSelectedId} nowMin={nowMin} />
          ) : (
            <MonthView
              host={host}
              month={month}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onOpenWeek={(date) => {
                setAnchor(date);
                setMode("week");
              }}
            />
          )}
        </Box>
        <Box className="du-ap-schedule-side">
          <DetailsPanel a={selected} onStatus={onStatus} />
        </Box>
      </Box>
    </Stack>
  );
}
