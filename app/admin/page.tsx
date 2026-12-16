import Link from "next/link";
import { Area } from "@/components/area";
import { Icono } from "@/components/iconos";
import { disponibilidadParqueos } from "@/lib/consultas/disponibilidad";
import { db } from "@/lib/db";
import { TIPO_PERSONA, fechaHoraTexto, horaTexto } from "@/lib/etiquetas";
import { libresParaPublico } from "@/lib/reglas/disponibilidad";

async function Resumen() {
  const ahora = new Date();
  const [pendientes, totalPendientes, miembros, guardas, proximas, parqueos] = await Promise.all([
    db.usuarios.findMany({ where: { rol: "miembro", estado: "pendiente" }, orderBy: { created_at: "asc" }, take: 5 }),
    db.usuarios.count({ where: { rol: "miembro", estado: "pendiente" } }),
    db.usuarios.count({ where: { rol: "miembro", estado: "aprobada" } }),
    db.usuarios.count({ where: { rol: "guarda", estado: "aprobada" } }),
    db.invitaciones.findMany({
      where: { cancelada_at: null, fin_at: { gt: ahora } },
      orderBy: { inicio_at: "asc" },
      take: 5,
      include: { zona: { include: { parqueo: true } }, reservas: { where: { estado: { not: "cancelada" } }, select: { id: true } } },
    }),
    disponibilidadParqueos(ahora),
  ]);
  const libres = parqueos.reduce((acc, p) => acc + libresParaPublico(p.total), 0);
  const capacidad = parqueos.reduce((acc, p) => acc + p.capacidad, 0);

  const cifras = [
    { texto: "Espacios libres ahora", valor: libres, detalle: `de ${capacidad}`, href: "/" },
    { texto: "Solicitudes pendientes", valor: totalPendientes, href: "/admin/miembros" },
    { texto: "Miembros activos", valor: miembros, href: "/admin/miembros" },
    { texto: "Guardas activos", valor: guardas, href: "/admin/guardas" },
  ];

  return (
    <div className="space-y-8">
      <dl className="tarjeta grid grid-cols-2 divide-borde overflow-hidden lg:grid-cols-4 lg:divide-x">
        {cifras.map((c) => (
          <Link key={c.texto} href={c.href} className="group px-5 py-4 transition-colors hover:bg-panel/60">
            <dt className="text-sm text-suave">{c.texto}</dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span className="num text-2xl font-semibold tracking-tight">{c.valor}</span>
              {c.detalle && <span className="num text-sm text-suave">{c.detalle}</span>}
            </dd>
          </Link>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="tarjeta">
          <header className="flex items-center justify-between gap-4 border-b border-borde px-5 py-3.5">
            <h2 className="font-semibold">Solicitudes por revisar</h2>
            <Link href="/admin/miembros" className="inline-flex items-center gap-1 text-sm text-marca-texto hover:underline">
              Ver todas <Icono nombre="flecha" className="size-3.5" />
            </Link>
          </header>
          {pendientes.length === 0 ? (
            <p className="px-5 py-8 text-sm text-suave">Al día. Las cuentas nuevas aparecen aquí para aprobarlas.</p>
          ) : (
            <ul className="divide-y divide-borde">
              {pendientes.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{u.nombre}</p>
                    <p className="truncate text-sm text-suave">{u.correo}</p>
                  </div>
                  <span className="insignia insignia-aviso">{u.tipo_persona ? TIPO_PERSONA[u.tipo_persona] : "Pendiente"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="tarjeta">
          <header className="flex items-center justify-between gap-4 border-b border-borde px-5 py-3.5">
            <h2 className="font-semibold">Próximas invitaciones</h2>
            <Link href="/admin/invitaciones" className="btn btn-primario btn-sm">
              <Icono nombre="mas" className="size-4" />
              Nueva
            </Link>
          </header>
          {proximas.length === 0 ? (
            <p className="px-5 py-8 text-sm text-suave">No hay visitas ni eventos por venir.</p>
          ) : (
            <ul className="divide-y divide-borde">
              {proximas.map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/invitaciones/${i.id}`} className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-panel/60">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{i.motivo}</p>
                      <p className="truncate text-sm text-suave">
                        {fechaHoraTexto(i.inicio_at)} a {horaTexto(i.fin_at)} · {i.zona.parqueo.nombre}
                      </p>
                    </div>
                    <span className="num shrink-0 text-sm text-suave">
                      {i.reservas.length}/{i.cupos}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

// Admin y super admin (el super admin ve también sus propias secciones en la barra).
export default function Admin() {
  return (
    <Area titulo="Resumen" descripcion="Lo que necesita atención hoy en los parqueos de ULACIT." roles={["admin"]}>
      {() => <Resumen />}
    </Area>
  );
}
