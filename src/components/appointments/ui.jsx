import { Badge, Divider, Group, Pagination, Select, Text, Button } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { Check, ChevronsUpDown } from "lucide-react";
import { useI18n } from "../../i18n";

export const panel = { bg: "var(--mantine-color-body)", p: "16px", style: { borderRadius: 8 } };
export const actionButton = { h: 32, px: 16, fw: 400, radius: "md" };

/** Figma «Divider»: 24px icon + 18/28 SemiBold title, optional line to the right and controls after it. */
export function SectionTitle({ icon: Icon, line = false, children, right }) {
  return (
    <Group gap={12} wrap="nowrap" mih={28}>
      <Group gap={8} wrap="nowrap" style={{ flex: "none" }}>
        <Icon size={24} color="var(--mantine-color-brand-6)" style={{ flex: "none" }} />
        <Text fz={18} lh="28px" fw={600}>
          {children}
        </Text>
      </Group>
      {line && <Divider style={{ flex: 1 }} />}
      {right}
    </Group>
  );
}

export const STATUSES = {
  pending: { color: "yellow", labelKey: "apStatusPending" },
  confirmed: { color: "teal", labelKey: "apStatusConfirmed" },
  done: { color: "violet", labelKey: "apStatusDone" },
  cancelled: { color: "red", labelKey: "apStatusCancelled" },
};

export function StatusBadge({ status }) {
  const { t } = useI18n();
  const { color, labelKey } = STATUSES[status];
  return (
    <Badge variant="light" color={color} radius="xl" tt="none" fw={400} fz={12} h={20} px={12}>
      {t(labelKey)}
    </Badge>
  );
}

export function toast(message, ok = true) {
  notifications.show({
    message,
    icon: ok ? <Check size={14} strokeWidth={3} /> : undefined,
    color: ok ? "teal" : "red",
    radius: "md",
    autoClose: 2600,
  });
}

/** Runs a storage mutation; shows the success toast or the "could not save" one. Returns whether it succeeded. */
export function persist(action, message, t) {
  try {
    action();
    toast(message);
    return true;
  } catch {
    toast(t("apSaveFailed"), false);
    return false;
  }
}

/** Bottom panel with «Сохранить», as in the year settings form. */
export function SavePanel({ disabled, onSave }) {
  const { t } = useI18n();
  return (
    <Group {...panel} h={64} justify="flex-end">
      <Button {...actionButton} disabled={disabled} onClick={onSave}>
        {t("save")}
      </Button>
    </Group>
  );
}

/** «Всего …: N» + «Показывать по» + pagination, as on the hosts list. */
export function ListFooter({ total, page, pages, perPage, onPage, onPerPage }) {
  const { t } = useI18n();
  return (
    <>
      <Text c="dimmed">
        {t("apTotal")}: {total}
      </Text>
      <Group justify="flex-end" gap="24px" wrap="wrap">
        <Group gap={8}>
          <Text size="sm">{t("perPage")}</Text>
          <Select
            data={["10", "30", "50"]}
            value={String(perPage)}
            onChange={(v) => onPerPage(Number(v))}
            w={64}
            radius="sm"
            allowDeselect={false}
            rightSection={<ChevronsUpDown size={16} />}
            rightSectionPointerEvents="none"
            styles={{ input: { height: 32, minHeight: 32, paddingInline: "12px 28px" } }}
            aria-label={t("perPage")}
          />
        </Group>
        <Pagination total={pages} value={page} onChange={onPage} withEdges color="brand" radius="xl" aria-label="Страницы" />
      </Group>
    </>
  );
}

/** Client-side paging state shared by the tables. */
export function paginate(items, page, perPage) {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(page, pages);
  return { pages, current, rows: items.slice((current - 1) * perPage, current * perPage) };
}
