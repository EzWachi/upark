"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono, type NombreIcono } from "@/components/iconos";

type Enlace = { href: string; texto: string; icono: NombreIcono; cuenta?: number };

/** Navegación lateral del admin; marca la sección actual. */
export function NavAdmin({ superAdmin, pendientes }: { superAdmin: boolean; pendientes: number }) {
  const ruta = usePathname();
  const gestion: Enlace[] = [
    { href: "/admin", texto: "Resumen", icono: "inicio" },
    { href: "/admin/miembros", texto: "Miembros", icono: "miembros", cuenta: pendientes },
    { href: "/admin/guardas", texto: "Guardas", icono: "guardas" },
    { href: "/admin/invitaciones", texto: "Invitaciones", icono: "invitaciones" },
    { href: "/admin/reportes", texto: "Reporte de ocupación", icono: "reporte" },
    { href: "/guarda/buscar", texto: "Buscar vehículo", icono: "buscar" },
  ];
  const configuracion: Enlace[] = [
    { href: "/admin/parqueos", texto: "Parqueos y zonas", icono: "parqueos" },
    { href: "/admin/administradores", texto: "Administradores", icono: "administradores" },
  ];
  const activo = (href: string) => (href === "/admin" ? ruta === href : ruta.startsWith(href));

  const lista = (enlaces: Enlace[]) =>
    enlaces.map((e) => (
      <li key={e.href} className="shrink-0">
        <Link
          href={e.href}
          aria-current={activo(e.href) ? "page" : undefined}
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-suave transition-colors hover:bg-borde/60 hover:text-foreground aria-[current=page]:bg-superficie aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_1px_2px_rgb(60_45_25/0.08)]"
        >
          <Icono nombre={e.icono} className="size-[1.125rem] shrink-0" />
          <span className="flex-1">{e.texto}</span>
          {!!e.cuenta && (
            <span className="num rounded-md bg-marca px-1.5 text-xs font-semibold leading-5 text-marca-tinta">{e.cuenta}</span>
          )}
        </Link>
      </li>
    ));

  return (
    <nav aria-label="Administración" className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-6 lg:overflow-visible">
      <ul className="flex gap-1 lg:flex-col">{lista(gestion)}</ul>
      {superAdmin && (
        <div className="flex gap-1 lg:flex-col">
          <p className="hidden px-2.5 pb-1 text-xs font-medium text-tenue lg:block">Configuración</p>
          <ul className="flex gap-1 lg:flex-col">{lista(configuracion)}</ul>
        </div>
      )}
    </nav>
  );
}
