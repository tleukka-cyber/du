import { useEffect, useState } from "react";
import { useI18n } from "../../i18n";
import { DEGREES, creditTypeById } from "../../fees/demo";
import { useCreditFees } from "../../fees/store";
import CreditsList, { defaultCreditFilters } from "./CreditsList";
import CreditForm, { emptyCredit } from "./CreditForm";
import { RecordPage, CardActions, Field, DeleteRecordModal } from "./RecordPage";
import { formatAmount } from "./FeesList";
import { persist } from "../appointments/ui";

/**
 * Tab «Тарифы за академический кредит» of the «Стоимость обучения» page (Confluence DWV, page 726630401), flow as in the mock-ups:
 * list → add → card; card → edit → list; card → delete → list. «Удалить» only when the record is deletable (`isDeletable`).
 * Filters survive opening a record.
 */
export default function CreditsModule({ home, tabs }) {
  const { t } = useI18n();
  const credits = useCreditFees();
  const [screen, setScreen] = useState({ name: "list" });
  const [filters, setFilters] = useState(defaultCreditFilters);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => setScreen({ name: "list" }), [home]);
  const go = (next) => {
    setConfirm(false);
    setScreen(next);
    window.scrollTo(0, 0);
  };
  const toList = () => go({ name: "list" });
  const crumbs = (...rest) => [{ label: t("efUniversityData"), onClick: toList }, { label: t("efTabCredit"), onClick: toList }, ...rest];

  if (screen.name === "add") {
    return (
      <CreditForm
        key="add"
        initial={emptyCredit()}
        crumbs={crumbs({ label: t("efCreditAddCrumb") })}
        eyebrow={t("efTabCredit")}
        title={t("efCreditAddTitle")}
        successKey="efAdded"
        onCancel={toList}
        onSubmit={(rec) => go({ name: "card", id: credits.add({ ...rec, isDeletable: true }).id })}
      />
    );
  }

  const record = credits.records.find((r) => r.id === screen.id);
  if (!record || screen.name === "list") {
    return (
      <CreditsList tabs={tabs} records={credits.records} filters={filters} onFiltersChange={setFilters} onAdd={() => go({ name: "add" })} onOpen={(id) => go({ name: "card", id })} />
    );
  }

  const type = creditTypeById.get(record.typeId)?.label;
  const name = `${DEGREES[record.degreeId]} · ${type}`;
  const toCard = () => go({ name: "card", id: record.id });

  if (screen.name === "edit") {
    return (
      <CreditForm
        key={`edit-${record.id}`}
        initial={record}
        crumbs={crumbs({ label: name, onClick: toCard })}
        eyebrow={t("efTabCredit")}
        title={name}
        successKey="efSaved"
        onCancel={toCard}
        onSubmit={(rec) => {
          credits.update(record.id, rec);
          toList();
        }}
      />
    );
  }

  return (
    <>
      <RecordPage
        crumbs={crumbs({ label: name })}
        eyebrow={t("efTabCredit")}
        title={name}
        section={t("efCreditSection")}
        actions={<CardActions onEdit={() => go({ name: "edit", id: record.id })} onDelete={record.isDeletable !== false ? () => setConfirm(true) : undefined} />}
      >
        <Field label={t("efStudyYear")} value={record.studyYear} />
        <Field label={t("efDegree")} value={DEGREES[record.degreeId]} />
        <Field label={t("efCreditType")} value={type} span />
        <Field label={t("efCreditAmount")} value={formatAmount(record.amount)} />
        <Field label={t("efCreditForeignAmount")} value={formatAmount(record.foreignAmount)} />
      </RecordPage>
      <DeleteRecordModal
        opened={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => persist(() => credits.remove(record.id), t("efDeleted"), t) && toList()}
      />
    </>
  );
}
