/** Íconos de trazo propios: 24 × 24, trazo 1.75, sin relleno. */
const TRAZOS = {
  inicio: "M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9",
  miembros:
    "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10 9v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7",
  guardas: "M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3Zm-3 9 2 2 4-4",
  invitaciones: "M4 6h16v12H4zM4 7l8 6 8-6",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4",
  parqueos: "M5 3h14v18H5zM9.5 16V8h3a2.5 2.5 0 0 1 0 5h-3",
  administradores: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 11-5.75M18 15v6m-3-3h6",
  salir: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  mas: "M12 5v14M5 12h14",
  copiar: "M9 9h11v11H9zM5 15H4V4h11v1",
  check: "m5 12.5 4.5 4.5L19 7.5",
  flecha: "m9 6 6 6-6 6",
  atras: "m15 6-6 6 6 6",
  calendario: "M4 6h16v14H4zM4 10h16M8 3v4m8-4v4",
  zona: "M4 4h16v16H4zM4 12h16M12 4v16",
  correo: "M4 6h16v12H4zM4 7l8 6 8-6",
  reporte: "M4 20h16M7 16v-5m5 5V7m5 9v-8",
  auto: "M5 16V11l2-5h10l2 5v5M3 16h18v3H3zm4-5h10M7 19v1m10-1v1",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, className = "size-4" }: { nombre: NombreIcono; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}

/** Marca de UPark: la "P" de los parqueos del mapa en morado ULACIT. */
export function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className}`}>
      <span className="grid size-7 place-items-center rounded-lg bg-marca text-[0.9rem] font-bold text-marca-tinta">P</span>
      UPark
    </span>
  );
}
