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

    if (!pedido.pedido_estado) {
      return new NextResponse("El pedido no tiene estado asignado", { status: 400 });
    }

    // Si el estado actual tiene un estado anterior, cambiar a ese
    if (pedido.pedido_estado.estado_anterior) {
      const nuevoEstado = await prisma.pedido_estado.findUnique({
        where: { id: pedido.pedido_estado.estado_anterior },
      });

      if (!nuevoEstado) {
        return new NextResponse("Estado anterior no encontrado", { status: 404 });
      }

      // Actualizar el pedido con el nuevo estado
      const pedidoActualizado = await prisma.pedido.update({
        where: { id: pedidoId },
        data: {
          pedido_estado_id: nuevoEstado.id,
        },
        include: {
          pedido_estado: true,
        },
      });

      return NextResponse.json({
        message: "Estado actualizado exitosamente",
        data: {
          pedido: pedidoActualizado,
          estadoAnterior: pedido.pedido_estado.nombre,
          estadoNuevo: nuevoEstado.nombre,
        },
      });
    } else {
      return new NextResponse("No hay estado anterior disponible", { status: 400 });
    }
  } catch (error) {
    console.log("[ESTADO_ANTERIOR_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
