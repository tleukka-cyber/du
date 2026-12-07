import { ActionIcon, Box, Button, Stack, Table, Text, TextInput } from "@mantine/core";
import { Plus, Timer, Trash2 } from "lucide-react";
import { useI18n } from "../../i18n";
import { toMin } from "../../appointments/time";

export const WORKDAYS = ["mon", "tue", "wed", "thu", "fri"];

/** Error key per period: end not after start, or overlap with another period of the same day. */
export function periodErrors(periods = []) {
  return periods.map((p, i) => {
    if (!p.start || !p.end || toMin(p.end) <= toMin(p.start)) return "apEndBeforeStart";
    const clash = periods.some((o, j) => j !== i && o.start && o.end && toMin(p.start) < toMin(o.end) && toMin(o.start) < toMin(p.end));
    return clash ? "apPeriodsOverlap" : null;
  });
}
export const hoursValid = (hours) => WORKDAYS.every((d) => periodErrors(hours[d]).every((e) => !e));

/** Figma 81:18073 «Часы приёма»: per weekday, a table of booking periods. Controlled by the page. */
export default function HostHoursTab({ value, onChange }) {
  const { t } = useI18n();
  const setDay = (day, periods) => onChange({ ...value, [day]: periods });

  return (
    <Stack gap="16px">
      <Box style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Timer size={24} color="var(--mantine-color-brand-6)" />
        <Text fz={20} lh="24px" fw={700}>
          {t("apTabHours")}
        </Text>
      </Box>

      {WORKDAYS.map((day) => {
        const periods = value[day] ?? [];
        const errors = periodErrors(periods);
        const update = (i, patch) => setDay(day, periods.map((p, j) => (j === i ? { ...p, ...patch } : p)));
        const last = periods[periods.length - 1];
        return (
          <Box key={day}>
            <Text fz={20} lh="32px" fw={600}>
              {t("apDay")[day]}
            </Text>
            {periods.length > 0 ? (
              <Table className="du-ap-hours" layout="fixed" miw={560}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th w={200} ta="center">{t("apStartTime")}</Table.Th>
                    <Table.Th w={200} ta="center">{t("apEndTime")}</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {periods.map((p, i) => (
                      <Table.Tr key={i}>
                        <Table.Td ta="center">
                          <TextInput
                            type="time"
                            w={120}
                            mx="auto"
                            radius="md"
                            size="sm"
                            value={p.start}
                            onChange={(e) => update(i, { start: e.currentTarget.value })}
                            error={!!errors[i]}
                            aria-label={`${t("apDay")[day]}: ${t("apStartTime")}`}
                          />
                        </Table.Td>
                        <Table.Td ta="center">
                          <TextInput
                            type="time"
                            w={120}
                            mx="auto"
                            radius="md"
                            size="sm"
                            value={p.end}
                            onChange={(e) => update(i, { end: e.currentTarget.value })}
                            error={!!errors[i]}
                            aria-label={`${t("apDay")[day]}: ${t("apEndTime")}`}
                          />
                        </Table.Td>
                        <Table.Td ta="right" pr={32}>
                          {errors[i] && (
                            <Text span fz={12} c="red" mr={16}>
                              {t(errors[i])}
                            </Text>
                          )}
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            radius="xl"
                            size={32}
                            aria-label={`${t("apDeletePeriod")}: ${t("apDay")[day]} ${p.start}–${p.end}`}
                            onClick={() => setDay(day, periods.filter((_, j) => j !== i))}
                            style={{ verticalAlign: "middle" }}
                          >
                            <Trash2 size={16} />
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            ) : (
              <Text fz="sm" c="dimmed" py={8}>
                {t("apNoPeriods")}
              </Text>
            )}
            <Button
              variant="transparent"
              px={0}
              h={36}
              fw={400}
              leftSection={<Plus size={16} />}
              onClick={() => {
                // next period starts where the last one ended, one hour long
                const start = last?.end ?? "09:00";
                const end = `${String(Math.min(23, Number(start.slice(0, 2)) + 1)).padStart(2, "0")}${start.slice(2)}`;
                setDay(day, [...periods, { start, end }]);
              }}
            >
              {t("apAddPeriod")}
            </Button>
          </Box>
        );
      })}
    </Stack>
  );
}
