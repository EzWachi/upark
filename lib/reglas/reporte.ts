import { inicioDelDiaCR } from "./disponibilidad";

/** CU-28: franjas de una hora entre las 6:00 y las 22:00 (hora de Costa Rica). */
export const PRIMERA_HORA = 6;
export const ULTIMA_HORA = 22;
export const HORAS_FRANJA = Array.from({ length: ULTIMA_HORA - PRIMERA_HORA }, (_, i) => PRIMERA_HORA + i);

const MINUTO = 60_000;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

export type MovimientoReporte = { zona_id: string; entrada_at: Date; salida_at: Date | null; sobrecupo: boolean };

export type FilaReporte = {
  entradas: number;
  sobrecupos: number;
  /** Estadía promedio en minutos de los que ya salieron; null si nadie salió. */
  estadiaMin: number | null;
  /** Por franja, el promedio diario de vehículos que estuvieron dentro en algún momento de la hora. */
  porFranja: number[];
  /** El mayor de esos conteos en un solo día y franja. */
  pico: number;
};

/**
 * CU-28. Resume los movimientos (sin anulados) por zona entre el día de `desde`
 * y `dias` días calendario después. Un vehículo que sigue dentro cuenta hasta `ahora`.
 */
// ponytail: recorre movimientos × días × franjas en memoria; pasar a SQL (generate_series) si el rango crece a meses con miles de movimientos.
export function reporteOcupacion(movimientos: MovimientoReporte[], desde: Date, dias: number, ahora: Date): Map<string, FilaReporte> {
  const inicio = inicioDelDiaCR(desde).getTime();
  const fin = inicio + dias * DIA;
  const filas = new Map<string, FilaReporte & { conteos: number[][]; minutos: number; salidas: number }>();

  for (const m of movimientos) {
    let fila = filas.get(m.zona_id);
    if (!fila) {
      fila = {
        entradas: 0,
        sobrecupos: 0,
        estadiaMin: null,
        porFranja: [],
        pico: 0,
        conteos: Array.from({ length: dias }, () => HORAS_FRANJA.map(() => 0)),
        minutos: 0,
        salidas: 0,
      };
      filas.set(m.zona_id, fila);
    }
    const entrada = m.entrada_at.getTime();
    const salida = (m.salida_at ?? ahora).getTime();
    if (entrada >= inicio && entrada < fin) {
      fila.entradas++;
      if (m.sobrecupo) fila.sobrecupos++;
      if (m.salida_at) {
        fila.minutos += (salida - entrada) / MINUTO;
        fila.salidas++;
      }
    }
    for (let d = 0; d < dias; d++) {
      HORAS_FRANJA.forEach((h, i) => {
        const desdeFranja = inicio + d * DIA + h * HORA;
        if (entrada < desdeFranja + HORA && salida > desdeFranja) fila.conteos[d][i]++;
      });
    }
  }

  const resultado = new Map<string, FilaReporte>();
  for (const [zona, f] of filas) {
    resultado.set(zona, {
      entradas: f.entradas,
      sobrecupos: f.sobrecupos,
      estadiaMin: f.salidas ? Math.round(f.minutos / f.salidas) : null,
      porFranja: HORAS_FRANJA.map((_, i) => Math.round((f.conteos.reduce((acc, dia) => acc + dia[i], 0) / dias) * 10) / 10),
      pico: Math.max(0, ...f.conteos.flat()),
    });
  }
  return resultado;
}
