"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "../ui/sheet";
import {
  MapPin,
  Check,
  FileText,
  Trash2,
  Loader2,
  ShoppingBag,
  User,
  CreditCard,
  Copy,
  CheckCircle,
} from "lucide-react";
import { usePedidoStore } from "@/hooks/use-pedido";
import { uploadImpresionFile } from "@/utils/supabase/storage";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { Local } from "@/types/user";
import { useAuth } from "@/contexts/auth-context";

interface CarritoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  locales: Local[];
}

export default function CarritoDrawer({
  isOpen,
  onClose,
  locales,
}: CarritoDrawerProps) {
  const {
    items,
    localSeleccionado,
    total,
    seleccionarLocal,
    quitarImpresion,
    limpiarPedido,
  } = usePedidoStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const { user, isLoading: isLoadingUser } = useAuth();

  // Obtener el local seleccionado
  const localActual = locales.find(local => local.id === localSeleccionado);

  // Función para copiar al portapapeles
  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast.success(`${fieldName} copiado al portapapeles`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      toast.error("Error al copiar al portapapeles");
    }
  };

  const handleRealizarPedido = async () => {
    // Verificar que el usuario esté autenticado
    if (!user) {
      toast.error("Debes iniciar sesión para realizar un pedido");
      return;
    }

    if (!localSeleccionado || items.length === 0) {
      toast.error("Selecciona un local y agrega al menos un item al pedido");
      return;
    }

    setIsSubmitting(true);

    try {
      // Subir archivos y preparar datos para el backend
      const impresionesConArchivos = await Promise.all(
        items.map(async (item) => {
          // Subir archivo a Supabase Storage
          const uploadResult = await uploadImpresionFile(
            item.archivo.file,
            item.archivo.nombre
          );

          // Usar los IDs que ya están guardados en las especificaciones
          return {
            impresion_papel_id: item.especificaciones.papelId,
            impresion_color_id: item.especificaciones.colorId,
            impresion_tipo_id: item.especificaciones.tipoId,
            impresion_carilla_id: item.especificaciones.carillaId,
            archivos: [
              {
                archivo_url: uploadResult.url,
                nombre: item.archivo.nombre,
                copias: item.archivo.copias,
                paginas: item.archivo.paginas,
              },
            ],
          };
        })
      );

      // Enviar pedido al backend
      const response = await fetch("/api/pedidos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          localId: localSeleccionado,
          productos: [], // Por ahora solo impresiones
          impresiones: impresionesConArchivos,
          montoTotal: total, // Incluir el monto total del pedido
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || "Error al crear el pedido");
      }

      const result = await response.json();

      // Limpiar el pedido y cerrar el drawer
      limpiarPedido();
      onClose();

      toast.success(
        "¡Pedido creado exitosamente! Te notificaremos cuando esté listo."
      );
    } catch (error) {
      console.error("Error al realizar pedido:", error);
      toast.error(
        error instanceof Error ? error.message : "Error al crear el pedido"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Mi Pedido
          </SheetTitle>
          <SheetDescription>
            {items.length > 0
              ? `Tienes ${items.length} item${
                  items.length > 1 ? "s" : ""
                } en tu pedido`
              : "Agrega impresiones y selecciona un local de retiro"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Estado de autenticación */}
          {!isLoadingUser && (
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground">
                Estado de Sesión
              </h3>
              {user ? (
                <Card className="p-3 bg-green-50 border-green-200">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Sesión iniciada
                    </span>
                  </div>
                  <p className="text-xs text-green-600 mt-1">
                    Puedes realizar pedidos
                  </p>
                </Card>
              ) : (
                <Card className="p-3 bg-red-50 border-red-200">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-medium text-red-800">
                      No has iniciado sesión
                    </span>
                  </div>
                  <p className="text-xs text-red-600 mt-1">
                    Debes iniciar sesión para realizar pedidos
                  </p>
                </Card>
              )}
            </div>
          )}

          {/* Items del pedido */}
          {items.length > 0 ? (
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground">
                Items del Pedido
              </h3>
              {items.map((item) => (
                <Card key={item.id} className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="font-medium text-sm truncate max-w-[120px]">
                          {item.archivo.nombre}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>
                          {item.especificaciones.papel} •{" "}
                          {item.especificaciones.color}
                        </p>
                        <p>
                          {item.especificaciones.cara} • {item.archivo.paginas}{" "}
                          páginas
                        </p>
                        {item.especificaciones.carilla && item.especificaciones.carilla !== "Sin carilla" && (
                          <p>{item.especificaciones.carilla}</p>
                        )}
                        {item.especificaciones.aclaraciones && (
                          <p className="text-blue-600 italic">
                            &ldquo;{item.especificaciones.aclaraciones}&rdquo;
                          </p>
                        )}
                        <p className="font-medium text-primary">
                          ${item.subtotal.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        {item.cantidad} copia{item.cantidad > 1 ? "s" : ""}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                        onClick={() => quitarImpresion(item.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground">
                No hay items en el pedido
              </h3>
            </div>
          )}

          {/* Selección de local */}
          <div className="space-y-2">
            <h3 className="font-medium text-sm text-muted-foreground">
              Seleccionar Local de Retiro
            </h3>
            {locales && locales.length > 0 ? (
              locales.map((local) => (
                <Card
                  key={local.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    localSeleccionado === local.id
                      ? "ring-2 ring-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => seleccionarLocal(local.id)}
                >
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-primary" />
                          <h3 className="font-medium text-sm">{local.nombre}</h3>
                        </div>

                        <p className="text-xs text-muted-foreground mt-1">
                          {local.direccion}
                        </p>
                      </div>
                      {localSeleccionado === local.id && (
                        <Check className="w-4 h-4 text-primary flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="p-3 bg-yellow-50 border-yellow-200">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-800">
                    No hay locales disponibles
                  </span>
                </div>
                <p className="text-xs text-yellow-600 mt-1">
                  Contacta con soporte para más información
                </p>
              </Card>
            )}
          </div>

          {/* Información de transferencia bancaria */}
          {localActual && (localActual.alias_transferencia || localActual.titular_cuenta) && (
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Información de Transferencia
              </h3>
              <Card className="p-4 bg-blue-50 border-blue-200">
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-sm font-medium text-blue-900 mb-2">
                      Datos para transferencia - {localActual.nombre}
                    </p>
                  </div>
                  
                  {localActual.alias_transferencia && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-blue-800">Alias:</p>
                      <div className="flex items-center justify-between bg-white p-2 rounded border">
                        <span className="text-sm font-mono text-blue-900">
                          {localActual.alias_transferencia}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                          onClick={() => copyToClipboard(localActual.alias_transferencia!, 'Alias')}
                        >
                          {copiedField === 'Alias' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {localActual.titular_cuenta && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-blue-800">Titular:</p>
                      <div className="flex items-center justify-between bg-white p-2 rounded border">
                        <span className="text-sm text-blue-900">
                          {localActual.titular_cuenta}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                          onClick={() => copyToClipboard(localActual.titular_cuenta!, 'Titular')}
                        >
                          {copiedField === 'Titular' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-blue-800">Monto a transferir:</p>
                    <div className="flex items-center justify-between bg-white p-2 rounded border">
                      <span className="text-lg font-bold text-blue-900">
                        ${total.toLocaleString()}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                        onClick={() => copyToClipboard(total.toString(), 'Monto')}
                      >
                        {copiedField === 'Monto' ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
                    <p className="font-medium mb-1">📋 Instrucciones:</p>
                    <p>1. Realiza la transferencia con los datos mostrados</p>
                    <p>2. Confirma tu pedido haciendo clic en &ldquo;Realizar Pedido&rdquo;</p>
                    <p>3. Te notificaremos cuando esté listo para retirar</p>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>

        <SheetFooter className="flex flex-col gap-2 p-4">
          {items.length > 0 && (
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <span className="font-medium">Total:</span>
              <span className="font-bold text-lg text-primary">
                ${total.toLocaleString()}
              </span>
            </div>
          )}
          <Button
            className="w-full"
            size="lg"
            onClick={handleRealizarPedido}
            disabled={!user || !localSeleccionado || items.length === 0 || isSubmitting || isLoadingUser}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : !user ? (
              "Inicia sesión para continuar"
            ) : (
              "Realizar Pedido"
            )}
          </Button>
          <Button variant="outline" className="w-full" onClick={onClose}>
            Cancelar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}