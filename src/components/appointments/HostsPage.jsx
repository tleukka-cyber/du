import { useMemo, useState } from "react";
import { Box, Stack, Text, Table, Group, Button, ScrollArea, Autocomplete, ActionIcon, Anchor } from "@mantine/core";
import { Search, ChevronDown, Trash2 } from "lucide-react";
import { useI18n } from "../../i18n";
import PageHeader from "../PageHeader";
import { EMPLOYEES } from "../../appointments/demo";
import { upcomingOf } from "../../appointments/store";
import { AddHostModal, DeleteHostModal } from "./HostModals";
import { panel, persist, ListFooter, paginate } from "./ui";

export const employeeById = new Map(EMPLOYEES.map((e) => [e.id, e]));
const matches = (e, q) => !q || e.name.toLowerCase().includes(q) || e.position.toLowerCase().includes(q);

export default function HostsPage({ data, filters, onFiltersChange, onOpen }) {
  const { t } = useI18n();
  const { query, page, perPage } = filters;
  const setFilters = (patch) => onFiltersChange({ ...filters, ...patch });
  const [addOpened, setAddOpened] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteOpened, setDeleteOpened] = useState(false);

  const hosts = useMemo(() => data.ids.map((id) => employeeById.get(id)), [data.ids]);
  const q = query.trim().toLowerCase();
  const filtered = hosts.filter((e) => matches(e, q));
  const { pages, current, rows } = paginate(filtered, page, perPage);
  const candidates = EMPLOYEES.filter((e) => !data.ids.includes(e.id));
  // suggestions: names and positions of hosts, deduplicated (Autocomplete needs unique values)
  const suggestions = useMemo(() => [...new Set(hosts.flatMap((e) => [e.name, e.position]))], [hosts]);

  const openDelete = (host) => {
    setDeleting(host);
    setDeleteOpened(true);
  };

  return (
    <>
      <AddHostModal
        opened={addOpened}
        candidates={candidates}
        onClose={() => setAddOpened(false)}
        onAdd={(id) => persist(() => data.addHost(id), t("apAdded"), t) && setAddOpened(false)}
      />
      <DeleteHostModal
        opened={deleteOpened}
        host={deleting}
        upcoming={deleting ? upcomingOf(data.host(deleting.id)) : []}
        onClose={() => setDeleteOpened(false)}
        onDelete={(id) => persist(() => data.removeHost(id), t("apDeleted"), t) && setDeleteOpened(false)}
      />

      <PageHeader eyebrow={t("apRecords")} title={t("apHosts")}>
        <Autocomplete
          mt={16}
          maw={438}
          label={t("apSearchLabel")}
          placeholder={t("apSearchPh")}
          data={suggestions}
          value={query}
          onChange={(v) => setFilters({ query: v, page: 1 })}
          radius="md"
          leftSection={<Search size={16} />}
          rightSection={<ChevronDown size={16} />}
          rightSectionPointerEvents="none"
          limit={8}
          comboboxProps={{ withinPortal: true }}
        />
      </PageHeader>

      <Box {...panel}>
        <Stack gap="16px">
          <Group>
            <Button h={36} px={16} fw={400} radius="md" onClick={() => setAddOpened(true)}>
              {t("apAdd")}
            </Button>
          </Group>

          <Text c="dimmed">
            {t("apCount")}: {filtered.length}
          </Text>

          <ScrollArea type="auto">
            <Table className="du-ap-table" miw={880} verticalSpacing={12} horizontalSpacing={12}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{t("apEmployee")}</Table.Th>
                  <Table.Th>{t("apEmail")}</Table.Th>
                  <Table.Th w={240}>{t("apDepartment")}</Table.Th>
                  <Table.Th>{t("apPosition")}</Table.Th>
                  <Table.Th w={40} aria-label={t("actions")} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((e) => (
                  <Table.Tr key={e.id}>
                    <Table.Td>
                      <Anchor component="button" type="button" fz="sm" fw={600} c="brand.6" ta="left" onClick={() => onOpen(e.id)}>
                        {e.name}
                      </Anchor>
                    </Table.Td>
                    <Table.Td>{e.email}</Table.Td>
                    <Table.Td>{e.department}</Table.Td>
                    <Table.Td>{e.position}</Table.Td>
                    <Table.Td>
                      <ActionIcon variant="subtle" color="red" size={24} aria-label={t("apDeleteAria")(e.name)} onClick={() => openDelete(e)}>
                        <Trash2 size={16} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {rows.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={5} ta="center" c="dimmed">
                      {t("apEmpty")}
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>

          <ListFooter
            total={hosts.length}
            page={current}
            pages={pages}
            perPage={perPage}
            onPage={(p) => setFilters({ page: p })}
            onPerPage={(n) => setFilters({ perPage: n, page: 1 })}
          />
        </Stack>
      </Box>
    </>
  );
}
