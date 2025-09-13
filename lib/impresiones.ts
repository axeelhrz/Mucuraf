import { createClient } from "@/utils/supabase/server";
import prisma from "./prisma";


// Cache en memoria para datos que no cambian frecuentemente
let cacheData: {
  tiposPapel: TipoPapel[];
  tiposColor: TipoColor[];
  tiposImpresion: TipoImpresion[];
  tiposCarillas: TipoCarillas[];
  rangosPrecio: RangoPrecio[];
  lastUpdated: number;
} | null = null;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos en milisegundos

// Tipos para las impresiones
export interface TipoPapel {
  id: string;
  papel: string | null;
  precio: number | null;
  icono: string | null;
  created_at: Date;
}

export interface TipoColor {
  id: string;
  color: string | null;
  icono: string | null;
  icono_color: string | null;
  es_doble_faz: boolean | null;
  created_at: Date;
}

export interface TipoImpresion {
  id: string;
  tipo: string | null;
  icono: string | null;
  created_at: Date;
}

export interface TipoCarillas {
  id: string;
  nombre: string | null;
  impresion_por_carilla: number | null;
  icono: string | null;
  created_at: Date;
}

export interface RangoPrecio {
  id: string;
  desde: number | null;
  hasta: number | null;
  precio: number | null;
  impresion_papel_id: string | null;
  impresion_color_id: string | null;
  impresion_tipo_id: string | null;
  created_at: Date;
}

// Función para obtener todos los tipos de papel con Supabase
export async function getTiposPapel(): Promise<TipoPapel[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('impresion_papel')
      .select('*')
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error obteniendo tipos de papel:", error);
    throw new Error("No se pudieron cargar los tipos de papel");
  }
}

// Función para obtener todos los tipos de color con Supabase
export async function getTiposColor(): Promise<TipoColor[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('impresion_color')
      .select('*')
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error obteniendo tipos de color:", error);
    throw new Error("No se pudieron cargar los tipos de color");
  }
}

// Función para obtener todos los tipos de impresión con Supabase
export async function getTiposImpresion(): Promise<TipoImpresion[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('impresion_tipo')
      .select('*')
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error obteniendo tipos de impresión:", error);
    throw new Error("No se pudieron cargar los tipos de impresión");
  }
}

// Función para obtener todos los tipos de carillas con Supabase
export async function getTiposCarillas(): Promise<TipoCarillas[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('impresion_carillas')
      .select('*')
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error obteniendo tipos de carillas:", error);
    throw new Error("No se pudieron cargar los tipos de carillas");
  }
}

// Función para obtener todos los rangos de precio con Supabase
export async function getRangosPrecio(): Promise<RangoPrecio[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('precio_rango')
      .select('*')
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error obteniendo rangos de precio:", error);
    throw new Error("No se pudieron cargar los rangos de precio");
  }
}

// Función para obtener todos los datos de impresiones con Supabase
export async function getAllImpresionesData() {
  try {
    // Ejecutar las consultas de forma secuencial para evitar conflictos
    const tiposPapel = await getTiposPapel();
    const tiposColor = await getTiposColor();
    const tiposImpresion = await getTiposImpresion();
    const tiposCarillas = await getTiposCarillas();
    const rangosPrecio = await getRangosPrecio();

    // Verificar que al menos algunos datos se cargaron correctamente
    if (!tiposPapel || !tiposColor || !tiposImpresion || !tiposCarillas || !rangosPrecio) {
      throw new Error("Algunos datos de impresión no se pudieron cargar");
    }

    return {
      tiposPapel,
      tiposColor,
      tiposImpresion,
      tiposCarillas,
      rangosPrecio
    };
  } catch (error) {
    console.error("Error obteniendo datos de impresiones:", error);
    // Re-lanzar el error para que sea manejado en el componente
    throw new Error(`Error al cargar los datos de impresión: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}

// Función optimizada con Supabase - UNA SOLA CONEXIÓN
export async function getAllImpresionesDataRobust() {
  try {
    // Verificar caché primero
    const now = Date.now();
    if (cacheData && (now - cacheData.lastUpdated) < CACHE_DURATION) {
      console.log('📦 Sirviendo datos desde caché');
      return {
        tiposPapel: cacheData.tiposPapel,
        tiposColor: cacheData.tiposColor,
        tiposImpresion: cacheData.tiposImpresion,
        tiposCarillas: cacheData.tiposCarillas,
        rangosPrecio: cacheData.rangosPrecio
      };
    }

    const supabase = await createClient();
    
    // Ejecutar todas las queries en paralelo con Supabase
    const [tiposPapelResult, tiposColorResult, tiposImpresionResult, tiposCarillasResult, rangosPrecioResult] = await Promise.all([
      supabase.from('impresion_papel').select('*').order('created_at'),
      supabase.from('impresion_color').select('*').order('created_at'),
      supabase.from('impresion_tipo').select('*').order('created_at'),
      supabase.from('impresion_carillas').select('*').order('created_at'),
      supabase.from('precio_rango').select('*').order('created_at')
    ]);

    // Verificar errores
    if (tiposPapelResult.error) throw tiposPapelResult.error;
    if (tiposColorResult.error) throw tiposColorResult.error;
    if (tiposImpresionResult.error) throw tiposImpresionResult.error;
    if (tiposCarillasResult.error) throw tiposCarillasResult.error;
    if (rangosPrecioResult.error) throw rangosPrecioResult.error;

    const tiposPapel = tiposPapelResult.data || [];
    const tiposColor = tiposColorResult.data || [];
    const tiposImpresion = tiposImpresionResult.data || [];
    const tiposCarillas = tiposCarillasResult.data || [];
    const rangosPrecio = rangosPrecioResult.data || [];

    // Debug: Log de datos obtenidos
    console.log('🔍 Datos obtenidos de Supabase:', {
      tiposPapel: tiposPapel.map(p => ({ id: p.id, papel: p.papel, icono: p.icono })),
      tiposColor: tiposColor.map(c => ({ id: c.id, color: c.color, icono: c.icono, icono_color: c.icono_color })),
      tiposImpresion: tiposImpresion.map(t => ({ id: t.id, tipo: t.tipo, icono: t.icono })),
      tiposCarillas: tiposCarillas.map(c => ({ id: c.id, nombre: c.nombre, icono: c.icono }))
    });

    // Actualizar caché
    cacheData = {
      tiposPapel,
      tiposColor,
      tiposImpresion,
      tiposCarillas,
      rangosPrecio,
      lastUpdated: now
    };

    console.log('✅ Datos cargados y cacheados exitosamente con Supabase');

    return {
      tiposPapel,
      tiposColor,
      tiposImpresion,
      tiposCarillas,
      rangosPrecio
    };

  } catch (error) {
    console.error("Error cargando datos de impresión:", error);
    throw new Error(`Error al cargar los datos de impresión: ${error instanceof Error ? error.message : 'Error desconocido'}`);
  }
}


// Función con fallback a Prisma si Supabase falla
export async function getAllImpresionesDataFallback() {
  try {
    console.log('🔄 Iniciando carga de datos de impresión...');
    const supabase = await createClient();
    
    // Intentar con Supabase primero
    const [tiposPapelResult, tiposColorResult, tiposImpresionResult, tiposCarillasResult, rangosPrecioResult] = await Promise.all([
      supabase.from('impresion_papel').select('*').order('created_at'),
      supabase.from('impresion_color').select('*').order('created_at'),
      supabase.from('impresion_tipo').select('*').order('created_at'),
      supabase.from('impresion_carillas').select('*').order('created_at'),
      supabase.from('precio_rango').select('*').order('created_at')
    ]);

    console.log('📊 Resultados de Supabase:', {
      tiposPapel: { data: tiposPapelResult.data?.length || 0, error: tiposPapelResult.error },
      tiposColor: { data: tiposColorResult.data?.length || 0, error: tiposColorResult.error },
      tiposImpresion: { data: tiposImpresionResult.data?.length || 0, error: tiposImpresionResult.error },
      tiposCarillas: { data: tiposCarillasResult.data?.length || 0, error: tiposCarillasResult.error },
      rangosPrecio: { data: rangosPrecioResult.data?.length || 0, error: rangosPrecioResult.error },
      rangosPrecioData: rangosPrecioResult.data
    });

    // Verificar si hay datos en Supabase
    const hasSupabaseData = (tiposPapelResult.data?.length || 0) > 0 || 
                           (tiposColorResult.data?.length || 0) > 0 || 
                           (tiposImpresionResult.data?.length || 0) > 0 || 
                           (tiposCarillasResult.data?.length || 0) > 0 ||
                           (rangosPrecioResult.data?.length || 0) > 0;

    // Si hay errores o no hay datos, usar Prisma como fallback
    if (tiposPapelResult.error || tiposColorResult.error || tiposImpresionResult.error || tiposCarillasResult.error || rangosPrecioResult.error || !hasSupabaseData) {
      console.log('⚠️ Usando Prisma como fuente de datos...');
      
      const tiposPapel = await prisma.impresion_papel.findMany({ orderBy: { created_at: 'asc' } });
      const tiposColor = await prisma.impresion_color.findMany({ orderBy: { created_at: 'asc' } });
      const tiposImpresion = await prisma.impresion_tipo.findMany({ orderBy: { created_at: 'asc' } });
      const tiposCarillas = await prisma.impresion_carillas.findMany({ orderBy: { created_at: 'asc' } });
      const rangosPrecio = await prisma.precio_rango.findMany({ orderBy: { created_at: 'asc' } });
      
      // Convertir BigInt a number para evitar problemas de serialización
      const rangosPrecioConvertidos = rangosPrecio.map(rango => ({
        ...rango,
        desde: rango.desde ? Number(rango.desde) : null,
        hasta: rango.hasta ? Number(rango.hasta) : null
      }));

      console.log('📊 Resultados de Prisma:', {
        tiposPapel: tiposPapel.length,
        tiposColor: tiposColor.length,
        tiposImpresion: tiposImpresion.length,
        tiposCarillas: tiposCarillas.length,
        rangosPrecio: rangosPrecio.length,
        rangosPrecioData: rangosPrecioConvertidos
      });

      // Debug: Log de datos obtenidos de Prisma
      console.log('🔍 Datos obtenidos de Prisma:', {
        tiposPapel: tiposPapel.map(p => ({ id: p.id, papel: p.papel, icono: p.icono })),
        tiposColor: tiposColor.map(c => ({ id: c.id, color: c.color, icono: c.icono, icono_color: c.icono_color })),
        tiposImpresion: tiposImpresion.map(t => ({ id: t.id, tipo: t.tipo, icono: t.icono })),
        tiposCarillas: tiposCarillas.map(c => ({ id: c.id, nombre: c.nombre, icono: c.icono }))
      });
      
      return {
        tiposPapel,
        tiposColor,
        tiposImpresion,
        tiposCarillas,
        rangosPrecio: rangosPrecioConvertidos
      };
    }

    // Si Supabase funciona y tiene datos, usar esos datos
    console.log('✅ Usando datos de Supabase');
    
    // Convertir BigInt a number para Supabase también
    const rangosPrecioSupabase = (rangosPrecioResult.data || []).map(rango => ({
      ...rango,
      desde: rango.desde ? Number(rango.desde) : null,
      hasta: rango.hasta ? Number(rango.hasta) : null
    }));

    const tiposPapel = tiposPapelResult.data || [];
    const tiposColor = tiposColorResult.data || [];
    const tiposImpresion = tiposImpresionResult.data || [];
    const tiposCarillas = tiposCarillasResult.data || [];

    // Debug: Log de datos obtenidos de Supabase (fallback)
    console.log('🔍 Datos obtenidos de Supabase (fallback):', {
      tiposPapel: tiposPapel.map(p => ({ id: p.id, papel: p.papel, icono: p.icono })),
      tiposColor: tiposColor.map(c => ({ id: c.id, color: c.color, icono: c.icono, icono_color: c.icono_color })),
      tiposImpresion: tiposImpresion.map(t => ({ id: t.id, tipo: t.tipo, icono: t.icono })),
      tiposCarillas: tiposCarillas.map(c => ({ id: c.id, nombre: c.nombre, icono: c.icono }))
    });
    
    return {
      tiposPapel,
      tiposColor,
      tiposImpresion,
      tiposCarillas,
      rangosPrecio: rangosPrecioSupabase
    };

  } catch (error) {
    console.error('❌ Error cargando datos de impresión:', error);
    throw error;
  }
}


// Cache para datos del layout
let layoutCache: {
  locales: any[];
  lastUpdated: number;
} | null = null;

const LAYOUT_CACHE_DURATION = 10 * 60 * 1000; // 10 minutos

// Función de debug temporal para verificar datos de usuario
export async function debugUserData() {
  try {
    const supabase = await createClient();
    
    // Ver todos los datos de la tabla
    const { data: allUsers, error: allError } = await supabase
      .from('datos_usuario')
      .select('*');
    
    console.log('🔍 Todos los usuarios en datos_usuario:', { allUsers, allError });
    
    // Verificar si hay datos pero con diferentes nombres de columna
    const { data: tableInfo, error: tableError } = await supabase
      .from('datos_usuario')
      .select('*')
      .limit(1);
    
    console.log('📋 Estructura de tabla datos_usuario:', { tableInfo, tableError });
    
    // Intentar buscar el usuario específico con diferentes variaciones
    const userId = '57d6b539-85b9-49bf-ab60-c380af81559ed';
    
    console.log('🔍 UUID a buscar:', userId);
    
    // Buscar por user_id
    const { data: byUserId, error: byUserIdError } = await supabase
      .from('datos_usuario')
      .select('*')
      .eq('user_id', userId);
    
    console.log('🔍 Buscar por user_id:', { byUserId, byUserIdError });
    
    // Buscar por id
    const { data: byId, error: byIdError } = await supabase
      .from('datos_usuario')
      .select('*')
      .eq('id', userId);
    
    console.log('🔍 Buscar por id:', { byId, byIdError });
    
    // Buscar sin filtro para ver qué columnas hay
    const { data: sampleData, error: sampleError } = await supabase
      .from('datos_usuario')
      .select('*')
      .limit(3);
    
    console.log('🔍 Datos de muestra:', { sampleData, sampleError });
    
  } catch (error) {
    console.error('❌ Error en debugUserData:', error);
  }
}

// Función para obtener datos de usuario con fallback a Prisma
export async function getUserDataFallback(userId: string) {
  try {
    if (!userId) {
      console.log('⚠️ No se proporcionó userId para getUserData');
      return null;
    }

    console.log(`🔍 Buscando datos de usuario para userId: ${userId}`);
    
    // Intentar con Supabase primero
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('datos_usuario')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    console.log(`📊 Resultado de Supabase:`, { data, error });
    
    if (!error && data) {
      console.log(`✅ Datos de usuario encontrados en Supabase para: ${userId}`);
      return data;
    }
    
    console.log('⚠️ Supabase falló o está vacío, usando Prisma como fallback...');
    
    // Fallback a Prisma
    const userData = await prisma.datos_usuario.findFirst({
      where: { user_id: userId }
    });

    if (userData) {
      console.log(`✅ Datos de usuario encontrados en Prisma para: ${userId}`);
      return userData;
    }

    console.log(`⚠️ No se encontraron datos de usuario para userId: ${userId}`);
    return null;

  } catch (error) {
    console.error("Error obteniendo datos de usuario:", error);
    return null;
  }
}

// Función para obtener locales con caché usando Prisma
export async function getLocales() {
  try {
    console.log('🔄 Cargando locales frescos con Prisma...');
    
    const locales = await prisma.local.findMany({
      orderBy: {
        created_at: 'desc'
      }
    });

    console.log(`✅ Locales cargados: ${locales.length} locales encontrados`);
    locales.forEach((local, index) => {
      console.log(`  ${index + 1}. ${local.nombre || 'Sin nombre'} - ${local.direccion || 'Sin dirección'}`);
    });

    return locales;

  } catch (error) {
    console.error("Error obteniendo locales:", error);
    return [];
  }
}

// Función para limpiar caché del layout
export function clearLayoutCache() {
  layoutCache = null;
  console.log('🗑️ Caché del layout limpiado');
}

// Función para limpiar caché específicamente
export function clearLocalesCache() {
  if (layoutCache) {
    layoutCache.locales = [];
    layoutCache.lastUpdated = 0;
  }
  console.log('🗑️ Caché de locales limpiado');
}
