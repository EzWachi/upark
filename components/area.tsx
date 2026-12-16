import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { signOut } from "@/lib/auth";
import { exigirRol } from "@/lib/auth/sesion";
import { db } from "@/lib/db";
import { ROL } from "@/lib/etiquetas";
import type { rol_usuario, usuarios } from "@/lib/generated/prisma/client";
import { Icono, Marca } from "@/components/iconos";
import { NavAdmin } from "@/components/nav-admin";

type Props = {
  titulo: string;
  /** Una línea bajo el título que dice para qué sirve la pantalla. */
  descripcion?: string;
  /** Enlace de regreso en pantallas de detalle. */
  volver?: { href: string; texto: string };
  roles: rol_usuario[];
  children: (usuario: usuarios) => ReactNode;
};

/**
 * Marco común de las áreas privadas: exige el rol y pone la navegación. Admin
 * y super admin tienen barra lateral; guarda y miembro, una barra superior.
 */
export function Area(props: Props) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Contenido {...props} />
    </Suspense>
  );
}

function Esqueleto() {
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-6 py-10" aria-busy>
      <div className="h-7 w-48 rounded-md bg-panel" />
      <div className="mt-3 h-4 w-72 rounded bg-panel" />
      <div className="mt-8 h-64 rounded-xl bg-panel" />
    </div>
  );
}

function Salir({ className }: { className: string }) {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}
    >
      <button className={className}>
        <Icono nombre="salir" className="size-4" />
        Cerrar sesión
      </button>
    </form>
  );
}

function Encabezado({ titulo, descripcion, volver }: Pick<Props, "titulo" | "descripcion" | "volver">) {
  return (
    <header className="mb-8">
      {volver && (
        <Link href={volver.href} className="mb-3 inline-flex items-center gap-1 text-sm text-suave hover:text-foreground">
          <Icono nombre="atras" className="size-4" />
          {volver.texto}
        </Link>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
      {descripcion && <p className="mt-1 max-w-[65ch] text-sm text-suave">{descripcion}</p>}
    </header>
  );
}

async function Contenido({ titulo, descripcion, volver, roles, children }: Props) {
  const usuario = await exigirRol(...roles);
  const esAdmin = usuario.rol === "admin" || usuario.rol === "super_admin";

  if (!esAdmin) {
    return (
      <>
        <div className="border-b border-borde bg-superficie">
          <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-4 px-6">
            <Link href="/" aria-label="UPark, inicio">
              <Marca />
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <span className="hidden text-suave sm:inline">{usuario.nombre}</span>
              <Salir className="btn btn-secundario btn-sm" />
            </div>
          </div>
        </div>
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          <Encabezado titulo={titulo} descripcion={descripcion} volver={volver} />
          {children(usuario)}
        </main>
      </>
    );
  }

  const pendientes = await db.usuarios.count({ where: { rol: "miembro", estado: "pendiente" } });
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="border-b border-borde bg-panel lg:border-r lg:border-b-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between px-5 pt-4 lg:pt-6 lg:pb-6">
          <Link href="/" aria-label="UPark, disponibilidad pública">
            <Marca />
          </Link>
          <Salir className="btn btn-secundario btn-sm lg:hidden" />
        </div>
        <div className="px-3 py-3 lg:flex-1 lg:py-0">
          <NavAdmin superAdmin={usuario.rol === "super_admin"} pendientes={pendientes} />
        </div>
        <div className="hidden border-t border-borde p-3 lg:block">
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-medium">{usuario.nombre}</p>
            <p className="truncate text-xs text-suave">
              {ROL[usuario.rol]} · {usuario.correo}
            </p>
          </div>
          <Salir className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-suave transition-colors hover:bg-borde/60 hover:text-foreground" />
        </div>
        </div>
      </aside>
      <main className="w-full min-w-0 px-6 py-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <Encabezado titulo={titulo} descripcion={descripcion} volver={volver} />
          {children(usuario)}
        </div>
      </main>
    </div>
  );
}
