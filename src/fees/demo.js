// Demo dictionaries and records for «Стоимость обучения» (education_fees); no backend.
// Dictionary values are backend data (RU), like other demo data in the project.

/** «Образовательные программы» (educational_programs, status = 1) with the degree they belong to. */
export const PROGRAMS = [
  { id: 'p1', name: 'Программная инженерия', degreeId: 'bachelor' },
  { id: 'p2', name: 'Кибербезопасность', degreeId: 'bachelor' },
  { id: 'p3', name: 'Анализ больших данных', degreeId: 'bachelor' },
  { id: 'p4', name: 'Медиатехнологии', degreeId: 'bachelor' },
  { id: 'p5', name: 'Цифровая журналистика', degreeId: 'bachelor' },
  { id: 'p6', name: 'IT-менеджмент', degreeId: 'bachelor' },
  { id: 'p7', name: 'Компьютерные науки', degreeId: 'master' },
  { id: 'p8', name: 'Цифровая трансформация', degreeId: 'master' },
  { id: 'p9', name: 'Прикладная кибербезопасность', degreeId: 'master' },
  { id: 'p10', name: 'Информационные системы', degreeId: 'doctor' },
];

export const DEGREES = { bachelor: 'Бакалавриат', master: 'Магистратура', doctor: 'Докторантура' };

/** «Сроки обучения» (student_training_duration), filtered by the programme's degree. */
export const DURATIONS = [
  { id: 'b3', label: '3 года', degreeId: 'bachelor' },
  { id: 'b4', label: '4 года', degreeId: 'bachelor' },
  { id: 'm1', label: '1 год', degreeId: 'master' },
  { id: 'm15', label: '1,5 года', degreeId: 'master' },
  { id: 'm2', label: '2 года', degreeId: 'master' },
  { id: 'd3', label: '3 года', degreeId: 'doctor' },
];

/** «Тип расчета стоимости за обучение» (education_pricing_types). Only the annual type is used for now. */
export const PRICING_TYPES = [{ id: 'annual', label: 'Годовая стоимость' }];

export const programById = new Map(PROGRAMS.map((p) => [p.id, p]));
export const durationById = new Map(DURATIONS.map((d) => [d.id, d]));
export const durationsFor = (programId) => {
  const p = programById.get(programId);
  return p ? DURATIONS.filter((d) => d.degreeId === p.degreeId) : DURATIONS;
};

/** Current study year «гггг-гггг»: a new year starts in September. */
export function currentStudyYear(now = new Date()) {
  const y = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return `${y}-${y + 1}`;
}
/** 2019-2020 … current, newest first. */
export function studyYears(now = new Date()) {
  const last = Number(currentStudyYear(now).slice(0, 4));
  const out = [];
  for (let y = last; y >= 2019; y--) out.push(`${y}-${y + 1}`);
  return out;
}

export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 9_999_999;

const BASE = { bachelor: 2_950_000, master: 3_400_000, doctor: 4_200_000 };
const MAIN_DURATION = { bachelor: 'b4', master: 'm2', doctor: 'd3' };

/** Fees for the last five study years: each programme, its main duration, first-year and second-year cohorts. */
export function seedRecords(now = new Date()) {
  const years = studyYears(now).slice(0, 5).reverse();
  const out = [];
  years.forEach((studyYear, yi) => {
    for (const p of PROGRAMS) {
      // a cohort keeps the price of its admission year
      for (const back of [0, 1]) {
        const ai = yi - back;
        if (ai < 0) continue;
        const admissionYear = years[ai];
        const amount = Math.round((BASE[p.degreeId] * (1 + 0.06 * ai) + Number(p.id.slice(1)) * 20_000) / 10_000) * 10_000;
        out.push({
          id: `${p.id}-${studyYear}-${admissionYear}`,
          studyYear,
          programId: p.id,
          durationId: MAIN_DURATION[p.degreeId],
          admissionYear,
          pricingTypeId: 'annual',
          amount,
        });
      }
    }
  });
  return out;
}

// ===== Tab «Тарифы за академический кредит» (education_credit_fees) =====

/** «Типы стоимости одного академического кредита» (credit-fee-types, status = true). */
export const CREDIT_FEE_TYPES = [
  { id: 'retake', label: 'Повторное изучение дисциплины' },
  { id: 'summer', label: 'Летний семестр' },
  { id: 'extra', label: 'Кредиты сверх учебного плана' },
  { id: 'difference', label: 'Академическая разница' },
];
export const creditTypeById = new Map(CREDIT_FEE_TYPES.map((t) => [t.id, t]));

export const MAX_CREDIT_AMOUNT = 999_999;

const CREDIT_BASE = { bachelor: 35_000, master: 45_000, doctor: 55_000 };
const TYPE_RATE = { retake: 1, summer: 1.1, extra: 1, difference: 0.9 };

/** Credit prices for the last five study years: every degree × every type; foreigners pay 1.5×. Only the current year can be deleted. */
export function seedCreditRecords(now = new Date()) {
  const years = studyYears(now).slice(0, 5).reverse();
  const out = [];
  years.forEach((studyYear, yi) => {
    for (const degreeId of Object.keys(DEGREES)) {
      for (const type of CREDIT_FEE_TYPES) {
        const amount = Math.round((CREDIT_BASE[degreeId] * TYPE_RATE[type.id] * (1 + 0.05 * yi)) / 500) * 500;
        out.push({
          id: `c-${studyYear}-${degreeId}-${type.id}`,
          studyYear,
          degreeId,
          typeId: type.id,
          amount,
          foreignAmount: Math.round((amount * 1.5) / 500) * 500,
          // past years' rates are already used in billing — the API reports them as not deletable
          isDeletable: yi === years.length - 1,
        });
      }
    }
  });
  return out;
}
