import { notFound } from "next/navigation";
import { Area } from "@/components/area";
import { Icono } from "@/components/iconos";
import { db } from "@/lib/db";
import { totalCupos } from "@/lib/reglas/zonas";
import { cambiarEstadoParqueo, crearZona, editarParqueo, editarZona } from "../actions";
import { BotonEstado, FormularioParqueo, FormularioZona } from "../formularios";

const NOMBRE_TIPO = { estudiante: "Estudiantes", profesor: "Profesores", funcionario: "Funcionarios", visita: "Visitas" };

async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parqueo = await db.parqueos.findUnique({
    where: { id },
    include: { zonas: { orderBy: { nombre: "asc" } } },
  });
  if (!parqueo) notFound();
  const cupos = parqueo.zonas.filter((z) => z.activa).reduce((acc, z) => acc + totalCupos(z), 0);

  return (
    <div className="space-y-8">
      <section className="tarjeta">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-borde px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">{parqueo.nombre}</h2>
            <span className={`insignia ${parqueo.activo ? "insignia-ok" : ""}`}>{parqueo.activo ? "Activo" : "Inactivo"}</span>
            <span className="num text-sm text-suave">
              {parqueo.zonas.length} {parqueo.zonas.length === 1 ? "zona" : "zonas"} · {cupos} cupos
            </span>
          </div>
          <BotonEstado
            key={String(parqueo.activo)}
            accion={cambiarEstadoParqueo.bind(null, parqueo.id, !parqueo.activo)}
            activo={parqueo.activo}
          />
        </div>
        <div className="max-w-xl px-5 py-5">
          <FormularioParqueo
            key={parqueo.nombre}
            accion={editarParqueo.bind(null, parqueo.id)}
            valores={{ nombre: parqueo.nombre, descripcion: parqueo.descripcion }}
            boton="Guardar cambios"
          />
        </div>
      </section>

      <section aria-labelledby="titulo-zonas">
        <h2 id="titulo-zonas" className="mb-3 font-semibold">
          Zonas
        </h2>
        {parqueo.zonas.length === 0 ? (
          <p className="tarjeta px-5 py-6 text-sm text-suave">Este parqueo todavía no tiene zonas. Agrega la primera abajo.</p>
        ) : (
          <div className="tarjeta divide-y divide-borde overflow-hidden">
            {parqueo.zonas.map((z) => (
              <details key={z.id} className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-3.5 transition-colors hover:bg-panel/60 [&::-webkit-details-marker]:hidden">
                  <Icono nombre="flecha" className="size-4 shrink-0 text-tenue transition-transform duration-150 group-open:rotate-90" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{z.nombre}</p>
                    <p className="truncate text-xs text-suave">{z.tipos_permitidos.map((t) => NOMBRE_TIPO[t]).join(", ")}</p>
                  </div>
                  <div className="hidden flex-wrap justify-end gap-1.5 sm:flex">
                    {z.preferencial && <span className="insignia">Preferencial</span>}
                    {z.reservable && <span className="insignia insignia-marca">Reservable</span>}
                    {!z.activa && <span className="insignia insignia-peligro">Inactiva</span>}
                  </div>
                  <span className="num w-20 text-right text-sm">
                    {totalCupos(z)} <span className="text-suave">cupos</span>
                  </span>
                </summary>
                <div className="border-t border-borde bg-background/60 px-5 py-5 sm:pl-13">
                  <FormularioZona accion={editarZona.bind(null, z.id)} valores={z} />
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="titulo-agregar" className="tarjeta p-5">
        <h2 id="titulo-agregar" className="mb-4 font-semibold">
          Agregar zona
        </h2>
        <FormularioZona key={parqueo.zonas.length} accion={crearZona.bind(null, parqueo.id)} />
      </section>
    </div>
  );
}

// CU-30 (editar, activar y desactivar) y CU-31 (zonas y cupos).
export default function ParqueoDetalle({ params }: PageProps<"/admin/parqueos/[id]">) {
  return (
    <Area titulo="Parqueo" volver={{ href: "/admin/parqueos", texto: "Parqueos y zonas" }} roles={["super_admin"]}>
      {() => <Detalle params={params} />}
    </Area>
  );
}
