"use client";

import type { Operacion } from "@prisma/client";
import { formatARS, formatDate, pnlBg } from "@/lib/utils";

const OP_COLORS: Record<string, string> = {
  COMPRA: "bg-blue-400/10 text-blue-400",
  VENTA: "bg-red-400/10 text-red-400",
  SUSCRIPCION: "bg-emerald-400/10 text-emerald-400",
  RESCATE: "bg-amber-400/10 text-amber-400",
};

export function OperationsTable({ operaciones }: { operaciones: Operacion[] }) {
  if (operaciones.length === 0) {
    return (
      <div className="text-center py-10 text-zinc-600 text-xs">
        No hay operaciones registradas
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full">
        <thead>
          <tr>
            <th className="text-left">Fecha</th>
            <th className="text-left">Tipo</th>
            <th className="text-left">Activo</th>
            <th className="text-left">Cat.</th>
            <th className="text-right">Cantidad</th>
            <th className="text-right">Precio</th>
            <th className="text-right">Monto</th>
            <th className="text-left">Notas</th>
          </tr>
        </thead>
        <tbody>
          {operaciones.map((op) => (
            <tr key={op.id}>
              <td className="mono text-xs text-zinc-400">
                {formatDate(op.fecha)}
              </td>
              <td>
                <span
                  className={`ticker text-xs px-1.5 py-0.5 rounded ${
                    OP_COLORS[op.tipo] ?? "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {op.tipo}
                </span>
              </td>
              <td>
                <span className="ticker text-amber-400 text-xs">
                  {op.activo}
                </span>
              </td>
              <td className="text-xs text-zinc-500">{op.tipoActivo}</td>
              <td className="text-right mono text-xs text-zinc-300">
                {op.cantidad.toLocaleString("es-AR", {
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="text-right mono text-xs text-zinc-300">
                {formatARS(op.precio)}
              </td>
              <td className="text-right mono text-xs text-zinc-100">
                {formatARS(op.cantidad * op.precio)}
              </td>
              <td className="text-xs text-zinc-600 max-w-[120px] truncate">
                {op.notas ?? ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
