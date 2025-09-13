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

    // Buscar el estado final con nombre "cancelado"
    const estadoCancelado = await prisma.pedido_estado.findFirst({
      where: {
        nombre: "cancelado",
        es_final: true,
      },
    });

    if (!estadoCancelado) {
      return new NextResponse("Estado 'cancelado' no encontrado", { status: 404 });
    }

    // Actualizar el pedido con el estado cancelado
    const pedidoActualizado = await prisma.pedido.update({
      where: { id: pedidoId },
      data: {
        pedido_estado_id: estadoCancelado.id,
      },
      include: {
        pedido_estado: true,
      },
    });

    return NextResponse.json({
      message: "Pedido cancelado exitosamente",
      data: {
        pedido: pedidoActualizado,
        estadoAnterior: pedido.pedido_estado?.nombre || "Sin estado",
        estadoNuevo: estadoCancelado.nombre,
      },
    });
  } catch (error) {
    console.log("[CANCELAR_PEDIDO_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
