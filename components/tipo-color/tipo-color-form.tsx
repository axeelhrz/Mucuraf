"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardTitle, CardHeader, CardContent } from "../ui/card";
import axios from "axios";
import { toast } from "sonner";
import { iconosDisponibles, obtenerComponenteIcono } from "@/lib/icono-gallery";
import { useParams, useRouter } from "next/navigation";
import { Select, SelectValue, SelectContent, SelectItem, SelectTrigger } from "../ui/select";

// Colores disponibles para el icono
const coloresDisponibles = [
  { value: 'black', label: 'Negro', color: 'bg-black' },
  { value: 'green', label: 'Verde', color: 'bg-green-500' },
  { value: 'blue', label: 'Azul', color: 'bg-blue-500' },
  { value: 'red', label: 'Rojo', color: 'bg-red-500' },
  { value: 'yellow', label: 'Amarillo', color: 'bg-yellow-500' },
  { value: 'purple', label: 'Morado', color: 'bg-purple-500' },
  { value: 'orange', label: 'Naranja', color: 'bg-orange-500' },
  { value: 'gray', label: 'Gris', color: 'bg-gray-500' },
  { value: 'pink', label: 'Rosa', color: 'bg-pink-500' },
  { value: 'indigo', label: 'Índigo', color: 'bg-indigo-500' },
  { value: 'teal', label: 'Turquesa', color: 'bg-teal-500' },
];

// Esquema de validación con Zod
const tipoColorSchema = z.object({
  color: z
    .string()
    .min(1, "El nombre del color es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  es_doble_faz: z.boolean(),
  icono: z.string().optional(),
  icono_color: z.string().optional(),
});

type TipoColorFormValues = z.infer<typeof tipoColorSchema>;

interface TipoColorFormProps {
  isLoading?: boolean;
  tipoColor?: {
    id: string;
    color: string;
    es_doble_faz: boolean;
    icono?: string;
    icono_color?: string;
  };
}

export default function TipoColorForm({
  isLoading = false,
  tipoColor,
}: TipoColorFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const form = useForm<TipoColorFormValues>({
    resolver: zodResolver(tipoColorSchema),
    defaultValues: {
      color: tipoColor?.color || "",
      es_doble_faz: tipoColor?.es_doble_faz || false,
      icono: tipoColor?.icono || "",
      icono_color: tipoColor?.icono_color || "",
    },
  });

  const handleSubmit = async (data: TipoColorFormValues) => {
    try {
      setIsSubmitting(true);

      const request = {
        color: data.color,
        es_doble_faz: data.es_doble_faz,
        icono: data.icono || null,
        icono_color: data.icono_color || null,
      };

      if (tipoColor?.id) {
        await axios.patch(`/api/impresiones/color/${tipoColor.id}`, request);
        toast.success("Tipo de color actualizado exitosamente");
        router.push(`/admin/${params.userId}/impresiones/tipo-color`);
      } else {
        await axios.post("/api/impresiones/color", request);
        toast.success("Tipo de color creado exitosamente");
      }
      router.refresh();

      if (!tipoColor?.id) {
        form.reset();
      }
    } catch (error) {
      console.error("Error al crear tipo de color:", error);
      toast.error("Error al crear tipo de color");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {tipoColor?.id ? "Editar Tipo de Color" : "Agregar Tipo de Color"}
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
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Color</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Blanco y Negro Doble Faz, Color Simple Faz, Sepia..."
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
              name="es_doble_faz"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting || isLoading}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Doble Faz
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Si está marcado, reduce las páginas efectivas a la mitad
                    </p>
                  </div>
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

            <FormField
              control={form.control}
              name="icono_color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color del Icono</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un color" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {coloresDisponibles.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-full ${color.color}`} />
                            <span className="text-sm">{color.label}</span>
                          </div>
                        </SelectItem>
                      ))}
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
                : tipoColor?.id
                ? "Actualizar Tipo de Color"
                : "Agregar Tipo de Color"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
