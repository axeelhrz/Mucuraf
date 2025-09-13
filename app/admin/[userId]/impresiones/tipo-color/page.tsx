import TipoColorClient from "@/components/tipo-color/tipo-color-client";
import prisma from "@/lib/prisma";
import { TipoColorColumn } from "@/components/tipo-color/tipo-color-columns";

export default async function TipoColorPage() {
  const tiposColor = await prisma.impresion_color.findMany({
    include: {
      precio_rango: true,
    },
  });
  
  const tiposFormatted: TipoColorColumn[] = tiposColor.map((color) => ({
    id: color.id,
    nombre: color.color || "",
    es_doble_faz: color.es_doble_faz || false,
    icono: color.icono || undefined,
    icono_color: color.icono_color || undefined,
    precios: color.precio_rango.map((rango) => ({
      desde: Number(rango.desde),
      hasta: Number(rango.hasta),
      precio: rango.precio || 0,
    })),
  }));
  
  return <TipoColorClient tiposColor={tiposFormatted} />;
}