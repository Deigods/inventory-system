import { Outlet, Link } from "react-router-dom";

export default function Home() {
    return (
        <>
            <nav>
                <Link to="/">Dashboard</Link>
                {" | "}
                <Link to="/products">Productos</Link>
                {" | "}
                <Link to="/categories">Categorías</Link>
                {" | "}
                <Link to="/providers">Proveedores</Link>
                {" | "}
                <Link to="/entries">Entradas</Link>
                {" | "}
                <Link to="/exits">Salidas</Link>
                {" | "}
                <Link to="/movements">Historial</Link>
            </nav>

            <main>
                <Outlet />
            </main>
        </>
    );
}
