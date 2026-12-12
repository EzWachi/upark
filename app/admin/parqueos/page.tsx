import Link from "next/link";
import { Area } from "@/components/area";
import { Icono } from "@/components/iconos";
import { db } from "@/lib/db";
import { totalCupos } from "@/lib/reglas/zonas";
import { crearParqueo } from "./actions";
import { FormularioParqueo } from "./formularios";

async function Lista() {
  const parqueos = await db.parqueos.findMany({
    orderBy: { nombre: "asc" },
    include: { zonas: { where: { activa: true } } },
  });

  if (parqueos.length === 0)
    return (
      <div className="tarjeta grid place-items-center px-6 py-14 text-center">
        <Icono nombre="parqueos" className="size-6 text-tenue" />
        <p className="mt-3 font-medium">Todavía no hay parqueos</p>
        <p className="mt-1 max-w-sm text-sm text-suave">Crea uno y después agrégale zonas con sus cupos.</p>
      </div>
    );

  return (
    <div className="tarjeta overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th>Parqueo</th>
            <th className="text-right">Zonas</th>
            <th className="text-right">Cupos</th>
            <th>Estado</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {parqueos.map((p) => (
            <tr key={p.id} className="relative">
              <td>
                <Link href={`/admin/parqueos/${p.id}`} className="font-medium after:absolute after:inset-0 hover:underline">
                  {p.nombre}
                </Link>
                {p.descripcion && <p className="max-w-md truncate text-xs text-suave">{p.descripcion}</p>}
              </td>
              <td className="num text-right">{p.zonas.length}</td>
              <td className="num text-right">{p.zonas.reduce((acc, z) => acc + totalCupos(z), 0)}</td>
              <td>
                <span className={`insignia ${p.activo ? "insignia-ok" : ""}`}>{p.activo ? "Activo" : "Inactivo"}</span>
              </td>
              <td className="w-8 text-tenue">
                <Icono nombre="flecha" className="size-4" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// CU-30: lista y alta de parqueos.
export default function Parqueos() {
  return (
    <Area titulo="Parqueos y zonas" descripcion="Cada parqueo se divide en zonas con cupos por tamaño de vehículo." roles={["super_admin"]}>
      {() => (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="titulo-agregar" className="tarjeta p-5 xl:sticky xl:top-8 xl:order-last">
            <h2 id="titulo-agregar" className="font-semibold">
              Agregar parqueo
            </h2>
            <p className="mt-1 mb-4 text-sm text-suave">El parqueo queda inactivo hasta que tenga al menos una zona.</p>
            <FormularioParqueo accion={crearParqueo} boton="Crear parqueo" />
          </section>
          <Lista />
        </div>
      )}
    </Area>
  );
}
