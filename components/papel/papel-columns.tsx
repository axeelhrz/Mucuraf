import { ColumnDef } from "@tanstack/react-table";
import PapelActions from "./papel-actions";
import { obtenerComponenteIcono } from "@/lib/icono-gallery";

export type PapelColumn = {
  id: string;
  nombre: string;
  precio: number;
  icono?: string;
};

export const papelColumns: ColumnDef<PapelColumn>[] = [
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
    header: "Precio",
    accessorKey: "precio",
    cell: ({ row }) => {
      const precio = row.getValue("precio") as number;
      return <span className="font-medium">${precio.toLocaleString()}</span>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <PapelActions id={row.original.id} />,
  },
];
