import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { BUCKET_NAMES } from "@/utils/supabase/storage";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const oldAvatarUrl = formData.get("oldAvatarUrl") as string;

    if (!file) {
      return new NextResponse("No se proporcionó archivo", { status: 400 });
    }

    // Validar tipo de archivo
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const allowedTypes = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!allowedTypes.includes(fileExtension)) {
      return new NextResponse(`Tipo de archivo no permitido. Tipos permitidos: ${allowedTypes.join(', ')}`, { status: 400 });
    }

    // Validar tamaño (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return new NextResponse(`Archivo demasiado grande. Tamaño máximo: 5MB`, { status: 400 });
    }

    // Generar nombre único para el archivo usando el user_id
    const uniqueFileName = `${user.id}-${Date.now()}-${file.name}`;
    const filePath = `${uniqueFileName}`;

    // Subir archivo usando el cliente del servidor
    const { data, error } = await supabase.storage
      .from(BUCKET_NAMES.AVATAR)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true // Permitir sobrescribir si ya existe
      });

    if (error) {
      console.error("Error subiendo archivo:", error);
      return new NextResponse(`Error al subir avatar: ${error.message}`, { status: 500 });
    }

    // Obtener URL pública
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAMES.AVATAR)
      .getPublicUrl(filePath);

    // Si había una imagen anterior, eliminarla
    if (oldAvatarUrl) {
      try {
        // Extraer el path del avatar anterior de la URL
        const urlParts = oldAvatarUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];
        await supabase.storage
          .from(BUCKET_NAMES.AVATAR)
          .remove([fileName]);
      } catch (error) {
        console.log("Error eliminando avatar anterior:", error);
        // No fallar si no se puede eliminar el archivo anterior
      }
    }

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      path: filePath,
    });
  } catch (error) {
    console.log("[AVATAR_UPLOAD]", error);
    return new NextResponse(
      error instanceof Error ? error.message : "Error interno",
      { status: 500 }
    );
  }
}
