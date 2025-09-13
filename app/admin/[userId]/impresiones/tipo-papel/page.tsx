import PapelClient from "@/components/papel/papel-client";
import prisma from "@/lib/prisma";
import { PapelColumn } from "@/components/papel/papel-columns";

export default async function TipoPapelPage() {
  const papeles = await prisma.impresion_papel.findMany();
  
  const papelesFormatted: PapelColumn[] = papeles.map((papel) => ({
    id: papel.id,
    nombre: papel.papel || "",
    precio: papel.precio || 0,
    icono: papel.icono || undefined,
  }));
  
  return <PapelClient papeles={papelesFormatted} />;
}
