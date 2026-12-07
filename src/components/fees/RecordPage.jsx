import { Box, Button, Group, Modal, SimpleGrid, Stack, Text } from "@mantine/core";
import { Pencil, Trash2, Wallet, X } from "lucide-react";
import { useI18n } from "../../i18n";
import PageHeader from "../PageHeader";
import { panel, actionButton, SectionTitle } from "../appointments/ui";

/**
 * Shared layout of the add / card / edit pages (designer's mock-ups): breadcrumbs + header, then one panel with
 * the section title (card actions on its right), the fields in two columns and «Отмена» / «Сохранить» at the bottom right.
 */
export function RecordPage({ crumbs, eyebrow, title, section, actions, footer, children }) {
  return (
    <>
      <PageHeader crumbs={crumbs} eyebrow={eyebrow} title={title} />
      <Box {...panel}>
        <Stack gap="16px">
          <SectionTitle icon={Wallet} right={actions && <Group gap={8} ml="auto">{actions}</Group>}>
            {section}
          </SectionTitle>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={16} verticalSpacing={16} maw={880}>
            {children}
          </SimpleGrid>
          {footer && (
            <Group justify="flex-end" gap={8}>
              {footer}
            </Group>
          )}
        </Stack>
      </Box>
    </>
  );
}

/** «Отмена» / «Сохранить» for the form pages. */
export function FormButtons({ canSave, onSave, onCancel }) {
  const { t } = useI18n();
  return (
    <>
      <Button variant="subtle" {...actionButton} onClick={onCancel}>
        {t("efCancel")}
      </Button>
      <Button {...actionButton} disabled={!canSave} onClick={onSave}>
        {t("efSave")}
      </Button>
    </>
  );
}

/** «Редактировать» / «Удалить» next to the card's section title; «Удалить» only when the record is deletable. */
export function CardActions({ onEdit, onDelete }) {
  const { t } = useI18n();
  return (
    <>
      <Button variant="light" size="compact-sm" radius="xl" fw={400} leftSection={<Pencil size={14} />} onClick={onEdit}>
        {t("efEdit")}
      </Button>
      {onDelete && (
        <Button variant="light" color="red" size="compact-sm" radius="xl" fw={400} leftSection={<Trash2 size={14} />} onClick={onDelete}>
          {t("efDelete")}
        </Button>
      )}
    </>
  );
}

/** Read-only field of the card: label, bold value below. `span` stretches it over both columns. */
export function Field({ label, value, span }) {
  return (
    <Box style={span ? { gridColumn: "1 / -1" } : undefined}>
      <Text fz="sm" lh="20px" mb={4}>
        {label}
      </Text>
      <Text fz="sm" lh="20px" fw={600}>
        {value}
      </Text>
    </Box>
  );
}

/** UC «Удалить запись»: the confirmation text and «Отмена» / «Удалить». */
export function DeleteRecordModal({ opened, onClose, onConfirm }) {
  const { t } = useI18n();
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size={360}
      radius={16}
      shadow="sm"
      overlayProps={{ color: "#000", backgroundOpacity: 0.5 }}
      closeButtonProps={{ icon: <X size={16} />, size: "sm", "aria-label": t("efCancel") }}
      styles={{
        content: { padding: "16px 24px" },
        header: { padding: 0, minHeight: 0, position: "absolute", top: 12, right: 12 },
        body: { padding: 0 },
      }}
    >
      <Stack gap={16}>
        <Text fz="sm" lh="20px" pr={24}>
          {t("efDeleteQuestion")}
        </Text>
        <Group gap={8} justify="flex-end">
          <Button variant="subtle" {...actionButton} onClick={onClose}>
            {t("efCancel")}
          </Button>
          <Button color="red" {...actionButton} onClick={onConfirm}>
            {t("efDelete")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
