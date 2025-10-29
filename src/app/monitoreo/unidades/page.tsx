"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Tabs,
  Tab,
  Stack,
  IconButton,
  useMediaQuery,
  FormControlLabel,
  Switch,
  Chip,
  Tooltip,
  Divider,
  InputAdornment,
} from "@mui/material";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import DirectionsCarFilledIcon from "@mui/icons-material/DirectionsCarFilled";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { HeaderActions } from "@/shared/components/HeaderActions";
import { CardsContainer } from "@/shared/components/CardsContainer";
import { ProductCard } from "@/shared/components/ProductCard";
import { CustomModal } from "@/shared/components/CustomModal";

type Unidad = {
  id: number;
  placa: string;
  alias?: string;

  // Clasificación
  tipo_id?: number;
  clase_vehicular?: string;
  uso?: string;
  categoria?: string;

  // Identificación
  marca?: string;
  modelo?: string;
  anio?: number;
  anio_fabricacion?: number;
  anio_modelo?: number;
  color?: string;
  color_secundario?: string;
  vin?: string;
  nro_motor?: string;
  serie?: string;
  serie_chasis?: string;
  serie_carroceria?: string;

  // Capacidades & Dimensiones
  tipo_combustible?: string;
  combustible?: string;
  numero_cilindros?: number;
  cilindrada_cc?: number;
  numero_eje?: number;
  ejes?: number;
  numero_asiento?: number;
  capacidad_pasajero?: number;
  numero_rueda?: number;
  llantas?: number;
  capacidad_ton?: number;
  capacidad_vol_m3?: number;
  peso_bruto_t?: number;
  peso_seco_t?: number;
  carga_util_t?: number;
  largo_mm?: number;
  ancho_mm?: number;
  alto_mm?: number;
  longitud_m?: number;
  ancho_m?: number;
  altura_m?: number;

  // Registro / Documentos
  num_partida?: string;
  nombre_oficina?: string;
  fecha_inscripcion?: string;
  tarjeta_propiedad?: string;
  soat_numero?: string;
  soat_venc?: string;
  rev_tecnica_venc?: string;
  poliza_seguro?: string;
  poliza_venc?: string;
  inspeccion_emisiones_venc?: string;

  // Propiedad & Compra
  propietario?: string;
  ruc_propietario?: string;
  proveedor?: string;
  fecha_compra?: string;
  precio_compra?: number;

  // Mantenimiento
  odometro_inicial_km?: number;
  prox_mant_km?: number;
  periodo_mant_km?: number;
  periodo_mant_dias?: number;

  estado?: "activo" | "inactivo";
  imagen_principal?: string;
  observaciones?: string;
};

type Opcion = { id: number; nombre: string };

const tiposVehiculoMock: Opcion[] = [
  { id: 1, nombre: "Camión" },
  { id: 2, nombre: "Volquete" },
  { id: 3, nombre: "Pickup" },
];

const nuevaUnidad = (): Unidad => ({
  id: 0,
  placa: "",
  estado: "activo",
});

// Helpers
function toNum(v: string): number | undefined {
  if (v === "" || v === undefined || v === null) return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
}
function mmToM(mm?: number): number | undefined {
  return typeof mm === "number" ? Number((mm / 1000).toFixed(3)) : undefined;
}
function mToMm(m?: number): number | undefined {
  return typeof m === "number" ? Math.round(m * 1000) : undefined;
}

export default function UnidadesView() {
  const isMobile = useMediaQuery("(max-width:900px)");

  const [unidades, setUnidades] = useState<Unidad[]>([
    {
      id: 1,
      placa: "BHZ-921",
      alias: "Camion",
      tipo_id: 2,
      clase_vehicular: "N3",
      uso: "Carga",
      categoria: "N3",
      marca: "Isuzu",
      modelo: "FMX",
      anio_modelo: 2021,
      anio_fabricacion: 2021,
      color: "Azul",
      tipo_combustible: "Diésel",
      combustible: "Diésel",
      numero_eje: 3,
      ejes: 3,
      numero_rueda: 10,
      llantas: 10,
      numero_asiento: 2,
      capacidad_pasajero: 1,
      capacidad_ton: 15,
      peso_bruto_t: 24,
      peso_seco_t: 12,
      carga_util_t: 12,
      longitud_m: 8.2,
      ancho_m: 2.5,
      altura_m: 3.2,
      odometro_inicial_km: 120000,
      periodo_mant_km: 10000,
      soat_venc: "2026-06-01",
      rev_tecnica_venc: "2026-03-01",
      estado: "activo",
      observaciones: "Unidad asignada a obra Sur (registro).",
      imagen_principal:"https://s.alicdn.com/@sc04/kf/H110c9035304f4df99bd7a75067121980I/New-Arrival-Brand-ISUZU-Light-Cargo-Truck-120hp-4x2-Column-Plate-Truck-Euro-VI-for-Sale.jpeg"
    },
  ]);

  const [unidad, setUnidad] = useState<Unidad>(nuevaUnidad());
  const [isOpenModal, setOpenModal] = useState(false);

  const [isOpenModalEliminar, setOpenModalEliminar] = useState(false);
  const [unidadEliminar, setUnidadEliminar] = useState<Unidad | null>(null);

  const [imagenPrincipal, setImagenPrincipal] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tabIndex, setTabIndex] = useState(0);

  const vinInvalid =
    !!unidad.vin && unidad.vin.trim().length > 0 && unidad.vin.trim().length !== 17;

  useEffect(() => {
    if (unidad.id === 0) {
      setImagenPrincipal(null);
      setTabIndex(0);
    } else {
      setImagenPrincipal(unidad.imagen_principal || null);
    }
  }, [unidad.id]);

  const filtradas = useMemo(
    () =>
      unidades.filter((u) =>
        `${u.placa ?? ""} ${u.alias ?? ""} ${u.marca ?? ""} ${u.modelo ?? ""} ${u.categoria ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [unidades, search]
  );

  const obtenerUnidad = (id?: number) => {
    if (!id) {
      setUnidad(nuevaUnidad());
      setOpenModal(true);
      return;
    }
    const found = unidades.find((u) => u.id === id);
    if (found) {
      setUnidad({ ...found });
      setOpenModal(true);
    }
  };

  const editarValorUnidad = <K extends keyof Unidad>(campo: K, valor: Unidad[K]) => {
    setUnidad((prev) => ({ ...prev, [campo]: valor }));
  };

  // Sincronías
  const setEjes = (value?: number) => setUnidad((p) => ({ ...p, ejes: value, numero_eje: value }));
  const setRuedas = (value?: number) => setUnidad((p) => ({ ...p, llantas: value, numero_rueda: value }));
  const setLongitudM = (m?: number) => setUnidad((p) => ({ ...p, longitud_m: m, largo_mm: mToMm(m) }));
  const setAnchoM = (m?: number) => setUnidad((p) => ({ ...p, ancho_m: m, ancho_mm: mToMm(m) }));
  const setAlturaM = (m?: number) => setUnidad((p) => ({ ...p, altura_m: m, alto_mm: mToMm(m) }));
  const setLargoMM = (mm?: number) => setUnidad((p) => ({ ...p, largo_mm: mm, longitud_m: mmToM(mm) }));
  const setAnchoMM = (mm?: number) => setUnidad((p) => ({ ...p, ancho_mm: mm, ancho_m: mmToM(mm) }));
  const setAltoMM = (mm?: number) => setUnidad((p) => ({ ...p, alto_mm: mm, altura_m: mmToM(mm) }));

  const guardarEditarUnidad = async () => {
    const datos: Unidad = {
      ...unidad,
      imagen_principal: imagenPrincipal ?? unidad.imagen_principal,
      serie: unidad.serie ?? unidad.vin,
      combustible: unidad.combustible ?? unidad.tipo_combustible,
    };
    if (datos.id === 0) {
      const newId = (unidades.at(-1)?.id ?? 0) + 1;
      setUnidades((prev) => [...prev, { ...datos, id: newId }]);
    } else {
      setUnidades((prev) => prev.map((u) => (u.id === datos.id ? datos : u)));
    }
    setOpenModal(false);
    setUnidad(nuevaUnidad());
  };

  const abrirEliminar = (id: number) => {
    const found = unidades.find((u) => u.id === id) ?? null;
    setUnidadEliminar(found);
    setOpenModalEliminar(true);
  };

  const eliminarUnidad = (id?: number) => {
    if (!id) return;
    setUnidades((prev) => prev.filter((u) => u.id !== id));
    setOpenModalEliminar(false);
    setUnidadEliminar(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setImagenPrincipal(url);
  };
  const handleRemoveImage = () => setImagenPrincipal(null);

  return (
    <Box>
      <HeaderActions
        title="Registro de Unidades"
        search={search}
        setSearch={setSearch}
        onNewClick={() => obtenerUnidad()}
        searchPlaceholder="Buscar por placa, alias, marca, modelo o categoría..."
      />

      <CardsContainer
        data={filtradas}
        renderCard={(u) => (
          <ProductCard
            key={u.id}
            nombre={`${u.placa} ${u.alias ? `· ${u.alias}` : ""}`}
            descripcion={`${u.marca ?? ""} ${u.modelo ?? ""} ${u.anio_modelo ?? u.anio ?? ""} ${u.categoria ? `• ${u.categoria}` : ""}`.trim()}
            imagen={u.imagen_principal}
            onEdit={() => obtenerUnidad(u.id)}
            onDelete={() => abrirEliminar(u.id)}
          />
        )}
      />

      <CustomModal
        title={unidad.id > 0 ? "Editar Unidad" : "Registrar Unidad"}
        isOpen={isOpenModal}
        closeModal={() => setOpenModal(false)}
        width={isMobile ? "98%" : "90%"}
        action={guardarEditarUnidad}
        // disabledAction={vinInvalid}
      >
        <Box sx={{ height: "90%", display: "flex", flexDirection: "column" }}>
          {/* Sticky Tabs */}
          <Box
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              background: "background.paper",
              position: "sticky",
              top: "-25px",
              zIndex: 10,
            }}
          >
            <Tabs
              value={tabIndex}
              onChange={(_, i) => setTabIndex(i)}
              indicatorColor="primary"
              textColor="primary"
              variant={isMobile ? "scrollable" : "fullWidth"}
            >
              <Tab label="General" />
              <Tab label="Técnico" disabled={unidad.id === 0} />
              <Tab label="Registro/Docs" disabled={unidad.id === 0} />
              <Tab label="Compra/Mant." disabled={unidad.id === 0} />
              <Tab label="Imágenes" disabled={unidad.id === 0} />
              <Tab label="Observaciones" disabled={unidad.id === 0} />
            </Tabs>
          </Box>

          <Box sx={{ p: isMobile ? 1 : 3 }}>
            {/* GENERAL: imagen + datos clave */}
            {tabIndex === 0 && (
              <Stack spacing={3}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "340px 1fr",
                    gap: 3,
                    alignItems: "stretch",
                  }}
                >
                  {/* Dropzone con ícono por defecto */}
                  <Box
                    sx={{
                      position: "relative",
                      border: "2px dashed",
                      borderColor: "divider",
                      borderRadius: 3,
                      minHeight: 260,
                      background:
                        imagenPrincipal
                          ? "rgba(0,0,0,0.02)"
                          : "linear-gradient(0deg, #fafafa, #fff)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      boxShadow: (t) => (t.palette.mode === "dark" ? "none" : "0 2px 14px #0000000d"),
                      transition: "0.2s",
                      "&:hover": { borderColor: "primary.main", cursor: "pointer" },
                    }}
                    onClick={() => document.getElementById("imageInputUnidad")?.click()}
                  >
                    <input
                      id="imageInputUnidad"
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleImageChange}
                    />

                    {imagenPrincipal ? (
                      <>
                        <img
                          src={imagenPrincipal}
                          alt="Unidad"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: 12,
                            filter: "brightness(0.97)",
                          }}
                        />
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            bgcolor: "rgba(255,255,255,0.9)",
                            "&:hover": { bgcolor: "rgba(255,255,255,1)" },
                            boxShadow: 2,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage();
                          }}
                          aria-label="Quitar imagen"
                          title="Quitar imagen"
                        >
                          ✖
                        </IconButton>
                      </>
                    ) : (
                      <Box sx={{ textAlign: "center", color: "text.secondary", p: 2 }}>
                        <DirectionsCarFilledIcon sx={{ fontSize: 72, opacity: 0.35, display: "block", mx: "auto" }} />
                        <Typography variant="body1" sx={{ mt: 1, mb: 0.5 }}>
                          Subir imagen del vehículo
                        </Typography>
                        <Typography variant="caption" sx={{ display: "block", mb: 1 }}>
                          JPG, PNG o WEBP • máx. 2MB
                        </Typography>
                        <Chip
                          icon={<AddPhotoAlternateIcon />}
                          label="Seleccionar archivo"
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    )}
                  </Box>

                  {/* Datos generales */}
                  <Stack spacing={2} sx={{ p: 2, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="h6" fontWeight={700}>
                        Datos generales
                      </Typography>
                      <Tooltip title="Estos datos identifican la unidad y se muestran en tarjetas/listados">
                        <InfoOutlinedIcon fontSize="small" sx={{ opacity: 0.6 }} />
                      </Tooltip>
                      <Box sx={{ flex: 1 }} />
                      <Chip
                        size="small"
                        label={(unidad.estado ?? "activo") === "activo" ? "Activo" : "Inactivo"}
                        color={(unidad.estado ?? "activo") === "activo" ? "success" : "default"}
                        variant="outlined"
                      />
                    </Box>
                    <Divider />

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                        gap: 2,
                      }}
                    >
                      <TextField
                        required
                        label="Placa"
                        value={unidad.placa}
                        onChange={(e) => editarValorUnidad("placa", e.target.value.toUpperCase())}
                      />
                      <TextField
                        label="Marca"
                        value={unidad.marca ?? ""}
                        onChange={(e) => editarValorUnidad("marca", e.target.value)}
                      />
                      <TextField
                        label="Modelo"
                        value={unidad.modelo ?? ""}
                        onChange={(e) => editarValorUnidad("modelo", e.target.value)}
                      />
                      <TextField
                        label="Color"
                        value={unidad.color ?? ""}
                        onChange={(e) => editarValorUnidad("color", e.target.value)}
                      />
                      <TextField
                        label="Año modelo"
                        type="number"
                        value={unidad.anio_modelo ?? ""}
                        onChange={(e) => editarValorUnidad("anio_modelo", toNum(e.target.value))}
                        InputProps={{ endAdornment: <InputAdornment position="end">año</InputAdornment> }}
                      />
                      <TextField
                        label="Año fabricación"
                        type="number"
                        value={unidad.anio_fabricacion ?? ""}
                        onChange={(e) => editarValorUnidad("anio_fabricacion", toNum(e.target.value))}
                        InputProps={{ endAdornment: <InputAdornment position="end">año</InputAdornment> }}
                      />
                    </Box>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                        gap: 2,
                      }}
                    >
                      <TextField
                        select
                        label="Tipo de Vehículo"
                        value={unidad.tipo_id ?? ""}
                        onChange={(e) => editarValorUnidad("tipo_id", Number(e.target.value))}
                      >
                        {tiposVehiculoMock.map((t) => (
                          <MenuItem key={t.id} value={t.id}>
                            {t.nombre}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        label="Categoría (M1/M2/N...)"
                        value={unidad.categoria ?? ""}
                        onChange={(e) => editarValorUnidad("categoria", e.target.value.toUpperCase())}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={(unidad.estado ?? "activo") === "activo"}
                            onChange={(_, ch) => editarValorUnidad("estado", ch ? "activo" : "inactivo")}
                          />
                        }
                        label={(unidad.estado ?? "activo") === "activo" ? "Activo" : "Inactivo"}
                      />
                    </Box>
                  </Stack>
                </Box>
              </Stack>
            )}

            {/* TÉCNICO */}
            {unidad.id > 0 && tabIndex === 1 && (
              <Stack spacing={3}>
                {/* Bloque 1: tren rodante */}
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Ejes y ruedas
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Ejes"
                      type="number"
                      value={unidad.numero_eje ?? unidad.ejes ?? ""}
                      onChange={(e) => setEjes(toNum(e.target.value))}
                    />
                    <TextField
                      label="Ruedas/Llantas"
                      type="number"
                      value={unidad.numero_rueda ?? unidad.llantas ?? ""}
                      onChange={(e) => setRuedas(toNum(e.target.value))}
                    />
                    <TextField
                      label="Asientos"
                      type="number"
                      value={unidad.numero_asiento ?? ""}
                      onChange={(e) => editarValorUnidad("numero_asiento", toNum(e.target.value))}
                    />
                    <TextField
                      label="Cap. Pasajeros"
                      type="number"
                      value={unidad.capacidad_pasajero ?? ""}
                      onChange={(e) => editarValorUnidad("capacidad_pasajero", toNum(e.target.value))}
                    />
                  </Box>
                </Box>

                {/* Bloque 2: motorización & combustible */}
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Motorización y combustible
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Tipo Combustible"
                      value={unidad.tipo_combustible ?? ""}
                      onChange={(e) => editarValorUnidad("tipo_combustible", e.target.value)}
                    />
                    <TextField
                      label="Combustible (display)"
                      value={unidad.combustible ?? ""}
                      onChange={(e) => editarValorUnidad("combustible", e.target.value)}
                    />
                    <TextField
                      label="N° Cilindros"
                      type="number"
                      value={unidad.numero_cilindros ?? ""}
                      onChange={(e) => editarValorUnidad("numero_cilindros", toNum(e.target.value))}
                    />
                    <TextField
                      label="Cilindrada (cc)"
                      type="number"
                      value={unidad.cilindrada_cc ?? ""}
                      onChange={(e) => editarValorUnidad("cilindrada_cc", toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">cc</InputAdornment> }}
                    />
                  </Box>
                </Box>

                {/* Bloque 3: pesos & capacidades */}
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Pesos y capacidades
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Peso bruto"
                      type="number"
                      value={unidad.peso_bruto_t ?? ""}
                      onChange={(e) => editarValorUnidad("peso_bruto_t", toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">t</InputAdornment> }}
                    />
                    <TextField
                      label="Peso seco"
                      type="number"
                      value={unidad.peso_seco_t ?? ""}
                      onChange={(e) => editarValorUnidad("peso_seco_t", toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">t</InputAdornment> }}
                    />
                    <TextField
                      label="Carga útil"
                      type="number"
                      value={unidad.carga_util_t ?? ""}
                      onChange={(e) => editarValorUnidad("carga_util_t", toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">t</InputAdornment> }}
                    />
                    <TextField
                      label="Capacidad nominal"
                      type="number"
                      value={unidad.capacidad_ton ?? ""}
                      onChange={(e) => editarValorUnidad("capacidad_ton", toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">t</InputAdornment> }}
                    />
                  </Box>
                </Box>

                {/* Bloque 4: dimensiones (sincronizadas m/mm) */}
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Dimensiones
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="caption" sx={{ mb: 1, display: "block", opacity: 0.7 }}>
                    Edita en m o mm; el sistema sincroniza automáticamente.
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(6, 1fr)",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Largo (mm)"
                      type="number"
                      value={unidad.largo_mm ?? ""}
                      onChange={(e) => setLargoMM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">mm</InputAdornment> }}
                    />
                    <TextField
                      label="Ancho (mm)"
                      type="number"
                      value={unidad.ancho_mm ?? ""}
                      onChange={(e) => setAnchoMM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">mm</InputAdornment> }}
                    />
                    <TextField
                      label="Alto (mm)"
                      type="number"
                      value={unidad.alto_mm ?? ""}
                      onChange={(e) => setAltoMM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">mm</InputAdornment> }}
                    />
                    <TextField
                      label="Longitud (m)"
                      type="number"
                      value={unidad.longitud_m ?? ""}
                      onChange={(e) => setLongitudM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">m</InputAdornment> }}
                    />
                    <TextField
                      label="Ancho (m)"
                      type="number"
                      value={unidad.ancho_m ?? ""}
                      onChange={(e) => setAnchoM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">m</InputAdornment> }}
                    />
                    <TextField
                      label="Altura (m)"
                      type="number"
                      value={unidad.altura_m ?? ""}
                      onChange={(e) => setAlturaM(toNum(e.target.value))}
                      InputProps={{ endAdornment: <InputAdornment position="end">m</InputAdornment> }}
                    />
                  </Box>
                </Box>
              </Stack>
            )}

            {/* REGISTRO / DOCUMENTOS */}
            {unidad.id > 0 && tabIndex === 2 && (
              <Stack spacing={2}>
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Registro vehicular (SUNARP)
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)", gap: 2 }}>
                    <TextField label="N° Partida" value={unidad.num_partida ?? ""} onChange={(e) => editarValorUnidad("num_partida", e.target.value)} />
                    <TextField label="Oficina" value={unidad.nombre_oficina ?? ""} onChange={(e) => editarValorUnidad("nombre_oficina", e.target.value)} />
                    <TextField label="Fecha Inscripción" type="date" value={unidad.fecha_inscripcion ?? ""} onChange={(e) => editarValorUnidad("fecha_inscripcion", e.target.value)} InputLabelProps={{ shrink: true }} />
                    <TextField label="VIN (17)" value={unidad.vin ?? ""} onChange={(e) => editarValorUnidad("vin", e.target.value.toUpperCase())} error={vinInvalid} helperText={vinInvalid ? "El VIN debe tener 17 caracteres" : " "} />
                  </Box>
                </Box>

                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Documentación operativa
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 2 }}>
                    <TextField label="Tarjeta Propiedad" value={unidad.tarjeta_propiedad ?? ""} onChange={(e) => editarValorUnidad("tarjeta_propiedad", e.target.value)} />
                    <TextField label="SOAT N°" value={unidad.soat_numero ?? ""} onChange={(e) => editarValorUnidad("soat_numero", e.target.value)} />
                    <TextField label="SOAT Venc." type="date" value={unidad.soat_venc ?? ""} onChange={(e) => editarValorUnidad("soat_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                  </Box>
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 2, mt: 2 }}>
                    <TextField label="Rev. Técnica Venc." type="date" value={unidad.rev_tecnica_venc ?? ""} onChange={(e) => editarValorUnidad("rev_tecnica_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                    <TextField label="Póliza Seguro" value={unidad.poliza_seguro ?? ""} onChange={(e) => editarValorUnidad("poliza_seguro", e.target.value)} />
                    <TextField label="Póliza Venc." type="date" value={unidad.poliza_venc ?? ""} onChange={(e) => editarValorUnidad("poliza_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                  </Box>
                  <TextField sx={{ mt: 2 }} label="Inspección Emisiones Venc." type="date" value={unidad.inspeccion_emisiones_venc ?? ""} onChange={(e) => editarValorUnidad("inspeccion_emisiones_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                </Box>
              </Stack>
            )}

            {/* COMPRA / MANTENIMIENTO */}
            {unidad.id > 0 && tabIndex === 3 && (
              <Stack spacing={2}>
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Propiedad & compra
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 2 }}>
                    <TextField label="Propietario" value={unidad.propietario ?? ""} onChange={(e) => editarValorUnidad("propietario", e.target.value)} />
                    <TextField label="RUC Propietario" value={unidad.ruc_propietario ?? ""} onChange={(e) => editarValorUnidad("ruc_propietario", e.target.value)} />
                    <TextField label="Proveedor" value={unidad.proveedor ?? ""} onChange={(e) => editarValorUnidad("proveedor", e.target.value)} />
                  </Box>
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 2, mt: 2 }}>
                    <TextField label="Fecha Compra" type="date" value={unidad.fecha_compra ?? ""} onChange={(e) => editarValorUnidad("fecha_compra", e.target.value)} InputLabelProps={{ shrink: true }} />
                    <TextField label="Precio Compra (S/)" type="number" value={unidad.precio_compra ?? ""} onChange={(e) => editarValorUnidad("precio_compra", toNum(e.target.value))} />
                    <TextField label="Odómetro Inicial (km)" type="number" value={unidad.odometro_inicial_km ?? ""} onChange={(e) => editarValorUnidad("odometro_inicial_km", toNum(e.target.value))} />
                  </Box>
                </Box>

                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                    Mantenimiento
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 2 }}>
                    <TextField label="Próx. Mant. a (km)" type="number" value={unidad.prox_mant_km ?? ""} onChange={(e) => editarValorUnidad("prox_mant_km", toNum(e.target.value))} />
                    <TextField label="Periodo Mant. (km)" type="number" value={unidad.periodo_mant_km ?? ""} onChange={(e) => editarValorUnidad("periodo_mant_km", toNum(e.target.value))} />
                    <TextField label="Periodo Mant. (días)" type="number" value={unidad.periodo_mant_dias ?? ""} onChange={(e) => editarValorUnidad("periodo_mant_dias", toNum(e.target.value))} />
                  </Box>
                </Box>
              </Stack>
            )}

            {/* IMÁGENES (galería futura) */}
            {unidad.id > 0 && tabIndex === 4 && (
              <Stack spacing={2}>
                <Typography variant="body1" sx={{ opacity: 0.7 }}>
                  Próximamente: galería de imágenes y documentos del vehículo.
                </Typography>
              </Stack>
            )}

            {/* OBSERVACIONES */}
            {unidad.id > 0 && tabIndex === 5 && (
              <TextField
                label="Observaciones"
                value={unidad.observaciones ?? ""}
                onChange={(e) => editarValorUnidad("observaciones", e.target.value)}
                multiline
                minRows={5}
                fullWidth
              />
            )}

            {unidad.id === 0 && tabIndex !== 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "300px",
                  textAlign: "center",
                  p: 3,
                }}
              >
                <ErrorOutlineIcon color="info" sx={{ fontSize: 60, mb: 2 }} />
                <Typography variant="h6" color="textSecondary">
                  Guarda primero la información general para habilitar esta sección
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </CustomModal>

      {/* Modal Eliminar */}
      <CustomModal
        isOpen={isOpenModalEliminar}
        closeModal={() => setOpenModalEliminar(false)}
        action={() => eliminarUnidad(unidadEliminar?.id)}
        title="Eliminar Unidad"
        textButtons={{ confirm: "Sí, eliminar", denied: "Cancelar" }}
      >
        <Box sx={{ textAlign: "center" }}>
          <ErrorOutlineIcon color="warning" sx={{ fontSize: 72, mb: 1.2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            ¿Está seguro de eliminar la unidad?
          </Typography>
          <Typography variant="h5" fontWeight="bold">
            {unidadEliminar?.placa ?? "—"} {unidadEliminar?.alias ? `· ${unidadEliminar.alias}` : ""}
          </Typography>
          {unidadEliminar?.imagen_principal && (
            <img
              src={unidadEliminar.imagen_principal}
              alt={unidadEliminar.placa}
              width={160}
              style={{ marginTop: 12, borderRadius: 8, boxShadow: "0 2px 12px #aaa2" }}
            />
          )}
        </Box>
      </CustomModal>
    </Box>
  );
}
