import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

type Categoria = {
  id: number;
  nombre: string;
  descripcion: string;
  padre_id?: number | null;
  nivel?: number;
};

const categoriaDefault: Categoria = {
  id: 0,
  nombre: "",
  descripcion: "",
  padre_id: null,
  nivel:0
};

const urlCategoria = process.env.NEXT_PUBLIC_API_BASE_URL + "/categorias";

export function useCategorias() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoria, setCategoria] = useState<Categoria>(categoriaDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();
  const [search, setSearch] = useState("");

  useEffect(() => {
    listarCategorias();
    // eslint-disable-next-line
  }, [user]);

  const listarCategorias = async () => {
    const response = await fetch(
      `${urlCategoria}/?schema=${user?.baseDatos}`,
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
      setCategorias(data.content);
    } else {
      notifier.show(data.error || "Error al listar categorías", "error");
    }
  };

  const obtenerCategoria = async (idCategoria?: number) => {
    if (idCategoria) {
      const response = await fetch(
        `${urlCategoria}/${idCategoria}?schema=${user?.baseDatos}`,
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
        setCategoria(data.content);
      } else {
        notifier.show(data.error || "Error al obtener categoría", "error");
      }
    } else {
      setCategoria(categoriaDefault);
    }
    openModal();
  };

  const categoriaEliminar = async (idCategoria?: number) => {
    if (idCategoria) {
      const response = await fetch(
        `${urlCategoria}/${idCategoria}?schema=${user?.baseDatos}`,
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
        setCategoria(data.content);
      } else {
        notifier.show(data.error || "Error al obtener categoría para eliminar", "error");
      }
    } else {
      setCategoria(categoriaDefault);
    }
    openModalEliminar();
  };

  const eliminarCategoria = async (idCategoria: number) => {
    const response = await fetch(
      `${urlCategoria}/${idCategoria}?schema=${user?.baseDatos}`,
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
      notifier.show(data.content || "Categoría eliminada", "success");
      listarCategorias();
    } else {
      notifier.show(data.error || "Error al eliminar categoría", "error");
    }
    closeModalEliminar();
  };

  const guardarEditarCategoria = async () => {
    const esGuardar = categoria.id <= 0;
    const response = await fetch(
      `${urlCategoria}/${esGuardar ? "" : categoria.id}?schema=${user?.baseDatos}`,
      {
        method: esGuardar ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({
          nombre: categoria.nombre,
          descripcion: categoria.descripcion,
          padre_id: categoria.padre_id || null,
        }),
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Categoría guardada", "success");
      setCategoria(categoriaDefault);
      await listarCategorias();
      closeModal();
    } else {
      notifier.show(data.error || "Error al guardar categoría", "error");
    }
  };

  const editarValorCategoria = (key: keyof Categoria, value: string | number | null) => {
    setCategoria((categoria) => ({
      ...categoria,
      [key]: value,
    }));
  };

  // Opciones para el select de categoría padre (evitar seleccionarse a sí misma)
  const opcionesCategoria = categorias
    .filter((cat) => cat.id !== categoria.id)
    .map((cat) => ({
      id: cat.id,
      label: cat.nombre,
    }));

  // Filtrado por búsqueda
  const categoriasFiltradas = categorias.filter((cat) =>
    cat.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return {
    categoria,
    categoriasFiltradas,
    editarValorCategoria,
    obtenerCategoria,
    isOpenModal,
    closeModal,
    eliminarCategoria,
    isOpenModalEliminar,
    closeModalEliminar,
    categoriaEliminar,
    guardarEditarCategoria,
    setSearch,
    search,
    opcionesCategoria,
    categorias,
  };
}
