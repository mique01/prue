"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS: Record<string, string> = {
  CEDEAR: "#f59e0b",
  BONO: "#60a5fa",
  ON: "#34d399",
  LETRA: "#a78bfa",
  FCI: "#fb7185",
  EFECTIVO: "#6b7280",
};

interface Props {
  distribucion: Record<string, number>;
}

export function PortfolioChart({ distribucion }: Props) {
  const data = Object.entries(distribucion)
    .filter(([, v]) => v > 0.1)
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }));

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-zinc-600 text-xs">
        Sin datos
      </div>
    );
  }

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={65}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={COLORS[entry.name] ?? "#6b7280"}
                opacity={0.85}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#111",
              border: "1px solid #222",
              borderRadius: 4,
              fontSize: 11,
              fontFamily: "var(--font-mono)",
            }}
            formatter={(v: number) => [`${v.toFixed(1)}%`, ""]}
          />
          <Legend
            iconType="circle"
            iconSize={6}
            wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
