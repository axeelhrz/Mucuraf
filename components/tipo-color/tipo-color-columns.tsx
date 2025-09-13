import { ColumnDef } from "@tanstack/react-table";
import TipoColorActions from "./tipo-color-actions";
import { obtenerComponenteIcono } from "@/lib/icono-gallery";

export type TipoColorColumn = {
  id: string;
  nombre: string;
  es_doble_faz: boolean;
  icono?: string;
  icono_color?: string;
  precios: {
    desde: number;
    hasta: number;
    precio: number;
  }[];
};

export const tipoColorColumns: ColumnDef<TipoColorColumn>[] = [
  {
    header: "Icono",
    accessorKey: "icono",
    cell: ({ row }) => {
      const icono = row.getValue("icono") as string;
      const iconoColor = row.original.icono_color;
      if (!icono) {
        return <span className="text-muted-foreground">-</span>;
      }
      const IconComponent = obtenerComponenteIcono(icono);
      
      // Función para obtener la clase de color
      const getColorClass = (color: string) => {
        switch (color?.toLowerCase()) {
          case 'black':
          case 'negro':
            return 'text-black';
          case 'green':
          case 'verde':
            return 'text-green-500';
          case 'blue':
          case 'azul':
            return 'text-blue-500';
          case 'red':
          case 'rojo':
            return 'text-red-500';
          case 'yellow':
          case 'amarillo':
            return 'text-yellow-500';
          case 'purple':
          case 'morado':
            return 'text-purple-500';
          case 'orange':
          case 'naranja':
            return 'text-orange-500';
          case 'gray':
          case 'gris':
            return 'text-gray-500';
          case 'pink':
          case 'rosa':
            return 'text-pink-500';
          case 'indigo':
            return 'text-indigo-500';
          case 'teal':
            return 'text-teal-500';
          default:
            return 'text-gray-500';
        }
      };
      
      return (
        <div className="flex items-center justify-center">
          <IconComponent className={`h-5 w-5 ${getColorClass(iconoColor || 'gray')}`} />
        </div>
      );
    },
  },
  {
    header: "Nombre",
    accessorKey: "nombre",
  },
  {
    header: "Tipo",
    accessorKey: "es_doble_faz",
    cell: ({ row }) => {
      const esDobleFaz = row.getValue("es_doble_faz") as boolean;
      return (
        <span className={`px-2 py-1 rounded-full text-xs ${
          esDobleFaz 
            ? "bg-blue-100 text-blue-800" 
            : "bg-gray-100 text-gray-800"
        }`}>
          {esDobleFaz ? "Doble Faz" : "Una Cara"}
        </span>
      );
    },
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
    cell: ({ row }) => <TipoColorActions id={row.original.id} />,
  },
];
