import Login from "./pages/Login";
import Home from "./pages/Home";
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
import CreateEntry from "./pages/CreateEntry";
import EntryDetail from "./pages/EntryDetail";
import ExitList from "./pages/Exits";
import ExitDetail from "./pages/ExitDetail";
import CreateExit from "./pages/CreateExit";
import UpdateEntry from "./pages/UpdateEntry";
import UpdateExit from "./pages/UpdateExit";
import MovementsHistory from "./pages/MovementHistory";

import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import "./styles/Dashboard.css";

export default function App() {
    const [isAutenticated, setIsAutenticated] = useState(
        localStorage.getItem("access_token")
    );

    const cerrarSesion = () => {
        localStorage.removeItem("access_token");
        setIsAutenticated(false);
    };

    if (!isAutenticated) {
        return (
            <Login
                onLoginSuccess={() => setIsAutenticated(true)}
            />
        );
    }

    return (
        <Routes>
            <Route
                path="/"
                element={<Home onLogout={cerrarSesion} />}
            >
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />

                <Route path="products" element={<ProductList />} />
                <Route path="products/create" element={<CreateProduct />} />
                <Route path="products/:productId/detail" element={<ProductDetail />} />
                <Route path="products/:productId/edit" element={<UpdateProduct />} />

                <Route path="categories" element={<CategoryList />} />
                <Route path="categories/create" element={<CreateCategory />} />
                <Route path="categories/:categoriaId/detail" element={<CategoryDetail />} />
                <Route path="categories/:categoriaId/edit" element={<UpdateCategory />} />

                <Route path="providers" element={<ProviderList />} />
                <Route path="providers/create" element={<CreateProvider />} />
                <Route path="providers/:proveedorId/detail" element={<ProviderDetail />} />
                <Route path="providers/:proveedorId/edit" element={<UpdateProvider />} />

                <Route path="entries" element={<EntryList />} />
                <Route path="entries/create" element={<CreateEntry />} />
                <Route path="entries/:entryId/detail" element={<EntryDetail />} />
                <Route path="entries/:entryId/update" element={<UpdateEntry />} />

                <Route path="exits" element={<ExitList />} />
                <Route path="exits/create" element={<CreateExit />} />
                <Route path="exits/:exitId/detail" element={<ExitDetail />} />
                <Route path="exits/:exitId/update" element={<UpdateExit />} />

                <Route path="movements" element={<MovementsHistory />} />
            </Route>
        </Routes>
    );
}
