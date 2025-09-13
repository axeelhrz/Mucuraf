import PedidoImpresiones from "@/components/pedido/pedido-impresiones";
import { PedidoImpresionesColumn } from "@/components/pedido/pedido-impresiones-columns";
import PedidosActions from "@/components/pedidos/pedidos-actions";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PageHeader from "@/components/ui/header";
import prisma from "@/lib/prisma";
import { Mail, MapPin, Phone, Store, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: {
      local: true,
      pedido_estado: true,
      impresion: {
        include: {
          impresion_archivo: true,
          impresion_papel: true,
          impresion_color: true,
          impresion_tipo: true,
          impresion_carillas: true,
        },
      },
    },
  });

  if (!pedido) {
    return <div>Pedido no encontrado</div>;
  }

  const datosUsuario = await prisma.datos_usuario.findFirst({
    where: {
      user_id: pedido.user_id as string,
    },
  });
  const formattedImpresiones: PedidoImpresionesColumn[] = pedido.impresion.map(
    (impresion) => {
      return {
        archivo_url: impresion.impresion_archivo[0].archivo_url as string,
        paginas: Number(impresion.impresion_archivo[0].paginas ?? 0),
        copias: Number(impresion.impresion_archivo[0].copias ?? 0),
        papel: (impresion.impresion_papel?.papel as string) ?? null,
        color: impresion.impresion_color?.color 
          ? `${impresion.impresion_color.color} ${impresion.impresion_color.es_doble_faz ? "Doble Faz" : "Simple Faz"}`
          : null,
        carillas: impresion.impresion_carillas?.nombre as string ?? null,
        tipo: (impresion.impresion_tipo?.tipo as string) ?? null,
      };
    }
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center border-1 border-gray-200 rounded-xl shadow-sm p-4">
        <PageHeader title="Pedido" description={`Informacion del pedido`} />
        <div className="flex items-center gap-2">
          <Badge className={`bg-${pedido.pedido_estado?.color}-500 `}>{pedido.pedido_estado?.nombre}</Badge>
          <PedidosActions id={id} />
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardDescription>Info Cliente</CardDescription>
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {datosUsuario?.nombre} {datosUsuario?.apellido}
              </span>
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                {datosUsuario?.celular}
              </span>
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {datosUsuario?.mail}
              </span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Info Local Retiro</CardDescription>
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                {pedido?.local?.nombre}
              </span>
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                {pedido?.local?.telefono}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 " />
                {pedido?.local?.direccion}
              </span>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Resumen del Pedido</CardDescription>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Impresiones:</span>
                <span className="font-medium">{pedido.impresion.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Fecha:</span>
                <span className="font-medium">
                  {new Date(pedido.created_at).toLocaleDateString('es-CO')}
                </span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">Monto Total:</span>
                  <span className="text-2xl font-bold text-green-600">
                    ${pedido.monto?.toLocaleString('es-CO', { 
                      minimumFractionDigits: 0, 
                      maximumFractionDigits: 0 
                    }) || '0'}
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
      <PedidoImpresiones data={formattedImpresiones} />
    </div>
  );
}
