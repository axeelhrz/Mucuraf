"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { 
  Ellipsis, 
  Eye, 
  ArrowBigLeftDash, 
  ArrowBigRightDash, 
  CircleCheck, 
  CircleX 
} from "lucide-react";

interface PedidosActionsProps {
  id: string;
}

export default function PedidosActions({ id }: PedidosActionsProps) {
  const router = useRouter();
  const params = useParams();
  const [isLoading, setIsLoading] = useState(false);

  const handleEstadoAnterior = async () => {
    try {
      setIsLoading(true);
      await axios.patch(`/api/pedidos/${id}/estado-anterior`);
      toast.success("Estado anterior actualizado exitosamente");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar el estado anterior");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEstadoSiguiente = async () => {
    try {
      setIsLoading(true);
      await axios.patch(`/api/pedidos/${id}/estado-siguiente`);
      toast.success("Estado siguiente actualizado exitosamente");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar el estado siguiente");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalizar = async () => {
    try {
      setIsLoading(true);
      await axios.patch(`/api/pedidos/${id}/finalizar`);
      toast.success("Pedido finalizado exitosamente");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error al finalizar el pedido");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelar = async () => {
    try {
      setIsLoading(true);
      await axios.patch(`/api/pedidos/${id}/cancelar`);
      toast.success("Pedido cancelado exitosamente");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error al cancelar el pedido");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Ellipsis className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel className="text-sm font-semibold">
          Acciones
        </DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => {
            router.push(`/admin/${params.userId}/pedidos/${id}`);
          }}
        >
          <Eye className="w-4 h-4" />
          Ver Pedido
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleEstadoAnterior}
          disabled={isLoading}
        >
          <ArrowBigLeftDash className="w-4 h-4" />
          Estado anterior
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleEstadoSiguiente}
          disabled={isLoading}
        >
          <ArrowBigRightDash className="w-4 h-4" />
          Estado siguiente
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleFinalizar}
          disabled={isLoading}
        >
          <CircleCheck className="w-4 h-4 text-green-500" />
          Finalizar Pedido
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleCancelar}
          disabled={isLoading}
        >
          <CircleX className="w-4 h-4 text-red-500" />
          Cancelar Pedido
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
