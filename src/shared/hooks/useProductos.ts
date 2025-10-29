// src/shared/hooks/useProductos.ts
"use client";
import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";
import { useAuthFetch } from "@/shared/services/api"; // <-- usar tu helper

// ========== TYPINGS ==========
export type Producto = {
  id: number;
  nombre: string;
  descripcion: string;
  sku: string;
  slug: string;
  categoria_id: number;
  marca_id: number;
  unidad_medida_id: number;
  stock: number;
  imagen_principal: string;
  destacado: boolean;
  estado: string;
  precio_compra: number;
  precio_venta: number;
  precio_promocion: number;
  stock_minimo: number;
  stock_maximo: number;
  palabras_clave: string;
  visible: string;
  mostrar_stock: string;
  peso: number;
  altura: number;
  anchura: number;
  codigo_barras:string;
  categoria_nombre:string;
};

const productoDefault: Producto = {
  id: 0,
  nombre: "",
  descripcion: "",
  sku: "",
  slug: "",
  categoria_id: 0,
  marca_id: 0,
  unidad_medida_id: 1,
  stock: 0,
  imagen_principal: "",
  destacado: false,
  estado: "activo",
  precio_compra: 0,
  precio_venta: 0,
  precio_promocion: 0,
  stock_minimo: 0,
  stock_maximo: 0,
  palabras_clave: "",
  visible: "",
  mostrar_stock: "",
  peso: 0,
  altura: 0,
  anchura:0,
  codigo_barras:"",
  categoria_nombre:""
};

const urlProductos = `${process.env.NEXT_PUBLIC_API_BASE_URL}/productos`;

// ========== HOOK ==========
export function useProductos() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const authFetch = useAuthFetch();         // <--- nuevo
  const [productos, setProductos] = useState<Producto[]>([]);
  const [producto, setProducto] = useState<Producto>(productoDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();
  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [urlsFotos, setUrlsFotos] = useState<string>("");

  // ===== LISTAR =====
  useEffect(() => {
    if (user && user.baseDatos) listarProductos();
    // eslint-disable-next-line
  }, [user]);

  const listarProductos = async () => {
    if (!user?.baseDatos) return;
    try {
      const lista = await authFetch<Producto[]>({
        url: `${urlProductos}/?schema=${user.baseDatos}`,
        typeResponse: "json",
        validateSuccess: true, // <--- valida {success:true}
      });
      setProductos(lista ?? []);
    } catch (e) {
      notifier.show(e instanceof Error ? e.message : "Error al listar productos", "error");
    }
  };

  // ===== OBTENER (EDITAR) PRODUCTO =====
  const obtenerProducto = async (idProducto?: number) => {
    if (!user?.baseDatos) return;
    try {
      if (idProducto) {
        const prod = await authFetch<Producto>({
          url: `${urlProductos}/${idProducto}?schema=${user.baseDatos}`,
          typeResponse: "json",
          validateSuccess: true,
        });
        setProducto(prod ?? productoDefault);
      } else {
        setProducto(productoDefault);
      }
      openModal();
    } catch (e) {
      notifier.show(e instanceof Error ? e.message : "Error al obtener producto", "error");
    }
  };

  // ===== OBTENER PARA ELIMINAR PRODUCTO =====
  const productoEliminar = async (idProducto?: number) => {
    if (!user?.baseDatos) return;
    try {
      if (idProducto) {
        const prod = await authFetch<Producto>({
          url: `${urlProductos}/${idProducto}?schema=${user.baseDatos}`,
          typeResponse: "json",
          validateSuccess: true,
        });
        setProducto(prod ?? productoDefault);
      } else {
        setProducto(productoDefault);
      }
      openModalEliminar();
    } catch (e) {
      notifier.show(e instanceof Error ? e.message : "Error al obtener producto", "error");
    }
  };

  // ===== ELIMINAR PRODUCTO =====
  const eliminarProducto = async (idProducto: number) => {
    if (!user?.baseDatos) return;
    try {
      const mensaje = await authFetch<string>({
        url: `${urlProductos}/${idProducto}?schema=${user.baseDatos}`,
        method: "DELETE",
        typeResponse: "json",
        validateSuccess: true,
      });
      notifier.show(mensaje || "Producto eliminado", "success");
      listarProductos();
    } catch (e) {
      notifier.show(e instanceof Error ? e.message : "Error al eliminar producto", "error");
    } finally {
      closeModalEliminar();
    }
  };

  // ===== PROCESAR IMAGEN ===== (igual que tenías)
  const procesarImagen = async (
    file: File,
    maxWidth = 1024,
    maxHeight = 1024,
    quality = 0.8
  ): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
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
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const nuevoArchivo = new File([blob], file.name, { type: blob.type });
                  resolve(nuevoArchivo);
                } else {
                  reject(new Error("Error al procesar la imagen."));
                }
              },
              "image/jpeg",
              quality
            );
          } else {
            reject(new Error("No se pudo obtener el contexto del canvas."));
          }
        };
        img.onerror = () => reject(new Error("Error al cargar la imagen."));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Error al leer el archivo."));
      reader.readAsDataURL(file);
    });
  };

  // ===== ENVIAR A MINIO ===== (lo dejamos igual: ese servicio no usa {success})
  const enviarMinio = async (file: File): Promise<string | null> => {
    const imagenProcesada = await procesarImagen(file);
    const formData = new FormData();
    formData.append("archivo", imagenProcesada);
    const timestamp = Date.now();
    const nombreProducto = `${producto.nombre.replace(/\s+/g, "_")}_${timestamp}`;
    const queryParameters = {
      bucket: "prometheus",
      carpeta: `${user?.baseDatos}/productos`,
      nombre: nombreProducto,
    };
    const urlParams = new URLSearchParams(queryParameters).toString();
    const urlEnvioMinio = `https://miniowebapi.prometheusperu.com/subirFoto/?${urlParams}`;

    try {
      const res = await fetch(urlEnvioMinio, { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Error en la subida. Código: ${res.status}`);
      const response = await res.json();
      if (response.isValid) {
        notifier.show("Imagen guardada correctamente", "success");
        return `https://miniowebapi.prometheusperu.com/verImagen/${queryParameters.bucket}/${queryParameters.carpeta}/${nombreProducto}`;
      } else {
        notifier.show(response.content, "error");
        return null;
      }
    } catch (e: unknown) {
      if (e instanceof Error) notifier.show(`Error al guardar la imagen: ${e.message}`, "error");
      else notifier.show(`Error al subir la imagen`, "error");
      return null;
    }
  };

  // ===== GUARDAR PRODUCTO CON FOTO ===== (sin cambios de lógica)
  const guardarProductoConFoto = async (archivos: File[]) => {
    if (!archivos || archivos.length === 0) {
      await guardarEditarProducto();
      return;
    }
    const urlResponse = archivos.map(async (file) => await enviarMinio(file));
    const urlArchivoJson = await Promise.all(urlResponse);
    const fotosActuales = producto.imagen_principal ? producto.imagen_principal.split("|") : [];
    urlArchivoJson.forEach((url, index) => { if (url) fotosActuales[index] = url; });
    const nuevasFotos = fotosActuales.join("|");
    setUrlsFotos(urlArchivoJson.join("|"));
    producto.imagen_principal = nuevasFotos;
    await guardarEditarProducto();
    return urlArchivoJson.join("|");
  };

  // ===== GUARDAR/EDITAR PRODUCTO =====
  const guardarEditarProducto = async () => {
    if (!user?.baseDatos) return;
    if (!producto.nombre) { notifier.show("Debe ingresar un nombre de producto", "error"); return; }
    if (!producto.categoria_id) { notifier.show("Debe seleccionar una categoría", "error"); return; }
    if (!producto.marca_id) { notifier.show("Debe seleccionar una marca", "error"); return; }
    if (!producto.sku) { notifier.show("Debe ingresar un sku", "error"); return; }

    const limpiarSlug = (texto: string) =>
      texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
           .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

    const esGuardar = producto.id <= 0;

    try {
      const mensaje = await authFetch<string>({
        url: `${urlProductos}/${esGuardar ? "" : producto.id}?schema=${user.baseDatos}`,
        method: esGuardar ? "POST" : "PUT",
        typeResponse: "json",
        validateSuccess: true,
        // como enviabas JSON antes, mantén body como string:
        body: JSON.stringify({
          ...producto,
          slug: producto.slug || limpiarSlug(producto.nombre),
          UsuarioRegistro: user?.nombre_usuario || "",
        }),
        headers: { "Content-Type": "application/json" },
      });

      setProducto(productoDefault);
      await listarProductos();
      closeModal();
      notifier.show(mensaje || "Producto guardado", "success");
    } catch (e) {
      notifier.show(e instanceof Error ? e.message : "Error al guardar producto", "error");
    }
  };

  const editarValorProducto = (key: keyof Producto, value: string | number | null) => {
    setProducto((prod) => ({ ...prod, [key]: value }));
  };

  return {
    producto,
    listarProductos,
    guardarEditarProducto,
    guardarProductoConFoto,
    productos,
    editarValorProducto,
    obtenerProducto,
    isOpenModal,
    closeModal,
    fotoFiles,
    setFotoFiles,
    eliminarProducto,
    isOpenModalEliminar,
    closeModalEliminar,
    productoEliminar,
    urlsFotos,
    setUrlsFotos,
  };
}
