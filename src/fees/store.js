import { useState } from 'react';
import { seedRecords, seedCreditRecords } from './demo';

export class DuplicateError extends Error {}

/** A localStorage-backed list of records; `sameKey` defines duplicates. Mutations throw DuplicateError or a storage error. */
function makeStore(key, seed, sameKey, isRecord) {
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(data) && data.every(isRecord)) return data;
    } catch { /* fall back to the demo */ }
    return seed();
  };
  return function useStore() {
    const [records, setRecords] = useState(read);
    const save = (next) => {
      localStorage.setItem(key, JSON.stringify(next));
      setRecords(next);
    };
    const assertUnique = (rec, exceptId) => {
      if (records.some((r) => r.id !== exceptId && sameKey(r, rec))) throw new DuplicateError();
    };
    return {
      records,
      add: (rec) => {
        assertUnique(rec);
        const created = { ...rec, id: `r${Date.now()}` };
        save([created, ...records]);
        return created;
      },
      update: (id, rec) => {
        assertUnique(rec, id);
        save(records.map((r) => (r.id === id ? { ...r, ...rec } : r)));
      },
      remove: (id) => save(records.filter((r) => r.id !== id)),
    };
  };
}

/** Annual tuition: same study year + programme + duration + admission year = the same tariff. */
export const useFees = makeStore(
  'du-fees-v1',
  seedRecords,
  (a, b) => a.studyYear === b.studyYear && a.programId === b.programId && a.durationId === b.durationId && a.admissionYear === b.admissionYear,
  (r) => r && r.id && r.studyYear && r.programId
);

/** Price of 1 academic credit: same study year + degree + credit fee type = the same tariff. */
export const useCreditFees = makeStore(
  'du-credit-fees-v1',
  seedCreditRecords,
  (a, b) => a.studyYear === b.studyYear && a.degreeId === b.degreeId && a.typeId === b.typeId,
  (r) => r && r.id && r.studyYear && r.degreeId && r.typeId
);
