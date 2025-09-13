"use client";

import {
  Upload,
  FileText,
  ChevronDown,
  ChevronRight,
  X,
  Files,
  PaintBucket,
  File,
  FileSpreadsheet,
  NotepadText,
  FileChartColumn,
  Book,
  BookOpen,
  Layers,
  Square,
  Circle,
  Triangle,
  Star,
  Heart,
  Zap,
  Target,
  Shield,
  Award,
  StickyNote,
  MessageSquare,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import React, { useState } from "react";
import { toast } from "sonner";
import { PDFDocument } from "pdf-lib";
import {
  TipoPapel,
  TipoColor,
  TipoImpresion,
  TipoCarillas,
  RangoPrecio,
} from "@/lib/impresiones";
import { usePedidoStore } from "@/hooks/use-pedido";
import { obtenerComponenteIcono } from "@/lib/icono-gallery";
import { useAuth } from "@/contexts/auth-context";

// Configuración de tipos (ahora vienen como props)
interface ImpresionesCotizadorProps {
  tiposPapel: TipoPapel[];
  tiposColor: TipoColor[];
  tiposImpresion: TipoImpresion[];
  tiposCarillas: TipoCarillas[];
  rangosPrecio: RangoPrecio[];
}

interface ArchivoPDF {
  file: File;
  nombre: string;
  paginas: number;
  copias: number;
}

export default function ImpresionesCotizador({
  tiposPapel,
  tiposColor,
  tiposImpresion,
  tiposCarillas,
  rangosPrecio,
}: ImpresionesCotizadorProps) {
  const [selectedPapel, setSelectedPapel] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedCara, setSelectedCara] = useState<string | null>(null);
  const [selectedCarilla, setSelectedCarilla] = useState<string | null>(null);
  const [aclaraciones, setAclaraciones] = useState<string>("");
  const [archivos, setArchivos] = useState<ArchivoPDF[]>([]);
  const [instruccionesAbiertas, setInstruccionesAbiertas] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [procesando, setProcesando] = useState(false);

  // Función para crear un icono de prueba
  const crearIconoPrueba = (nombreIcono: string, className: string) => {
    const IconoComponente = obtenerComponenteIcono(nombreIcono);
    return React.createElement(IconoComponente, { className });
  };

  // Hook para manejar el pedido
  const { agregarImpresion } = usePedidoStore();
  
  // Hook para manejar la autenticación
  const { user } = useAuth();

  // Función helper para obtener el icono correcto usando el mapeo existente
  const getIconComponent = (iconName: string | null, defaultIcon: React.ComponentType<any>, className?: string) => {
    if (!iconName || iconName.trim() === '') {
      const DefaultIcon = defaultIcon;
      return <DefaultIcon className={className} />;
    }
    
    // Usar la función existente del icono-gallery
    const IconComponent = obtenerComponenteIcono(iconName);
    
    return <IconComponent className={className} />;
  };

  // Función específica para obtener el icono de color con su color personalizado
  const getColorIcon = (color: TipoColor, className?: string) => {
    // Si tiene icono_color personalizado, usar el icono normal pero con el color del icono_color
    if (color.icono_color && color.icono_color.trim() !== '') {
      const iconoComponente = getIconComponent(color.icono, PaintBucket, className);
      
      // Aplicar el color personalizado
      const colorClassName = `text-${color.icono_color}-500`;
      return React.cloneElement(iconoComponente, {
        className: `${className} ${colorClassName}`
      });
    }
    
    // Si no, usar el icono normal
    if (color.icono && color.icono.trim() !== '') {
      return getIconComponent(color.icono, PaintBucket, className);
    }
    
    // Fallback con color específico según el tipo de color
    const defaultClassName = `${className} ${
      color.color === "Color" ? "text-primary" : "text-black"
    }`;
    
    return <PaintBucket className={defaultClassName} />;
  };

  // Función para obtener el número de páginas de un PDF
  const obtenerPaginasPDF = async (file: File): Promise<number> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      return pageCount;
    } catch (error) {
      toast.error(`Error al leer el archivo ${file.name}`);
      return 0;
    }
  };

  // Función para calcular el precio total basado en páginas
  const calcularPrecio = () => {
    if (!selectedPapel || !selectedColor || !selectedCara) return 0;

    const papel = tiposPapel.find((t) => t.id === selectedPapel);
    const color = tiposColor.find((c) => c.id === selectedColor);
    const tipo = tiposImpresion.find((t) => t.id === selectedCara);

    if (!papel || !color || !tipo) return 0;

    // Calcular total de páginas efectivas considerando doble faz
    const totalPaginasEfectivas = calcularPaginasEfectivas();

    // Obtener precios por página (papel y color)
    const precioPapelBase = getPrecioPapel(papel.id);
    const precioColor = getRangoColor(color.id);
    
    // Si es doble faz, solo el papel se reduce a la mitad
    const esDobleFaz = color?.es_doble_faz || false;
    const precioPapel = esDobleFaz ? precioPapelBase / 2 : precioPapelBase;
    
    // Precio por página (papel + color)
    const precioPorPagina = precioPapel + precioColor;
    
    // Obtener precio fijo del tipo de impresión (anillado, etc.)
    const precioFijoTipo = getRangoTipo(tipo.id);

    // Calcular precio total: (precio por página * páginas) + precio fijo del tipo
    const precioTotal = (precioPorPagina * totalPaginasEfectivas) + precioFijoTipo;

    return precioTotal;
  };

  // Función para calcular el ahorro por página
  const calcularAhorroPorPagina = () => {
    if (!selectedPapel || !selectedColor || !selectedCara) return 0;

    const totalPaginasEfectivas = calcularPaginasEfectivas();

    if (totalPaginasEfectivas <= 1) return 0; // No hay ahorro con 1 página

    // Calcular precio usando el rango más bajo (más caro) para color
    const precioColorUnaPagina = getRangoColor(selectedColor);
    const precioPapelBase = getPrecioPapel(selectedPapel);
    const color = tiposColor.find((c) => c.id === selectedColor);
    const esDobleFaz = color?.es_doble_faz || false;
    const precioPapelUnaPagina = esDobleFaz ? precioPapelBase / 2 : precioPapelBase;
    
    const precioUnaPagina = precioPapelUnaPagina + precioColorUnaPagina;

    // Calcular precio actual con el rango correspondiente (solo por página)
    const precioActualPorPagina = getPrecioPorPagina();

    // Calcular ahorro total (solo en la parte por página)
    const precioSinDescuento = precioUnaPagina * totalPaginasEfectivas;
    const precioActual = precioActualPorPagina * totalPaginasEfectivas;
    const ahorroTotal = precioSinDescuento - precioActual;
    const ahorroPorPagina = ahorroTotal / totalPaginasEfectivas;

    return ahorroPorPagina;
  };

  // Función para obtener el rango actual basado en total de páginas
  const getRangoActual = () => {
    return getRangoDescuentoActivo();
  };

  // Función para buscar rangos específicos de color
  const getRangoColor = (colorId: string) => {
    const totalPaginas = calcularPaginasEfectivas();

    if (totalPaginas === 0) return 0;

    // Buscar rangos específicos para este color
    const rangosColor = rangosPrecio.filter(
      (r) =>
        r.impresion_color_id === colorId &&
        r.impresion_tipo_id === null &&
        r.desde !== null &&
        r.hasta !== null
    );

    // Buscar el rango que corresponde a la cantidad de páginas
    const rangoPrecio = rangosColor.find(
      (r) => {
        return totalPaginas >= (r.desde || 0) && totalPaginas <= (r.hasta || 0);
      }
    );

    if (rangoPrecio) {
      return rangoPrecio.precio || 0;
    }

    // Si no encuentra rango específico, buscar el rango más alto disponible
    if (rangosColor.length > 0) {
      const rangoMasAlto = rangosColor.reduce((max, r) => {
        return (r.hasta || 0) > (max.hasta || 0) ? r : max;
      });

      return rangoMasAlto.precio || 0;
    }

    return 0;
  };

  // Función para calcular páginas efectivas considerando carillas
  const calcularPaginasEfectivas = () => {
    const totalPaginas = archivos.reduce((total, archivo) => {
      return total + archivo.paginas * archivo.copias;
    }, 0);

    // Si hay carilla seleccionada, dividir las páginas por impresion_por_carilla
    if (selectedCarilla) {
      const carilla = tiposCarillas.find((c) => c.id === selectedCarilla);
      if (carilla && carilla.impresion_por_carilla && carilla.impresion_por_carilla > 0) {
        return Math.ceil(totalPaginas / carilla.impresion_por_carilla);
      }
    }

    return totalPaginas;
  };

  // Función para obtener el precio fijo del papel
  const getPrecioPapel = (papelId: string) => {
    const papel = tiposPapel.find((p) => p.id === papelId);
    return papel?.precio || 0;
  };

  const getRangoTipo = (tipoId: string) => {
    const totalPaginas = calcularPaginasEfectivas();

    if (totalPaginas === 0) return 0;

    // Buscar rangos específicos para este tipo
    const rangosTipo = rangosPrecio.filter(
      (r) =>
        r.impresion_tipo_id === tipoId &&
        r.impresion_color_id === null &&
        r.desde !== null &&
        r.hasta !== null
    );

    // Buscar el rango que corresponde a la cantidad de páginas
    const rangoPrecio = rangosTipo.find(
      (r) => {
        return totalPaginas >= (r.desde || 0) && totalPaginas <= (r.hasta || 0);
      }
    );

    if (rangoPrecio) {
      return rangoPrecio.precio || 0;
    }

    // Si no encuentra rango específico, buscar el rango más alto disponible
    if (rangosTipo.length > 0) {
      const rangoMasAlto = rangosTipo.reduce((max, r) => {
        return (r.hasta || 0) > (max.hasta || 0) ? r : max;
      });

      return rangoMasAlto.precio || 0;
    }

    return 0;
  };

  // Función para obtener el rango de descuento activo
  const getRangoDescuentoActivo = () => {
    const totalPaginasEfectivas = calcularPaginasEfectivas();

    // Por ahora, sin descuentos hasta que tengamos la tabla de descuentos en la BD

    return null; // Sin descuentos por ahora
  };

  // Función para obtener el precio por página (solo papel y color, sin tipo fijo)
  const getPrecioPorPagina = () => {
    if (!selectedPapel || !selectedColor) return 0;

    const papel = tiposPapel.find((t) => t.id === selectedPapel);
    const color = tiposColor.find((c) => c.id === selectedColor);

    if (!papel || !color) return 0;

    // Obtener precios por página (papel y color)
    const precioPapelBase = getPrecioPapel(papel.id);
    const precioColor = getRangoColor(color.id);
    
    // Si es doble faz, solo el papel se reduce a la mitad
    const esDobleFaz = color?.es_doble_faz || false;
    const precioPapel = esDobleFaz ? precioPapelBase / 2 : precioPapelBase;
    
    // Precio por página (papel + color)
    const precioPorPagina = precioPapel + precioColor;

    return precioPorPagina;
  };

  // Función para procesar archivos
  const procesarArchivos = async (files: File[]) => {
    setProcesando(true);

    try {
      // Filtrar solo PDFs
      const pdfFiles = files.filter((file) => file.type === "application/pdf");

      if (pdfFiles.length !== files.length) {
        toast.error("Solo se permiten archivos PDF");
      }

      if (pdfFiles.length === 0) {
        setProcesando(false);
        return;
      }

      // Procesar cada PDF para obtener el número de páginas
      const archivosConPaginas: ArchivoPDF[] = [];

      for (const file of pdfFiles) {
        const paginas = await obtenerPaginasPDF(file);
        if (paginas > 0) {
          archivosConPaginas.push({
            file,
            nombre: file.name,
            paginas,
            copias: 1,
          });
        }
      }

      setArchivos((prev) => [...prev, ...archivosConPaginas]);
      toast.success(
        `${archivosConPaginas.length} archivo(s) PDF agregado(s) correctamente`
      );
    } catch (error) {
      toast.error("Error al procesar los archivos");
    } finally {
      setProcesando(false);
    }
  };

  // Función para manejar la selección de archivos
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await procesarArchivos(files);
      // Limpiar el input para permitir seleccionar el mismo archivo nuevamente
      e.target.value = "";
    }
  };

  // Funciones para drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await procesarArchivos(files);
    }
  };

  // Función para remover archivo
  const removeFile = (index: number) => {
    setArchivos(archivos.filter((_, i) => i !== index));
  };

  // Función para cambiar el número de copias
  const cambiarCopias = (index: number, nuevasCopias: number) => {
    if (nuevasCopias < 1) return;

    setArchivos((prev) =>
      prev.map((archivo, i) =>
        i === index ? { ...archivo, copias: nuevasCopias } : archivo
      )
    );
  };

  const handleRealizarPedido = () => {
    // Verificar que el usuario esté autenticado
    if (!user) {
      toast.error("Debes iniciar sesión para agregar impresiones al pedido");
      return;
    }

    if (!selectedPapel || !selectedColor || !selectedCara) {
      toast.error("Por favor completa todas las selecciones");
      return;
    }

    if (archivos.length === 0) {
      toast.error("Por favor selecciona al menos un archivo para imprimir");
      return;
    }

    const papel = tiposPapel.find((t) => t.id === selectedPapel);
    const color = tiposColor.find((c) => c.id === selectedColor);
    const tipo = tiposImpresion.find((t) => t.id === selectedCara);

    if (!papel || !color || !tipo) {
      toast.error("Error al procesar las selecciones");
      return;
    }

    // Calcular el precio por página (solo papel y color)
    const precioPorPagina = getPrecioPorPagina();
    
    // Obtener precio fijo del tipo de impresión
    const precioFijoTipo = getRangoTipo(tipo.id);

    // Agregar cada archivo al pedido
    archivos.forEach((archivo) => {
      const archivoImpresion = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file: archivo.file,
        nombre: archivo.nombre,
        paginas: archivo.paginas,
        copias: archivo.copias,
      };

      const especificaciones = {
        papel: papel.papel || "Sin nombre",
        color: color.color || "Sin nombre", 
        cara: tipo.tipo || "Sin nombre",
        carilla: selectedCarilla ? tiposCarillas.find((c) => c.id === selectedCarilla)?.nombre || "Sin nombre" : "Sin carilla",
        precio: precioPorPagina,
        precioFijoTipo: precioFijoTipo,
        aclaraciones: aclaraciones.trim() || undefined, // Incluir aclaraciones si hay
        papelId: papel.id,
        colorId: color.id,
        tipoId: tipo.id,
        carillaId: selectedCarilla || null,
      };

      agregarImpresion(archivoImpresion, especificaciones);
    });

    // Limpiar el formulario después de agregar
    setArchivos([]);
    setSelectedPapel(null);
    setSelectedColor(null);
    setSelectedCara(null);
    setSelectedCarilla(null);
    setAclaraciones("");

    toast.success(`¡${archivos.length} impresión${archivos.length > 1 ? 'es' : ''} agregada${archivos.length > 1 ? 's' : ''} al pedido!`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Título principal */}
      <div className="text-center space-y-2">
        <div className="text-center">
          <h2 className="text-4xl font-light text-gray-900 mb-4">
            Impresiones
          </h2>
          <div className="w-16 h-px bg-gray-300 mx-auto"></div>
        </div>
        <h1 className="font-bold text-gray-900">
          Haz tus impresiones y retira en nuestros locales
        </h1>
        <p className="text-xs text-gray-600 max-w-2xl mx-auto">
          Cotiza tu pedido de impresión en segundos. Selecciona tus preferencias
          y recoge tus copias cuando estén listas.
        </p>
      </div>

      {/* Sección de instrucciones compacta */}
      <Card className="bg-blue-50 border-blue-200 px-4">
        <button
          onClick={() => setInstruccionesAbiertas(!instruccionesAbiertas)}
          className="w-full flex items-center justify-between text-left rounded-md hover:cursor-pointer hover:bg-blue-100 p-2 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-semibold text-blue-900">
              ¿Cómo funciona? (Click para{" "}
              {instruccionesAbiertas ? "ocultar" : "ver más"})
            </h2>
          </div>
          {instruccionesAbiertas ? (
            <ChevronDown className="w-5 h-5 text-blue-600" />
          ) : (
            <ChevronRight className="w-5 h-5 text-blue-600" />
          )}
        </button>

        {instruccionesAbiertas && (
          <div className="mt-3 pt-3 border-t border-blue-200 space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
              <div>
                <p>
                  <strong>1.</strong> Sube tus archivos PDF
                </p>
                <p>
                  <strong>2.</strong> Ajusta el número de copias por archivo
                </p>
                <p>
                  <strong>3.</strong> Selecciona tipo de papel
                </p>
              </div>
              <div>
                <p>
                  <strong>4.</strong> Selecciona impresiones por carilla
                </p>
                <p>
                  <strong>5.</strong> Elije tipo de impresión: Color, B&N, Color Doble Faz...
                </p>
                <p>
                  <strong>6.</strong> Selecciona acabado
                </p>
              </div>
            </div>
            <p className="text-blue-700 font-medium text-sm pt-2 border-t border-blue-200">
            Si tienes archivos con anillado y otros sueltos, algunos a color y otros B&N, podes armrar tu pedido por separado segun las caracteristicas de cada archivo. Al final revisa el detalle y encarga todo junto!.            </p>
            <p className="text-blue-700 font-medium text-sm pt-2 border-t border-blue-200">
              📍 Retira tus copias en el local de tu elección.
            </p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Columna derecha - Resumen y archivos */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selector de archivos */}
          <Card>
            <CardHeader>
              <CardTitle>Archivos PDF para Imprimir</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className={`border-2 border-dashed p-6 text-center transition-colors ${
                  isDragOver
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Arrastra archivos PDF aquí o haz clic para seleccionar
                </p>

                {/* Botón directo que abre el selector de archivos */}
                <Button
                  variant="outline"
                  disabled={procesando}
                  onClick={() =>
                    document.getElementById("file-upload")?.click()
                  }
                  className="mb-2"
                >
                  {procesando ? "Procesando..." : "Seleccionar Archivos PDF"}
                </Button>

                <input
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />

                <p className="text-xs text-gray-500 mt-2">
                  Solo archivos PDF (.pdf)
                </p>
              </div>

              {/* Lista de archivos seleccionados */}
              {archivos.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">
                    Archivos seleccionados:
                  </h4>
                  {archivos.map((archivo, index) => (
                    <div
                      key={index}
                      className="p-3 bg-gray-50 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <button
                            onClick={() => {
                              const url = URL.createObjectURL(archivo.file);
                              window.open(url, "_blank");
                            }}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer truncate max-w-[200px]"
                            title="Haz clic para abrir el PDF en una nueva ventana"
                          >
                            {archivo.nombre}
                          </button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFile(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                        <div>
                          <span className="font-medium">Páginas:</span>{" "}
                          {archivo.paginas}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Copias:</span>
                          <div className="flex items-center border rounded">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                cambiarCopias(index, archivo.copias - 1)
                              }
                              disabled={archivo.copias <= 1}
                              className="px-2 py-1 h-auto text-xs"
                            >
                              -
                            </Button>
                            <span className="px-2 py-1 min-w-[2rem] text-center">
                              {archivo.copias}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                cambiarCopias(index, archivo.copias + 1)
                              }
                              className="px-2 py-1 h-auto text-xs"
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500 mt-2">
                        Total páginas: {archivo.paginas * archivo.copias}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          {/* Columna izquierda - Selecciones */}
          <Card>
            <CardContent className="space-y-6">
              {/* Selección de tipo de papel */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Papel</h2>
                  {archivos.length > 0 && (
                    <span className="text-xs text-gray-500">
                      {calcularPaginasEfectivas()}{" "}
                      páginas
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {tiposPapel.map((papel) => {
                    const totalPaginasEfectivas = calcularPaginasEfectivas();

                    // Si hay archivos, mostrar precios específicos para este papel
                    let precioInfo = "Agrege un archivo para ver los precios";
                    if (totalPaginasEfectivas > 0) {
                      const precioPapel = getPrecioPapel(papel.id);

                      if (precioPapel > 0) {
                        precioInfo = `$${precioPapel.toLocaleString()}/página`;
                      } else {
                        precioInfo = "Sin precios configurados";
                      }
                    }

                    return (
                      <Card
                        key={papel.id}
                        className={`cursor-pointer transition-all duration-300 ${
                          selectedPapel === papel.id
                            ? "ring-2 ring-blue-500 bg-blue-50"
                            : "hover:bg-gray-50"
                        }`}
                        onClick={() => setSelectedPapel(papel.id)}
                      >
                        <div className="text-center">
                          <h3 className="font-bold text-sm flex items-center justify-center gap-2">
                            {papel.papel || "Sin nombre"}
                            {getIconComponent(papel.icono, File, "w-4 h-4")}
                          </h3>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Selección de carillas - MOVIDO AQUÍ DESPUÉS DE PAPEL */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Carillas</h2>
                  {archivos.length > 0 && (
                    <span className="text-xs text-gray-500">
                      {calcularPaginasEfectivas()}{" "}
                      páginas
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tiposCarillas && tiposCarillas.length > 0 ? (
                    tiposCarillas.map((carilla) => {
                      const totalPaginasEfectivas = calcularPaginasEfectivas();

                      return (
                        <Card
                          key={carilla.id}
                          className={`cursor-pointer transition-all duration-300  ${
                            selectedCarilla === carilla.id
                              ? "ring-2 ring-blue-500 bg-blue-50"
                              : "hover:bg-gray-50"
                          }`}
                          onClick={() => setSelectedCarilla(carilla.id)}
                        >
                          <div className="text-center">
                            <h3 className="font-semibold text-sm flex items-center justify-center gap-2">
                              {carilla.nombre || "Sin nombre"}
                              {getIconComponent(carilla.icono, Book, "w-4 h-4")}
                            </h3>
                            <p className="text-xs text-gray-600 mb-2">
                              {carilla.impresion_por_carilla || 1} impresión(es) por carilla
                            </p>
                          </div>
                        </Card>
                      );
                    })
                  ) : (
                    <div className="col-span-2 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <p className="text-sm text-gray-600 text-center">
                        No hay tipos de carillas configurados. Contacta al administrador.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Selección de color */}
              <div>
                <h2 className="font-semibold mb-4">Tipo de Impresión</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tiposColor.map((color) => (
                    <Card
                      key={color.id}
                      className={`cursor-pointer transition-all duration-300  ${
                        selectedColor === color.id
                          ? "ring-2 ring-blue-500 bg-blue-50"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedColor(color.id)}
                    >
                      <div className="text-center">
                        <h3 className="font-semibold text-sm flex items-center justify-center gap-2">
                          {color.color || "Sin nombre"}
                          {getColorIcon(color, "w-4 h-4")}
                        </h3>
                        <p className="text-sm mb-2">
                          {color.es_doble_faz ? "Doble faz" : "Simple faz"}
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Selección de cara */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Acabado</h2>
                  {archivos.length > 0 && (
                    <span className="text-xs text-gray-500">
                      {calcularPaginasEfectivas()}{" "}
                      páginas
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tiposImpresion.map((tipo) => {
                    const totalPaginasEfectivas = calcularPaginasEfectivas();

                    // Si hay archivos, mostrar precios específicos para este tipo
                    let precioInfo = "Agregue un archivo para ver los precios";
                    if (totalPaginasEfectivas > 0) {
                      const precioTipo = getRangoTipo(tipo.id);

                      if (precioTipo > 0) {
                        precioInfo = `$${precioTipo.toLocaleString()}/página`;
                      } else {
                        precioInfo = "Sin precios configurados";
                      }
                    }

                    return (
                      <Card
                        key={tipo.id}
                        className={`cursor-pointer transition-all duration-300  ${
                          selectedCara === tipo.id
                            ? "ring-2 ring-blue-500 bg-blue-50"
                            : "hover:bg-gray-50"
                        }`}
                        onClick={() => setSelectedCara(tipo.id)}
                      >
                        <div className="text-center">
                          <h3 className="font-semibold text-sm flex items-center justify-center gap-2">
                            {tipo.tipo || "Sin nombre"}
                            {getIconComponent(tipo.icono, FileChartColumn, "w-4 h-4")}
                          </h3>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Resumen del pedido */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resumen de la Impresión</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold text-sm">Papel</h4>
                  <p
                    className={`text-xs ${
                      selectedPapel ? "text-gray-600" : "text-gray-400 italic"
                    }`}
                  >
                    {selectedPapel
                      ? tiposPapel.find((t) => t.id === selectedPapel)?.papel ||
                        "No encontrado"
                      : "No seleccionado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Carillas</h4>
                  <p
                    className={`text-xs ${
                      selectedCarilla ? "text-gray-600" : "text-gray-400 italic"
                    }`}
                  >
                    {selectedCarilla && tiposCarillas && tiposCarillas.length > 0
                      ? tiposCarillas.find((c) => c.id === selectedCarilla)?.nombre ||
                        "No encontrado"
                      : "No seleccionado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Tipo</h4>
                  <p
                    className={`text-xs ${
                      selectedColor ? "text-gray-600" : "text-gray-400 italic"
                    }`}
                  >
                    {selectedColor
                      ? tiposColor.find((c) => c.id === selectedColor)?.color ||
                        "No encontrado"
                      : "No seleccionado"}
                  </p>
                  {selectedColor && tiposColor.find((c) => c.id === selectedColor) && (
                    <p className="text-xs text-blue-600">
                      {tiposColor.find((c) => c.id === selectedColor)?.es_doble_faz 
                        ? "Doble faz" 
                        : "Simple faz"}
                    </p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Acabado</h4>
                  <p
                    className={`text-xs ${
                      selectedCara ? "text-gray-600" : "text-gray-400 italic"
                    }`}
                  >
                    {selectedCara
                      ? tiposImpresion.find((c) =>                         c.id === selectedCara)
                          ?.tipo || "No encontrado"
                      : "No seleccionado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Páginas</h4>
                  <p className="text-xs text-gray-600">
                    {calcularPaginasEfectivas()}{" "}
                    páginas
                  </p>
                </div>
              </div>

              {/* Cuadro de aclaraciones */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-gray-600" />
                  <h4 className="font-semibold text-sm">Aclaraciones (Opcional)</h4>
                </div>
                <Textarea
                  placeholder="Agrega cualquier aclaración especial para tu impresión..."
                  value={aclaraciones}
                  onChange={(e) => setAclaraciones(e.target.value)}
                  className="min-h-[80px] text-sm"
                  maxLength={500}
                />
                <p className="text-xs text-gray-500">
                  {aclaraciones.length}/500 caracteres
                </p>
              </div>

              <div className="border-t pt-4 space-y-2">
                {/* Desglose de precios */}
                {selectedPapel && selectedColor && selectedCara && (
                  <div className="space-y-1 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Papel:</span>
                      <span>
                        ${(() => {
                          const papel = tiposPapel.find((t) => t.id === selectedPapel);
                          const color = tiposColor.find((c) => c.id === selectedColor);
                          const esDobleFaz = color?.es_doble_faz || false;
                          const precioPapel = papel?.precio || 0;
                          return esDobleFaz ? (precioPapel / 2).toLocaleString() : precioPapel.toLocaleString();
                        })()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tipo:</span>
                      <span>${getRangoColor(selectedColor).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Acabado:</span>
                      <span>${getRangoTipo(selectedCara).toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-1 mt-2">
                      <div className="flex justify-between font-medium">
                        <span>Total por página:</span>
                        <span>${getPrecioPorPagina().toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-sm">Precio por página</span>
                  <span className="text-sm">
                    {selectedPapel && selectedColor && selectedCara
                      ? `$${getPrecioPorPagina().toLocaleString()}`
                      : "$0"}
                  </span>
                </div>
                {/* Ahorro por página */}
                {selectedPapel &&
                  selectedColor &&
                  selectedCara &&
                  calcularAhorroPorPagina() > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Ahorro por página</span>
                      <span>${calcularAhorroPorPagina().toLocaleString()}</span>
                    </div>
                  )}

                <div className="flex justify-between">
                  <span className="text-sm">Subtotal (páginas)</span>
                  <span className="text-sm">
                    {selectedPapel && selectedColor && selectedCara
                      ? `$${(
                          getPrecioPorPagina() *
                          calcularPaginasEfectivas()
                        ).toLocaleString()}`
                      : "$0"}
                  </span>
                </div>
                
                {selectedCara && getRangoTipo(selectedCara) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">Acabado</span>
                    <span className="text-sm">
                      ${getRangoTipo(selectedCara).toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>
                    {selectedPapel && selectedColor && selectedCara
                      ? `$${calcularPrecio().toLocaleString()}`
                      : "$0"}
                  </span>
                </div>
              </div>

              {/* Mensaje cuando no hay selecciones completas */}
              {(!selectedPapel || !selectedColor || !selectedCara) && (
                <div className="w-full p-3 bg-gray-50 border border-gray-200">
                  <p className="text-sm text-gray-600 text-center">
                    Completa todas las selecciones para ver el precio final
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          {/* Botón de realizar pedido */}
          <Button
            className="w-full"
            onClick={handleRealizarPedido}
            disabled={
              !selectedPapel ||
              !selectedColor ||
              !selectedCara ||
              archivos.length === 0
            }
          >
            Agregar al Pedido{" "}
          </Button>
        </div>
      </div>
    </div>
  );
}

