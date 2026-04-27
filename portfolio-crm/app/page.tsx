import { prisma } from "@/lib/prisma";
import { calculatePortfolio } from "@/lib/portfolio-engine";
import { formatARS, formatPct, pnlColor } from "@/lib/utils";
import Link from "next/link";

async function getDashboardData() {
  const clientes = await prisma.cliente.findMany({
    include: { operaciones: true, _count: { select: { operaciones: true } } },
    orderBy: { createdAt: "desc" },
  });

  const portfolios = await Promise.all(
    clientes.map(async (c) => ({
      cliente: c,
      portfolio: await calculatePortfolio(c.operaciones),
    }))
  );

  const aum = portfolios.reduce((s, p) => s + p.portfolio.totalValor, 0);
  const pnlTotal = portfolios.reduce((s, p) => s + p.portfolio.totalPnl, 0);
  const pnlPct = aum > 0 ? (pnlTotal / (aum - pnlTotal)) * 100 : 0;

  return { portfolios, aum, pnlTotal, pnlPct, count: clientes.length };
}

export default async function DashboardPage() {
  const { portfolios, aum, pnlTotal, pnlPct, count } = await getDashboardData();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <p className="stat-label mb-1">Wealth Desk</p>
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
        </div>
        <Link
          href="/clientes/nuevo"
          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-black text-xs font-medium rounded transition-colors"
        >
          + Nuevo cliente
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="AUM Total" value={formatARS(aum)} />
        <StatCard label="Clientes activos" value={count.toString()} />
        <StatCard
          label="PnL agregado"
          value={formatARS(pnlTotal)}
          sub={formatPct(pnlPct)}
          valueColor={pnlColor(pnlTotal)}
        />
      </div>

      {/* Clients table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800">
          <p className="text-xs font-medium text-zinc-400 tracking-widest uppercase font-mono">
            Clientes
          </p>
        </div>
        <table className="data-table w-full">
          <thead>
            <tr>
              <th className="text-left">Cliente</th>
              <th className="text-left">Comitente</th>
              <th className="text-right">Valor total</th>
              <th className="text-right">PnL</th>
              <th className="text-right">Rend.</th>
              <th className="text-right">Ops.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {portfolios.map(({ cliente, portfolio }) => (
              <tr key={cliente.id} className="cursor-pointer">
                <td>
                  <div>
                    <p className="font-medium text-zinc-100 text-sm">
                      {cliente.nombre}
                    </p>
                    <p className="text-zinc-500 text-xs">{cliente.email}</p>
                  </div>
                </td>
                <td>
                  <span className="ticker text-zinc-400">
                    {cliente.comitente ?? "—"}
                  </span>
                </td>
                <td className="text-right mono text-sm">
                  {formatARS(portfolio.totalValor)}
                </td>
                <td className={`text-right mono text-sm ${pnlColor(portfolio.totalPnl)}`}>
                  {formatARS(portfolio.totalPnl)}
                </td>
                <td className={`text-right mono text-sm ${pnlColor(portfolio.totalPnlPct)}`}>
                  {formatPct(portfolio.totalPnlPct)}
                </td>
                <td className="text-right text-zinc-500 text-xs mono">
                  {cliente._count.operaciones}
                </td>
                <td className="text-right">
                  <Link
                    href={`/clientes/${cliente.id}`}
                    className="text-amber-400 hover:text-amber-300 text-xs"
                  >
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {portfolios.length === 0 && (
          <div className="text-center py-12 text-zinc-600 text-sm">
            No hay clientes. <Link href="/clientes/nuevo" className="text-amber-400">Crear uno →</Link>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  valueColor = "text-zinc-100",
}: {
  label: string;
  value: string;
  sub?: string;
  valueColor?: string;
}) {
  return (
    <div className="card p-4">
      <p className="stat-label mb-2">{label}</p>
      <p className={`stat-value text-2xl ${valueColor}`}>{value}</p>
      {sub && <p className={`text-xs mt-1 mono ${valueColor}`}>{sub}</p>}
    </div>
  );
}
