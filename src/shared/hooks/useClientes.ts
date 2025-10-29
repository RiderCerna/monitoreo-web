import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

export type Cliente = {
  id: number;
  tipo_documento: number;
  numero_documento: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  celular: string;
  direccion: string;
  correo: string;
  estado: string;
  foto: string;
  departamento: string;
  provincia: string;
  distrito: string;
  referencia_direccion: string;
  fecha_nacimiento: string;
  genero: string;
  ocupacion: string;
  estado_civil: string;
  nacionalidad: string;
  observaciones: string;
  nombres_contacto: string;
};

const clienteDefault: Cliente = {
  id: 0,
  tipo_documento: 1,
  numero_documento: "",
  nombres: "",
  apellido_paterno: "",
  apellido_materno: "",
  celular: "",
  direccion: "",
  correo: "",
  estado: "Activo",
  foto: "",
  departamento: "",
  provincia: "",
  distrito: "",
  referencia_direccion: "",
  fecha_nacimiento: new Date().toISOString().split("T")[0],
  genero: "",
  ocupacion: "",
  estado_civil: "",
  nacionalidad: "",
  observaciones: "",
  nombres_contacto: "",
};

const urlClientes = process.env.NEXT_PUBLIC_API_BASE_URL + "/clientes";

export function useClientes() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cliente, setCliente] = useState<Cliente>(clienteDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();
  const [isOpenModalListado, openModalListado, closeModalListado] = useModal();
  const [isOpenModalListadoProductos, openModalListadoProductos, closeModalListadoProductos] = useModal();
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>("");

  useEffect(() => {
    if (user) listarClientes();
  }, [user]);

  const listarClientes = async () => {
    const res = await fetch(
      `${urlClientes}/?schema=${user?.baseDatos}`,
      { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
    );
    const data = await res.json();
    if (res.ok) setClientes(data.content);
    else notifier.show(data.error || "Error al listar clientes", "error");
  };

  const obtenerCliente = async (id?: number) => {
    if (id) {
      const res = await fetch(
        `${urlClientes}/${id}?schema=${user?.baseDatos}`,
        { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
      );
      const data = await res.json();
      if (res.ok) setCliente(data.content);
      else notifier.show(data.error || "Error al obtener cliente", "error");
    } else {
      setCliente(clienteDefault);
    }
    openModal();
  };

  const prepararEliminar = async (id?: number) => {
    if (id) {
      const res = await fetch(
        `${urlClientes}/${id}?schema=${user?.baseDatos}`,
        { headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
      );
      const data = await res.json();
      if (res.ok) setCliente(data.content);
      else notifier.show(data.error || "Error al preparar eliminación", "error");
    } else {
      setCliente(clienteDefault);
    }
    openModalEliminar();
  };

  const eliminarCliente = async (id: number) => {
    const res = await fetch(
      `${urlClientes}/${id}?schema=${user?.baseDatos}`,
      { method: "DELETE", headers: { Authorization: user?.token ? `Bearer ${user.token}` : "" } }
    );
    const data = await res.json();
    if (res.ok) {
      notifier.show(data.content || "Cliente eliminado", "success");
      listarClientes();
    } else {
      notifier.show(data.error || "Error al eliminar cliente", "error");
    }
    closeModalEliminar();
  };

  const guardarEditarCliente = async () => {
    const isNew = cliente.id === 0;
    const endpoint = isNew
      ? `${urlClientes}/?schema=${user?.baseDatos}`
      : `${urlClientes}/${cliente.id}?schema=${user?.baseDatos}`;

    const res = await fetch(endpoint, {
      method: isNew ? "POST" : "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: user?.token ? `Bearer ${user.token}` : "",
      },
      body: JSON.stringify(cliente),
    });
    const data = await res.json();
    if (res.ok) {
      notifier.show(isNew ? "Cliente creado" : "Cliente actualizado", "success");
      setCliente(clienteDefault);
      await listarClientes();
      closeModal();
    } else {
      notifier.show(data.error || "Error al guardar cliente", "error");
    }
  };

  const editarValor = (key: keyof Cliente, value: Cliente[keyof Cliente]) => {
    console.log("key-> ",key)
    console.log("value-> ",value)
    setCliente(prev => ({ ...prev, [key]: value }));
  };

  // Opcionales: obtener datos por DNI o RUC usando fetch y notificador
  const obtenerDatosPersonales = async () => {
    if (!cliente.numero_documento) return;
    const res = await fetch(
      `https://medimanager-webapi.prometheusperu.com/obtenerdatosporDNI/${cliente.numero_documento}`
    );
    const data = await res.json();
    if (res.ok) {
      setCliente(prev => ({
        ...prev,
        nombres: data.nombres || prev.nombres,
        apellido_paterno: data.apellidoPaterno || prev.apellido_paterno,
        apellido_materno: data.apellidoMaterno || prev.apellido_materno,
        direccion: data.direccion || prev.direccion,
        nombres_contacto: `${data.nombres} ${data.apellidoPaterno} ${data.apellidoMaterno}`,
      }));
      notifier.show("Datos personales cargados", "info");
    } else {
      notifier.show(data.error || "Error al obtener datos personales", "error");
    }
  };

  const obtenerDatosRuc = async () => {
    if (!cliente.numero_documento) return;
    const res = await fetch(
      `${urlClientes}/ruc/${cliente.numero_documento}`
    );
    const data = await res.json();
    if (res.ok) {
      setCliente(prev => ({
        ...prev,
        nombres: data.razonSocial || prev.nombres,
        direccion: data.direccion || prev.direccion,
      }));
      notifier.show("Datos de RUC cargados", "info");
    } else {
      notifier.show(data.message || "Error al obtener datos de RUC", "error");
    }
  };

  return {
    cliente,
    clientes,
    listarClientes,
    obtenerCliente,
    prepararEliminar,
    eliminarCliente,
    guardarEditarCliente,
    editarValor,
    isOpenModal,
    closeModal,
    isOpenModalEliminar,
    closeModalEliminar,
    isOpenModalListado,
    openModalListado,
    closeModalListado,
    isOpenModalListadoProductos,
    openModalListadoProductos,
    closeModalListadoProductos,
    fotoFile,
    setFotoFile,
    fotoPreview,
    setFotoPreview,
    obtenerDatosPersonales,
    obtenerDatosRuc,
  };
}
