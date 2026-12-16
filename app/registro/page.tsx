"use client";

import Link from "next/link";
import { useFormulario } from "@/components/formulario";
import { Mensaje, estiloBoton, estiloInput } from "@/components/mensaje";
import { TIPO_IDENTIFICACION } from "@/lib/etiquetas";
import { registrarse } from "./actions";

// CU-02.
export default function Registro() {
  const { resultado, enviado, enviar, pendiente, valor } = useFormulario(registrarse);

  if (resultado?.ok) {
    return (
      <main className="tarjeta mx-auto my-auto w-[calc(100%-2rem)] max-w-md px-6 py-8 sm:px-8">
        <h1 className="mb-4 text-2xl font-semibold tracking-tight">Revisa tu correo</h1>
        <p>{resultado.ok}</p>
        <p className="mt-2 text-sm text-suave">Después de confirmarlo, un administrador aprobará tu cuenta.</p>
      </main>
    );
  }

  return (
    <main className="tarjeta mx-auto my-auto w-[calc(100%-2rem)] max-w-md px-6 py-8 sm:px-8">
      <Link href="/login" className="text-sm text-suave hover:text-foreground">
        ← Iniciar sesión
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold tracking-tight">Crear cuenta</h1>
      <form action={enviar} className="space-y-4">
        <label className="block">
          <span className="etiqueta mb-0">Nombre completo</span>
          <input name="nombre" required autoComplete="name" defaultValue={valor("nombre")} className={estiloInput} />
        </label>
        <label className="block">
          <span className="etiqueta mb-0">Correo institucional</span>
          <input name="correo" type="email" required autoComplete="email" defaultValue={valor("correo")} className={estiloInput} />
        </label>
        <label className="block">
          <span className="etiqueta mb-0">Contraseña</span>
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={estiloInput} />
          <span className="text-xs text-suave">Al menos 8 caracteres, con una letra y un número.</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="etiqueta mb-0">Identificación</span>
            <select name="tipo_identificacion" defaultValue={valor("tipo_identificacion", "cedula")} className={estiloInput}>
              {Object.entries(TIPO_IDENTIFICACION).map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="etiqueta mb-0">Número</span>
            <input name="identificacion" required defaultValue={valor("identificacion")} className={estiloInput} />
          </label>
        </div>
        <fieldset>
          <legend className="etiqueta">Soy</legend>
          <div className="mt-1 flex gap-4">
            {(["estudiante", "profesor", "funcionario"] as const).map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <input type="radio" name="tipo_persona" value={t} required defaultChecked={enviado?.get("tipo_persona") === t} />
                {t[0].toUpperCase() + t.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consentimiento" required className="mt-1" />
          <span>
            Acepto que ULACIT trate mis datos (nombre, correo, identificación y placas) solo para gestionar el acceso a
            los parqueos, según la Ley 8968. Solo los guardas y la administración pueden verlos.
          </span>
        </label>
        <Mensaje resultado={resultado} />
        <button disabled={pendiente} className={`w-full ${estiloBoton}`}>
          {pendiente ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
    </main>
  );
}
