import { notFound } from "next/navigation";
import { Area } from "@/components/area";
import { BotonFila } from "@/components/acciones-fila";
import { urlAbsoluta } from "@/lib/correo";
import { db } from "@/lib/db";
import { TAMANO, TIPO_IDENTIFICACION, fechaHoraTexto, horaTexto } from "@/lib/etiquetas";
import { estadoReserva } from "@/lib/reglas/disponibilidad";
import { cancelarInvitacion, cancelarReserva } from "../actions";
import { EnlaceCopiable } from "../formulario";

const ESTADO = {
  confirmada: ["Pendiente", "insignia-marca"],
  usada: ["Usada", "insignia-ok"],
  cancelada: ["Cancelada", ""],
  no_se_presento: ["No se presentó", "insignia-aviso"],
} as const;

async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = await db.invitaciones.findUnique({
    where: { id },
    include: { zona: { include: { parqueo: true } }, creada_por: true, reservas: { orderBy: { created_at: "asc" } } },
  });
  if (!inv) notFound();

  const ahora = new Date();
  const terminada = inv.fin_at <= ahora;
  const tomados = inv.reservas.filter((r) => r.estado !== "cancelada").length;
  const datos = [
    ["Tipo", inv.tipo === "evento" ? "Evento" : "Individual"],
    ["Cuándo", `${fechaHoraTexto(inv.inicio_at)} a ${horaTexto(inv.fin_at)}`],
    ["Zona", `${inv.zona.parqueo.nombre} · ${inv.zona.nombre}`],
    ["Reservados", `${tomados} de ${inv.cupos}`],
    ["Inscripción hasta", fechaHoraTexto(inv.inscripcion_hasta)],
    ["Creada por", inv.creada_por.nombre],
    ...(inv.nombre_invitado ? [["Para", `${inv.nombre_invitado}${inv.correo_invitado ? ` (${inv.correo_invitado})` : ""}`]] : []),
  ];

  return (
    <div className="space-y-6">
      <section className="tarjeta">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-borde px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">{inv.motivo}</h2>
            {inv.cancelada_at ? (
              <span className="insignia insignia-peligro mt-1.5">Cancelada el {fechaHoraTexto(inv.cancelada_at)}</span>
            ) : terminada ? (
              <span className="insignia mt-1.5">Terminada · solo consulta</span>
            ) : (
              <span className="insignia insignia-ok mt-1.5">Vigente</span>
            )}
          </div>
          {!inv.cancelada_at && !terminada && (
            <BotonFila
              accion={cancelarInvitacion.bind(null, inv.id)}
              texto="Cancelar invitación"
              peligro
              confirmar="¿Cancelar la invitación? Las reservas confirmadas se cancelan y se avisa por correo a cada persona."
            />
          )}
        </div>
        <dl className="grid gap-x-8 gap-y-4 px-5 py-5 sm:grid-cols-2 lg:grid-cols-3">
          {datos.map(([t, v]) => (
            <div key={t}>
              <dt className="text-xs text-suave">{t}</dt>
              <dd className="num mt-0.5 text-sm">{v}</dd>
            </div>
          ))}
        </dl>
        {!inv.cancelada_at && !terminada && (
          <div className="border-t border-borde px-5 py-4">
            <p className="etiqueta">Enlace para el invitado</p>
            <EnlaceCopiable url={urlAbsoluta(`/invitacion/${inv.token}`)} />
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold">
          Reservas <span className="num font-normal text-suave">· {inv.reservas.length}</span>
        </h2>
        {inv.reservas.length === 0 ? (
          <p className="tarjeta px-5 py-8 text-sm text-suave">Nadie ha reservado todavía. Comparte el enlace de arriba.</p>
        ) : (
          <div className="tarjeta overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Persona</th>
                  <th>Vehículo</th>
                  <th>Contacto</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {inv.reservas.map((r) => {
                  const estado = estadoReserva(r.estado, inv.inicio_at, ahora);
                  const [texto, clase] = ESTADO[estado];
                  return (
                    <tr key={r.id}>
                      <td>
                        <p className="font-medium">{r.nombre}</p>
                        <p className="text-xs text-suave">
                          {TIPO_IDENTIFICACION[r.tipo_identificacion]} {r.identificacion}
                        </p>
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="placa">{r.placa}</span>
                        <p className="mt-1 text-xs text-suave">
                          {TAMANO[r.tamano]}
                          {r.pais && ` · ${r.pais}`}
                          {r.requiere_preferencial && " · preferencial"}
                        </p>
                      </td>
                      <td className="text-suave">{r.correo}</td>
                      <td>
                        <span className={`insignia ${clase}`}>{texto}</span>
                      </td>
                      <td className="text-right">
                        {estado === "confirmada" && !terminada && !inv.cancelada_at && (
                          <BotonFila accion={cancelarReserva.bind(null, r.id)} texto="Cancelar" peligro confirmar={`¿Cancelar la reserva de ${r.nombre}?`} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// CU-27.
export default function InvitacionDetalle({ params }: PageProps<"/admin/invitaciones/[id]">) {
  return (
    <Area titulo="Invitación" volver={{ href: "/admin/invitaciones", texto: "Invitaciones" }} roles={["admin"]}>
      {() => <Detalle params={params} />}
    </Area>
  );
}
