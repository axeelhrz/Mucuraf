import SiteHeader from "@/components/ui/site-header";
import { createClient } from "@/utils/supabase/server";
import { UserData } from "@/types/user";
import { getUserDataFallback, getLocales, debugUserData } from "@/lib/impresiones";
import { AuthProvider } from "@/contexts/auth-context";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();

  let datos_usuario = null;
  let locales: any[] = [];

  try {
    console.log('Iniciando carga de datos del layout...');
    
    // Debug: verificar datos de usuario
    await debugUserData();
    
    // Usar las funciones helper que manejan la conexión singleton
    const [usuarioResult, localesResult] = await Promise.all([
      data.session?.user?.id 
        ? getUserDataFallback(data.session.user.id)
        : Promise.resolve(null),
      getLocales()
    ]);

    datos_usuario = usuarioResult;
    locales = localesResult;
    
    console.log('Datos del layout cargados exitosamente');

  } catch (error) {
    console.error("Error al cargar datos del layout:", error);
    // Continuar sin datos de usuario/locales si hay error de BD
  }

  // Mapear los datos de Prisma al tipo UserData
  const userData: UserData | undefined = datos_usuario ? {
    id: datos_usuario.user_id,
    nombre: datos_usuario.nombre || "Usuario",
    apellido: datos_usuario.apellido || "Mucura",
    mail: datos_usuario.mail || data.session?.user?.email || "usuario@email.com",
    rol: datos_usuario.rol || "client",
    avatar_url: datos_usuario.avatar_url || undefined,
  } : (data.session?.user ? {
    // Fallback: crear datos básicos del usuario autenticado
    id: data.session.user.id,
    nombre: data.session.user.user_metadata?.full_name?.split(' ')[0] || "Usuario",
    apellido: data.session.user.user_metadata?.full_name?.split(' ')[1] || "Mucura",
    mail: data.session.user.email || "usuario@email.com",
    rol: "client",
    avatar_url: data.session.user.user_metadata?.avatar_url || undefined,
  } : undefined);

  return (
    <AuthProvider>
      <SiteHeader userData={userData} locales={locales} />
      <main className="pt-14 sm:pt-16">
        {children}
      </main>
    </AuthProvider>
  );
}