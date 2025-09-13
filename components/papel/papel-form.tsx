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
const papelSchema = z.object({
  papel: z
    .string()
    .min(1, "El nombre del papel es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  precio: z
    .number()
    .min(0, "El precio debe ser mayor o igual a 0")
    .refine((val) => val >= 0, "El precio debe ser un número válido"),
  icono: z.string().optional(),
});

type PapelFormValues = z.infer<typeof papelSchema>;

interface PapelFormProps {
  isLoading?: boolean;
  papel?: {
    id: string;
    papel: string;
    precio: number;
    icono?: string;
  };
}

export default function PapelForm({
  isLoading = false,
  papel,
}: PapelFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const form = useForm<PapelFormValues>({
    resolver: zodResolver(papelSchema),
    defaultValues: {
      papel: papel?.papel || "",
      precio: papel?.precio || 0,
      icono: papel?.icono || "",
    },
  });

  const handleSubmit = async (data: PapelFormValues) => {
    try {
      setIsSubmitting(true);

      const request = {
        papel: data.papel,
        precio: data.precio,
        icono: data.icono || null,
      };

      if (papel?.id) {
        await axios.patch(`/api/impresiones/papel/${papel.id}`, request);
        toast.success("Papel actualizado exitosamente");
        router.push(`/admin/${params.userId}/impresiones/tipo-papel`);
      } else {
        await axios.post("/api/impresiones/papel", request);
        toast.success("Papel creado exitosamente");
      }
      router.refresh();

      if (!papel?.id) {
        form.reset();
      }
    } catch (error) {
      console.error("Error al crear papel:", error);
      toast.error("Error al crear papel");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {papel?.id ? "Editar Papel" : "Agregar Papel"}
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
              name="papel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Papel</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Bond, Fotográfico, Glossy..."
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
              name="precio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio por Página</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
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
                : papel?.id
                ? "Actualizar Papel"
                : "Agregar Papel"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
