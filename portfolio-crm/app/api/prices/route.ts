import { NextRequest, NextResponse } from "next/server";
import { getMarketData, getPrice, getCacheStatus } from "@/lib/market-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol");

  try {
    if (symbol) {
      const price = await getPrice(symbol.toUpperCase());
      const data = await getMarketData();
      const item = data.get(symbol.toUpperCase());

      if (!item) {
        return NextResponse.json({ error: "Símbolo no encontrado", symbol }, { status: 404 });
      }

      return NextResponse.json(item);
    }

    const data = await getMarketData();
    const items = Array.from(data.values());
    const cache = getCacheStatus();

    return NextResponse.json({
      items,
      count: items.length,
      cacheAge: cache.age,
    });
  } catch (error) {
    console.error("[GET /api/prices]", error);
    return NextResponse.json({ error: "Error obteniendo precios" }, { status: 500 });
  }
}
