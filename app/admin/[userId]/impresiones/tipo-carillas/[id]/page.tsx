import prisma from "@/lib/prisma";
import TipoCarillasForm from "@/components/tipo-carillas/tipo-carillas-form";
import { notFound } from "next/navigation";

interface TipoCarillasEditPageProps {
  params: Promise<{
    userId: string;
    id: string;
  }>;
}

export default async function TipoCarillasEditPage({ params }: TipoCarillasEditPageProps) {
  const { id } = await params;
  const tipoCarillas = await prisma.impresion_carillas.findUnique({
    where: {
      id: id,
    },
  });

  if (!tipoCarillas) {
    notFound();
  }

  return <TipoCarillasForm tipoCarillas={{
    id: tipoCarillas.id,
    nombre: tipoCarillas.nombre || "",
    impresion_por_carilla: tipoCarillas.impresion_por_carilla || 1,
    icono: tipoCarillas.icono || undefined,
  }} />;
}
