/** Resultado de una acción de formulario: error, aviso o confirmación. */
export function Mensaje({ resultado }: { resultado: { error?: string; aviso?: string; ok?: string } | null }) {
  if (!resultado) return null;
  const base = "entrar rounded-lg px-3 py-2 text-sm";
  if (resultado.error)
    return (
      <p role="alert" className={`${base} bg-[color-mix(in_srgb,var(--lleno)_9%,transparent)] text-peligro`}>
        {resultado.error}
      </p>
    );
  if (resultado.aviso)
    return (
      <p role="status" className={`${base} bg-[color-mix(in_srgb,var(--llenandose)_15%,transparent)] text-aviso`}>
        {resultado.aviso}
      </p>
    );
  if (resultado.ok)
    return (
      <p role="status" className={`${base} bg-[color-mix(in_srgb,var(--libre)_10%,transparent)] text-libre`}>
        {resultado.ok}
      </p>
    );
  return null;
}

export const estiloInput = "campo mt-1.5";
export const estiloBoton = "btn btn-primario";
