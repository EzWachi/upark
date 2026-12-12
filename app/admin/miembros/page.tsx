import { Area } from "@/components/area";
import { BotonFila, SelectFila, TextoFila } from "@/components/acciones-fila";
import { db } from "@/lib/db";
import { ESTADO_CUENTA, TIPO_IDENTIFICACION, TIPO_PERSONA } from "@/lib/etiquetas";
import { aprobarMiembro, cambiarEstadoMiembro, cambiarTipoMiembro, rechazarMiembro } from "./actions";

const TIPOS_MIEMBRO = {
  estudiante: TIPO_PERSONA.estudiante,
  profesor: TIPO_PERSONA.profesor,
  funcionario: TIPO_PERSONA.funcionario,
};
const fecha = (d: Date) =>
  d.toLocaleDateString("es-CR", { timeZone: "America/Costa_Rica", day: "numeric", month: "short", year: "numeric" });

async function Solicitudes() {
  const pendientes = await db.usuarios.findMany({
    where: { rol: "miembro", estado: "pendiente" },
    orderBy: { created_at: "asc" },
  });

  return (
    <section aria-labelledby="titulo-solicitudes">
      <h2 id="titulo-solicitudes" className="mb-3 flex items-center gap-2 font-semibold">
        Solicitudes pendientes
        {pendientes.length > 0 && <span className="insignia insignia-aviso num">{pendientes.length}</span>}
      </h2>
      {pendientes.length === 0 ? (
        <p className="tarjeta px-5 py-6 text-sm text-suave">Al día: no hay solicitudes por revisar.</p>
      ) : (
        <ul className="tarjeta divide-y divide-borde">
          {pendientes.map((u) => (
            <li key={u.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-medium">{u.nombre}</p>
                <p className="text-sm text-suave">{u.correo}</p>
                <p className="mt-1 text-xs text-suave">
                  {u.tipo_identificacion && TIPO_IDENTIFICACION[u.tipo_identificacion]} {u.identificacion} · Solicita{" "}
                  {u.tipo_persona ? TIPO_PERSONA[u.tipo_persona].toLowerCase() : "—"} · {fecha(u.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <TextoFila accion={rechazarMiembro.bind(null, u.id)} nombre="motivo" placeholder="Motivo del rechazo" texto="Rechazar" peligro />
                <SelectFila
                  accion={aprobarMiembro.bind(null, u.id)}
                  nombre="tipo_persona"
                  opciones={TIPOS_MIEMBRO}
                  inicial={u.tipo_persona}
                  texto="Aprobar"
                  primario
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function Miembros() {
  const miembros = await db.usuarios.findMany({
    where: { rol: "miembro", estado: { in: ["aprobada", "desactivada"] } },
    orderBy: { nombre: "asc" },
  });

  return (
    <section aria-labelledby="titulo-miembros">
      <h2 id="titulo-miembros" className="mb-3 font-semibold">
        Miembros <span className="num font-normal text-suave">· {miembros.length}</span>
      </h2>
      {miembros.length === 0 ? (
        <p className="tarjeta px-5 py-6 text-sm text-suave">Todavía no hay miembros aprobados.</p>
      ) : (
        <div className="tarjeta overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr>
                <th>Miembro</th>
                <th>Estado</th>
                <th className="text-right">Tipo y acciones</th>
              </tr>
            </thead>
            <tbody>
              {miembros.map((u) => (
                <tr key={u.id}>
                  <td>
                    <p className="font-medium">{u.nombre}</p>
                    <p className="text-xs text-suave">{u.correo}</p>
                  </td>
                  <td>
                    <span className={`insignia ${u.estado === "aprobada" ? "insignia-ok" : ""}`}>{ESTADO_CUENTA[u.estado]}</span>
                  </td>
                  <td>
                    <div className="flex flex-wrap items-start justify-end gap-2">
                      <SelectFila
                        key={u.tipo_persona}
                        accion={cambiarTipoMiembro.bind(null, u.id)}
                        nombre="tipo_persona"
                        opciones={TIPOS_MIEMBRO}
                        inicial={u.tipo_persona}
                        texto="Cambiar tipo"
                      />
                      <BotonFila
                        key={u.estado}
                        accion={cambiarEstadoMiembro.bind(null, u.id, u.estado === "desactivada")}
                        texto={u.estado === "desactivada" ? "Reactivar" : "Desactivar"}
                        peligro={u.estado !== "desactivada"}
                        confirmar={u.estado !== "desactivada" ? `¿Desactivar la cuenta de ${u.nombre}?` : undefined}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// CU-22.
export default function PaginaMiembros() {
  return (
    <Area titulo="Miembros" descripcion="Estudiantes, profesores y funcionarios con cuenta en UPark." roles={["admin"]}>
      {() => (
        <div className="space-y-10">
          <Solicitudes />
          <Miembros />
        </div>
      )}
    </Area>
  );
}
