import { useState } from "react";
import { Modal, Stack, Box, Text, Select, Group, Button, Divider } from "@mantine/core";
import { X, ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n";
import { fmtDate } from "../../appointments/time";
import { actionButton } from "./ui";


const modalProps = (t) => ({
  centered: true,
  size: 420,
  radius: 16,
  shadow: "sm",
  overlayProps: { color: "#000", backgroundOpacity: 0.5 },
  closeButtonProps: { icon: <X size={16} />, size: "sm", "aria-label": t("cancel") },
  styles: {
    content: { padding: "16px 24px" },
    header: { padding: 0, minHeight: 0, marginBottom: 12 },
    title: { fontSize: 16, lineHeight: "24px", fontWeight: 400 },
    body: { padding: 0 },
  },
});


function Line({ label, value }) {
  return (
    <Group gap={4} wrap="nowrap" align="flex-start">
      <Text fz="sm" lh="20px" c="dimmed" style={{ whiteSpace: "nowrap" }}>
        {label}:
      </Text>
      <Text fz="sm" lh="20px" style={{ minWidth: 0 }}>
        {value}
      </Text>
    </Group>
  );
}

export function AddHostModal({ opened, candidates, onClose, onAdd }) {
  const { t } = useI18n();
  const [id, setId] = useState(null);
  const picked = candidates.find((e) => e.id === id);

  return (
    <Modal {...modalProps(t)} opened={opened} onClose={onClose} onExitTransitionEnd={() => setId(null)} title={t("apAddTitle")}>
      <Stack gap={12}>
        <Select
          label={t("apEmployee")}
          placeholder={t("apPickEmployee")}
          data={candidates.map((e) => ({ value: e.id, label: e.name }))}
          value={id}
          onChange={setId}
          searchable
          nothingFoundMessage={t("apEmpty")}
          disabled={candidates.length === 0}
          description={candidates.length === 0 ? t("apAllAdded") : undefined}
          radius="md"
          rightSection={<ChevronDown size={16} />}
          rightSectionPointerEvents="none"
          allowDeselect={false}
          comboboxProps={{ withinPortal: true }}
        />
        {picked && (
          <Box bg="var(--mantine-color-gray-light)" px={12} py={8} style={{ borderRadius: 8 }}>
            <Line label={t("apEmail")} value={picked.email} />
            <Line label={t("apDepartment")} value={picked.department} />
            <Line label={t("apPosition")} value={picked.position} />
          </Box>
        )}
        <Group gap={8} justify="flex-end">
          <Button variant="subtle" {...actionButton} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button {...actionButton} disabled={!picked} onClick={() => onAdd(picked.id)}>
            {t("apAdd")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

/** Confirms removal; with upcoming appointments shows them (Figma «Актуальные записи») and blocks deletion. */
export function DeleteHostModal({ opened, host: current, upcoming, onClose, onDelete }) {
  const { t } = useI18n();
  const blocked = upcoming.length > 0;

  return (
    <Modal
      {...modalProps(t)}
      size={480}
      opened={opened}
      onClose={onClose}
      title={t("apDeleteTitle")}
    >
      {current && (
        <Stack gap={12}>
          <Text fz="sm" lh="20px">
            {blocked ? t("apDeleteBlocked") : t("apDeleteQuestion")(current.name)}
          </Text>
          {blocked && (
            <Stack gap={4} bg="var(--mantine-color-brand-light)" px={12} py={8} style={{ borderRadius: 8 }}>
              <Text fw={700} fz={16} lh="20px">
                {t("apActual")}
              </Text>
              {upcoming.slice(0, 3).map((a, i) => (
                <Stack key={a.id} gap={4}>
                  {i > 0 && <Divider />}
                  <Box>
                    <Line label={t("apVisitor")} value={a.visitor} />
                    <Line label={t("apPosition")} value={a.position} />
                    <Line label={t("apDate")} value={`${fmtDate(a.date)}, ${a.start}`} />
                  </Box>
                </Stack>
              ))}
              {upcoming.length > 3 && (
                <Text fz="sm" lh="20px" c="dimmed">
                  {t("apMore")(upcoming.length - 3)}
                </Text>
              )}
            </Stack>
          )}
          <Group gap={8} justify="flex-end">
            <Button variant="subtle" {...actionButton} onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button color="red" {...actionButton} disabled={blocked} onClick={() => onDelete(current.id)}>
              {t("apDelete")}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
