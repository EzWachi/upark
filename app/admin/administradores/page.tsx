import { Area } from "@/components/area";
import { BotonFila } from "@/components/acciones-fila";
import { db } from "@/lib/db";
import { ESTADO_CUENTA, ROL } from "@/lib/etiquetas";
import { agregarAdministrador, cambiarRolAdministrador, quitarRolAdministrador, reenviarAccesoAdministrador } from "./actions";
import { FormularioPersona } from "../formulario-persona";

async function Lista({ actorId }: { actorId: string }) {
  const admins = await db.usuarios.findMany({
    where: { rol: { in: ["admin", "super_admin"] } },
    orderBy: [{ rol: "desc" }, { nombre: "asc" }],
  });

  return (
    <div className="tarjeta overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th>Persona</th>
            <th>Rol</th>
            <th className="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {admins.map((a) => (
            <tr key={a.id}>
              <td>
                <p className="font-medium">
                  {a.nombre} {a.id === actorId && <span className="font-normal text-suave">(tú)</span>}
                </p>
                <p className="text-xs text-suave">{a.correo}</p>
              </td>
              <td>
                <span className={`insignia ${a.rol === "super_admin" ? "insignia-marca" : ""}`}>{ROL[a.rol]}</span>
                {(a.estado !== "aprobada" || !a.password_hash) && (
                  <p className="mt-1 text-xs text-aviso">
                    {a.estado !== "aprobada" ? ESTADO_CUENTA[a.estado] : "Sin contraseña todavía"}
                  </p>
                )}
              </td>
              <td>
                {a.id !== actorId && (
                  <div key={a.rol} className="flex flex-wrap items-start justify-end gap-2">
                    <BotonFila
                      accion={cambiarRolAdministrador.bind(null, a.id, a.rol === "admin" ? "super_admin" : "admin")}
                      texto={a.rol === "admin" ? "Hacer super admin" : "Hacer admin"}
                    />
                    {!a.password_hash && a.estado === "aprobada" && (
                      <BotonFila accion={reenviarAccesoAdministrador.bind(null, a.id)} texto="Reenviar acceso" />
                    )}
                    <BotonFila
                      accion={quitarRolAdministrador.bind(null, a.id)}
                      texto="Quitar rol"
                      peligro
                      confirmar={`¿Quitarle el rol a ${a.nombre}?`}
                    />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// CU-32.
export default function Administradores() {
  return (
    <Area titulo="Administradores" descripcion="Quién puede administrar UPark. Solo el super admin ve esta pantalla." roles={["super_admin"]}>
      {(actor) => (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="titulo-agregar" className="tarjeta p-5 xl:sticky xl:top-8 xl:order-last">
            <h2 id="titulo-agregar" className="font-semibold">
              Agregar administrador
            </h2>
            <p className="mt-1 mb-4 text-sm text-suave">
              Si el correo ya tiene cuenta, se le asigna el rol. Si no, se crea la cuenta y le llega un enlace para definir su
              contraseña. Si la cuenta existe pero nunca definió contraseña, se le reenvía el enlace.
            </p>
            <FormularioPersona accion={agregarAdministrador} boton="Agregar" conRol />
          </section>
          <Lista actorId={actor.id} />
        </div>
      )}
    </Area>
  );
}
