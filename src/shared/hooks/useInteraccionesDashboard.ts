import { useState, useEffect } from "react";
import { useNotifier } from "@/shared/components/Notifier";
import { useAuthCtx } from "@/shared/components/AuthProvider";

export type InteraccionesDashboard = {
  total_interacciones: number;
  totales_dispositivos: { dispositivo: string; cantidad: number }[];
  totales_productos: { product_name: string; cantidad: number }[];
  historico: { fecha_hora: string; cantidad: number }[];
  rutas: { path: string; cantidad: number }[];
  ips?: string[];
  productos?: string[];
  fechas?: string[];
};

export type Filtros = {
  ips: string[];
  productos: string[];
  fechas: string[];
};

type Params = {
  ip?: string[];          // array!
  producto?: string[];    // array!
  fechaInicio?: string;
  fechaFin?: string;
};

export function useInteraccionesDashboard(params: Params = {}) {
  const { user } = useAuthCtx();
  const notifier = useNotifier();

  const [data, setData] = useState<InteraccionesDashboard | null>(null);
  const [filtersData, setFiltersData] = useState<Filtros>({ ips: [], productos: [], fechas: [] });
  const [loading, setLoading] = useState(false);
  const [loadingFilters, setLoadingFilters] = useState(false);

  // Traer dashboard filtrado
  const listarInteracciones = async () => {
    if (!user?.baseDatos) return;
    setLoading(true);
    try {
      const urlParams = new URLSearchParams({ cliente: user.baseDatos });
      if (params.ip && params.ip.length > 0) {
        params.ip.forEach(ipValue => urlParams.append("ip", ipValue));
      }
      if (params.producto && params.producto.length > 0) {
        params.producto.forEach(pValue => urlParams.append("producto", pValue));
      }
      if (params.fechaInicio) urlParams.append("fecha_inicio", params.fechaInicio);
      if (params.fechaFin) urlParams.append("fecha_fin", params.fechaFin);

      const url = `https://interaccionesapi.prometheusperu.com/listados/interacciones?${urlParams.toString()}`;
      const response = await fetch(url, { method: "GET", headers: { "Content-Type": "application/json" } });
      const json = await response.json();
      if (response.ok && json.success) {
        setData(json.content);
      } else {
        notifier.show(json.content || "Error al listar interacciones", "error");
      }
    } catch (err) {
      console.log(err);
      notifier.show("Error de red al listar interacciones", "error");
    } finally {
      setLoading(false);
    }
  };

  // Traer las opciones para los filtros
  const listarFiltros = async () => {
    if (!user?.baseDatos) return;
    setLoadingFilters(true);
    try {
      const url = `https://interaccionesapi.prometheusperu.com/listados/interacciones/filtros?cliente=${user.baseDatos}`;
      const response = await fetch(url, { method: "GET", headers: { "Content-Type": "application/json" } });
      const json = await response.json();
      if (response.ok && json.success) {
        setFiltersData({
          ips: json.content.ips ?? [],
          productos: json.content.productos ?? [],
          fechas: json.content.fechas ?? [],
        });
      } else {
        notifier.show(json.content || "Error al listar filtros", "error");
      }
    } catch (err) {
      console.log(err);
      notifier.show("Error de red al listar filtros", "error");
    } finally {
      setLoadingFilters(false);
    }
  };

  // Actualiza dashboard al cambiar los filtros
  useEffect(() => {
    if (user?.baseDatos) listarInteracciones();
    // eslint-disable-next-line
  }, [user?.baseDatos, params.ip, params.producto, params.fechaInicio, params.fechaFin]);

  // Carga los filtros al montar el componente o cuando cambie la base de datos
  useEffect(() => {
    if (user?.baseDatos) listarFiltros();
    // eslint-disable-next-line
  }, [user?.baseDatos]);

  return {
    data,             // Datos para ECharts/dashboard
    filtersData,      // Opciones de filtros (para selects)
    loading,          // Estado de carga dashboard
    loadingFilters,   // Estado de carga filtros
    recargar: listarInteracciones,
    recargarFiltros: listarFiltros,
  };
}
