import { useEffect, useState } from "react";
import { Stack, Tabs } from "@mantine/core";
import { useI18n } from "../../i18n";
import FeesModule from "./FeesModule";
import CreditsModule from "./CreditsModule";

/**
 * «Стоимость обучения» (education_fees): one page with tabs «Стоимость обучения» / «Тарифы за академический кредит».
 * Tabs live in the list header; both tabs stay mounted so each keeps its filters and screen while the other is shown.
 */
export default function EducationFeesModule({ home }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("fees");
  useEffect(() => setTab("fees"), [home]);

  const tabs = (
    <Tabs value={tab} onChange={setTab} mt={16}>
      <Tabs.List>
        <Tabs.Tab value="fees">{t("efTabFees")}</Tabs.Tab>
        <Tabs.Tab value="credits">{t("efTabCredit")}</Tabs.Tab>
      </Tabs.List>
    </Tabs>
  );

  return (
    <>
      <Stack gap="16px" display={tab === "fees" ? undefined : "none"}>
        <FeesModule home={home} tabs={tabs} />
      </Stack>
      <Stack gap="16px" display={tab === "credits" ? undefined : "none"}>
        <CreditsModule home={home} tabs={tabs} />
      </Stack>
    </>
  );
}
