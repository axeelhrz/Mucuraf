import { ColumnDef } from "@tanstack/react-table";
import TipoCarillasActions from "./tipo-carillas-actions";
import { Badge } from "../ui/badge";
import { obtenerComponenteIcono } from "@/lib/icono-gallery";

export type TipoCarillasColumn = {
  id: string;
  nombre: string;
  impresion_por_carilla: number;
  icono?: string;
};

export const tipoCarillasColumns: ColumnDef<TipoCarillasColumn>[] = [
  {
    header: "Icono",
    accessorKey: "icono",
    cell: ({ row }) => {
      const icono = row.getValue("icono") as string;
      if (!icono) {
        return <span className="text-muted-foreground">-</span>;
      }
      const IconComponent = obtenerComponenteIcono(icono);
      return (
        <div className="flex items-center justify-center">
          <IconComponent className="h-5 w-5" />
        </div>
      );
    },
  },
  {
    header: "Nombre",
    accessorKey: "nombre",
  },
  {
    header: "Carillas por Hoja",
    accessorKey: "impresion_por_carilla",
    cell: ({ row }) => {
      const cantidad = row.getValue("impresion_por_carilla") as number;
      return (
        <Badge variant="secondary">
          {cantidad} carilla{cantidad !== 1 ? 's' : ''}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <TipoCarillasActions id={row.original.id} />,
  },
];