import { useState } from 'react';
import { EMPLOYEES, INITIAL_HOSTS, seedHost } from './demo';
import { stamp, today, fromMin } from './time';

const KEY = 'du-hosts-v3';
const known = new Set(EMPLOYEES.map((e) => e.id));

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(data?.ids) && data.ids.every((id) => known.has(id)) && data.hosts && typeof data.hosts === 'object') return data;
  } catch { /* fall back to the demo */ }
  return { ids: INITIAL_HOSTS, hosts: {} };
}

/** Upcoming active appointments (pending / confirmed, not finished yet) — they block deleting the host. */
export function upcomingOf(host) {
  const now = new Date();
  const nowStamp = stamp(today(), fromMin(now.getHours() * 60 + now.getMinutes()));
  return host.appointments
    .filter((a) => (a.status === 'pending' || a.status === 'confirmed') && stamp(a.date, a.end) > nowStamp)
    .sort((a, b) => stamp(a.date, a.start) - stamp(b.date, b.start));
}

/**
 * Hosts and their per-host data (settings, weekly hours, unavailability, appointments), persisted in localStorage.
 * Hosts without saved data use deterministic demo data. Mutations throw if storage is unavailable.
 */
export function useHostsData() {
  const [state, setState] = useState(read);
  const save = (next) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setState(next);
  };
  const host = (id) => state.hosts[id] ?? seedHost(id);
  const updateHost = (id, patch) => save({ ...state, hosts: { ...state.hosts, [id]: { ...host(id), ...patch } } });

  return {
    ids: state.ids,
    host,
    addHost: (id) => save({ ...state, ids: [id, ...state.ids] }),
    removeHost: (id) => {
      const hosts = { ...state.hosts };
      delete hosts[id];
      save({ ids: state.ids.filter((x) => x !== id), hosts });
    },
    saveSettings: (id, settings) => updateHost(id, { settings }),
    saveHours: (id, hours) => updateHost(id, { hours }),
    addOff: (id, item) => updateHost(id, { off: [{ id: `${id}-off${Date.now()}`, ...item }, ...host(id).off] }),
    removeOff: (id, offId) => updateHost(id, { off: host(id).off.filter((o) => o.id !== offId) }),
    setStatus: (id, apptId, status) =>
      updateHost(id, { appointments: host(id).appointments.map((a) => (a.id === apptId ? { ...a, status } : a)) }),
  };
}
