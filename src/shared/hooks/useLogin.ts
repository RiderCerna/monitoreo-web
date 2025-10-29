"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthCtx } from "../components/AuthProvider";
import { useNotifier } from "../components/Notifier";

/* ======================= Tipos del backend ======================= */
type BackendClient = {
  id: number;
  code: string;
  name: string;
};

type BackendUser = {
  user_id: number;
  email: string;
  full_name: string;
  username: string;
  clients?: BackendClient[];
};

type LoginSuccess = {
  ok: true;
  user: BackendUser;
};

type LoginFail = {
  ok: false;
  message: string;
};

type LoginResult = LoginSuccess | LoginFail;

/* ========== Mapper: BackendUser -> tipo que espera tu signIn ========== */
/**
 * No conocemos el tipo exacto de tu UserData del Provider.
 * Para no chocar con tus definiciones, inferimos el parámetro de signIn:
 *    type UserForProvider = Parameters<typeof signIn>[0];
 * y armamos un objeto compatible. Ajusta los nombres si tu Provider lo requiere.
 */
function mapToProviderUser(u: BackendUser): Record<string, unknown> {
  return {
    // Campos comunes típicos:
    id: u.user_id,
    nombre_usuario: u.username,
    email: u.email,
    nombre_completo: u.full_name,
    // Algunos providers requieren estos:
    fecha_ultimo_acceso: new Date().toISOString(),
    activo: true,
    // Si tu UI usa clientes:
    clientes: u.clients?.map((c) => ({ id: c.id, codigo: c.code, nombre: c.name })),
  };
}

/* ============================ Hook ============================ */
export const useLogin = () => {
  const inputUsuario = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { signIn } = useAuthCtx();
  const notifier = useNotifier();

  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarLoading, setMostrarLoading] = useState(false);

  const ingresar = async (e: React.FormEvent) => {
    e.preventDefault();

    const username = user.trim().toLowerCase();
    const pwd = password;
    if (!username || !pwd) {
      notifier.show("Ingrese usuario y contraseña.", "warning");
      return;
    }

    setMostrarLoading(true);
    try {
      // Llama a tu API interna que guarda el JWT en cookie httpOnly

      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ username, password: pwd }),
      });

      const data = (await resp.json()) as LoginResult;

      if (!resp.ok || data.ok === false) {
        const msg = data.ok === false ? data.message : "No se pudo iniciar sesión.";
        notifier.show(msg, "error");
        return;
      }

      // Éxito: mapeamos al tipo que espera tu Provider sin usar `any`
      const mapped = mapToProviderUser(data.user);
      type UserForProvider = Parameters<typeof signIn>[0];
      signIn(mapped as unknown as UserForProvider);

      // Rehidrata y navega
      router.refresh();
      router.replace("/monitoreo");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      console.error("Error al conectar con el servidor:", msg);
      notifier.show("No se pudo conectar con el servidor.", "error");
    } finally {
      setMostrarLoading(false);
    }
  };

  return {
    user,
    setUser,
    password,
    setPassword,
    ingresar,
    inputUsuario,
    mostrarLoading,
    setMostrarLoading,
  };
};
