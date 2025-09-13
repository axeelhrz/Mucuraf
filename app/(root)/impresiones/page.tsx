import ImpresionesCotizador from "@/components/impresiones/impresiones-cotizador";
import { getAllImpresionesDataFallback } from "@/lib/impresiones";

export default async function ImpresionesPage() {
  // Obtener todos los datos de impresiones con fallback automático
  const impresionesData = await getAllImpresionesDataFallback();

  // Verificar si hay al menos algunos datos críticos
  const hasCriticalData =
    impresionesData.tiposPapel.length > 0 ||
    impresionesData.tiposColor.length > 0 ||
    impresionesData.tiposImpresion.length > 0 ||
    impresionesData.tiposCarillas.length > 0 ||
    impresionesData.rangosPrecio.length > 0;

  if (!hasCriticalData) {
    throw new Error("No se pudieron cargar los datos críticos de impresión");
  }

  return (
    <div className="flex flex-col p-4 md:px-10">
      <ImpresionesCotizador
        tiposPapel={impresionesData.tiposPapel}
        tiposColor={impresionesData.tiposColor}
        tiposImpresion={impresionesData.tiposImpresion}
        tiposCarillas={impresionesData.tiposCarillas}
        rangosPrecio={impresionesData.rangosPrecio}
      />
    </div>
  );
}
