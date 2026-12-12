import { Area } from "@/components/area";
import { BotonFila } from "@/components/acciones-fila";
import { Icono } from "@/components/iconos";
import { db } from "@/lib/db";
import { ESTADO_CUENTA } from "@/lib/etiquetas";
import { cambiarEstadoGuarda, crearGuarda, reenviarAccesoGuarda } from "./actions";
import { FormularioPersona } from "../formulario-persona";

const INSIGNIA_ESTADO: Record<string, string> = { aprobada: "insignia-ok", desactivada: "", pendiente: "insignia-aviso" };

async function Lista() {
  const guardas = await db.usuarios.findMany({ where: { rol: "guarda" }, orderBy: { nombre: "asc" } });
  if (guardas.length === 0)
    return (
      <div className="tarjeta grid place-items-center px-6 py-14 text-center">
        <Icono nombre="guardas" className="size-6 text-tenue" />
        <p className="mt-3 font-medium">Todavía no hay guardas</p>
        <p className="mt-1 max-w-sm text-sm text-suave">Agrega el primero con el formulario. Le llega un correo para definir su contraseña.</p>
      </div>
    );

  return (
    <div className="tarjeta overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th>Guarda</th>
            <th>Estado</th>
            <th className="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {guardas.map((g) => (
            <tr key={g.id}>
              <td>
                <p className="font-medium">{g.nombre}</p>
                <p className="text-xs text-suave">{g.correo}</p>
              </td>
              <td>
                <span className={`insignia ${INSIGNIA_ESTADO[g.estado] ?? ""}`}>{ESTADO_CUENTA[g.estado]}</span>
                {!g.password_hash && g.estado === "aprobada" && <p className="mt-1 text-xs text-aviso">Sin contraseña todavía</p>}
              </td>
              <td>
                <div className="flex flex-wrap items-start justify-end gap-2">
                  {g.estado === "aprobada" && <BotonFila accion={reenviarAccesoGuarda.bind(null, g.id)} texto="Reenviar acceso" />}
                  <BotonFila
                    key={g.estado}
                    accion={cambiarEstadoGuarda.bind(null, g.id, g.estado === "desactivada")}
                    texto={g.estado === "desactivada" ? "Reactivar" : "Desactivar"}
                    peligro={g.estado !== "desactivada"}
                    confirmar={g.estado !== "desactivada" ? `¿Desactivar a ${g.nombre}? No podrá iniciar sesión.` : undefined}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// CU-24.
export default function Guardas() {
  return (
    <Area titulo="Guardas" descripcion="Las personas que registran entradas y salidas en las casetas." roles={["admin"]}>
      {() => (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="titulo-agregar" className="tarjeta p-5 xl:sticky xl:top-8 xl:order-last">
            <h2 id="titulo-agregar" className="font-semibold">
              Agregar guarda
            </h2>
            <p className="mt-1 mb-4 text-sm text-suave">
              Puede ser un correo personal. Le llega un enlace para definir su contraseña, válido por 72 horas.
            </p>
            <FormularioPersona accion={crearGuarda} boton="Crear guarda" conIdentificacion />
          </section>
          <Lista />
        </div>
      )}
    </Area>
  );
}
