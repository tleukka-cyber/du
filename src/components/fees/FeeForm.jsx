import { useState } from "react";
import { Alert, NumberInput, Select } from "@mantine/core";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n";
import { PROGRAMS, PRICING_TYPES, durationsFor, studyYears, currentStudyYear, MIN_AMOUNT, MAX_AMOUNT } from "../../fees/demo";
import { DuplicateError } from "../../fees/store";
import { toast } from "../appointments/ui";
import { RecordPage, FormButtons } from "./RecordPage";
import { durationOptions } from "./FeesList";

const select = { radius: "md", allowDeselect: false, rightSection: <ChevronDown size={16} />, rightSectionPointerEvents: "none", comboboxProps: { withinPortal: true } };

export const emptyFee = () => ({
  studyYear: currentStudyYear(),
  programId: null,
  durationId: null,
  admissionYear: currentStudyYear(),
  pricingTypeId: "annual",
  amount: "",
});

const valid = (v) =>
  v.studyYear && v.programId && v.durationId && v.admissionYear && v.pricingTypeId && Number.isInteger(v.amount) && v.amount >= MIN_AMOUNT && v.amount <= MAX_AMOUNT;

/**
 * EF.UC «Добавление записи о стоимости обучения» and «Редактирование записи»: one panel «Настройки стоимости»,
 * fields in two columns, «Отмена» / «Сохранить» at the bottom right; «Сохранить» is disabled until every required field is filled.
 */
export default function FeeForm({ initial, crumbs, eyebrow, title, onSubmit, onCancel, successKey }) {
  const { t } = useI18n();
  const [v, setV] = useState(initial);
  const [error, setError] = useState(null);
  const set = (patch) => {
    setError(null);
    setV((prev) => ({ ...prev, ...patch }));
  };
  const years = studyYears().map((y) => ({ value: y, label: y }));
  const wrapperOrder = ["label", "input", "description", "error"];

  const submit = () => {
    try {
      onSubmit({ ...v });
      toast(t(successKey));
    } catch (e) {
      setError(e instanceof DuplicateError ? t("efDuplicate") : t("efSaveFailed"));
    }
  };

  return (
    <RecordPage
      crumbs={crumbs}
      eyebrow={eyebrow}
      title={title}
      section={t("efFeeSection")}
      footer={<FormButtons canSave={valid(v)} onSave={submit} onCancel={onCancel} />}
    >
      <Select {...select} withAsterisk label={t("efStudyYear")} data={years} value={v.studyYear} onChange={(studyYear) => set({ studyYear })} />
      <Select
        {...select}
        withAsterisk
        searchable
        label={t("efProgram")}
        placeholder={t("efNotSelected")}
        data={PROGRAMS.map((p) => ({ value: p.id, label: p.name }))}
        value={v.programId}
        onChange={(programId) => set({ programId, durationId: durationsFor(programId).some((d) => d.id === v.durationId) ? v.durationId : null })}
      />
      <Select
        {...select}
        withAsterisk
        label={t("efDuration")}
        placeholder={t("efNotSelected")}
        description={v.programId ? undefined : t("efPickProgramFirst")}
        inputWrapperOrder={wrapperOrder}
        disabled={!v.programId}
        data={v.programId ? durationOptions(v.programId, t, false) : []}
        value={v.durationId}
        onChange={(durationId) => set({ durationId })}
      />
      <Select {...select} withAsterisk label={t("efAdmissionYear")} data={years} value={v.admissionYear} onChange={(admissionYear) => set({ admissionYear })} />
      <Select
        {...select}
        withAsterisk
        disabled
        label={t("efPricingType")}
        data={PRICING_TYPES.map((p) => ({ value: p.id, label: p.label }))}
        value={v.pricingTypeId}
      />
      <NumberInput
        radius="md"
        withAsterisk
        label={t("efAmount")}
        description={t("efAmountRange")}
        inputWrapperOrder={wrapperOrder}
        placeholder="0"
        min={MIN_AMOUNT}
        max={MAX_AMOUNT}
        clampBehavior="strict"
        allowNegative={false}
        allowDecimal={false}
        thousandSeparator=" "
        suffix=" ₸"
        hideControls
        value={v.amount}
        onChange={(amount) => set({ amount: amount === "" ? "" : Number(amount) })}
      />
      {error && (
        <Alert color="red" radius="md" p="8px 12px" style={{ gridColumn: "1 / -1" }}>
          {error}
        </Alert>
      )}
    </RecordPage>
  );
}
