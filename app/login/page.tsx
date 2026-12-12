"use client";

import { useActionState } from "react";
import Link from "next/link";
import { iniciarSesion } from "./actions";

export default function Login() {
  const [error, accion, pendiente] = useActionState(iniciarSesion, null);

  return (
    <main className="tarjeta mx-auto my-auto w-[calc(100%-2rem)] max-w-md px-6 py-8 sm:px-8">
      <Link href="/" className="text-sm text-suave hover:text-foreground">
        ← Disponibilidad
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold tracking-tight">Iniciar sesión</h1>
      <form action={accion} className="space-y-4">
        <label className="block">
          <span className="etiqueta mb-0">Correo</span>
          <input name="correo" type="email" required autoComplete="email" className="campo mt-1.5" />
        </label>
        <label className="block">
          <span className="etiqueta mb-0">Contraseña</span>
          <input name="password" type="password" required autoComplete="current-password" className="campo mt-1.5" />
        </label>
        {error && (
          <p role="alert" className="text-sm text-peligro">
            {error}
          </p>
        )}
        <button disabled={pendiente} className="btn btn-primario w-full">
          {pendiente ? "Entrando…" : "Entrar"}
        </button>
      </form>
      <div className="mt-6 flex justify-between text-sm">
        <Link href="/registro" className="text-marca-texto hover:underline">
          Crear cuenta
        </Link>
        <Link href="/recuperar" className="text-marca-texto hover:underline">
          Olvidé mi contraseña
        </Link>
      </div>
    </main>
  );
}
