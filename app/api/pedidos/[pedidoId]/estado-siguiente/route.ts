import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ pedidoId: string }> }
) {
  try {
    const { pedidoId } = await params;
    console.log("🔍 [ESTADO_SIGUIENTE] Procesando pedido:", pedidoId);
    
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log("❌ [ESTADO_SIGUIENTE] Usuario no autenticado");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Verificar que el usuario sea admin
    const datos_usuario = await prisma.datos_usuario.findFirst({
      where: {
        user_id: user.id,
      },
    });

    if (!datos_usuario || datos_usuario.rol !== "admin") {
      console.log("❌ [ESTADO_SIGUIENTE] Usuario no es admin:", datos_usuario?.rol);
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
      console.log("❌ [ESTADO_SIGUIENTE] Pedido no encontrado:", pedidoId);
      return new NextResponse("Pedido no encontrado", { status: 404 });
    }

    console.log("✅ [ESTADO_SIGUIENTE] Pedido encontrado:", {
      id: pedido.id,
      estadoActual: pedido.pedido_estado?.nombre,
      estadoSiguiente: pedido.pedido_estado?.estado_siguiente
    });

    if (!pedido.pedido_estado) {
      console.log("❌ [ESTADO_SIGUIENTE] El pedido no tiene estado asignado");
      return new NextResponse("El pedido no tiene estado asignado", { status: 400 });
    }

    // Si el estado actual tiene un estado siguiente, cambiar a ese
    if (pedido.pedido_estado.estado_siguiente) {
      const nuevoEstado = await prisma.pedido_estado.findUnique({
        where: { id: pedido.pedido_estado.estado_siguiente },
      });

      if (!nuevoEstado) {
        console.log("❌ [ESTADO_SIGUIENTE] Estado siguiente no encontrado:", pedido.pedido_estado.estado_siguiente);
        return new NextResponse("Estado siguiente no encontrado", { status: 404 });
      }

      console.log("✅ [ESTADO_SIGUIENTE] Nuevo estado encontrado:", nuevoEstado.nombre);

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

      console.log("✅ [ESTADO_SIGUIENTE] Pedido actualizado exitosamente");

      return NextResponse.json({
        message: "Estado actualizado exitosamente",
        data: {
          pedido: pedidoActualizado,
          estadoAnterior: pedido.pedido_estado.nombre,
          estadoNuevo: nuevoEstado.nombre,
        },
      });
    } else {
      console.log("❌ [ESTADO_SIGUIENTE] No hay estado siguiente disponible para:", pedido.pedido_estado.nombre);
      return new NextResponse("No hay estado siguiente disponible", { status: 400 });
    }
  } catch (error) {
    console.error("❌ [ESTADO_SIGUIENTE_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
