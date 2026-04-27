import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const OperacionSchema = z.object({
  clienteId: z.string().uuid(),
  tipo: z.enum(["COMPRA", "VENTA", "SUSCRIPCION", "RESCATE"]),
  activo: z.string().min(1).transform((v) => v.toUpperCase()),
  tipoActivo: z.enum(["CEDEAR", "BONO", "ON", "LETRA", "FCI", "EFECTIVO"]),
  cantidad: z.number().positive(),
  precio: z.number().positive(),
  fecha: z.string(),
  notas: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const clienteId = searchParams.get("clienteId");

  try {
    const operaciones = await prisma.operacion.findMany({
      where: clienteId ? { clienteId } : undefined,
      orderBy: { fecha: "desc" },
      include: { cliente: { select: { nombre: true } } },
    });
    return NextResponse.json(operaciones);
  } catch (error) {
    console.error("[GET /api/operaciones]", error);
    return NextResponse.json({ error: "Error al obtener operaciones" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = OperacionSchema.parse(body);

    // Verify client exists
    const cliente = await prisma.cliente.findUnique({
      where: { id: data.clienteId },
    });
    if (!cliente) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
    }

    const operacion = await prisma.operacion.create({
      data: {
        clienteId: data.clienteId,
        tipo: data.tipo,
        activo: data.activo,
        tipoActivo: data.tipoActivo,
        cantidad: data.cantidad,
        precio: data.precio,
        fecha: new Date(data.fecha),
        notas: data.notas,
      },
    });

    return NextResponse.json(operacion, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("[POST /api/operaciones]", error);
    return NextResponse.json({ error: "Error al crear operación" }, { status: 500 });
  }
}
