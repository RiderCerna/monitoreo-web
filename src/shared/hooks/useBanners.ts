// src/shared/hooks/useBanners.ts
"use client";
import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

export type Banner = {
  id: number;
  nombre: string;
  url: string;
};

const bannerDefault: Banner = {
  id: 0,
  nombre: "",
  url: "",
};

const urlBanners = `${process.env.NEXT_PUBLIC_API_BASE_URL}/banners`;

export function useBanners() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [banner, setBanner] = useState<Banner>(bannerDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();

  useEffect(() => {
    if (user && user.baseDatos) listarBanners();
    // eslint-disable-next-line
  }, [user]);

  const listarBanners = async () => {
    if (!user?.baseDatos) return;
    const response = await fetch(`${urlBanners}/?schema=${user.baseDatos}`);
    const data = await response.json();
    if (response.ok) setBanners(data.content);
    else notifier.show(data.error || "Error al listar banners", "error");
  };

  const eliminarBanner = async (idBanner: number) => {
    if (!user?.baseDatos) return;
    const response = await fetch(`${urlBanners}/${idBanner}?schema=${user.baseDatos}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: user?.token ? `Bearer ${user.token}` : "" },
    });
    const data = await response.json();
    if (response.ok) {
      listarBanners();
      notifier.show(data.content || "Banner eliminado", "success");
    } else notifier.show(data.error || "Error al eliminar banner", "error");
    closeModalEliminar();
  };

  const guardarBanner = async () => {
    if (!user?.baseDatos) return false;
    try {
      const response = await fetch(`${urlBanners}/?schema=${user.baseDatos}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: user?.token ? `Bearer ${user.token}` : "" },
        body: JSON.stringify({
          nombre: banner.nombre || "Banner Promocional",
          url: banner.url,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        notifier.show(data.content || "Banner guardado", "success");
        setBanner(bannerDefault);
        await listarBanners();
        closeModal();
        return true;
      } else {
        notifier.show(data.error || "Error al guardar banner", "error");
        return false;
      }

    } catch (e: unknown) {
      if (e instanceof Error) {
        console.error("Error al guardar banner", e.message);
      } else {
        console.error("Error al guardar banner", e);
      }
      return null;
    }
  };

  const editarValorBanner = (key: keyof Banner, value: string) => {
    setBanner((prev) => ({ ...prev, [key]: value }));
  };

  return {
    banner,
    listarBanners,
    banners,
    editarValorBanner,
    guardarBanner,
    isOpenModal,
    closeModal,
    eliminarBanner,
    isOpenModalEliminar,
    closeModalEliminar,
    openModal,
    openModalEliminar
  };
}
