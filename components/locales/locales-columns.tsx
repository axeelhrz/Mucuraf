import { ColumnDef } from "@tanstack/react-table";
import LocalesActions from "./locales-actions";

export type LocalColumn = {
  id: string;
  nombre: string;
  telefono: string;
  direccion: string;
  created_at: Date;
};

export const localesColumns: ColumnDef<LocalColumn>[] = [
  {
    header: "Nombre",
    accessorKey: "nombre",
  },
  {
    header: "Teléfono",
    accessorKey: "telefono",
  },
  {
    header: "Dirección",
    accessorKey: "direccion",
  },
  {
    header: "Acciones",
    accessorKey: "acciones",
    cell: ({ row }) => <LocalesActions id={row.original.id} />,
  },
];
