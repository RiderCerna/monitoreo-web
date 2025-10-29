// src/shared/hooks/useUnidadMedida.ts
import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useAuthCtx } from "@/shared/components/AuthProvider";

const urlUnidadMedida = process.env.NEXT_PUBLIC_API_BASE_URL + "/unidades_medida";

type UnidadMedida = {
  id: number;
  nombre: string;
  descripcion?: string;
};

export function useUnidadMedida() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [unidadesMedida, setUnidadesMedida] = useState<UnidadMedida[]>([]);

  useEffect(() => {
    listarUnidadesMedida();
    // eslint-disable-next-line
  }, [user]);

  const listarUnidadesMedida = async () => {
    const response = await fetch(
      `${urlUnidadMedida}/?schema=${user?.baseDatos}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
      }
    );
    const data = await response.json();
    if (response.ok) {
      setUnidadesMedida(data.content);
    } else {
      notifier.show(data.error || "Error al listar unidades de medida", "error");
    }
  };

  return {
    listarUnidadesMedida,
    unidadesMedida,
  };
}
