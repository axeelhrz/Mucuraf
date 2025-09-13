import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Download } from "lucide-react";
import Link from "next/link";
import { getEstadoBadgeColorClass } from "@/lib/estado-colors";

interface PedidoCardProps {
  pedido: {
    id: string;
    estado: string;
    colorEstado?: string;
    fecha: string;
    lugarRetiro: string;
    copias: number;
    impresiones?: {
      id: string;
      nombre: string;
      copias: number;
      archivos: {
        archivo_url: string;
        nombre: string;
      }[];
    }[];
  };
}

export default function PedidosCard({ pedido }: PedidoCardProps) {

  return (
    <Card className="w-full max-w-sm hover:shadow-lg transition-shadow flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-800">
            Pedido Impresiones
          </CardTitle>
          <Badge className={`${getEstadoBadgeColorClass(pedido.colorEstado || 'gray')} text-white`}>
            {pedido.estado}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        <div className="space-y-3">
          <p className="text-sm text-gray-600">Impresiones: {pedido.copias}</p>
          {pedido.impresiones && pedido.impresiones.length > 0 && (
            <div className="space-y-2">
              {pedido.impresiones.map((impresion) => (
                <div key={impresion.id} className="space-y-1">
                  <div className="text-sm text-gray-600">
                    • {impresion.nombre} - {impresion.copias} copias
                  </div>
                  {impresion.archivos && impresion.archivos.length > 0 && (
                    <div className="ml-4 space-y-1">
                      {impresion.archivos.map((archivo, index) => (
                        <Link
                          key={index}
                          href={archivo.archivo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800"
                        >
                          <Download className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate max-w-[150px]" title={archivo.nombre || `Archivo ${index + 1}`}>
                            {archivo.nombre || `Archivo ${index + 1}`}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0 border-t border-gray-100 bg-gray-50/50">
        <div className="w-full space-y-2 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>{pedido.fecha}</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4" />
            <span>{pedido.lugarRetiro}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
