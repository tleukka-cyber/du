import { useEffect, useState } from "react";
import { useI18n } from "../../i18n";
import { DEGREES, PRICING_TYPES, programById, durationById } from "../../fees/demo";
import { useFees } from "../../fees/store";
import FeesList, { defaultFilters, formatAmount } from "./FeesList";
import FeeForm, { emptyFee } from "./FeeForm";
import { RecordPage, CardActions, Field, DeleteRecordModal } from "./RecordPage";
import { persist } from "../appointments/ui";

/**
 * Tab «Стоимость обучения» of the «Стоимость обучения» page (Confluence DWV «UC. Education Fees»), flow as in the mock-ups:
 * list → add → card («Запись добавлена»); card → edit → list («Изменения успешно сохранены»); card → delete → list.
 * Filters survive opening a record.
 */
export default function FeesModule({ home, tabs }) {
  const { t } = useI18n();
  const fees = useFees();
  const [screen, setScreen] = useState({ name: "list" });
  const [filters, setFilters] = useState(defaultFilters);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => setScreen({ name: "list" }), [home]);
  const go = (next) => {
    setConfirm(false);
    setScreen(next);
    window.scrollTo(0, 0);
  };
  const toList = () => go({ name: "list" });
  const crumbs = (...rest) => [{ label: t("efUniversityData"), onClick: toList }, { label: t("efTabFees"), onClick: toList }, ...rest];

  if (screen.name === "add") {
    return (
      <FeeForm
        key="add"
        initial={emptyFee()}
        crumbs={crumbs({ label: t("efFeeAddCrumb") })}
        eyebrow={t("efTabFees")}
        title={t("efFeeAddTitle")}
        successKey="efAdded"
        onCancel={toList}
        onSubmit={(rec) => go({ name: "card", id: fees.add(rec).id })}
      />
    );
  }

  const record = fees.records.find((r) => r.id === screen.id);
  if (!record || screen.name === "list") {
    return <FeesList tabs={tabs} records={fees.records} filters={filters} onFiltersChange={setFilters} onAdd={() => go({ name: "add" })} onOpen={(id) => go({ name: "card", id })} />;
  }

  const program = programById.get(record.programId);
  const name = `${program.name} · ${record.studyYear}`;
  const toCard = () => go({ name: "card", id: record.id });

  if (screen.name === "edit") {
    return (
      <FeeForm
        key={`edit-${record.id}`}
        initial={record}
        crumbs={crumbs({ label: name, onClick: toCard })}
        eyebrow={t("efTabFees")}
        title={name}
        successKey="efSaved"
        onCancel={toCard}
        onSubmit={(rec) => {
          fees.update(record.id, rec);
          toList();
        }}
      />
    );
  }

  return (
    <>
      <RecordPage
        crumbs={crumbs({ label: name })}
        eyebrow={t("efTabFees")}
        title={name}
        section={t("efFeeSection")}
        actions={<CardActions onEdit={() => go({ name: "edit", id: record.id })} onDelete={() => setConfirm(true)} />}
      >
        <Field label={t("efStudyYear")} value={record.studyYear} />
        <Field label={t("efProgram")} value={`${program.name} · ${DEGREES[program.degreeId]}`} />
        <Field label={t("efDuration")} value={durationById.get(record.durationId)?.label} />
        <Field label={t("efAdmissionYear")} value={record.admissionYear} />
        <Field label={t("efPricingType")} value={PRICING_TYPES.find((p) => p.id === record.pricingTypeId)?.label} />
        <Field label={t("efAmount")} value={formatAmount(record.amount)} />
      </RecordPage>
      <DeleteRecordModal
        opened={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => persist(() => fees.remove(record.id), t("efDeleted"), t) && toList()}
      />
    </>
  );
}
