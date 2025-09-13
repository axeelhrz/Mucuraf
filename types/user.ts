export interface UserData {
  id: string;
  nombre: string;
  apellido: string;
  mail: string;
  rol: string;
  avatar_url?: string;
}

export interface SupabaseUser {
  id: string;
  email?: string;
  user_metadata?: {
    nombre?: string;
    apellido?: string;
  };
}

export interface Local {
  id: string;
  nombre: string | null;
  direccion: string | null;
  telefono: string | null;
  alias_transferencia?: string | null; // Nuevo campo para alias de transferencia
  titular_cuenta?: string | null; // Nuevo campo para titular de la cuenta
  created_at: Date;
}