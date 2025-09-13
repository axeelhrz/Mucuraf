"use client";

import { ArrowRight, Eye, UserIcon } from "lucide-react";
import { DashboardCard } from "./dashboard-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { DashPedidoCard } from "./dash-pedidos/dash-pedido-card";
import { ScrollArea } from "../ui/scroll-area";
import { Button } from "../ui/button";
import { pedido, datos_usuario, pedido_estado, pedido_producto, producto, local } from "@prisma/client";
import { useParams } from "next/navigation";

interface DashboardClientProps {
  pedidos: (pedido & {
    pedido_estado: pedido_estado | null;
    pedido_producto: (pedido_producto & {
      producto: producto;
    })[];
    local: local | null;
  })[];
  usuariosMap: Map<string, datos_usuario>;
  pedidosActivos: number;
  clientes: number;
  pedidosFinalizados: number;
  locales: number;
}

export default function DashboardClient({ 
  pedidos, 
  usuariosMap, 
  pedidosActivos, 
  clientes, 
  pedidosFinalizados, 
  locales 
}: DashboardClientProps) {

  const params = useParams();

  const cards = [
    {
      title: "Pedidos Activos",
      description: `${pedidosActivos}`,
      link: `/admin/${params.userId}/pedidos`,
      icon: UserIcon,
      subtitle: "Total de pedidos activos",
      footer: "Ver todos",
    },
    {
      title: "Usuarios",
      description: `${clientes}`,
      link: "",
      icon: UserIcon,
      subtitle: "Total de usuarios",
      footer: "Tipo cliente",
    },
      {
        title: "Pedidos Finalizados",
        description: `${pedidosFinalizados}`,
        link: `/admin/${params.userId}/pedidos`,
        icon: UserIcon,
        subtitle: "Total de pedidos completados",
        footer: "Ver todos",
      },
    {
      title: "Locales",
      description: `${locales}`,
      link: `/admin/${params.userId}/locales`,
      icon: UserIcon,
      subtitle: "Total de locales",
      footer: "Ver todos",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row justify-between items-center">
          <div className="flex flex-col">
          <CardDescription>Pedidos</CardDescription>
            <CardTitle>Nuevos pedidos</CardTitle>
          </div>
          <Button variant="ghost" size="icon"><Eye className="size-4" /></Button>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[250px] overflow-y-auto border-1 border-muted rounded-xl">
            <div className="flex flex-col gap-2">
              {pedidos.map((pedido) => {
                const usuario = pedido.user_id ? usuariosMap.get(pedido.user_id) : null;
                const nombreCliente = usuario ? `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || 'Sin nombre' : 'Usuario no encontrado';
                const localRetiro = pedido.local?.nombre || 'Sin local asignado';
                const estado = pedido.pedido_estado?.nombre || 'Sin estado';
                const estadoColor = pedido.pedido_estado?.color || 'gray';
                
                return (
                  <DashPedidoCard 
                    key={pedido.id}
                    pedidoId={pedido.id}
                    userId={pedido.user_id || ''}
                    nombreCliente={nombreCliente}
                    localRetiro={localRetiro}
                    estado={estado}
                    estadoColor={estadoColor}
                  />
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>

      </Card>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:col-span-3 gap-4">
        {cards.map((card) => (
          <DashboardCard
            key={card.title}
            title={card.title}
            description={card.description}
            url={card.link}
            icon={card.icon}
            subtitle={card.subtitle}
            footer={card.footer}
          />
        ))}
      </section>
    </div>
  );
}
