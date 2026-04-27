import type { Operacion, TipoActivo } from "@prisma/client";
import { getMarketData } from "./market-data";

export interface Posicion {
  activo: string;
  tipoActivo: TipoActivo;
  cantidad: number;
  costoPromedio: number;
  costoTotal: number;
  precioActual: number;
  valorActual: number;
  pnl: number;
  pnlPct: number;
  pct_change: number; // 1D
}

export interface PortfolioResult {
  posiciones: Posicion[];
  totalValor: number;
  totalCosto: number;
  totalPnl: number;
  totalPnlPct: number;
  cash: number;
  rendimiento1D: number;
  distribucion: Record<string, number>; // tipoActivo -> % del portfolio
}

interface Acumulado {
  cantidad: number;
  costoTotal: number;
  tipoActivo: TipoActivo;
}

export async function calculatePortfolio(
  operaciones: Operacion[]
): Promise<PortfolioResult> {
  const marketData = await getMarketData();

  // Sort by date ascending
  const sorted = [...operaciones].sort(
    (a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
  );

  const posMap = new Map<string, Acumulado>();
  let cash = 0;

  for (const op of sorted) {
    const key = op.activo.toUpperCase();
    const monto = op.cantidad * op.precio;

    if (op.tipo === "COMPRA") {
      const current = posMap.get(key);
      if (!current) {
        posMap.set(key, {
          cantidad: op.cantidad,
          costoTotal: monto,
          tipoActivo: op.tipoActivo,
        });
      } else {
        posMap.set(key, {
          cantidad: current.cantidad + op.cantidad,
          costoTotal: current.costoTotal + monto,
          tipoActivo: op.tipoActivo,
        });
      }
      cash -= monto;
    } else if (op.tipo === "VENTA") {
      const current = posMap.get(key);
      if (current) {
        const costoPromedio =
          current.cantidad > 0 ? current.costoTotal / current.cantidad : 0;
        const newCantidad = current.cantidad - op.cantidad;
        const newCosto =
          newCantidad > 0 ? costoPromedio * newCantidad : 0;
        posMap.set(key, {
          cantidad: Math.max(0, newCantidad),
          costoTotal: Math.max(0, newCosto),
          tipoActivo: op.tipoActivo,
        });
      }
      cash += monto;
    } else if (op.tipo === "SUSCRIPCION") {
      const current = posMap.get(key);
      if (!current) {
        posMap.set(key, {
          cantidad: op.cantidad,
          costoTotal: monto,
          tipoActivo: op.tipoActivo,
        });
      } else {
        posMap.set(key, {
          cantidad: current.cantidad + op.cantidad,
          costoTotal: current.costoTotal + monto,
          tipoActivo: op.tipoActivo,
        });
      }
      cash -= monto;
    } else if (op.tipo === "RESCATE") {
      const current = posMap.get(key);
      if (current) {
        const costoPromedio =
          current.cantidad > 0 ? current.costoTotal / current.cantidad : 0;
        const newCantidad = current.cantidad - op.cantidad;
        const newCosto =
          newCantidad > 0 ? costoPromedio * newCantidad : 0;
        posMap.set(key, {
          cantidad: Math.max(0, newCantidad),
          costoTotal: Math.max(0, newCosto),
          tipoActivo: op.tipoActivo,
        });
      }
      cash += monto;
    }
  }

  const posiciones: Posicion[] = [];
  let totalValor = 0;
  let totalCosto = 0;

  for (const [activo, acum] of posMap.entries()) {
    if (acum.cantidad <= 0.0001) continue;

    const marketItem = marketData.get(activo);
    const precioActual = marketItem?.price ?? 0;
    const pct_change = marketItem?.pct_change ?? 0;

    const costoPromedio =
      acum.cantidad > 0 ? acum.costoTotal / acum.cantidad : 0;
    const valorActual = acum.cantidad * precioActual;
    const pnl = valorActual - acum.costoTotal;
    const pnlPct =
      acum.costoTotal > 0 ? (pnl / acum.costoTotal) * 100 : 0;

    posiciones.push({
      activo,
      tipoActivo: acum.tipoActivo,
      cantidad: acum.cantidad,
      costoPromedio,
      costoTotal: acum.costoTotal,
      precioActual,
      valorActual,
      pnl,
      pnlPct,
      pct_change,
    });

    totalValor += valorActual;
    totalCosto += acum.costoTotal;
  }

  const totalPnl = totalValor - totalCosto;
  const totalPnlPct = totalCosto > 0 ? (totalPnl / totalCosto) * 100 : 0;

  // 1D return weighted by position value
  const rendimiento1D =
    totalValor > 0
      ? posiciones.reduce(
          (acc, p) =>
            acc + (p.valorActual / totalValor) * p.pct_change,
          0
        )
      : 0;

  // Distribución por tipo de activo
  const distribucion: Record<string, number> = {};
  for (const pos of posiciones) {
    const tipo = pos.tipoActivo;
    distribucion[tipo] =
      (distribucion[tipo] ?? 0) +
      (totalValor > 0 ? (pos.valorActual / totalValor) * 100 : 0);
  }

  // Sort by value desc
  posiciones.sort((a, b) => b.valorActual - a.valorActual);

  return {
    posiciones,
    totalValor,
    totalCosto,
    totalPnl,
    totalPnlPct,
    cash,
    rendimiento1D,
    distribucion,
  };
}

export interface BenchmarkComparison {
  portfolio1D: number;
  benchmark1D: number;
  diff1D: number;
  benchmarkName: string;
}

export async function compareWithBenchmark(
  portfolio: PortfolioResult,
  benchmarkSymbol: "SPY" | "QQQ"
): Promise<BenchmarkComparison> {
  const marketData = await getMarketData();
  const benchmarkItem = marketData.get(benchmarkSymbol);
  const benchmark1D = benchmarkItem?.pct_change ?? 0;

  return {
    portfolio1D: portfolio.rendimiento1D,
    benchmark1D,
    diff1D: portfolio.rendimiento1D - benchmark1D,
    benchmarkName: benchmarkSymbol,
  };
}
