"use client";

import { useState } from "react";
import { Edit, MoreHorizontal, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAlertModal } from "@/hooks/use-alert-modal";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { useParams } from "next/navigation";

interface TipoCarillasActionsProps {
  id: string;
}

export default function TipoCarillasActions({ id }: TipoCarillasActionsProps) {
  const [loading, setLoading] = useState(false);
  const { onOpen, setOnConfirm } = useAlertModal();
  const router = useRouter();
  const params = useParams();

  const onDelete = async () => {
    try {
      setLoading(true);
      await axios.delete(`/api/impresiones/tipo-carillas/${id}`);
      toast.success("Cantidad de carillas eliminada exitosamente");
      router.refresh();
    } catch (error) {
      console.error("Error al eliminar cantidad de carillas:", error);
      toast.error("Error al eliminar cantidad de carillas");
    } finally {
      setLoading(false);
    }
  };

  const onEdit = () => {
    router.push(`/admin/${params.userId}/impresiones/tipo-carillas/${id}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menú</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuItem onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            setOnConfirm(onDelete);
            onOpen("¿Estás seguro?", "Esta acción no se puede deshacer.");
          }}
        >
          <Trash className="mr-2 h-4 w-4" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}