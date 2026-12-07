import { useEffect, useState } from "react";
import { useHostsData } from "../../appointments/store";
import HostsPage from "./HostsPage";
import HostPage from "./HostPage";

/**
 * «Записи → Принимающая сторона»: list → host card. Navigation is state (no router); list filters are kept here
 * so they survive opening a host and coming back. `home` changes when the sidebar tab is clicked → back to the list.
 */
export default function AppointmentsModule({ home }) {
  const data = useHostsData();
  const [hostId, setHostId] = useState(null);
  const [tab, setTab] = useState("schedule");
  const [filters, setFilters] = useState({ query: "", page: 1, perPage: 30 });

  useEffect(() => setHostId(null), [home]);

  const open = (id) => {
    setHostId(id);
    setTab("schedule");
    window.scrollTo(0, 0);
  };

  if (hostId && data.ids.includes(hostId)) {
    return <HostPage key={hostId} id={hostId} data={data} tab={tab} onTabChange={setTab} onBack={() => setHostId(null)} />;
  }
  return <HostsPage data={data} filters={filters} onFiltersChange={setFilters} onOpen={open} />;
}
