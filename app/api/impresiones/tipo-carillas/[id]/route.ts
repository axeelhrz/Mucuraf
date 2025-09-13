import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const tipoCarillas = await prisma.impresion_carillas.findUnique({
      where: {
        id,
      },
    });

    if (!tipoCarillas) {
      return NextResponse.json(
        { error: "Tipo de carillas no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(tipoCarillas);
  } catch (error) {
    console.error("Error al obtener tipo de carillas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { nombre, impresion_por_carilla, icono } = body;

    if (!nombre || !impresion_por_carilla) {
      return NextResponse.json(
        { error: "Nombre y cantidad de carillas son requeridos" },
        { status: 400 }
      );
    }

    const tipoCarillas = await prisma.impresion_carillas.update({
      where: {
        id,
      },
      data: {
        nombre,
        impresion_por_carilla: parseInt(impresion_por_carilla),
        icono: icono || null,
      },
    });

    return NextResponse.json(tipoCarillas);
  } catch (error) {
    console.error("Error al actualizar tipo de carillas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.impresion_carillas.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({ message: "Tipo de carillas eliminado exitosamente" });
  } catch (error) {
    console.error("Error al eliminar tipo de carillas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
