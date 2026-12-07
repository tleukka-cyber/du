import { Box, Button, Group, ScrollArea, Select, Stack, Table, Text } from "@mantine/core";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n";
import PageHeader from "../PageHeader";
import { DEGREES, CREDIT_FEE_TYPES, creditTypeById, studyYears, currentStudyYear } from "../../fees/demo";
import { panel, ListFooter, paginate } from "../appointments/ui";
import { ALL, formatAmount } from "./FeesList";

export const defaultCreditFilters = () => ({ studyYear: currentStudyYear(), degreeId: ALL, typeId: ALL, page: 1, perPage: 30 });

const select = { radius: "md", allowDeselect: false, rightSection: <ChevronDown size={16} />, rightSectionPointerEvents: "none", comboboxProps: { withinPortal: true } };
const DEGREE_ORDER = Object.keys(DEGREES);

/** EF.UC «Просмотр реестра тарифов за академический кредит»: filters, count, table with paging; a row opens the card. */
export default function CreditsList({ tabs, records, filters, onFiltersChange, onAdd, onOpen }) {
  const { t } = useI18n();
  const set = (patch) => onFiltersChange({ ...filters, ...patch, page: patch.page ?? 1 });
  const all = { value: ALL, label: t("efAll") };

  const filtered = records
    .filter(
      (r) =>
        r.studyYear === filters.studyYear &&
        (filters.degreeId === ALL || r.degreeId === filters.degreeId) &&
        (filters.typeId === ALL || r.typeId === filters.typeId)
    )
    .sort(
      (a, b) =>
        DEGREE_ORDER.indexOf(a.degreeId) - DEGREE_ORDER.indexOf(b.degreeId) ||
        CREDIT_FEE_TYPES.findIndex((x) => x.id === a.typeId) - CREDIT_FEE_TYPES.findIndex((x) => x.id === b.typeId)
    );
  const { pages, current, rows } = paginate(filtered, filters.page, filters.perPage);
  const isDefault = JSON.stringify({ ...filters, page: 1, perPage: 30 }) === JSON.stringify(defaultCreditFilters());

  return (
    <>
      <PageHeader eyebrow={t("efUniversityData")} title={t("efModule")}>
        {tabs}
        <Group gap="16px" mt={16} align="flex-end" wrap="wrap">
          <Select {...select} w={180} label={t("efStudyYear")} data={studyYears()} value={filters.studyYear} onChange={(v) => set({ studyYear: v })} />
          <Select
            {...select}
            w={200}
            label={t("efDegree")}
            data={[all, ...Object.entries(DEGREES).map(([value, label]) => ({ value, label }))]}
            value={filters.degreeId}
            onChange={(v) => set({ degreeId: v })}
          />
          <Select
            {...select}
            w={320}
            label={t("efCreditType")}
            data={[all, ...CREDIT_FEE_TYPES.map((x) => ({ value: x.id, label: x.label }))]}
            value={filters.typeId}
            onChange={(v) => set({ typeId: v })}
          />
          {!isDefault && (
            <Button variant="subtle" h={36} px={12} fw={400} radius="md" onClick={() => onFiltersChange({ ...defaultCreditFilters(), perPage: filters.perPage })}>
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
                  <Table.Th w={200}>{t("efDegree")}</Table.Th>
                  <Table.Th>{t("efCreditTypeShort")}</Table.Th>
                  <Table.Th w={170} ta="right" style={{ whiteSpace: "nowrap" }}>
                    {t("efCreditAmountShort")}
                  </Table.Th>
                  <Table.Th w={220} ta="right" style={{ whiteSpace: "nowrap" }}>
                    {t("efCreditForeignShort")}
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((r) => {
                  const type = creditTypeById.get(r.typeId)?.label;
                  return (
                    <Table.Tr
                      key={r.id}
                      tabIndex={0}
                      onClick={() => onOpen(r.id)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(r.id))}
                      aria-label={`${DEGREES[r.degreeId]}, ${type}, ${r.studyYear}`}
                    >
                      <Table.Td>{r.studyYear}</Table.Td>
                      <Table.Td>{DEGREES[r.degreeId]}</Table.Td>
                      <Table.Td fw={600} c="brand.6">
                        {type}
                      </Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: "nowrap" }}>
                        {formatAmount(r.amount)}
                      </Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: "nowrap" }}>
                        {formatAmount(r.foreignAmount)}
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
