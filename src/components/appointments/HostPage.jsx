import { useState } from "react";
import { Box, Tabs } from "@mantine/core";
import { useI18n } from "../../i18n";
import PageHeader from "../PageHeader";
import { employeeById } from "./HostsPage";
import HostSettingsTab, { settingsErrors } from "./HostSettingsTab";
import HostHoursTab, { hoursValid } from "./HostHoursTab";
import HostScheduleTab from "./HostScheduleTab";
import HostOffTab from "./HostOffTab";
import HostHistoryTab from "./HostHistoryTab";
import { panel, persist, SavePanel } from "./ui";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Host card (Figma 81:18904 and the following frames): breadcrumbs, header and tabs. */
export default function HostPage({ id, data, tab, onTabChange, onBack }) {
  const { t } = useI18n();
  const employee = employeeById.get(id);
  const host = data.host(id);
  // drafts survive switching tabs; saved separately per tab
  const [settings, setSettings] = useState(host.settings);
  const [hours, setHours] = useState(host.hours);

  const settingsDirty = !same(settings, host.settings);
  const hoursDirty = !same(hours, host.hours);
  const settingsOk = Object.keys(settingsErrors(settings, t)).length === 0;
  const hoursOk = hoursValid(hours);

  const save =
    tab === "settings"
      ? { disabled: !settingsDirty || !settingsOk, run: () => persist(() => data.saveSettings(id, settings), t("saved"), t) }
      : tab === "hours"
        ? { disabled: !hoursDirty || !hoursOk, run: () => persist(() => data.saveHours(id, hours), t("saved"), t) }
        : null;

  return (
    <>
      <PageHeader
        crumbs={[{ label: t("apRecords"), onClick: onBack }, { label: t("apHosts"), onClick: onBack }, { label: employee.name }]}
        eyebrow={t("apHosts")}
        title={employee.name}
      />

      <Box {...panel}>
        <Tabs value={tab} onChange={onTabChange} keepMounted={false}>
          <Tabs.List mb="16px">
            <Tabs.Tab value="schedule">{t("apTabSchedule")}</Tabs.Tab>
            <Tabs.Tab value="settings">{t("apTabSettings")}</Tabs.Tab>
            <Tabs.Tab value="hours">{t("apTabHours")}</Tabs.Tab>
            <Tabs.Tab value="off">{t("apTabOff")}</Tabs.Tab>
            <Tabs.Tab value="history">{t("apTabHistory")}</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="settings">
            <HostSettingsTab employee={employee} value={settings} onChange={setSettings} showErrors />
          </Tabs.Panel>
          <Tabs.Panel value="hours">
            <HostHoursTab value={hours} onChange={setHours} />
          </Tabs.Panel>
          <Tabs.Panel value="schedule">
            <HostScheduleTab host={host} onStatus={(apptId, status) => data.setStatus(id, apptId, status)} />
          </Tabs.Panel>
          <Tabs.Panel value="off">
            <HostOffTab host={host} onAdd={(item) => data.addOff(id, item)} onRemove={(offId) => data.removeOff(id, offId)} />
          </Tabs.Panel>
          <Tabs.Panel value="history">
            <HostHistoryTab host={host} onStatus={(apptId, status) => data.setStatus(id, apptId, status)} />
          </Tabs.Panel>
        </Tabs>
      </Box>

      {save && <SavePanel disabled={save.disabled} onSave={save.run} />}
    </>
  );
}
