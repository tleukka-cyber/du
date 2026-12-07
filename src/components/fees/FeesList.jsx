import { Box, Button, Group, ScrollArea, Select, Stack, Table, Text } from "@mantine/core";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n";
import PageHeader from "../PageHeader";
import { PROGRAMS, DEGREES, DURATIONS, programById, durationById, durationsFor, studyYears, currentStudyYear } from "../../fees/demo";
import { panel, ListFooter, paginate } from "../appointments/ui";

export const ALL = "all";
export const defaultFilters = () => ({ studyYear: currentStudyYear(), programId: ALL, durationId: ALL, admissionYear: ALL, page: 1, perPage: 30 });
export const formatAmount = (n) => `${new Intl.NumberFormat("ru-RU").format(n)} ₸`;

const select = { radius: "md", allowDeselect: false, rightSection: <ChevronDown size={16} />, rightSectionPointerEvents: "none", comboboxProps: { withinPortal: true } };

/** Duration options: of the chosen programme's degree, or all of them grouped by degree. */
export function durationOptions(programId, t, withAll) {
  const head = withAll ? [{ value: ALL, label: t("efAll") }] : [];
  if (programId && programId !== ALL) return [...head, ...durationsFor(programId).map((d) => ({ value: d.id, label: d.label }))];
  const groups = Object.entries(DEGREES).map(([degreeId, group]) => ({
    group,
    items: DURATIONS.filter((d) => d.degreeId === degreeId).map((d) => ({ value: d.id, label: d.label })),
  }));
  return [...head, ...groups];
}

/** EF.UC «Просмотр реестра стоимости обучения»: filters, count, table with paging; a row opens the record card. */
export default function FeesList({ tabs, records, filters, onFiltersChange, onAdd, onOpen }) {
  const { t } = useI18n();
  const set = (patch) => onFiltersChange({ ...filters, ...patch, page: patch.page ?? 1 });
  const years = studyYears();
  const yearOptions = years.map((y) => ({ value: y, label: y }));

  const filtered = records
    .filter(
      (r) =>
        r.studyYear === filters.studyYear &&
        (filters.programId === ALL || r.programId === filters.programId) &&
        (filters.durationId === ALL || r.durationId === filters.durationId) &&
        (filters.admissionYear === ALL || r.admissionYear === filters.admissionYear)
    )
    .sort(
      (a, b) =>
        programById.get(a.programId).name.localeCompare(programById.get(b.programId).name, "ru") ||
        b.admissionYear.localeCompare(a.admissionYear)
    );
  const { pages, current, rows } = paginate(filtered, filters.page, filters.perPage);
  const isDefault = JSON.stringify({ ...filters, page: 1, perPage: 30 }) === JSON.stringify(defaultFilters());

  return (
    <>
      <PageHeader eyebrow={t("efUniversityData")} title={t("efModule")}>
        {tabs}
        <Group gap="16px" mt={16} align="flex-end" wrap="wrap">
          <Select {...select} w={180} label={t("efStudyYear")} data={yearOptions} value={filters.studyYear} onChange={(v) => set({ studyYear: v })} />
          <Select
            {...select}
            w={300}
            searchable
            label={t("efProgram")}
            data={[{ value: ALL, label: t("efAll") }, ...PROGRAMS.map((p) => ({ value: p.id, label: p.name }))]}
            value={filters.programId}
            onChange={(v) => {
              // a duration from another degree no longer applies
              const keep = v === ALL || filters.durationId === ALL || durationsFor(v).some((d) => d.id === filters.durationId);
              set({ programId: v, durationId: keep ? filters.durationId : ALL });
            }}
          />
          <Select {...select} w={180} label={t("efDuration")} data={durationOptions(filters.programId, t, true)} value={filters.durationId} onChange={(v) => set({ durationId: v })} />
          <Select
            {...select}
            w={180}
            label={t("efAdmissionYear")}
            data={[{ value: ALL, label: t("efAll") }, ...yearOptions]}
            value={filters.admissionYear}
            onChange={(v) => set({ admissionYear: v })}
          />
          {!isDefault && (
            <Button variant="subtle" h={36} px={12} fw={400} radius="md" onClick={() => onFiltersChange({ ...defaultFilters(), perPage: filters.perPage })}>
              {t("efReset")}
            </Button>
          )}
        </Group>
      </PageHeader>

      <Box {...panel}>
        <Stack gap="16px">
          <Group>
            <Button h={36} px={16} fw={400} radius="md" onClick={onAdd}>
              {t("efAdd")}
            </Button>
          </Group>
          <Text c="dimmed">
            {t("efCount")}: {filtered.length}
          </Text>

          <ScrollArea type="auto">
            <Table className="du-ap-table du-ef-table" miw={880} verticalSpacing={12} horizontalSpacing={12} highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={140}>{t("efStudyYear")}</Table.Th>
                  <Table.Th>{t("efProgram")}</Table.Th>
                  <Table.Th w={160}>{t("efDuration")}</Table.Th>
                  <Table.Th w={160}>{t("efAdmissionYear")}</Table.Th>
                  <Table.Th w={180} ta="right">
                    {t("efAmountShort")}
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((r) => {
                  const program = programById.get(r.programId);
                  return (
                    <Table.Tr
                      key={r.id}
                      tabIndex={0}
                      onClick={() => onOpen(r.id)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(r.id))}
                      aria-label={`${program.name}, ${r.studyYear}`}
                    >
                      <Table.Td>{r.studyYear}</Table.Td>
                      <Table.Td fw={600} c="brand.6">
                        {program.name}
                        <Text fz={12} lh="16px" c="dimmed" fw={400}>
                          {DEGREES[program.degreeId]}
                        </Text>
                      </Table.Td>
                      <Table.Td>{durationById.get(r.durationId)?.label}</Table.Td>
                      <Table.Td>{r.admissionYear}</Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: "nowrap" }}>
                        {formatAmount(r.amount)}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
                {rows.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={5} ta="center" c="dimmed">
                      {t("efEmpty")}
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
            perPage={filters.perPage}
            onPage={(p) => set({ page: p })}
            onPerPage={(n) => set({ perPage: n })}
          />
        </Stack>
      </Box>
    </>
  );
}
