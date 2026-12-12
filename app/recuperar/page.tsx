import Link from "next/link";
import { FormularioCorreo } from "@/components/formularios-cuenta";
import { pedirRecuperacion } from "../contrasena/actions";

// CU-03, recuperar contraseña.
export default function Recuperar() {
  return (
    <main className="tarjeta mx-auto my-auto w-[calc(100%-2rem)] max-w-md px-6 py-8 sm:px-8">
      <Link href="/login" className="text-sm text-suave hover:text-foreground">
        ← Iniciar sesión
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold tracking-tight">Recuperar contraseña</h1>
      <FormularioCorreo accion={pedirRecuperacion} boton="Enviar enlace" />
    </main>
  );
}
