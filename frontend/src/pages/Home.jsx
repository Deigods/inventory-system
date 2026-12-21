import { Outlet, NavLink } from "react-router-dom";
import "../styles/Home.css";

const menu = [
    { to: "/", label: "Dashboard", icon: "▦", end: true },
    { to: "/products", label: "Productos", icon: "□" },
    { to: "/categories", label: "Categorías", icon: "◇" },
    { to: "/providers", label: "Proveedores", icon: "▤" },
    { to: "/entries", label: "Entradas", icon: "↓" },
    { to: "/exits", label: "Salidas", icon: "↑" },
    { to: "/movements", label: "Historial", icon: "◷" }
];

export default function Home({ onLogout }) {
    return (
        <div className="appLayout">
            <aside className="sidebar">
                <div className="brand">
                    <span>▦</span>
                    <h2>StockManager</h2>
                </div>

                <p className="menuTitle">MENÚ PRINCIPAL</p>

                <nav className="sideNav">
                    {menu.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                isActive ? "navItem active" : "navItem"
                            }
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                    <button className="logoutButton" onClick={onLogout}>
                        <span>⇥</span>
                        Cerrar sesión
                    </button>
                </nav>
            </aside>

            <div className="mainArea">
                <header className="topbar">
                    <span>Gestión de inventario</span>
                </header>

                <main className="pageContent">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
