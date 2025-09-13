import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PATCH - Actualizar datos del usuario
export async function PATCH(req: Request) {
  try {
    const supabase = await createClient();
    
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { nombre, apellido, avatar_url } = body;

    if (!nombre || !apellido) {
      return new NextResponse("Nombre y apellido son requeridos", { status: 400 });
    }

    // Buscar si ya existe un registro del usuario
    const existingUser = await prisma.datos_usuario.findFirst({
      where: {
        user_id: user.id,
      },
    });

    let updatedUser;

    if (existingUser) {
      // Actualizar usuario existente
      updatedUser = await prisma.datos_usuario.update({
        where: {
          id: existingUser.id,
        },
        data: {
          nombre,
          apellido,
          avatar_url: avatar_url || existingUser.avatar_url,
        },
      });
    } else {
      // Crear nuevo registro de usuario
      updatedUser = await prisma.datos_usuario.create({
        data: {
          user_id: user.id,
          nombre,
          apellido,
          avatar_url,
          mail: user.email || null,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Datos actualizados correctamente",
      data: updatedUser,
    });
  } catch (error) {
    console.log("[MI_PERFIL_PATCH]", error);
    return new NextResponse("Error interno", { status: 500 });
  }
}
