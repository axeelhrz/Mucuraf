"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardTitle, CardHeader, CardContent } from "../ui/card";
import axios from "axios";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { iconosDisponibles, obtenerComponenteIcono } from "@/lib/icono-gallery";

// Esquema de validación con Zod
const tipoImpresionSchema = z.object({
  tipo: z
    .string()
    .min(1, "El nombre del tipo de impresión es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  icono: z.string().optional(),
});

type TipoImpresionFormValues = z.infer<typeof tipoImpresionSchema>;

interface TipoImpresionFormProps {
  isLoading?: boolean;
  tipoImpresion?: {
    id: string;
    tipo: string;
    icono?: string;
  };
}

export default function TipoImpresionForm({
  isLoading = false,
  tipoImpresion,
}: TipoImpresionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const form = useForm<TipoImpresionFormValues>({
    resolver: zodResolver(tipoImpresionSchema),
    defaultValues: {
      tipo: tipoImpresion?.tipo || "",
      icono: tipoImpresion?.icono || "",
    },
  });

  const handleSubmit = async (data: TipoImpresionFormValues) => {
    try {
      setIsSubmitting(true);

      const request = {
        tipo: data.tipo,
        icono: data.icono || null,
      };

      if (tipoImpresion?.id) {
        await axios.patch(`/api/impresiones/tipo/${tipoImpresion.id}`, request);
        toast.success("Tipo de impresión actualizado exitosamente");
        router.push(`/admin/${params.userId}/impresiones/tipo-impresion`);
      } else {
        await axios.post("/api/impresiones/tipo", request);
        toast.success("Tipo de impresión creado exitosamente");
      }
      router.refresh();

      if (!tipoImpresion?.id) {
        form.reset();
      }
    } catch (error) {
      console.error("Error al crear tipo de impresión:", error);
      toast.error("Error al crear tipo de impresión");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {tipoImpresion?.id ? "Editar Tipo de Impresión" : "Agregar Tipo de Impresión"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="tipo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Tipo de Impresión</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Una Car, Doble Cara, Un Banner..."
                      {...field}
                      disabled={isSubmitting || isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="icono"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icono</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un icono" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {iconosDisponibles.map((icono) => {
                        const IconComponent = obtenerComponenteIcono(icono);
                        return (
                          <SelectItem key={icono} value={icono}>
                            <div className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4" />
                              <span className="text-sm">{icono}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || isLoading}
            >
              {isSubmitting
                ? "Guardando..."
                : tipoImpresion?.id
                ? "Actualizar Tipo de Impresión"
                : "Agregar Tipo de Impresión"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
