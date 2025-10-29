import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "../hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

type Marca = {
  id: number;
  nombre: string;
  descripcion: string;
};

const marcaDefault: Marca = {
  id: 0,
  nombre: "",
  descripcion: "",
};

const urlMarca = process.env.NEXT_PUBLIC_API_BASE_URL + "/marcas";

export function useMarcas() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [marca, setMarca] = useState<Marca>(marcaDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();
  const [search, setSearch] = useState("");

  const marcasFiltradas = marcas.filter((marc) =>
    marc.nombre.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    listarMarcas();
    // eslint-disable-next-line
  }, [user]);

  const listarMarcas = async () => {
    const response = await fetch(
      `${urlMarca}/?schema=${user?.baseDatos}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.json();
    console.log("LISTAR MARCAS -> ", data.content)
    console.log("LISTAR MARCAS user -> ",user)
    if (response.ok) {
      setMarcas(data.content);
    } else {
      notifier.show(data.error || "Error al listar marcas", "error");
    }
    console.log("Marcas obtenidas:", data.content);
  };

  const obtenerMarca = async (idMarca?: number) => {
    if (idMarca) {
      const response = await fetch(
        `${urlMarca}/${idMarca}?schema=${user?.baseDatos}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: user?.token ? `Bearer ${user.token}` : "",
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setMarca(data.content);
      } else {
        notifier.show(data.error || "Error al obtener marca", "error");
      }
    } else {
      setMarca(marcaDefault);
    }
    openModal();
  };

  const marcaEliminar = async (idMarca?: number) => {
    if (idMarca) {
      const response = await fetch(
        `${urlMarca}/${idMarca}?schema=${user?.baseDatos}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: user?.token ? `Bearer ${user.token}` : "",
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setMarca(data.content);
      } else {
        notifier.show(data.error || "Error al obtener marca para eliminar", "error");
      }
    } else {
      setMarca(marcaDefault);
    }
    openModalEliminar();
  };

  const eliminarMarca = async (idMarca: number) => {
    const response = await fetch(
      `${urlMarca}/${idMarca}?schema=${user?.baseDatos}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Marca eliminada", "success");
      listarMarcas();
    } else {
      notifier.show(data.error || "Error al eliminar marca", "error");
    }
    closeModalEliminar();
  };

  const guardarEditarMarca = async () => {
    const esGuardar = marca.id <= 0;
    const response = await fetch(
      `${urlMarca}/${esGuardar ? "" : marca.id}?schema=${user?.baseDatos}`,
      {
        method: esGuardar ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({
          nombre: marca.nombre,
          descripcion: marca.descripcion,
        }),
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Marca guardada", "success");
      setMarca(marcaDefault);
      await listarMarcas();
      closeModal();
    } else {
      notifier.show(data.error || "Error al guardar marca", "error");
    }
  };

  const editarValorMarca = (key: keyof Marca, value: string) => {
    setMarca((marca) => ({
      ...marca,
      [key]: value,
    }));
  };

  return {
    marca,
    marcas,
    listarMarcas,
    editarValorMarca,
    obtenerMarca,
    isOpenModal,
    closeModal,
    eliminarMarca,
    isOpenModalEliminar,
    closeModalEliminar,
    marcaEliminar,
    guardarEditarMarca,
    setSearch,
    search,
    marcasFiltradas,
  };
}
