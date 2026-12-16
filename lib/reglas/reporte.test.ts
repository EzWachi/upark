import { describe, expect, it } from "vitest";
import { HORAS_FRANJA, reporteOcupacion } from "./reporte";

// 10 de noviembre de 2026 en Costa Rica (UTC-6): las 8:00 son las 14:00 UTC.
const cr = (dia: number, hora: number, min = 0) => new Date(Date.UTC(2026, 10, dia, hora + 6, min));
const franja = (h: number) => HORAS_FRANJA.indexOf(h);
const mov = (entrada: Date, salida: Date | null, sobrecupo = false) => ({ zona_id: "A", entrada_at: entrada, salida_at: salida, sobrecupo });

describe("reporte de ocupación (CU-28)", () => {
  it("cuenta entradas, sobrecupos y estadía promedio", () => {
    const fila = reporteOcupacion([mov(cr(10, 8), cr(10, 9)), mov(cr(10, 8, 30), cr(10, 11, 30), true)], cr(10, 0), 1, cr(10, 23)).get("A")!;
    expect(fila.entradas).toBe(2);
    expect(fila.sobrecupos).toBe(1);
    expect(fila.estadiaMin).toBe(120);
  });

  it("un vehículo cuenta en cada franja en la que estuvo dentro", () => {
    const fila = reporteOcupacion([mov(cr(10, 8, 15), cr(10, 10, 0))], cr(10, 0), 1, cr(10, 23)).get("A")!;
    expect(fila.porFranja[franja(7)]).toBe(0);
    expect(fila.porFranja[franja(8)]).toBe(1);
    expect(fila.porFranja[franja(9)]).toBe(1);
    expect(fila.porFranja[franja(10)]).toBe(0); // salió justo a las 10:00
  });

  it("promedia por día y guarda el pico de un solo día", () => {
    const movs = [mov(cr(10, 8), cr(10, 9)), mov(cr(10, 8), cr(10, 9)), mov(cr(11, 8), cr(11, 9))];
    const fila = reporteOcupacion(movs, cr(10, 0), 2, cr(11, 23)).get("A")!;
    expect(fila.porFranja[franja(8)]).toBe(1.5);
    expect(fila.pico).toBe(2);
  });

  it("el que sigue dentro cuenta hasta ahora y no entra en la estadía", () => {
    const fila = reporteOcupacion([mov(cr(10, 8), null)], cr(10, 0), 1, cr(10, 10, 30)).get("A")!;
    expect(fila.porFranja[franja(10)]).toBe(1);
    expect(fila.porFranja[franja(11)]).toBe(0);
    expect(fila.estadiaMin).toBeNull();
  });

  it("un vehículo que entró antes del rango ocupa pero no suma entradas", () => {
    const fila = reporteOcupacion([mov(cr(9, 20), cr(10, 7, 30))], cr(10, 0), 1, cr(10, 23)).get("A")!;
    expect(fila.entradas).toBe(0);
    expect(fila.porFranja[franja(6)]).toBe(1);
  });
});
