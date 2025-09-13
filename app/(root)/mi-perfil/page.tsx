import MiCuentaForm from "@/components/admin/admin-form";
import ActualizarContrasenaForm from "@/components/admin/admin-actulizar-password";
import { createClient } from "@/utils/supabase/server";
import prisma from "@/lib/prisma";

export default async function MiCuentaPage() {
    const supabase = await createClient();
    
    const {
        data: { user },
    } = await supabase.auth.getUser();

    let userData = null;
    
    if (user) {
        userData = await prisma.datos_usuario.findFirst({
            where: {
                user_id: user.id,
            },
        });
    }

    return (
        <div className="flex flex-col py-10 px-4 gap-4 max-w-4xl mx-auto">
            <MiCuentaForm initialData={userData} />
            <ActualizarContrasenaForm />
        </div>
    )
}