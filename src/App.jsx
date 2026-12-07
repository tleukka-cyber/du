import { useState } from "react";
import AuthScreen from "./components/AuthScreen";
import Shell from "./components/Shell";

export default function App() {
  const [authed, setAuthed] = useState(() => { try { return sessionStorage.getItem('du-demo-authed') === 'true'; } catch { return false; } });
  const login = () => { try { sessionStorage.setItem('du-demo-authed', 'true'); } catch { /* demo session may be ephemeral */ } setAuthed(true); };
  const logout = () => { try { sessionStorage.removeItem('du-demo-authed'); } catch { /* ignore storage restrictions */ } setAuthed(false); };

  if (!authed) return <AuthScreen onLogin={login} />;
  return <Shell onLogout={logout} />;
}
