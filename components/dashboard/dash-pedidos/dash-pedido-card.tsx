import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEstadoBadgeColorClass, getEstadoBadgeVariant } from "@/lib/estado-colors";
import { useRouter } from "next/navigation";

interface DashPedidoCardProps {
  pedidoId: string;
  userId: string;
  nombreCliente: string;
  localRetiro: string;
  estado: string;
  estadoColor: string;
}

export function DashPedidoCard({
  pedidoId,
  userId,
  nombreCliente,
  localRetiro,
  estado,
  estadoColor,
}: DashPedidoCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/admin/${userId}/pedidos/${pedidoId}`);
  };

  return (
    <Card 
      className="flex flex-row justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
      onClick={handleClick}
    >
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{localRetiro}</span>
        <span className="text-muted-foreground">{nombreCliente}</span>
      </div>
      <Badge 
        variant={getEstadoBadgeVariant(estado)} 
        className={`${getEstadoBadgeColorClass(estadoColor)} text-white`}
      >
        {estado}
      </Badge>
    </Card>
  );
}
