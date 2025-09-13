import { ColumnDef } from "@tanstack/react-table";
import TipoImpresionActions from "./tipo-impresion-actions";
import { obtenerComponenteIcono } from "@/lib/icono-gallery";

export type TipoImpresionColumn = {
  id: string;
  nombre: string;
  icono?: string;
  precios: {
    desde: number;
    hasta: number;
    precio: number;
  }[];
};

export const tipoImpresionColumns: ColumnDef<TipoImpresionColumn>[] = [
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
    header: "Rangos de Precios",
    accessorKey: "precios",
    cell: ({ row }) => {
      const precios = row.getValue("precios") as { desde: number; hasta: number; precio: number }[];
      if (!precios || precios.length === 0) {
        return <span className="text-muted-foreground">Sin precios</span>;
      }
      return (
        <div className="space-y-1">
          {precios.map((precio, index) => (
            <div key={index} className="text-sm">
              {precio.desde} - {precio.hasta}: ${precio.precio}
            </div>
          ))}
        </div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <TipoImpresionActions id={row.original.id} />,
  },
];
