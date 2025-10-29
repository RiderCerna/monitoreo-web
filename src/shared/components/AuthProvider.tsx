"use client";
import { createContext, useState, useContext, useEffect } from "react";

/** === NUEVO: clientes del backend “nuevo” (code/name) === */
export interface BackendClient {
  id: number;
  code: string;
  name: string;
}

type AuthContextType = {
  user: UserData | null;
  signIn: (user: UserData) => void;
  signOut: () => void;
};

export interface Cliente {
  id: number;
  nombre_cliente: string;
  base_datos: string;
}

export interface UserData {
  /* ---- tus campos actuales ---- */
  id: number;
  nombre_usuario: string;
  email: string;
  fecha_ultimo_acceso: string;
  activo: boolean;
  sexo?: string;
  id_tipo_documento_identidad?: number;
  numero_documento?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  nombres?: string;
  fecha_nacimiento?: string;
  telefono?: string;
  direccion?: string;
  foto?: string;
  clientes?: Cliente[];
  token?: string;        // legacy opcional
  tokenExpire?: Date;
  baseDatos?: string;

  /* ---- NUEVOS campos para el login moderno ---- */
  backendClients?: BackendClient[];  // lista tal cual viene del login (code/name)
  defaultClientId?: number | null;   // primer cliente por defecto
  accessToken?: string;              // access_token (JWT) para REST
  expiresAt?: string;                // ISO de expiración del token
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    try {
      const userData = typeof window !== "undefined" ? localStorage.getItem("prometheus_user") : null;
      if (userData) setUser(JSON.parse(userData) as UserData);
    } catch {
      // si falla el parse, limpiamos
      if (typeof window !== "undefined") localStorage.removeItem("prometheus_user");
      setUser(null);
    }
  }, []);

  function signIn(userData: UserData) {
    localStorage.setItem("prometheus_user", JSON.stringify(userData));
    setUser(userData);
  }

  function signOut() {
    localStorage.removeItem("prometheus_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthCtx() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthCtx fuera de AuthProvider");
  return ctx;
}
