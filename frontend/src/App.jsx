import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProductList from "./pages/Products";
import CreateProduct from "./pages/CreateProduct";
import UpdateProduct from "./pages/UpdateProduct";
import CategoryList from "./pages/Categories";
import CreateCategory from "./pages/CreateCategory";
import UpdateCategory from "./pages/UpdateCategory";
import CategoryDetail from "./pages/CategoryDetail";
import ProductDetail from "./pages/ProductDetail";
import ProviderList from "./pages/Providers";
import CreateProvider from "./pages/CreateProvider";
import UpdateProvider from "./pages/UpdateProvider";
import ProviderDetail from "./pages/ProviderDetail";
import EntryList from "./pages/Entrys";
import EntryDetail from "./pages/EntryDetail";
import CreateEntry from "./pages/CreateEntry";
import ExitList from "./pages/Exits";
import CreateExit from "./pages/CreateExit";
import UpdateEntry from "./pages/UpdateEntry";
import UpdateExit from "./pages/UpdateExit";
import MovementsHistory from "./pages/MovementHistory";
import { useState } from "react";

export default function App() {
  const [isAutenticated, setIsAutenticated] = useState(
    localStorage.getItem("access_token")
  )
  if (!isAutenticated) {
    return <Login onLoginSuccess = {() => setIsAutenticated(true)} />
  }

  return <>
    <MovementsHistory />
    <button onClick = {() => {localStorage.removeItem("access_token"); setIsAutenticated(false);}}>Cerrar sesión</button>
  </>
}