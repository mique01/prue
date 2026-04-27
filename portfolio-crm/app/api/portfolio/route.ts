import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculatePortfolio, compareWithBenchmark } from "@/lib/portfolio-engine";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const clienteId = searchParams.get("clienteId");
  const benchmark = searchParams.get("benchmark") as "SPY" | "QQQ" | null;

  if (!clienteId) {
    return NextResponse.json({ error: "clienteId requerido" }, { status: 400 });
  }

  try {
    const operaciones = await prisma.operacion.findMany({
      where: { clienteId },
      orderBy: { fecha: "asc" },
    });

    const portfolio = await calculatePortfolio(operaciones);

    let benchmarkData = null;
    if (benchmark === "SPY" || benchmark === "QQQ") {
      benchmarkData = await compareWithBenchmark(portfolio, benchmark);
    }

    return NextResponse.json({
      ...portfolio,
      benchmark: benchmarkData,
      operacionesCount: operaciones.length,
    });
  } catch (error) {
    console.error("[GET /api/portfolio]", error);
    return NextResponse.json({ error: "Error calculando portfolio" }, { status: 500 });
  }
}
