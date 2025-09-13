import { 
  File, 
  Files, 
  Image, 
  FileImage, 
  Printer, 
  PaintBucket, 
  Paintbrush, 
  FileText,
  NotepadText,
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
  FileSpreadsheet,
  FileChartColumn,
  LucideIcon
} from "lucide-react";

// Mapeo de nombres de iconos a componentes de Lucide React
export const iconosMap: Record<string, LucideIcon> = {
  // Iconos de archivos y documentos
  'file': File,
  'files': Files,
  'file-text': FileText,
  'file-spreadsheet': FileSpreadsheet,
  'file-chart-column': FileChartColumn,
  'sticky-note': FileText,
  'document': File,
  'page': File,
  'paper': File,
  'sheet': File,
  
  // Iconos de imagen
  'image': Image,
  'file-image': FileImage,
  
  // Iconos de impresión
  'printer': Printer,
  'paint-bucket': PaintBucket,
  'paintbrush': Paintbrush,
  'paint': PaintBucket,
  'color': PaintBucket,
  'palette': PaintBucket,
  'brush': PaintBucket,
  
  // Iconos de libros y páginas
  'book': Book,
  'book-open': BookOpen,
  'notepad-text': NotepadText,
  'notepad': NotepadText,
  
  // Iconos de capas y estructura
  'layers': Layers,
  'layer': Layers,
  
  // Iconos geométricos
  'square': Square,
  'circle': Circle,
  'triangle': Triangle,
  
  // Iconos decorativos
  'star': Star,
  'heart': Heart,
  'zap': Zap,
  'target': Target,
  'shield': Shield,
  'award': Award,
};

// Referencia de iconos de Lucide React para categorías
export const iconosDisponibles = [
  // Iconos de archivos y documentos
  'file',
  'files',
  'file-text',
  'file-spreadsheet',
  'file-chart-column',
  'sticky-note',
  'document',
  'page',
  'paper',
  'sheet',
  
  // Iconos de imagen
  'image',
  'file-image',
  
  // Iconos de impresión
  'printer',
  'paint-bucket',
  'paintbrush',
  'paint',
  'color',
  'palette',
  'brush',
  
  // Iconos de libros y páginas
  'book',
  'book-open',
  'notepad-text',
  'notepad',
  
  // Iconos de capas y estructura
  'layers',
  'layer',
  
  // Iconos geométricos
  'square',
  'circle',
  'triangle',
  
  // Iconos decorativos
  'star',
  'heart',
  'zap',
  'target',
  'shield',
  'award',
];

// Función para obtener el icono desde la base de datos
export const obtenerIcono = (nombreIcono: string) => {
  return iconosDisponibles.includes(nombreIcono) ? nombreIcono : 'file';
};

// Función para obtener el componente de icono
export const obtenerComponenteIcono = (nombreIcono: string) => {
  console.log('🔍 obtenerComponenteIcono llamado con:', nombreIcono);
  
  const componente = iconosMap[nombreIcono];
  if (componente) {
    console.log('✅ Componente encontrado:', componente.name);
    return componente;
  }
  
  console.log('⚠️ Icono no encontrado, usando File como fallback');
  return File;
};