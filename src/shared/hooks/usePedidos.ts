import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useModal } from "@/shared/hooks/useModal";
import { useAuthCtx } from "@/shared/components/AuthProvider";

type PedidoDetalle = {
  nombre_producto: string;
  cantidad: number;
  precio_unitario: number;
};

type Pedido = {
  id: number;
  documento_cliente: string;
  numero_documento_cliente: string;
  nombre_completo_cliente: string;
  correo_cliente: string;
  celular_cliente: string;
  solicita_comprobante: boolean;
  ruc: string;
  razon_social: string;
  domicilio_fiscal: string;
  destino_envio: string;
  distrito_envio: string;
  direccion_envio: string;
  referencia_envio: string;
  metodo_pago: string;
  numero_comprobante: string;
  url_comprobante: string;
  detalles: PedidoDetalle[];
};

const pedidoDefault: Pedido = {
  id: 0,
  documento_cliente: "",
  numero_documento_cliente: "",
  nombre_completo_cliente: "",
  correo_cliente: "",
  celular_cliente: "",
  solicita_comprobante: false,
  ruc: "",
  razon_social: "",
  domicilio_fiscal: "",
  destino_envio: "",
  distrito_envio: "",
  direccion_envio: "",
  referencia_envio: "",
  metodo_pago: "",
  numero_comprobante: "",
  url_comprobante: "",
  detalles: [
    { nombre_producto: "", cantidad: 0, precio_unitario: 0 }
  ],
};

const urlPedidos = process.env.NEXT_PUBLIC_API_BASE_URL + "/pedidos";

export function usePedidos() {
  const { user } = useAuthCtx();
  const notifier = useNotifier();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [pedido, setPedido] = useState<Pedido>(pedidoDefault);
  const [isOpenModal, openModal, closeModal] = useModal();
  const [isOpenModalEliminar, openModalEliminar, closeModalEliminar] = useModal();

  useEffect(() => {
    if (user) listarPedidos();
  }, [user]);

  const listarPedidos = async () => {
    const response = await fetch(
      `${urlPedidos}/?schema=${user?.baseDatos}`,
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
      setPedidos(data.content);
    } else {
      notifier.show(data.error || "Error al listar pedidos", "error");
    }
  };

  const obtenerPedido = async (idPedido?: number) => {
    if (idPedido) {
      const response = await fetch(
        `${urlPedidos}/${idPedido}?schema=${user?.baseDatos}`,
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
        setPedido(data.content);
      } else {
        notifier.show(data.error || "Error al obtener pedido", "error");
      }
    } else {
      setPedido(pedidoDefault);
    }
    openModal();
  };

  const pedidoEliminar = async (idPedido?: number) => {
    if (idPedido) {
      const response = await fetch(
        `${urlPedidos}/${idPedido}?schema=${user?.baseDatos}`,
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
        setPedido(data.content);
      } else {
        notifier.show(data.error || "Error al preparar eliminación de pedido", "error");
      }
    } else {
      setPedido(pedidoDefault);
    }
    openModalEliminar();
  };

  const eliminarPedido = async (idPedido: number) => {
    const response = await fetch(
      `${urlPedidos}/${idPedido}?schema=${user?.baseDatos}`,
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
      notifier.show(data.content || "Pedido eliminado", "success");
      listarPedidos();
    } else {
      notifier.show(data.error || "Error al eliminar pedido", "error");
    }
    closeModalEliminar();
  };

  const guardarEditarPedido = async () => {
    const esGuardar = pedido.id <= 0;
    const response = await fetch(
      `${urlPedidos}${esGuardar ? `` : `/${pedido.id}`}?schema=${user?.baseDatos}`,
      {
        method: esGuardar ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({
          documento_cliente: pedido.documento_cliente,
          numero_documento_cliente: pedido.numero_documento_cliente,
          nombre_completo_cliente: pedido.nombre_completo_cliente,
          correo_cliente: pedido.correo_cliente,
          celular_cliente: pedido.celular_cliente,
          solicita_comprobante: pedido.solicita_comprobante,
          ruc: pedido.ruc,
          razon_social: pedido.razon_social,
          domicilio_fiscal: pedido.domicilio_fiscal,
          destino_envio: pedido.destino_envio,
          distrito_envio: pedido.distrito_envio,
          direccion_envio: pedido.direccion_envio,
          referencia_envio: pedido.referencia_envio,
          metodo_pago: pedido.metodo_pago,
          numero_comprobante: pedido.numero_comprobante,
          url_comprobante: pedido.url_comprobante,
          detalles: pedido.detalles,
        }),
      }
    );
    const data = await response.json();
    if (response.ok) {
      notifier.show(data.content || "Pedido guardado", "success");
      setPedido(pedidoDefault);
      await listarPedidos();
      closeModal();
    } else {
      notifier.show(data.error || "Error al guardar pedido", "error");
    }
  };

  const editarValorPedido = (key: keyof Pedido, value: Pedido[keyof Pedido]) => {
    setPedido((prev) => ({ ...prev, [key]: value }));
  };

  return {
    pedido,
    pedidos,
    listarPedidos,
    editarValorPedido,
    obtenerPedido,
    isOpenModal,
    closeModal,
    eliminarPedido,
    isOpenModalEliminar,
    closeModalEliminar,
    pedidoEliminar,
    guardarEditarPedido,
  };
}
