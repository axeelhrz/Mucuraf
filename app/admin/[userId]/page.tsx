import DashboardClient from "@/components/dashboard/dashboard-client";
import prisma from "@/lib/prisma";

export default async function AdminPage() {

  const pedidos = await prisma.pedido.findMany({
    where: {
      pedido_estado: {
        es_inicial: true
      }
    },
    include: {
      pedido_estado: true,
      pedido_producto: {
        include: {
          producto: true
        }
      },
      local: true,
    },
  });

  // Obtener información de usuarios para los pedidos
  const userIds = pedidos.map(pedido => pedido.user_id).filter((id): id is string => id !== null);
  const usuarios = await prisma.datos_usuario.findMany({
    where: {
      user_id: {
        in: userIds
      }
    }
  });

  // Crear un mapa de usuarios para acceso rápido
  const usuariosMap = new Map(usuarios.map(usuario => [usuario.user_id, usuario]));

  // Contar pedidos activos (que no están en estado final)
  const pedidosActivos = await prisma.pedido.count({
    where: {
      pedido_estado: {
        es_final: false
      }
    }
  });

  // Contar clientes
  const clientes = await prisma.datos_usuario.count({
    where: {
      rol: 'client'
    }
  });

  // Contar pedidos finalizados
  const pedidosFinalizados = await prisma.pedido.count({
    where: {
      pedido_estado: {
        es_final: true
      }
    }
  });

  // Contar locales
  const locales = await prisma.local.count();

  

  
  // No necesitamos verificar auth aquí porque el layout padre ya lo hace
  return (
    <div className="flex flex-col p-4">
      <DashboardClient 
        pedidos={pedidos} 
        usuariosMap={usuariosMap} 
        pedidosActivos={pedidosActivos}
        clientes={clientes}
        pedidosFinalizados={pedidosFinalizados}
        locales={locales}
      />
    </div>
  );
}