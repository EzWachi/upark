"use client";

import { useState } from "react";
import { useFormulario } from "@/components/formulario";
import { Icono } from "@/components/iconos";
import { Mensaje, estiloBoton, estiloInput } from "@/components/mensaje";
import { crearInvitacion } from "./actions";

const TIPOS = [
  { valor: "individual", texto: "Individual", detalle: "Una persona" },
  { valor: "evento", texto: "Evento", detalle: "Varios cupos" },
] as const;

/** CU-25 (individual) y CU-26 (evento). */
export function FormularioInvitacion({ zonas }: { zonas: { id: string; nombre: string }[] }) {
  const { resultado, alEnviar, pendiente } = useFormulario(crearInvitacion);
  // Controlado para mostrar los campos de cada tipo; por eso el envío va por onSubmit.
  const [tipo, setTipo] = useState<"individual" | "evento">("individual");

  if (zonas.length === 0) {
    return (
      <p className="rounded-lg bg-panel px-3 py-3 text-sm text-suave">
        No hay zonas reservables. Un super admin tiene que marcar alguna como reservable en Parqueos y zonas.
      </p>
    );
  }

  return (
    <form method="post" onSubmit={alEnviar} className="space-y-4">
      <input type="hidden" name="tipo" value={tipo} />
      <fieldset>
        <legend className="etiqueta">Tipo</legend>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-panel p-1">
          {TIPOS.map((t) => (
            <label
              key={t.valor}
              className="cursor-pointer rounded-md px-3 py-1.5 text-center transition-colors has-[:checked]:bg-superficie has-[:checked]:shadow-[0_1px_2px_rgb(60_45_25/0.12)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-marca"
            >
              <input type="radio" className="sr-only" checked={tipo === t.valor} onChange={() => setTipo(t.valor)} />
              <span className="block text-sm font-medium">{t.texto}</span>
              <span className="block text-xs text-suave">{t.detalle}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="etiqueta mb-0">{tipo === "evento" ? "Nombre del evento" : "Motivo de la visita"}</span>
        <input
          name="motivo"
          required
          maxLength={120}
          placeholder={tipo === "evento" ? "Graduación de Ingeniería" : "Reunión con decanatura"}
          className={estiloInput}
        />
      </label>

      <label className="block">
        <span className="etiqueta mb-0">Fecha</span>
        <input name="fecha" type="date" required className={estiloInput} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="etiqueta mb-0">Desde</span>
          <input name="hora_inicio" type="time" required className={estiloInput} />
        </label>
        <label className="block">
          <span className="etiqueta mb-0">Hasta</span>
          <input name="hora_fin" type="time" required className={estiloInput} />
        </label>
      </div>

      <label className="block">
        <span className="etiqueta mb-0">Zona</span>
        <select name="zona_id" required className={estiloInput}>
          {zonas.map((z) => (
            <option key={z.id} value={z.id}>
              {z.nombre}
            </option>
          ))}
        </select>
      </label>

      {tipo === "evento" ? (
        <div key="evento" className="entrar space-y-4">
          <label className="block">
            <span className="etiqueta mb-0">Cupos</span>
            <input name="cupos" type="number" min={1} max={500} required className={estiloInput} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="etiqueta mb-0">Inscripción hasta</span>
              <input name="inscripcion_fecha" type="date" required aria-label="Fecha límite de inscripción" className={estiloInput} />
            </label>
            <label className="block">
              <span className="etiqueta mb-0">Hora</span>
              <input name="inscripcion_hora" type="time" required aria-label="Hora límite de inscripción" className={estiloInput} />
            </label>
          </div>
        </div>
      ) : (
        <div key="individual" className="entrar space-y-4">
          <label className="block">
            <span className="etiqueta mb-0">
              Nombre del invitado <span className="font-normal text-suave">(opcional)</span>
            </span>
            <input name="nombre_invitado" maxLength={100} className={estiloInput} />
          </label>
          <label className="block">
            <span className="etiqueta mb-0">
              Correo del invitado <span className="font-normal text-suave">(opcional)</span>
            </span>
            <input name="correo_invitado" type="email" className={estiloInput} />
          </label>
        </div>
      )}

      <p className="text-sm text-suave">
        {tipo === "evento"
          ? "Se apartan los cupos en la franja y obtienes un enlace para compartir."
          : "Se aparta un cupo. Si indicas el correo, le enviamos el enlace; si no, cópialo y compártelo tú. Vence al inicio de la franja."}
      </p>

      <Mensaje resultado={resultado} />
      <button disabled={pendiente} className={`${estiloBoton} w-full`}>
        {pendiente ? "Creando…" : "Crear invitación"}
      </button>
    </form>
  );
}

/** Enlace de la invitación con botón para copiarlo (CU-25, paso 6). */
export function EnlaceCopiable({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="flex gap-2">
      <input
        readOnly
        value={url}
        aria-label="Enlace de la invitación"
        className="campo flex-1 bg-panel font-mono text-[0.8125rem]"
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        className="btn btn-secundario h-10"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        }}
      >
        <Icono nombre={copiado ? "check" : "copiar"} className="size-4" />
        {copiado ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}
