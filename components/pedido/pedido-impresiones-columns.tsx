"use client"
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

export type PedidoImpresionesColumn = {
    archivo_url: string;
    paginas: number;
    copias: number;
    papel?: string | null;
    color?: string | null;
    carillas?: string | null;
    tipo?: string | null;
}

export const PedidoImpresionesColumns: ColumnDef<PedidoImpresionesColumn>[] = [
    {
        header: "Archivo",
        accessorKey: "archivo_url",
        cell: ({ row }) => {
            const url = row.original.archivo_url;
            const display = url.replace(/^https?:\/\//, "");
            const short = display.length > 40 ? display.slice(0, 40) + "…" : display;
            return (
                <Link
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={url}
                    className="block max-w-[220px] truncate text-blue-600 hover:underline"
                >
                    {short}
                </Link>
            );
        },
    },
    {
        header: "Paginas",
        accessorKey: "paginas",
    },
    {
        header: "Copias",
        accessorKey: "copias",
    },
    {
        header: "Papel",
        accessorKey: "papel",
    },
    {
        header: "Color",
        accessorKey: "color",
    },
    {
        header: "Carillas",
        accessorKey: "carillas",
    },
    {
        header: "Acabado",
        accessorKey: "tipo",
    }
  
]