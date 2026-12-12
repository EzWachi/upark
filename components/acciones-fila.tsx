"use client";

import { useFormulario, type Accion } from "@/components/formulario";
import { Mensaje } from "@/components/mensaje";

const estiloCampo = "campo campo-sm w-auto";
const estiloBotonFila = (peligro?: boolean) => `btn btn-sm ${peligro ? "btn-peligro" : "btn-secundario"}`;

/** Acciones compactas para las filas de las listas de administración. */

export function BotonFila({
  accion,
  texto,
  peligro,
  confirmar,
}: {
  accion: Accion;
  texto: string;
  peligro?: boolean;
  /** Pregunta antes de una acción que no se deshace fácil. */
  confirmar?: string;
}) {
  const { resultado, enviar, pendiente } = useFormulario(accion);
  return (
    <form
      action={enviar}
      onSubmit={confirmar ? (e) => !confirm(confirmar) && e.preventDefault() : undefined}
      className="inline-flex flex-col items-end gap-1.5"
    >
      <button disabled={pendiente} className={estiloBotonFila(peligro)}>
        {pendiente ? "…" : texto}
      </button>
      <Mensaje resultado={resultado} />
    </form>
  );
}

export function SelectFila({
  accion,
  nombre,
  opciones,
  inicial,
  texto,
  primario,
}: {
  accion: Accion;
  nombre: string;
  opciones: Record<string, string>;
  inicial?: string | null;
  texto: string;
  primario?: boolean;
}) {
  const { resultado, enviar, pendiente, valor } = useFormulario(accion);
  return (
    <form action={enviar} className="inline-flex flex-col items-end gap-1.5">
      <span className="inline-flex gap-2">
        <select name={nombre} defaultValue={valor(nombre, inicial ?? "")} aria-label={texto} className={estiloCampo}>
          {Object.entries(opciones).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <button disabled={pendiente} className={primario ? "btn btn-sm btn-primario" : estiloBotonFila()}>
          {texto}
        </button>
      </span>
      <Mensaje resultado={resultado} />
    </form>
  );
}

export function TextoFila({
  accion,
  nombre,
  placeholder,
  texto,
  peligro,
}: {
  accion: Accion;
  nombre: string;
  placeholder: string;
  texto: string;
  peligro?: boolean;
}) {
  const { resultado, enviar, pendiente, valor } = useFormulario(accion);
  return (
    <form action={enviar} className="inline-flex flex-col items-end gap-1.5">
      <span className="inline-flex gap-2">
        <input name={nombre} placeholder={placeholder} aria-label={placeholder} defaultValue={valor(nombre)} className={estiloCampo} />
        <button disabled={pendiente} className={estiloBotonFila(peligro)}>
          {texto}
        </button>
      </span>
      <Mensaje resultado={resultado} />
    </form>
  );
}
