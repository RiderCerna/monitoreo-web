// src/shared/hooks/useReclamaciones.ts
import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

export type Reclamacion = {
  id: number;
  fecha_registro: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento: string;
  fecha_nacimiento: string;
  es_menor: boolean;
  telefono: string;
  correo_electronico: string;
  direccion: string;
  apoderado_nombres: string;
  apoderado_apellidos: string;
  apoderado_tipo_documento: string;
  apoderado_numero_documento: string;
  apoderado_telefono: string;
  apoderado_correo_electronico: string;
  tipo_consumo: string;
  descripcion_consumo: string;
  monto_reclamado: string;
  tipo_registro: string;
  detalle: string;
  pedido_consumidor: string;
  estado: string;
  fecha_en_proceso?: string | null;
  fecha_atendido?: string | null;
  respuesta_empresa?: string | null;
};

const urlReclamacion = process.env.NEXT_PUBLIC_API_BASE_URL + "/reclamaciones";

export function useReclamaciones() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [reclamaciones, setReclamaciones] = useState<Reclamacion[]>([]);
  const [reclamacion, setReclamacion] = useState<Reclamacion | null>(null);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalRespuesta, openModalRespuesta, closeModalRespuesta] = useModal();
  const [search, setSearch] = useState("");

  useEffect(() => {
    listarReclamaciones();
    // eslint-disable-next-line
  }, [user]);

  const listarReclamaciones = async () => {
    const response = await fetch(`${urlReclamacion}/?schema=${user?.baseDatos}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: user?.token ? `Bearer ${user.token}` : "",
      },
    });
    const data = await response.json();
    if (response.ok) {
      setReclamaciones(data.content);
    } else {
      notifier.show(data.error || "Error al listar reclamaciones", "error");
    }
  };

  const obtenerReclamacion = async (id: number) => {
    const reclamo = reclamaciones.find((r) => r.id === id) || null;
    setReclamacion(reclamo);
    openModal();
  };

  const atenderReclamacion = async (id: number) => {
    const reclamo = reclamaciones.find((r) => r.id === id) || null;
    setReclamacion(reclamo);
    openModalRespuesta();
  };

  const guardarAtencionReclamacion = async (id: number, payload: Partial<Reclamacion>) => {
    const response = await fetch(`${urlReclamacion}/${id}?schema=${user?.baseDatos}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: user?.token ? `Bearer ${user.token}` : "",
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (response.ok) {
      notifier.show("Reclamación actualizada", "success");
      closeModalRespuesta();
      listarReclamaciones();
    } else {
      notifier.show(data.error || "Error al actualizar reclamación", "error");
    }
  };

  const cambiarEstadoReclamacion = async (id: number, estado: string, respuesta_empresa?: string) => {
    const response = await fetch(`${urlReclamacion}/${id}/estado?schema=${user?.baseDatos}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: user?.token ? `Bearer ${user.token}` : "",
      },
      body: JSON.stringify({ estado, respuesta_empresa }),
    });
    const data = await response.json();
    if (response.ok) {
      notifier.show("Estado actualizado", "success");
      listarReclamaciones();
    } else {
      notifier.show(data.error || "Error al cambiar estado", "error");
    }
  };

  const reclamacionesFiltradas = reclamaciones.filter((r) =>
    `${r.nombres} ${r.apellidos}`.toLowerCase().includes(search.toLowerCase())
  );

  return {
    reclamaciones,
    reclamacion,
    isOpenModal,
    isOpenModalRespuesta,
    closeModal,
    closeModalRespuesta,
    obtenerReclamacion,
    atenderReclamacion,
    guardarAtencionReclamacion,
    cambiarEstadoReclamacion,
    setSearch,
    search,
    reclamacionesFiltradas,
  };
}
