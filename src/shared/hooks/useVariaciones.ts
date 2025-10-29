// src/shared/hooks/useVariaciones.ts
import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useAuthCtx } from "@/shared/components/AuthProvider";

const urlVariaciones = process.env.NEXT_PUBLIC_API_BASE_URL + "/variaciones";

type Variacion = {
  id: number;
  nombre: string;
  descripcion?: string;
};

export function useVariaciones() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [variaciones, setVariaciones] = useState<Variacion[]>([]);

  useEffect(() => {
    listarVariaciones();
    // eslint-disable-next-line
  }, [user]);

  const listarVariaciones = async () => {
    // Aquí puedes usar schema 'general' si así lo requiere tu API,
    // o user?.baseDatos según tus necesidades.
    const response = await fetch(
      `${urlVariaciones}/?schema=general`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
      }
    );
    const data = await response.json();
    if (response.ok) {
      setVariaciones(data.content);
    } else {
      notifier.show(data.error || "Error al listar variaciones", "error");
    }
  };

  return {
    listarVariaciones,
    variaciones,
  };
}
