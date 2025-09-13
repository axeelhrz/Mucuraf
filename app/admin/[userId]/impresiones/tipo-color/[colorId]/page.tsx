import TipoColorForm from "@/components/tipo-color/tipo-color-form";
import RangoPrecioForm from "@/components/rango-precio/rango-precio-form";
import RangoPrecioCard from "@/components/rango-precio/rango-precio-card";
import prisma from "@/lib/prisma";

interface TipoColorEditPageProps {
  params: Promise<{ colorId: string }>;
}

export default async function TipoColorEditPage({ params }: TipoColorEditPageProps) {
  const { colorId } = await params;
  
  const tipoColor = await prisma.impresion_color.findUnique({
    where: { id: colorId },
    include: {
      precio_rango: true,
    },
  });

  if (!tipoColor) {
    return <div>Tipo de color no encontrado</div>;
  }

  const rangosFormatted = tipoColor.precio_rango.map((rango) => ({
    id: rango.id,
    desde: Number(rango.desde),
    hasta: Number(rango.hasta),
    precio: rango.precio || 0,
  }));

  return (
    <div className="space-y-6">
      <TipoColorForm 
        tipoColor={{
          id: tipoColor.id,
          color: tipoColor.color || "",
          es_doble_faz: tipoColor.es_doble_faz || false,
          icono: tipoColor.icono || undefined,
          icono_color: tipoColor.icono_color || undefined,
        }}
      />
      <RangoPrecioForm 
        isLoading={false}
        impresion_color_id={tipoColor.id}
      />
      <RangoPrecioCard 
        rangos={rangosFormatted}
      />
    </div>
  );
}
