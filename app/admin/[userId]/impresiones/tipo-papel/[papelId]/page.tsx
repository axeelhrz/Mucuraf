import PapelForm from "@/components/papel/papel-form";
import prisma from "@/lib/prisma";

interface PapelEditPageProps {
  params: Promise<{ papelId: string }>;
}

export default async function PapelEditPage({ params }: PapelEditPageProps) {
  const { papelId } = await params;
  
  const papel = await prisma.impresion_papel.findUnique({
    where: { id: papelId },
  });

  if (!papel) {
    return <div>Papel no encontrado</div>;
  }

  return (
    <div className="space-y-6">
      <PapelForm 
        papel={{
          id: papel.id,
          papel: papel.papel || "",
          precio: papel.precio || 0,
        }}
      />
    </div>
  );
}
