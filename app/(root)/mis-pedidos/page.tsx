import MisPedidosClient from "@/components/mis-pedidos/mis-pedidos-client";
import { createClient } from "@/utils/supabase/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function MisPedidos() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Obtener pedidos del usuario autenticado
  const pedidos = await prisma.pedido.findMany({
    where: {
      user_id: user.id,
    },
    include: {
      impresion: {
        include: {
          impresion_archivo: true,
          impresion_papel: true,
          impresion_color: true,
          impresion_tipo: true,
        },
      },
      pedido_estado: true,
      local: true,
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  // Formatear los pedidos para el frontend - una tarjeta por pedido con impresiones dentro
  const pedidosFormatted = pedidos.map((pedido) => {
    const impresiones = pedido.impresion.map((impresion) => {
      const totalCopias = impresion.impresion_archivo.reduce((total, archivo) => {
        return total + Number(archivo.copias || 0);
      }, 0);

      return {
        id: impresion.id,
        nombre: `${impresion.impresion_papel?.papel || 'Papel'} ${impresion.impresion_color?.color || 'Color'} ${impresion.impresion_tipo?.tipo || 'Tipo'}`,
        copias: totalCopias,
        archivos: impresion.impresion_archivo.map((archivo) => ({
          archivo_url: archivo.archivo_url || '',
          nombre: archivo.nombre || 'Archivo',
        })),
      };
    });

    return {
      id: pedido.id,
      estado: pedido.pedido_estado?.nombre || 'Sin estado',
      colorEstado: pedido.pedido_estado?.color || 'gray',
      fecha: pedido.created_at.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      lugarRetiro: pedido.local?.nombre || 'Sin especificar',
      copias: pedido.impresion.length, // número de impresiones
      impresiones: impresiones, // array de impresiones con sus copias
    };
  });

  return <MisPedidosClient pedidos={pedidosFormatted} />;
}