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
const tipoCarillasSchema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  impresion_por_carilla: z
    .number()
    .int("Debe ser un número entero")
    .min(1, "Debe ser al menos 1 carilla")
    .max(10, "Máximo 10 carillas por hoja"),
  icono: z.string().optional(),
});

type TipoCarillasFormValues = z.infer<typeof tipoCarillasSchema>;

interface TipoCarillasFormProps {
  isLoading?: boolean;
  tipoCarillas?: {
    id: string;
    nombre: string;
    impresion_por_carilla: number;
    icono?: string;
  };
}

export default function TipoCarillasForm({
  isLoading = false,
  tipoCarillas,
}: TipoCarillasFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const form = useForm<TipoCarillasFormValues>({
    resolver: zodResolver(tipoCarillasSchema),
    defaultValues: {
      nombre: tipoCarillas?.nombre || "",
      impresion_por_carilla: tipoCarillas?.impresion_por_carilla || 1,
      icono: tipoCarillas?.icono || "",
    },
  });

  const handleSubmit = async (data: TipoCarillasFormValues) => {
    try {
      setIsSubmitting(true);

      const request = {
        nombre: data.nombre,
        impresion_por_carilla: data.impresion_por_carilla,
        icono: data.icono || null,
      };

      if (tipoCarillas?.id) {
        await axios.patch(`/api/impresiones/tipo-carillas/${tipoCarillas.id}`, request);
        toast.success("Cantidad de carillas actualizada exitosamente");
        router.push(`/admin/${params.userId}/impresiones/tipo-carillas`);
      } else {
        await axios.post("/api/impresiones/tipo-carillas", request);
        toast.success("Cantidad de carillas creada exitosamente");
      }
      router.refresh();

      if (!tipoCarillas?.id) {
        form.reset();
      }
    } catch (error) {
      console.error("Error al crear cantidad de carillas:", error);
      toast.error("Error al crear cantidad de carillas");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {tipoCarillas?.id ? "Editar Cantidad de Carillas" : "Agregar Cantidad de Carillas"}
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
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Una Carilla, Dos Carillas, Cuatro Carillas..."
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
              name="impresion_por_carilla"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cantidad de Carillas por Hoja</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      placeholder="1"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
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
                : tipoCarillas?.id
                ? "Actualizar Cantidad de Carillas"
                : "Agregar Cantidad de Carillas"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
