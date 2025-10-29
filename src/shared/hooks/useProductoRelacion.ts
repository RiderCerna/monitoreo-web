import { useState } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

type ProductoVariacion = {
  id: number;
  producto_id: number;
  variacion_id: number;
  valor: string;
  variacion_nombre?: string;
};

type ProductoRangoPrecio = {
  id: number;
  producto_id: number;
  cantidad_min: number;
  cantidad_max: number;
  precio_unitario: number;
};

type ProductoImagen = {
  id: number;
  producto_id: number;
  url_imagen: string;
};

const productoVariacionDefault: ProductoVariacion = {
  id: 0,
  producto_id: 0,
  variacion_id: 0,
  valor: "",
};

const productoRangoPrecioDefault: ProductoRangoPrecio = {
  id: 0,
  producto_id: 0,
  cantidad_min: 0,
  cantidad_max: 0,
  precio_unitario: 0,
};

const productoImagenDefault: ProductoImagen = {
  id: 0,
  producto_id: 0,
  url_imagen: "",
};

const urlProductos = process.env.NEXT_PUBLIC_API_BASE_URL + "/productos";

// --- Procesamiento de imagen local antes de enviar a Minio ---
async function procesarImagen(file: File, maxWidth = 1024, maxHeight = 1024, quality = 0.8): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((maxHeight / width) * height);
            width = maxWidth;
          } else {
            width = Math.round((maxWidth / height) * width);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const nuevoArchivo = new File([blob], file.name, { type: blob.type });
              resolve(nuevoArchivo);
            } else {
              reject(new Error('Error al procesar la imagen.'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Error al cargar la imagen.'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

// --- Enviar imagen a Minio y devolver la URL accesible ---
async function enviarMinio(file: File, idProducto: number, baseDatos: string): Promise<string | null> {
  const imagenProcesada = await procesarImagen(file);
  const formData = new FormData();
  formData.append("archivo", imagenProcesada);
  const timestamp = Date.now();
  const nombreArchivo = `${idProducto}_${timestamp}`;

  const queryParameters = {
    bucket: "prometheus",
    carpeta: `${baseDatos}/productos`,
    nombre: nombreArchivo,
  };

  const urlParams = new URLSearchParams(queryParameters).toString();
  const urlEnvioMinio = `https://miniowebapi.prometheusperu.com/subirFoto/?${urlParams}`;

  try {
    const res = await fetch(urlEnvioMinio, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error(`Error en la subida de archivo. Código de estado: ${res.status}`);

    const response = await res.json();
    if (response.isValid) {
      return `https://miniowebapi.prometheusperu.com/verImagen/${queryParameters.bucket}/${queryParameters.carpeta}/${nombreArchivo}`;
    } else {
      throw new Error(response.content);
    }
  } catch (e: unknown) {
    if (e instanceof Error) {
      console.error("Error al subir la imagen:", e.message);
    } else {
      console.error("Error al subir la imagen:");
    }
    return null;
  }
}

export function useProductoRelacion() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();

  // -------- VARIACIONES
  const [productoVariacion, setProductoVariacion] = useState<ProductoVariacion>(productoVariacionDefault);
  const [productosVariacion, setProductosVariacion] = useState<ProductoVariacion[]>([]);

  // -------- RANGO PRECIOS
  const [productoRangoPrecios, setProductoRangoPrecios] = useState<ProductoRangoPrecio>(productoRangoPrecioDefault);
  const [productosRangoPrecios, setProductosRangoPrecios] = useState<ProductoRangoPrecio[]>([]);

  // -------- IMAGENES
  const [productoImagen, setProductoImagen] = useState<ProductoImagen>(productoImagenDefault);
  const [productosImagenes, setProductosImagenes] = useState<ProductoImagen[]>([]);

  // -------- MODALS
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();

  // ========== VARIACIONES CRUD ==========
  const listarProductoVariacion = async (productoId: number) => {
    const response = await fetch(
      `${urlProductos}/${productoId}/producto_variacion/?schema=${user?.baseDatos}`,
      { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
    );
    const data = await response.json();
    if (response.ok) setProductosVariacion(data.content);
    else notifier.show(data.error || "Error al listar variaciones", "error");
  };

  const guardarProductoVariacion = async (productoId: number) => {
    const response = await fetch(
      `${urlProductos}/producto_variacion/?schema=${user?.baseDatos}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({
          producto_id: productoId,
          variacion_id: productoVariacion.variacion_id,
          valor: productoVariacion.valor,
        }),
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Variación guardada", "success");
      listarProductoVariacion(productoId);
      editarValorProductoVariacion("valor", "");
    } else {
      notifier.show(data.error || "Error al guardar variación", "error");
    }
  };

  const eliminarProductoVariacion = async (id: number, productoId: number) => {
    const response = await fetch(
      `${urlProductos}/producto_variacion/${id}/?schema=${user?.baseDatos}`,
      {
        method: "DELETE",
        headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" },
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Variación eliminada", "success");
      listarProductoVariacion(productoId);
    } else {
      notifier.show(data.error || "Error al eliminar variación", "error");
    }
  };

  const editarValorProductoVariacion = (key: keyof ProductoVariacion, value: string | number) => {
    setProductoVariacion((prev) => ({ ...prev, [key]: value }));
  };

  // ========== RANGO PRECIOS CRUD ==========
  const listarProductosRangoPrecios = async (productoId: number) => {
    const response = await fetch(
      `${urlProductos}/${productoId}/precios_producto/?schema=${user?.baseDatos}`,
      { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
    );
    const data = await response.json();
    if (response.ok) setProductosRangoPrecios(data.content);
    else notifier.show(data.error || "Error al listar precios por rango", "error");
  };

  const guardarProductoRangoPrecio = async (productoId: number) => {
    const response = await fetch(
      `${urlProductos}/precios_producto/?schema=${user?.baseDatos}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({
          producto_id: productoId,
          cantidad_min: Number(productoRangoPrecios.cantidad_min),
          cantidad_max: Number(productoRangoPrecios.cantidad_max),
          precio_unitario: Number(productoRangoPrecios.precio_unitario),
        }),
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Precio por rango guardado", "success");
      listarProductosRangoPrecios(productoId);
      setProductoRangoPrecios(productoRangoPrecioDefault);
    } else {
      notifier.show(data.error || "Error al guardar rango de precio", "error");
    }
  };

  const eliminarProductoRangoPrecio = async (id: number, productoId: number) => {
    const response = await fetch(
      `${urlProductos}/precios_producto/${id}/?schema=${user?.baseDatos}`,
      {
        method: "DELETE",
        headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" },
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Precio por rango eliminado", "success");
      listarProductosRangoPrecios(productoId);
    } else {
      notifier.show(data.error || "Error al eliminar rango de precio", "error");
    }
  };

  const editarValorProductoRangoPrecio = (key: keyof ProductoRangoPrecio, value: string | number) => {
    setProductoRangoPrecios((prev) => ({ ...prev, [key]: value }));
  };

  // ========== IMÁGENES CRUD (con MINIO) ==========
  const listarProductosImagenes = async (productoId: number) => {
    const response = await fetch(
      `${urlProductos}/${productoId}/producto_imagenes/?schema=${user?.baseDatos}`,
      { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
    );
    const data = await response.json();
    if (response.ok) setProductosImagenes(data.content);
    else notifier.show(data.error || "Error al listar imágenes", "error");
  };

  // Subida a Minio + registro en backend
  const guardarProductoImagenes = async (file: File, productoId: number) => {
    try {
      if (!user?.baseDatos) throw new Error("No hay base de datos en el usuario");
      const urlMinio = await enviarMinio(file, productoId, user.baseDatos);
      if (!urlMinio) {
        notifier.show("Error al guardar la foto en el Minio", "error");
        return;
      }
      editarValorProductoImagen("url_imagen", urlMinio);

      const response = await fetch(
        `${urlProductos}/producto_imagenes/?schema=${user.baseDatos}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: user?.token ? `Bearer ${user.token}` : "",
          },
          body: JSON.stringify({
            producto_id: productoId,
            url_imagen: urlMinio,
          }),
        }
      );
      const data = await response.json();
      if (response.ok) {
        notifier.show(data.content || "Imagen subida", "success");
        listarProductosImagenes(productoId);
      } else {
        notifier.show(data.error || "Error al registrar imagen en BD", "error");
      }
    } catch (e: unknown) {
      if (e instanceof Error) {
        console.error("Error al subir la imagen:", e.message);
      } else {
        console.error("Error inesperado al subir imagen:", e);
      }
      return null;
    }

  };

  const eliminarProductoImagen = async (id: number, productoId: number) => {
    const response = await fetch(
      `${urlProductos}/producto_imagenes/${id}/?schema=${user?.baseDatos}`,
      {
        method: "DELETE",
        headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" },
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Imagen eliminada", "success");
      listarProductosImagenes(productoId);
    } else {
      notifier.show(data.error || "Error al eliminar imagen", "error");
    }
  };

  const editarValorProductoImagen = (key: keyof ProductoImagen, value: string | number) => {
    setProductoImagen((prev) => ({ ...prev, [key]: value }));
  };

  return {
    // Variaciones
    productoVariacion,
    productosVariacion,
    listarProductoVariacion,
    guardarProductoVariacion,
    eliminarProductoVariacion,
    editarValorProductoVariacion,

    // Precios por rango
    productoRangoPrecios,
    productosRangoPrecios,
    listarProductosRangoPrecios,
    guardarProductoRangoPrecio,
    eliminarProductoRangoPrecio,
    editarValorProductoRangoPrecio,

    // Imágenes
    productoImagen,
    productosImagenes,
    listarProductosImagenes,
    guardarProductoImagenes,
    eliminarProductoImagen,
    editarValorProductoImagen,

    // Modals
    isOpenModal,
    openModal,
    closeModal,
    isOpenModalEliminar,
    openModalEliminar,
    closeModalEliminar,
  };
}
