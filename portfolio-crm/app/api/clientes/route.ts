import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const ClienteSchema = z.object({
  nombre: z.string().min(1),
  email: z.string().email(),
  telefono: z.string().optional(),
  comitente: z.string().optional(),
  fechaAlta: z.string().optional(),
});

export async function GET() {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { operaciones: true } },
      },
    });
    return NextResponse.json(clientes);
  } catch (error) {
    console.error("[GET /api/clientes]", error);
    return NextResponse.json(
      { error: "Error al obtener clientes" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = ClienteSchema.parse(body);

    const cliente = await prisma.cliente.create({
      data: {
        nombre: data.nombre,
        email: data.email,
        telefono: data.telefono,
        comitente: data.comitente,
        fechaAlta: data.fechaAlta ? new Date(data.fechaAlta) : new Date(),
      },
    });

    return NextResponse.json(cliente, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("[POST /api/clientes]", error);
    return NextResponse.json(
      { error: "Error al crear cliente" },
      { status: 500 }
    );
  }
}
