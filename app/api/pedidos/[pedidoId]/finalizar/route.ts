import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ pedidoId: string }> }
) {
  try {
    const { pedidoId } = await params;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Verificar que el usuario sea admin
    const datos_usuario = await prisma.datos_usuario.findFirst({
      where: {
        user_id: user.id,
      },
    });

    if (!datos_usuario || datos_usuario.rol !== "admin") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Buscar el pedido con su estado actual
    const pedido = await prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: {
        pedido_estado: true,
      },
    });

    if (!pedido) {
      return new NextResponse("Pedido no encontrado", { status: 404 });
    }

    // Buscar el estado final que no sea "cancelado"
    const estadoFinalizado = await prisma.pedido_estado.findFirst({
      where: {
        es_final: true,
        nombre: {
          not: "cancelado",
        },
      },
    });

    if (!estadoFinalizado) {
      return new NextResponse("Estado final no encontrado", { status: 404 });
    }

    // Actualizar el pedido con el estado finalizado
    const pedidoActualizado = await prisma.pedido.update({
      where: { id: pedidoId },
      data: {
        pedido_estado_id: estadoFinalizado.id,
      },
      include: {
        pedido_estado: true,
      },
    });

    return NextResponse.json({
      message: "Pedido finalizado exitosamente",
      data: {
        pedido: pedidoActualizado,
        estadoAnterior: pedido.pedido_estado?.nombre || "Sin estado",
        estadoNuevo: estadoFinalizado.nombre,
      },
    });
  } catch (error) {
    console.log("[FINALIZAR_PEDIDO_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
