import Link from "next/link";
import { Area } from "@/components/area";
import { Icono } from "@/components/iconos";
import { db } from "@/lib/db";
import { fechaHoraTexto, horaTexto } from "@/lib/etiquetas";
import { FormularioInvitacion } from "./formulario";

const INSIGNIA = { Vigente: "insignia-ok", Terminada: "", Cancelada: "insignia-peligro" } as const;

async function Lista() {
  const invitaciones = await db.invitaciones.findMany({
    orderBy: { inicio_at: "desc" },
    take: 50,
    include: {
      zona: { include: { parqueo: true } },
      reservas: { where: { estado: { not: "cancelada" } }, select: { estado: true } },
    },
  });
  if (invitaciones.length === 0)
    return (
      <div className="tarjeta grid place-items-center px-6 py-14 text-center">
        <Icono nombre="invitaciones" className="size-6 text-tenue" />
        <p className="mt-3 font-medium">Todavía no hay invitaciones</p>
        <p className="mt-1 max-w-sm text-sm text-suave">
          Crea una con el formulario: aparta espacio en una zona de visitas y te da un enlace para compartir.
        </p>
      </div>
    );

  // `fin_at` en el pasado: terminada (CU-27, 5b).
  const ahora = new Date();
  return (
    <div className="tarjeta overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th>Invitación</th>
            <th>Cuándo</th>
            <th className="text-right">Reservas</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {invitaciones.map((i) => {
            const usados = i.reservas.filter((r) => r.estado === "usada").length;
            const estado = i.cancelada_at ? "Cancelada" : i.fin_at < ahora ? "Terminada" : "Vigente";
            return (
              <tr key={i.id} className="relative">
                <td>
                  <Link href={`/admin/invitaciones/${i.id}`} className="font-medium after:absolute after:inset-0 hover:underline">
                    {i.motivo}
                  </Link>
                  <p className="text-xs text-suave">
                    {i.tipo === "evento" ? "Evento" : "Individual"} · {i.zona.parqueo.nombre}, {i.zona.nombre}
                  </p>
                </td>
                <td className="whitespace-nowrap">
                  {fechaHoraTexto(i.inicio_at)}
                  <p className="text-xs text-suave">hasta {horaTexto(i.fin_at)}</p>
                </td>
                <td className="num whitespace-nowrap text-right">
                  {i.reservas.length}/{i.cupos}
                  <p className="text-xs text-suave">{usados} usados</p>
                </td>
                <td>
                  <span className={`insignia ${INSIGNIA[estado]}`}>{estado}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

async function Nueva() {
  const zonas = await db.zonas.findMany({
    where: { activa: true, reservable: true, parqueo: { activo: true } },
    include: { parqueo: true },
    orderBy: [{ parqueo: { nombre: "asc" } }, { nombre: "asc" }],
  });
  return <FormularioInvitacion zonas={zonas.map((z) => ({ id: z.id, nombre: `${z.parqueo.nombre} · ${z.nombre}` }))} />;
}

// CU-25, CU-26 y CU-27.
export default function Invitaciones() {
  return (
    <Area
      titulo="Invitaciones"
      descripcion="Visitas y eventos con espacio reservado. Cada invitación genera un enlace para que el invitado registre su vehículo."
      roles={["admin"]}
    >
      {() => (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
          <section aria-labelledby="titulo-nueva" className="tarjeta p-5 xl:sticky xl:top-8 xl:order-last">
            <h2 id="titulo-nueva" className="mb-4 font-semibold">
              Nueva invitación
            </h2>
            <Nueva />
          </section>
          <section aria-label="Invitaciones creadas">
            <Lista />
          </section>
        </div>
      )}
    </Area>
  );
}
