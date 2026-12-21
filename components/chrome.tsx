"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChartNoAxesColumnIncreasing,
  House,
  Library,
  Route,
} from "lucide-react";
import { useState } from "react";
import { useCourse } from "./store";
const nav = [
  { to: "/", name: "Inicio", icon: House },
  { to: "/ruta", name: "Ruta", icon: Route },
  { to: "/biblioteca", name: "Biblioteca", icon: Library },
];
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Trama, inicio">
      <span className="logomark" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} style={{ transform: "rotate(" + i * 45 + "deg)" }} />
        ))}
      </span>
      Trama<span className="brandPeriod">.</span>
    </Link>
  );
}
export function Header() {
  const path = usePathname(),
    [open, show] = useState(false),
    { warning } = useCourse();
  return (
    <>
      <a href="#principal" className="skip">
        Saltar al contenido
      </a>
      <header>
        <div className="bar">
          <Brand />
          <nav
            aria-label="Navegación principal"
            className={open ? "expanded" : ""}
          >
            {nav.map((n) => {
              const active =
                path === n.to ||
                (n.to === "/ruta" && path.startsWith("/ruta")) ||
                (n.to === "/biblioteca" && /^\/(biblioteca|modulo|leccion|glosario)(\/|$)/.test(path));
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={active ? "active" : ""}
                  href={n.to}
                  key={n.to}
                  onClick={() => show(false)}
                >
                  <n.icon size={16} />
                  {n.name}
                </Link>
              );
            })}
          </nav>
          <Link
            onClick={() => show(false)}
            href="/progreso"
            className={
              "progressLink " + (path === "/progreso" ? "current" : "")
            }
          >
            <ChartNoAxesColumnIncreasing size={16} /> Mi progreso
          </Link>
          <button
            className="menuToggle"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => show(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {warning && (
        <p className="warning" role="status">
          {warning}
        </p>
      )}
    </>
  );
}
