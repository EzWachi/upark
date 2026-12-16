import { Area } from "@/components/area";
import { db } from "@/lib/db";
import { TAMANOS } from "@/lib/reglas/disponibilidad";
import { fechaHoraCR } from "@/lib/reglas/invitaciones";
import { HORAS_FRANJA, reporteOcupacion } from "@/lib/reglas/reporte";

const DIA = 86_400_000;
const MAX_DIAS = 31;
const DIAS_POR_DEFECTO = 7;

/** AAAA-MM-DD de la fecha en Costa Rica. */
const fechaCR = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Costa_Rica" });

async function Reporte({ searchParams }: { searchParams: PageProps<"/admin/reportes">["searchParams"] }) {
  const params = await searchParams;
  const ahora = new Date();
  const hoy = fechaCR(ahora);
  const hastaTexto = String(params.hasta ?? hoy);
  const desdeTexto = String(params.desde ?? fechaCR(new Date(ahora.getTime() - (DIAS_POR_DEFECTO - 1) * DIA)));
  const desde = fechaHoraCR(desdeTexto, "00:00");
  const hasta = fechaHoraCR(hastaTexto, "00:00");
  const dias = desde && hasta ? Math.round((hasta.getTime() - desde.getTime()) / DIA) + 1 : 0;

  const formulario = (
    <form method="get" className="tarjeta mb-6 flex flex-wrap items-end gap-4 p-4">
      <label className="text-sm">
        <span className="mb-1 block text-suave">Desde</span>
        <input type="date" name="desde" defaultValue={desdeTexto} max={hoy} className="campo campo-sm" required />
      </label>
      <label className="text-sm">
        <span className="mb-1 block text-suave">Hasta</span>
        <input type="date" name="hasta" defaultValue={hastaTexto} max={hoy} className="campo campo-sm" required />
      </label>
      <button className="btn btn-secundario btn-sm">Ver reporte</button>
    </form>
  );

  if (!desde || !hasta || dias < 1 || dias > MAX_DIAS) {
    return (
      <>
        {formulario}
        <p className="text-peligro">Elige un rango válido de 1 a {MAX_DIAS} días.</p>
      </>
    );
  }

  const fin = new Date(desde.getTime() + dias * DIA);
  const [parqueos, movimientos] = await Promise.all([
    db.parqueos.findMany({ include: { zonas: { orderBy: { nombre: "asc" } } }, orderBy: { nombre: "asc" } }),
    db.movimientos.findMany({
      where: { anulado_at: null, entrada_at: { lt: fin }, OR: [{ salida_at: null }, { salida_at: { gt: desde } }] },
      select: { zona_id: true, entrada_at: true, salida_at: true, sobrecupo: true },
    }),
  ]);
  const reporte = reporteOcupacion(movimientos, desde, dias, ahora);
  const zonas = parqueos.flatMap((p) =>
    p.zonas.map((z) => ({ ...z, parqueo: p.nombre, capacidad: TAMANOS.reduce((acc, t) => acc + z[`cupos_${t}`], 0), fila: reporte.get(z.id) })),
  );
  const totalEntradas = zonas.reduce((acc, z) => acc + (z.fila?.entradas ?? 0), 0);

  return (
    <>
      {formulario}
      <p className="mb-4 text-sm text-suave">
        {dias} {dias === 1 ? "día" : "días"} · <span className="num">{totalEntradas}</span> entradas registradas (sin anulaciones).
      </p>

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Resumen por zona</h2>
        <div className="tarjeta overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr>
                <th>Parqueo · zona</th>
                <th className="text-right">Cupos</th>
                <th className="text-right">Entradas</th>
                <th className="text-right">Pico</th>
                <th className="text-right">Sobrecupos</th>
                <th className="text-right">Estadía promedio</th>
              </tr>
            </thead>
            <tbody>
              {zonas.map((z) => (
                <tr key={z.id}>
                  <td>
                    <span className="text-suave">{z.parqueo} · </span>
                    {z.nombre}
                  </td>
                  <td className="num text-right">{z.capacidad}</td>
                  <td className="num text-right">{z.fila?.entradas ?? 0}</td>
                  <td className="num text-right">
                    {z.fila?.pico ?? 0}
                    {z.capacidad > 0 && <span className="text-suave"> ({Math.round(((z.fila?.pico ?? 0) / z.capacidad) * 100)} %)</span>}
                  </td>
                  <td className={`num text-right ${z.fila?.sobrecupos ? "text-aviso" : ""}`}>{z.fila?.sobrecupos ?? 0}</td>
                  <td className="num text-right">{z.fila?.estadiaMin != null ? duracion(z.fila.estadiaMin) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-suave">Pico: la mayor cantidad de vehículos dentro en una misma franja de un solo día.</p>
      </section>

      <section>
        <h2 className="mb-1 font-semibold">Ocupación por franja</h2>
        <p className="mb-3 text-sm text-suave">Promedio diario de vehículos dentro en cada hora. El color sube con el porcentaje de los cupos de la zona.</p>
        <div className="tarjeta overflow-x-auto">
          <table className="tabla text-xs">
            <thead>
              <tr>
                <th className="sticky left-0">Zona</th>
                {HORAS_FRANJA.map((h) => (
                  <th key={h} className="num px-1 text-center">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zonas.map((z) => (
                <tr key={z.id}>
                  <td className="sticky left-0 bg-superficie whitespace-nowrap">
                    <span className="text-suave">{z.parqueo} · </span>
                    {z.nombre}
                  </td>
                  {HORAS_FRANJA.map((h, i) => {
                    const valor = z.fila?.porFranja[i] ?? 0;
                    const pct = z.capacidad > 0 ? Math.min(100, Math.round((valor / z.capacidad) * 100)) : 0;
                    return (
                      <td
                        key={h}
                        title={`${valor} vehículos (${pct} % de ${z.capacidad} cupos)`}
                        className="num px-1 text-center"
                        style={{
                          background: `color-mix(in srgb, var(--marca) ${pct}%, transparent)`,
                          color: pct > 55 ? "var(--marca-tinta)" : undefined,
                        }}
                      >
                        {valor || ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function duracion(min: number) {
  const h = Math.floor(min / 60);
  return h ? `${h} h ${min % 60} min` : `${min} min`;
}

// CU-28.
export default function Reportes(props: PageProps<"/admin/reportes">) {
  return (
    <Area titulo="Reporte de ocupación" descripcion="Cuántos vehículos usan cada zona y en qué horas se llena, para planificar la capacidad." roles={["admin"]}>
      {() => <Reporte searchParams={props.searchParams} />}
    </Area>
  );
}
