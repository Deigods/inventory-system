import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { useState } from "react";

export default function App() {
  const [isAutenticated, setIsAutenticated] = useState(
    localStorage.getItem("access_token")
  )
  if (!isAutenticated) {
    return <Login onLoginSuccess = {() => setIsAutenticated(true)} />
  }

  return <>
    <Dashboard />
    <button onClick = {() => {localStorage.removeItem("access_token"); setIsAutenticated(false);}}>Cerrar sesión</button>
  </>
}