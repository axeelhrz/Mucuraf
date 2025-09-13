import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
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

    console.log("🚀 Inicializando estados de pedidos...");

    // Verificar si ya existen estados
    const estadosExistentes = await prisma.pedido_estado.findMany();
    
    if (estadosExistentes.length > 0) {
      console.log("⚠️ Ya existen estados, eliminando todos...");
      await prisma.pedido_estado.deleteMany({});
    }

    // Crear estados básicos en orden
    const estados = [
      {
        nombre: "Pendiente",
        color: "yellow",
        es_inicial: true,
        es_final: false,
        estado_anterior: null,
        estado_siguiente: null, // Se actualizará después
      },
      {
        nombre: "En Proceso",
        color: "blue",
        es_inicial: false,
        es_final: false,
        estado_anterior: null, // Se actualizará después
        estado_siguiente: null, // Se actualizará después
      },
      {
        nombre: "Listo para Retirar",
        color: "green",
        es_inicial: false,
        es_final: false,
        estado_anterior: null, // Se actualizará después
        estado_siguiente: null, // Se actualizará después
      },
      {
        nombre: "Entregado",
        color: "purple",
        es_inicial: false,
        es_final: true,
        estado_anterior: null, // Se actualizará después
        estado_siguiente: null,
      },
      {
        nombre: "Cancelado",
        color: "red",
        es_inicial: false,
        es_final: true,
        estado_anterior: null,
        estado_siguiente: null,
      },
    ];

    // Crear todos los estados
    const estadosCreados = [];
    for (const estado of estados) {
      const estadoCreado = await prisma.pedido_estado.create({
        data: estado,
      });
      estadosCreados.push(estadoCreado);
      console.log(`✅ Estado creado: ${estado.nombre} (${estadoCreado.id})`);
    }

    // Actualizar las relaciones entre estados
    for (let i = 0; i < estadosCreados.length; i++) {
      const estadoActual = estadosCreados[i];
      const estadoAnterior = i > 0 ? estadosCreados[i - 1] : null;
      const estadoSiguiente = i < estadosCreados.length - 1 ? estadosCreados[i + 1] : null;

      // Solo actualizar si no es el estado "Cancelado" (que puede ir desde cualquier estado)
      if (estadoActual.nombre !== "Cancelado") {
        await prisma.pedido_estado.update({
          where: { id: estadoActual.id },
          data: {
            estado_anterior: estadoAnterior?.id || null,
            estado_siguiente: estadoSiguiente?.id || null,
          },
        });
      }
    }

    console.log("✅ Estados inicializados correctamente");

    return NextResponse.json({
      message: "Estados inicializados exitosamente",
      data: {
        estados: estadosCreados,
        total: estadosCreados.length,
      },
    });
  } catch (error) {
    console.error("❌ [INICIALIZAR_ESTADOS]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}

