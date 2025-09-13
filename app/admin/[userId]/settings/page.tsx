import ActualizarContrasenaForm from "@/components/admin/admin-actulizar-password";
import AdminForm from "@/components/admin/admin-form";
import { createClient } from "@/utils/supabase/server";
import prisma from "@/lib/prisma";

export default async function SettingsPage() {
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
        <div className="flex flex-col gap-4">
            <AdminForm initialData={userData} />
            <ActualizarContrasenaForm />
        </div>
    );
}
