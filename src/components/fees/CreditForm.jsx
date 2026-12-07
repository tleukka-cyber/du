import { useState } from "react";
import { Alert, Group, NumberInput, Select, Tooltip } from "@mantine/core";
import { ChevronDown, Info } from "lucide-react";
import { useI18n } from "../../i18n";
import { DEGREES, CREDIT_FEE_TYPES, studyYears, currentStudyYear, MIN_AMOUNT, MAX_CREDIT_AMOUNT } from "../../fees/demo";
import { DuplicateError } from "../../fees/store";
import { toast } from "../appointments/ui";
import { RecordPage, FormButtons } from "./RecordPage";

const select = { radius: "md", allowDeselect: false, rightSection: <ChevronDown size={16} />, rightSectionPointerEvents: "none", comboboxProps: { withinPortal: true } };
const money = {
  radius: "md",
  withAsterisk: true,
  placeholder: "0",
  min: MIN_AMOUNT,
  max: MAX_CREDIT_AMOUNT,
  clampBehavior: "strict",
  allowNegative: false,
  allowDecimal: false,
  thousandSeparator: " ",
  suffix: " ₸",
  hideControls: true,
  inputWrapperOrder: ["label", "input", "description", "error"],
};

export const emptyCredit = () => ({ studyYear: currentStudyYear(), degreeId: null, typeId: null, amount: "", foreignAmount: "" });

const inRange = (n) => Number.isInteger(n) && n >= MIN_AMOUNT && n <= MAX_CREDIT_AMOUNT;
const valid = (v) => v.studyYear && v.degreeId && v.typeId && inRange(v.amount) && inRange(v.foreignAmount);
const num = (x) => (x === "" ? "" : Number(x));

/**
 * EF.UC «Добавление записи о стоимости 1 академического кредита» and «Редактирование записи»: one panel «Настройки тарифа»,
 * fields in two columns, «Отмена» / «Сохранить» at the bottom right; «Сохранить» is disabled until every required field is filled.
 */
export default function CreditForm({ initial, crumbs, eyebrow, title, onSubmit, onCancel, successKey }) {
  const { t } = useI18n();
  const [v, setV] = useState(initial);
  const [error, setError] = useState(null);
  const set = (patch) => {
    setError(null);
    setV((prev) => ({ ...prev, ...patch }));
  };

  const submit = () => {
    try {
      onSubmit({ ...v });
      toast(t(successKey));
    } catch (e) {
      setError(e instanceof DuplicateError ? t("efCreditDuplicate") : t("efSaveFailed"));
    }
  };

  return (
    <RecordPage
      crumbs={crumbs}
      eyebrow={eyebrow}
      title={title}
      section={t("efCreditSection")}
      footer={<FormButtons canSave={valid(v)} onSave={submit} onCancel={onCancel} />}
    >
      <Select {...select} withAsterisk label={t("efStudyYear")} data={studyYears()} value={v.studyYear} onChange={(studyYear) => set({ studyYear })} />
      <Select
        {...select}
        withAsterisk
        label={t("efDegree")}
        placeholder={t("efNotSelected")}
        data={Object.entries(DEGREES).map(([value, label]) => ({ value, label }))}
        value={v.degreeId}
        onChange={(degreeId) => set({ degreeId })}
      />
      <Select
        {...select}
        withAsterisk
        label={t("efCreditType")}
        placeholder={t("efNotSelected")}
        data={CREDIT_FEE_TYPES.map((x) => ({ value: x.id, label: x.label }))}
        value={v.typeId}
        onChange={(typeId) => set({ typeId })}
        style={{ gridColumn: "1 / -1" }}
      />
      <NumberInput {...money} label={t("efCreditAmount")} description={t("efCreditRange")} value={v.amount} onChange={(x) => set({ amount: num(x) })} />
      <NumberInput
        {...money}
        label={
          <Group gap={4} wrap="nowrap" component="span" style={{ display: "inline-flex" }}>
            {t("efCreditForeignAmount")}
            <Tooltip label={t("efCreditForeignHint")} multiline w={300} withArrow position="top">
              <Info size={14} color="var(--mantine-color-dimmed)" style={{ flex: "none", cursor: "help" }} aria-label={t("efCreditForeignHint")} />
            </Tooltip>
          </Group>
        }
        description={t("efCreditRange")}
        value={v.foreignAmount}
        onChange={(x) => set({ foreignAmount: num(x) })}
        styles={{ label: { whiteSpace: "normal" } }}
      />
      {error && (
        <Alert color="red" radius="md" p="8px 12px" style={{ gridColumn: "1 / -1" }}>
          {error}
        </Alert>
      )}
    </RecordPage>
  );
}
