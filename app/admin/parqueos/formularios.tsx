"use client";

import { Mensaje, estiloBoton, estiloInput } from "@/components/mensaje";
import { useFormulario, type Accion } from "@/components/formulario";

const TIPOS = [
  ["estudiante", "Estudiantes"],
  ["profesor", "Profesores"],
  ["funcionario", "Funcionarios"],
  ["visita", "Visitas"],
] as const;

const TAMANOS = [
  ["moto", "Moto"],
  ["sedan", "Sedán / compacto"],
  ["suv", "SUV"],
  ["grande", "Grande (4x4, pickup)"],
] as const;

export function FormularioParqueo({
  accion,
  valores,
  boton,
}: {
  accion: Accion;
  valores?: { nombre: string; descripcion: string | null };
  boton: string;
}) {
  const { resultado, enviado, enviar, pendiente } = useFormulario(accion);
  const texto = (campo: "nombre" | "descripcion") =>
    enviado ? String(enviado.get(campo) ?? "") : (valores?.[campo] ?? "");
  return (
    <form action={enviar} className="space-y-4">
      <label className="block">
        <span className="etiqueta mb-0">Nombre</span>
        <input name="nombre" required maxLength={60} defaultValue={texto("nombre")} placeholder="P6" className={estiloInput} />
      </label>
      <label className="block">
        <span className="etiqueta mb-0">
          Descripción o ubicación <span className="font-normal text-suave">(opcional)</span>
        </span>
        <input name="descripcion" maxLength={200} defaultValue={texto("descripcion")} className={estiloInput} />
      </label>
      <Mensaje resultado={resultado} />
      <button disabled={pendiente} className={valores ? estiloBoton : `${estiloBoton} w-full`}>
        {pendiente ? "Guardando…" : boton}
      </button>
    </form>
  );
}

export type ValoresZona = {
  nombre: string;
  tipos_permitidos: string[];
  preferencial: boolean;
  reservable: boolean;
  activa: boolean;
  cupos_moto: number;
  cupos_sedan: number;
  cupos_suv: number;
  cupos_grande: number;
};

/** CU-31. Sin `valores` crea una zona; con `valores` la edita y muestra "activa". */
export function FormularioZona({ accion, valores }: { accion: Accion; valores?: ValoresZona }) {
  const { resultado, enviado, enviar, pendiente } = useFormulario(accion);
  // Tras un error se muestra lo enviado; si no, lo guardado (o vacío al crear).
  const marcado = (campo: "preferencial" | "reservable" | "activa") =>
    enviado ? enviado.has(campo) : (valores?.[campo] ?? false);
  const tipoMarcado = (tipo: string) =>
    enviado ? enviado.getAll("tipos_permitidos").includes(tipo) : (valores?.tipos_permitidos.includes(tipo) ?? false);
  const cupos = (tamano: string) =>
    enviado ? String(enviado.get(`cupos_${tamano}`)) : String(valores?.[`cupos_${tamano}` as keyof ValoresZona] ?? 0);

  return (
    <form action={enviar} className="space-y-5">
      <label className="block max-w-md">
        <span className="etiqueta mb-0">Nombre de la zona</span>
        <input
          name="nombre"
          required
          maxLength={60}
          placeholder="E · Funcionarios"
          defaultValue={enviado ? String(enviado.get("nombre") ?? "") : valores?.nombre}
          className={estiloInput}
        />
      </label>

      <fieldset>
        <legend className="etiqueta">Quién puede usarla</legend>
        <div className="flex flex-wrap gap-2">
          {TIPOS.map(([valor, etiqueta]) => (
            <label key={valor} className="chip">
              <input type="checkbox" name="tipos_permitidos" value={valor} defaultChecked={tipoMarcado(valor)} />
              {etiqueta}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="etiqueta">Cupos por tamaño</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TAMANOS.map(([valor, etiqueta]) => (
            <label key={valor} className="block">
              <span className="text-xs text-suave">{etiqueta}</span>
              <input
                name={`cupos_${valor}`}
                type="number"
                min={0}
                max={999}
                step={1}
                required
                defaultValue={cupos(valor)}
                className={`${estiloInput} num mt-1`}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="etiqueta">Opciones</legend>
        <div className="flex flex-wrap gap-2">
          <label className="chip">
            <input type="checkbox" name="preferencial" defaultChecked={marcado("preferencial")} />
            Preferencial (Ley 7600)
          </label>
          <label className="chip">
            <input type="checkbox" name="reservable" defaultChecked={marcado("reservable")} />
            Reservable para invitaciones
          </label>
          {valores && (
            <label className="chip">
              <input type="checkbox" name="activa" defaultChecked={marcado("activa")} />
              Activa
            </label>
          )}
        </div>
      </fieldset>

      <Mensaje resultado={resultado} />
      <button disabled={pendiente} className={estiloBoton}>
        {pendiente ? "Guardando…" : valores ? "Guardar zona" : "Agregar zona"}
      </button>
    </form>
  );
}

/** CU-30: activar o desactivar un parqueo. */
export function BotonEstado({ accion, activo }: { accion: Accion; activo: boolean }) {
  const { resultado, enviar, pendiente } = useFormulario(accion);
  return (
    <form
      action={enviar}
      onSubmit={activo ? (e) => !confirm("¿Desactivar el parqueo? Deja de mostrarse en la disponibilidad.") && e.preventDefault() : undefined}
      className="space-y-2"
    >
      <button disabled={pendiente} className={`btn ${activo ? "btn-peligro" : "btn-secundario"}`}>
        {activo ? "Desactivar parqueo" : "Activar parqueo"}
      </button>
      <Mensaje resultado={resultado} />
    </form>
  );
}
