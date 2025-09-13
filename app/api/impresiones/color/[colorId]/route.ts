import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import prisma from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ colorId: string }> }) {
  try {
    const { colorId } = await params;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const datos_usuario = await prisma.datos_usuario.findFirst({
      where: {
        user_id: user.id,
      },
    });

    if (!datos_usuario) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    if (datos_usuario.rol !== "admin") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { color, es_doble_faz, icono, icono_color } = body;

    if (!color) {
      return new NextResponse("El nombre del color es requerido", { status: 400 });
    }

    if (es_doble_faz === undefined || es_doble_faz === null) {
      return new NextResponse("El campo es_doble_faz es requerido", { status: 400 });
    }

    const response = await prisma.impresion_color.update({
      where: { id: colorId },
      data: {
        color,
        es_doble_faz: Boolean(es_doble_faz),
        icono: icono || null,
        icono_color: icono_color || null,
      },
    });

    return NextResponse.json({
      message: "Tipo de color actualizado exitosamente",
      data: { response },
    });
  } catch (error) {
    console.log("[TIPO_COLOR_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ colorId: string }> }) {
  try {
    const { colorId } = await params;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const datos_usuario = await prisma.datos_usuario.findFirst({
      where: {
        user_id: user.id,
      },
    });

    if (!datos_usuario) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    if (datos_usuario.rol !== "admin") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const response = await prisma.impresion_color.delete({
      where: { id: colorId },
    });

    return NextResponse.json({
      message: "Tipo de color eliminado exitosamente",
      data: { response },
    });
  } catch (error) {
    console.log("[TIPO_COLOR_DELETE]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
