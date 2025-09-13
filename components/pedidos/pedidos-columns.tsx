import { ColumnDef } from "@tanstack/react-table";
import PedidosActions from "./pedidos-actions";
import { Badge } from "@/components/ui/badge";
import { getEstadoBadgeColorClass, getEstadoBadgeVariant } from "@/lib/estado-colors";

export type PedidoColumn = {
  id: string;
  cliente: string;
  producto: string;
  cantidad: number;
  precio: number;
  fecha: string;
  estado: string;
  color_estado: string;
  impresiones: number;
  monto: number;
};


export const pedidosColumns: ColumnDef<PedidoColumn>[] = [
  {
    header: "Cliente",
    accessorKey: "cliente",
  },
  {
    header: "Impresiones",
    accessorKey: "impresiones",
  },
  {
    header: "Producto",
    accessorKey: "producto",
  },
  {
    header: "Cantidad",
    accessorKey: "cantidad",
  },
  {
    header: "Precio",
    accessorKey: "precio",
  },
  {
    header: "Fecha",
    accessorKey: "fecha",
  },
  {
    header: "Monto",
    accessorKey: "monto",
    cell: ({ row }) => (
      <div className="text-right font-medium">
        <span className="text-green-600">${row.original.monto?.toLocaleString('es-CO', { 
          minimumFractionDigits: 0, 
          maximumFractionDigits: 0 
        }) || '0'}</span>
      </div>
    ),
  },
  {
    header: "Estado",
    accessorKey: "estado",
    cell: ({ row }) => (
      <Badge variant={getEstadoBadgeVariant(row.original.estado)} className={`${getEstadoBadgeColorClass(row.original.color_estado)} text-white`}>
        {row.original.estado}
      </Badge>
    ),
  },
  {
    header: "Acciones",
    accessorKey: "acciones",
    cell: ({ row }) => <PedidosActions id={row.original.id} />,
  },
];
