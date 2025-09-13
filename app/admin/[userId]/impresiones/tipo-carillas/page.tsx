import prisma from "@/lib/prisma";
import TipoCarillasClient from "@/components/tipo-carillas/tipo-carillas-client";
import { TipoCarillasColumn } from "@/components/tipo-carillas/tipo-carillas-columns";

export default async function TipoCarillasPage() {
  const tiposCarillas = await prisma.impresion_carillas.findMany({
    orderBy: {
      created_at: "desc",
    },
  });

  const tiposCarillasFormatted: TipoCarillasColumn[] = tiposCarillas.map((tipoCarillas) => ({
    id: tipoCarillas.id,
    nombre: tipoCarillas.nombre || "",
    impresion_por_carilla: tipoCarillas.impresion_por_carilla || 1,
    icono: tipoCarillas.icono || undefined,
  }));

  return <TipoCarillasClient tiposCarillas={tiposCarillasFormatted} />;
}
