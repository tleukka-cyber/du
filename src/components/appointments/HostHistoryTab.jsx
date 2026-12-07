import { useState } from "react";
import { ActionIcon, Box, Button, Group, Modal, ScrollArea, SimpleGrid, Stack, Table, Text, TextInput } from "@mantine/core";
import { Check, ChartLine, Search, UsersRound, X } from "lucide-react";
import { useI18n } from "../../i18n";
import { fmtDate, stamp } from "../../appointments/time";
import { SectionTitle, StatusBadge, STATUSES, ListFooter, paginate, persist, actionButton } from "./ui";

function StatsModal({ opened, appointments, onClose }) {
  const { t } = useI18n();
  const count = (s) => appointments.filter((a) => a.status === s).length;
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size={420}
      radius={16}
      title={t("apStatsTitle")}
      overlayProps={{ color: "#000", backgroundOpacity: 0.5 }}
      closeButtonProps={{ icon: <X size={16} />, size: "sm", "aria-label": t("apClose") }}
      styles={{
        content: { padding: "16px 24px" },
        header: { padding: 0, minHeight: 0, marginBottom: 16 },
        title: { fontSize: 16, lineHeight: "24px", fontWeight: 400 },
        body: { padding: 0 },
      }}
    >
      <Stack gap={12}>
        <Box bg="var(--mantine-color-gray-light)" px={12} py={8} style={{ borderRadius: 8 }}>
          <Text fz="sm" c="dimmed">
            {t("apStatsTotal")}
          </Text>
          <Text fz={24} lh="32px" fw={700}>
            {appointments.length}
          </Text>
        </Box>
        <SimpleGrid cols={2} spacing={12} verticalSpacing={12}>
          {Object.keys(STATUSES).map((s) => (
            <Stack key={s} gap={4} align="flex-start">
              <StatusBadge status={s} />
              <Text fz={20} lh="24px" fw={700} pl={12}>
                {count(s)}
              </Text>
            </Stack>
          ))}
        </SimpleGrid>
        <Group justify="flex-end">
          <Button variant="subtle" {...actionButton} onClick={onClose}>
            {t("apClose")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

/** Figma 81:19000 «История»: appointments of the host, newest first; pending ones can be confirmed or rejected. */
export default function HostHistoryTab({ host, onStatus }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [statsOpened, setStatsOpened] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(30);

  const q = query.trim().toLowerCase();
  const sorted = [...host.appointments].sort((a, b) => stamp(b.date, b.start) - stamp(a.date, a.start));
  const filtered = sorted.filter((a) => !q || a.visitor.toLowerCase().includes(q));
  const { pages, current, rows } = paginate(filtered, page, perPage);

  return (
    <Stack gap="16px">
      <StatsModal opened={statsOpened} appointments={host.appointments} onClose={() => setStatsOpened(false)} />
      <SectionTitle
        icon={UsersRound}
        line
        right={
          <Button variant="light" size="compact-sm" radius="md" fw={400} fz={12} px={12} leftSection={<ChartLine size={12} />} onClick={() => setStatsOpened(true)}>
            {t("apStats")}
          </Button>
        }
      >
        {t("apHistoryTitle")}
      </SectionTitle>

      <TextInput
        w={250}
        radius="md"
        label={t("apSearch")}
        placeholder={t("apSearchVisitorPh")}
        leftSection={<Search size={16} />}
        value={query}
        onChange={(e) => {
          setQuery(e.currentTarget.value);
          setPage(1);
        }}
      />

      <ScrollArea type="auto">
        <Table className="du-ap-table" miw={880} verticalSpacing={12} horizontalSpacing={12}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t("apVisitorName")}</Table.Th>
              <Table.Th>{t("apPosition")}</Table.Th>
              <Table.Th>{t("apDateTime")}</Table.Th>
              <Table.Th>{t("apStatus")}</Table.Th>
              <Table.Th w={120}>{t("apActions")}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((a) => (
              <Table.Tr key={a.id}>
                <Table.Td>{a.visitor}</Table.Td>
                <Table.Td>{a.position}</Table.Td>
                <Table.Td>
                  <Text fz="sm" lh="20px">
                    {fmtDate(a.date)}
                  </Text>
                  <Text fz={12} lh="16px" c="dimmed">
                    {a.start}–{a.end}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <StatusBadge status={a.status} />
                </Table.Td>
                <Table.Td>
                  {a.status === "pending" && (
                    <Group gap={8} wrap="nowrap">
                      <ActionIcon
                        variant="light"
                        color="teal"
                        radius="xl"
                        w={48}
                        h={28}
                        aria-label={`${t("apConfirm")}: ${a.visitor}`}
                        onClick={() => persist(() => onStatus(a.id, "confirmed"), t("apConfirmed"), t)}
                      >
                        <Check size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="light"
                        color="red"
                        radius="xl"
                        w={48}
                        h={28}
                        aria-label={`${t("apReject")}: ${a.visitor}`}
                        onClick={() => persist(() => onStatus(a.id, "cancelled"), t("apRejected"), t)}
                      >
                        <X size={16} />
                      </ActionIcon>
                    </Group>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
            {rows.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={5} ta="center" c="dimmed">
                  {t("apHistoryEmpty")}
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </ScrollArea>

      <ListFooter
        total={filtered.length}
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
