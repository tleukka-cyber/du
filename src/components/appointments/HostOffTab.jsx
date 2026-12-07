import { useState } from "react";
import { ActionIcon, Alert, Button, Group, Modal, ScrollArea, Stack, Table, Text, TextInput, Textarea } from "@mantine/core";
import { CalendarDays, CalendarX2, X, Trash2 } from "lucide-react";
import { useI18n } from "../../i18n";
import { fmtDate, stamp, overlaps, today } from "../../appointments/time";
import { SectionTitle, ListFooter, paginate, actionButton, persist } from "./ui";

const EMPTY = () => ({ startDate: today(), startTime: "09:00", endDate: today(), endTime: "18:00", reason: "" });

const range = (o) => [stamp(o.startDate, o.startTime), stamp(o.endDate, o.endTime)];

/** Figma 81:18868 «Добавление недоступности». */
function AddOffModal({ opened, appointments, onClose, onAdd }) {
  const { t } = useI18n();
  const [v, setV] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const set = (patch) => setV((prev) => ({ ...prev, ...patch }));

  const complete = v.startDate && v.startTime && v.endDate && v.endTime;
  const orderError = complete && range(v)[1] <= range(v)[0] ? t("apOffEndBeforeStart") : null;
  const reasonError = touched && !v.reason.trim() ? t("apRequired") : null;
  const conflicts = complete && !orderError
    ? appointments.filter((a) => (a.status === "pending" || a.status === "confirmed") && overlaps(...range(v), stamp(a.date, a.start), stamp(a.date, a.end))).length
    : 0;
  const valid = complete && !orderError && v.reason.trim();
  const dateIcon = <CalendarDays size={16} color="var(--mantine-color-dimmed)" />;
  const field = { radius: "md", rightSection: dateIcon, rightSectionPointerEvents: "none", className: "du-ap-native-picker" };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      onExitTransitionEnd={() => {
        setV(EMPTY());
        setTouched(false);
      }}
      centered
      size={600}
      radius={16}
      shadow="sm"
      overlayProps={{ color: "#000", backgroundOpacity: 0.5 }}
      closeButtonProps={{ icon: <X size={16} />, size: "sm", "aria-label": t("cancel") }}
      title={
        <Group gap={8}>
          <CalendarDays size={20} color="var(--mantine-color-brand-6)" />
          {t("apOffAddTitle")}
        </Group>
      }
      styles={{
        content: { padding: "16px 24px" },
        header: { padding: 0, minHeight: 0, marginBottom: 24 },
        title: { fontSize: 16, lineHeight: "24px", fontWeight: 400 },
        body: { padding: 0 },
      }}
    >
      <Stack gap="16px">
        <Group grow gap={12} align="flex-start">
          <TextInput {...field} type="date" label={t("apStartDate")} value={v.startDate} onChange={(e) => set({ startDate: e.currentTarget.value })} />
          <TextInput {...field} type="time" label={t("apStartTime")} value={v.startTime} onChange={(e) => set({ startTime: e.currentTarget.value })} />
        </Group>
        <Group grow gap={12} align="flex-start">
          <TextInput {...field} type="date" label={t("apEndDate")} value={v.endDate} onChange={(e) => set({ endDate: e.currentTarget.value })} error={orderError} />
          <TextInput {...field} type="time" label={t("apEndTime")} value={v.endTime} onChange={(e) => set({ endTime: e.currentTarget.value })} error={!!orderError} />
        </Group>
        <Textarea
          radius="md"
          withAsterisk
          label={t("apReason")}
          placeholder={t("apReasonPh")}
          minRows={3}
          autosize
          value={v.reason}
          onChange={(e) => set({ reason: e.currentTarget.value })}
          onBlur={() => setTouched(true)}
          error={reasonError}
        />
        {conflicts > 0 && (
          <Alert color="yellow" radius="md" p="8px 12px">
            <Text fz="sm" lh="20px">
              {t("apOffConflicts")(conflicts)}
            </Text>
          </Alert>
        )}
        <Group gap={8} justify="flex-end" mt={8}>
          <Button variant="subtle" {...actionButton} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button {...actionButton} disabled={!valid} onClick={() => onAdd({ ...v, reason: v.reason.trim() })}>
            {t("apAdd")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

/** Figma 81:18595 «Недоступность»: history of unavailability periods + «Добавить». */
export default function HostOffTab({ host, onAdd, onRemove }) {
  const { t } = useI18n();
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(30);
  const sorted = [...host.off].sort((a, b) => range(b)[0] - range(a)[0]);
  const { pages, current, rows } = paginate(sorted, page, perPage);

  return (
    <Stack gap="16px">
      <AddOffModal
        opened={opened}
        appointments={host.appointments}
        onClose={() => setOpened(false)}
        onAdd={(item) => persist(() => onAdd(item), t("apOffAdded"), t) && setOpened(false)}
      />
      <SectionTitle icon={CalendarX2}>{t("apOffTitle")}</SectionTitle>
      <Group>
        <Button h={36} px={16} fw={400} radius="md" onClick={() => setOpened(true)}>
          {t("apAdd")}
        </Button>
      </Group>

      <ScrollArea type="auto">
        <Table className="du-ap-table" miw={820} verticalSpacing={12} horizontalSpacing={12}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t("apStartDate")}</Table.Th>
              <Table.Th>{t("apStartTime")}</Table.Th>
              <Table.Th>{t("apEndDate")}</Table.Th>
              <Table.Th>{t("apEndTime")}</Table.Th>
              <Table.Th w={398}>{t("apReason")}</Table.Th>
              <Table.Th w={40} aria-label={t("actions")} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((o) => (
              <Table.Tr key={o.id}>
                <Table.Td>{fmtDate(o.startDate)}</Table.Td>
                <Table.Td>{o.startTime}</Table.Td>
                <Table.Td>{fmtDate(o.endDate)}</Table.Td>
                <Table.Td>{o.endTime}</Table.Td>
                <Table.Td>{o.reason}</Table.Td>
                <Table.Td>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    size={24}
                    aria-label={`${t("apDelete")}: ${fmtDate(o.startDate)} ${o.startTime}`}
                    onClick={() => persist(() => onRemove(o.id), t("apOffDeleted"), t)}
                  >
                    <Trash2 size={16} />
                  </ActionIcon>
                </Table.Td>
              </Table.Tr>
            ))}
            {rows.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={6} ta="center" c="dimmed">
                  {t("apOffEmpty")}
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </ScrollArea>

      <ListFooter
        total={sorted.length}
        page={current}
        pages={pages}
        perPage={perPage}
        onPage={setPage}
        onPerPage={(n) => {
          setPerPage(n);
          setPage(1);
        }}
      />
    </Stack>
  );
}
