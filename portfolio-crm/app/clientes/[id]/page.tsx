import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { calculatePortfolio } from "@/lib/portfolio-engine";
import { formatARS, formatPct, formatDate, pnlColor, pnlBg } from "@/lib/utils";
import Link from "next/link";
import { ClientHeader } from "@/components/ClientHeader";
import { PortfolioChart } from "@/components/PortfolioChart";
import { OperationsTable } from "@/components/OperationsTable";
import { NewOperationModal } from "@/components/NewOperationModal";

export default async function ClientePage({
  params,
}: {
  params: { id: string };
}) {
  const cliente = await prisma.cliente.findUnique({
    where: { id: params.id },
    include: { operaciones: { orderBy: { fecha: "desc" } } },
  });

  if (!cliente) notFound();

  const portfolio = await calculatePortfolio(cliente.operaciones);

  return (
    <div className="p-6 space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Link href="/" className="hover:text-zinc-300">Dashboard</Link>
        <span>›</span>
        <span className="text-zinc-300">{cliente.nombre}</span>
      </div>

      {/* Header */}
      <ClientHeader cliente={cliente} />

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-3">
        <KpiCard
          label="Valor total"
          value={formatARS(portfolio.totalValor)}
          valueClass="text-zinc-100"
        />
        <KpiCard
          label="PnL"
          value={formatARS(portfolio.totalPnl)}
          sub={formatPct(portfolio.totalPnlPct)}
          valueClass={pnlColor(portfolio.totalPnl)}
        />
        <KpiCard
          label="Disponible (cash)"
          value={formatARS(portfolio.cash)}
          valueClass="text-zinc-100"
        />
        <KpiCard
          label="Rend. 1D"
          value={formatPct(portfolio.rendimiento1D)}
          valueClass={pnlColor(portfolio.rendimiento1D)}
        />
      </div>

      {/* Charts + Sidebar */}
      <div className="grid grid-cols-3 gap-4">
        {/* Distribution pie */}
        <div className="card p-4">
          <p className="stat-label mb-3">Distribución</p>
          <PortfolioChart distribucion={portfolio.distribucion} />
        </div>

        {/* Positions table */}
        <div className="col-span-2 card overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800">
            <p className="stat-label">Posiciones</p>
          </div>
          <table className="data-table w-full">
            <thead>
              <tr>
                <th className="text-left">Activo</th>
                <th className="text-left">Tipo</th>
                <th className="text-right">Cant.</th>
                <th className="text-right">Costo avg</th>
                <th className="text-right">Precio</th>
                <th className="text-right">Valor</th>
                <th className="text-right">PnL</th>
                <th className="text-right">1D</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.posiciones.map((pos) => (
                <tr key={pos.activo}>
                  <td>
                    <span className="ticker text-amber-400">{pos.activo}</span>
                  </td>
                  <td>
                    <span className="text-xs text-zinc-500">{pos.tipoActivo}</span>
                  </td>
                  <td className="text-right mono text-xs text-zinc-300">
                    {pos.cantidad.toLocaleString("es-AR", { maximumFractionDigits: 2 })}
                  </td>
                  <td className="text-right mono text-xs text-zinc-400">
                    {formatARS(pos.costoPromedio)}
                  </td>
                  <td className="text-right mono text-xs text-zinc-100">
                    {formatARS(pos.precioActual)}
                  </td>
                  <td className="text-right mono text-xs text-zinc-100">
                    {formatARS(pos.valorActual)}
                  </td>
                  <td className="text-right">
                    <span className={`text-xs mono ${pnlColor(pos.pnl)}`}>
                      {formatPct(pos.pnlPct)}
                    </span>
                  </td>
                  <td className="text-right">
                    <span
                      className={`text-xs mono px-1.5 py-0.5 rounded ${pnlBg(pos.pct_change)}`}
                    >
                      {formatPct(pos.pct_change)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {portfolio.posiciones.length === 0 && (
            <div className="text-center py-8 text-zinc-600 text-xs">
              Sin posiciones activas
            </div>
          )}
        </div>
      </div>

      {/* Operations */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
          <p className="stat-label">Operaciones</p>
          <NewOperationModal clienteId={cliente.id} />
        </div>
        <OperationsTable operaciones={cliente.operaciones} />
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  valueClass = "text-zinc-100",
}: {
  label: string;
  value: string;
  sub?: string;
  valueClass?: string;
}) {
  return (
    <div className="card p-4">
      <p className="stat-label mb-2">{label}</p>
      <p className={`mono font-medium text-lg ${valueClass}`}>{value}</p>
      {sub && <p className={`mono text-xs mt-0.5 ${valueClass}`}>{sub}</p>}
    </div>
  );
}
