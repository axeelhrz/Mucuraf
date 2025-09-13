"use client";

import PedidosCard from "@/components/pedidos/pedidos-card";
import { Package } from "lucide-react";

interface Pedido {
  id: string;
  estado: string;
  colorEstado?: string;
  fecha: string;
  lugarRetiro: string;
  copias: number;
  impresiones?: {
    id: string;
    nombre: string;
    copias: number;
    archivos: {
      archivo_url: string;
      nombre: string;
    }[];
  }[];
}

interface MisPedidosClientProps {
  pedidos: Pedido[];
}

export default function MisPedidosClient({ pedidos }: MisPedidosClientProps) {
  return (
    <div className="container mx-auto px-4 md:px-20 pt-20 pb-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mis Pedidos</h1>
        <p className="text-gray-600">Revisa el estado de tus pedidos y productos</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pedidos.map((pedido) => (
          <PedidosCard key={pedido.id} pedido={pedido} />
        ))}
      </div>
      
      {pedidos.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Package className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes pedidos aún</h3>
          <p className="text-gray-600">Cuando hagas tu primer pedido, aparecerá aquí</p>
        </div>
      )}
    </div>
  );
}
