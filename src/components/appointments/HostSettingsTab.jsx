import { useState } from "react";
import { Box, Group, MultiSelect, Select, Stack, Text, TextInput } from "@mantine/core";
import { ChevronDown, Settings, UsersRound } from "lucide-react";
import { useI18n } from "../../i18n";
import { POSITIONS } from "../../appointments/demo";
import { SectionTitle } from "./ui";

const DURATIONS = ["15", "30", "45", "60", "90"];
const chevron = { rightSection: <ChevronDown size={16} />, rightSectionPointerEvents: "none", radius: "md", comboboxProps: { withinPortal: true } };
const select = { ...chevron, allowDeselect: false };

export function settingsErrors(v, t) {
  const errors = {};
  if (v.format !== "online" && !v.room.trim()) errors.room = t("apRequired");
  if (Number(v.maxDuration) < Number(v.minDuration)) errors.maxDuration = t("apMaxLessMin");
  if (v.audience.length === 0) errors.audience = t("apPickAudience");
  return errors;
}

/** Figma 81:18904 «Общие настройки». Controlled: the page keeps the draft and saves it. */
export default function HostSettingsTab({ employee, value, onChange, showErrors }) {
  const { t } = useI18n();
  const set = (patch) => onChange({ ...value, ...patch });
  const errors = showErrors ? settingsErrors(value, t) : {};
  const online = value.format === "online";
  const forStudents = value.audience.includes("student");
  const forStaff = value.audience.includes("employee");
  const durations = DURATIONS.map((d) => ({ value: d, label: t("apMinutes")(d) }));

  return (
    <Stack gap="16px">
      <SectionTitle icon={Settings}>{t("apTabSettings")}</SectionTitle>

      <Box>
        <Text fz="sm" lh="20px" mb={4}>
          {t("apPosition")}
        </Text>
        <Text fz="sm" lh="20px" fw={600}>
          {employee.position}
        </Text>
      </Box>

      <Group gap="16px" align="flex-start">
        <Select
          {...select}
          w={250}
          withAsterisk
          label={t("apFormat")}
          data={[
            { value: "offline", label: t("apFormatOffline") },
            { value: "online", label: t("apFormatOnline") },
            { value: "mixed", label: t("apFormatMixed") },
          ]}
          value={value.format}
          onChange={(format) => set({ format })}
        />
        <TextInput
          w={250}
          radius="md"
          withAsterisk={!online}
          label={online ? t("apMeetingLink") : t("apRoom")}
          placeholder={online ? t("apMeetingLinkPh") : t("apRoomPh")}
          value={value.room}
          onChange={(e) => set({ room: e.currentTarget.value })}
          error={errors.room}
        />
      </Group>

      <Box role="group" aria-labelledby="ap-duration">
        <Text id="ap-duration" fz="sm" lh="20px" fw={600}>
          {t("apDuration")}
          <Text span c="red">
            {" *"}
          </Text>
        </Text>
        <Group gap="16px" align="flex-start">
          <Select
            {...select}
            w={100}
            description={t("apMin")}
            data={durations}
            value={value.minDuration}
            onChange={(minDuration) => set({ minDuration })}
            aria-label={`${t("apDuration")}: ${t("apMin")}`}
          />
          <Select
            {...select}
            w={100}
            description={t("apMax")}
            data={durations}
            value={value.maxDuration}
            onChange={(maxDuration) => set({ maxDuration })}
            error={errors.maxDuration}
            aria-label={`${t("apDuration")}: ${t("apMax")}`}
            styles={{ error: { whiteSpace: "nowrap" } }}
          />
        </Group>
      </Box>

      <SectionTitle icon={UsersRound} line>
        {t("apAudience")}
      </SectionTitle>

      <Group gap="16px" align="flex-start">
        <MultiSelect
          {...chevron}
          w={358}
          withAsterisk
          label={t("apStatus")}
          data={[
            { value: "student", label: t("apStudent") },
            { value: "employee", label: t("apStaff") },
          ]}
          value={value.audience}
          onChange={(audience) => set({ audience })}
          error={errors.audience}
        />
        <Select
          {...select}
          w={250}
          withAsterisk
          label={t("apDegree")}
          description={forStudents ? undefined : t("apDegreeForStudents")}
          disabled={!forStudents}
          data={[
            { value: "all", label: t("apAll") },
            { value: "bachelor", label: t("apBachelor") },
            { value: "master", label: t("apMaster") },
            { value: "doctor", label: t("apDoctor") },
          ]}
          value={value.degree}
          onChange={(degree) => set({ degree })}
        />
        <Select
          {...select}
          w={250}
          withAsterisk
          label={t("apPosition")}
          description={forStaff ? undefined : t("apPositionForStaff")}
          disabled={!forStaff}
          data={[{ value: "all", label: t("apAll") }, ...POSITIONS]}
          value={value.position}
          onChange={(position) => set({ position })}
        />
      </Group>
    </Stack>
  );
}
