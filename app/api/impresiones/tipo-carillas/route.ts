import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const tiposCarillas = await prisma.impresion_carillas.findMany({
      orderBy: {
        created_at: "desc",
      },
    });

    return NextResponse.json(tiposCarillas);
  } catch (error) {
    console.error("Error al obtener tipos de carillas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, impresion_por_carilla, icono } = body;

    if (!nombre || !impresion_por_carilla) {
      return NextResponse.json(
        { error: "Nombre y cantidad de carillas son requeridos" },
        { status: 400 }
      );
    }

    const tipoCarillas = await prisma.impresion_carillas.create({
      data: {
        nombre,
        impresion_por_carilla: parseInt(impresion_por_carilla),
        icono: icono || null,
      },
    });

    return NextResponse.json(tipoCarillas, { status: 201 });
  } catch (error) {
    console.error("Error al crear tipo de carillas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
