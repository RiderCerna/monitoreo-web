"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Box, TextField, Tabs, Tab, Stack, IconButton, useMediaQuery, FormControlLabel, Switch, Typography,
} from "@mui/material";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

import { HeaderActions } from "@/shared/components/HeaderActions";
import { CardsContainer } from "@/shared/components/CardsContainer";
import { ProductCard } from "@/shared/components/ProductCard";
import { CustomModal } from "@/shared/components/CustomModal";

type Equipo = {
  id: number;
  imei: string;
  imsi?: string;
  nro_serie?: string;

  // Fabricante / Modelo
  marca?: string;
  modelo?: string;
  hw_version?: string;
  fw_version?: string;
  protocolo?: string;

  // Especificaciones HW
  bateria_mAh?: number;
  voltaje_min_v?: number;
  voltaje_max_v?: number;
  consumo_standby_mA?: number;
  temperatura_min_c?: number;
  temperatura_max_c?: number;
  entradas?: number;
  salidas?: number;
  soporta_can?: boolean;
  soporta_ble?: boolean;

  // GNSS
  gps?: boolean;
  glonass?: boolean;
  beidou?: boolean;
  galileo?: boolean;
  qzss?: boolean;
  sensibilidad_dbm?: number;

  // SIM (registro, no enlace)
  operador?: string;
  sim_numero?: string;
  iccid?: string;
  apn?: string;

  // Compra & Garantía
  proveedor?: string;
  fecha_compra?: string;
  garantia_meses?: number;
  certificaciones?: string; // CE/FCC/Anatel/etc.

  imagen_principal?: string;
  estado?: "activo" | "inactivo";
  observaciones?: string;
};

const nuevoEquipo = (): Equipo => ({ id: 0, imei: "", estado: "activo" });

export default function EquiposTrackersView() {
  const isMobile = useMediaQuery("(max-width:600px)");

  const [equipos, setEquipos] = useState<Equipo[]>([
    {
      id: 1,
      imei: "353742371672791",
      marca: "Teltonika",
      modelo: "FMB920",
      hw_version: "v1.0",
      fw_version: "1.12.5",
      protocolo: "Codec8",
      bateria_mAh: 170,
      voltaje_min_v: 10,
      voltaje_max_v: 30,
      entradas: 2,
      salidas: 1,
      gps: true, glonass: true, beidou: false, galileo: true,
      operador: "Claro", sim_numero: "999888777", iccid: "8951120000000000001", apn: "claro.pe",
      proveedor: "Distribuidor X", fecha_compra: "2025-08-01", garantia_meses: 24,
      certificaciones: "CE/FCC",
      estado: "activo",
    },
  ]);

  const [equipo, setEquipo] = useState<Equipo>(nuevoEquipo());
  const [isOpenModal, setOpenModal] = useState(false);

  const [isOpenModalEliminar, setOpenModalEliminar] = useState(false);
  const [equipoEliminar, setEquipoEliminar] = useState<Equipo | null>(null);

  const [imagenPrincipal, setImagenPrincipal] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    if (equipo.id === 0) {
      setImagenPrincipal(null);
      setTabIndex(0);
    } else {
      setImagenPrincipal(equipo.imagen_principal || null);
    }
  }, [equipo.id]);

  const filtrados = useMemo(
    () =>
      equipos.filter((e) =>
        `${e.imei ?? ""} ${e.marca ?? ""} ${e.modelo ?? ""}`.toLowerCase().includes(search.toLowerCase())
      ),
    [equipos, search]
  );

  const obtenerEquipo = (id?: number) => {
    if (!id) {
      setEquipo(nuevoEquipo());
      setOpenModal(true);
      return;
    }
    const found = equipos.find((e) => e.id === id);
    if (found) {
      setEquipo({ ...found });
      setOpenModal(true);
    }
  };

  const editarValorEquipo = <K extends keyof Equipo>(campo: K, valor: Equipo[K]) => {
    setEquipo((prev) => ({ ...prev, [campo]: valor }));
  };

  const guardarEditarEquipo = async () => {
    const datos: Equipo = { ...equipo, imagen_principal: imagenPrincipal ?? equipo.imagen_principal };
    if (datos.id === 0) {
      const newId = (equipos.at(-1)?.id ?? 0) + 1;
      setEquipos((prev) => [...prev, { ...datos, id: newId }]);
    } else {
      setEquipos((prev) => prev.map((e) => (e.id === datos.id ? datos : e)));
    }
    setOpenModal(false);
    setEquipo(nuevoEquipo());
  };

  const abrirEliminar = (id: number) => {
    const found = equipos.find((e) => e.id === id) ?? null;
    setEquipoEliminar(found);
    setOpenModalEliminar(true);
  };

  const eliminarEquipo = (id?: number) => {
    if (!id) return;
    setEquipos((prev) => prev.filter((e) => e.id !== id));
    setOpenModalEliminar(false);
    setEquipoEliminar(null);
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
        title="Registro de Equipos / Trackers"
        search={search}
        setSearch={setSearch}
        onNewClick={() => obtenerEquipo()}
        searchPlaceholder="Buscar por IMEI, marca o modelo..."
      />

      <CardsContainer
        data={filtrados}
        renderCard={(e) => (
          <ProductCard
            key={e.id}
            nombre={`IMEI ${e.imei}`}
            descripcion={`${e.marca ?? ""} ${e.modelo ?? ""}`.trim()}
            imagen={e.imagen_principal}
            onEdit={() => obtenerEquipo(e.id)}
            onDelete={() => abrirEliminar(e.id)}
          />
        )}
      />

      <CustomModal
        title={equipo.id > 0 ? "Editar Equipo" : "Registrar Equipo"}
        isOpen={isOpenModal}
        closeModal={() => setOpenModal(false)}
        width={isMobile ? "98%" : "80%"}
        action={guardarEditarEquipo}
      >
        <Box sx={{ height: "90%", display: "flex", flexDirection: "column" }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider", background: "#fff", position: "sticky", top: "-25px", zIndex: 10 }}>
            <Tabs value={tabIndex} onChange={(_, i) => setTabIndex(i)} indicatorColor="primary" textColor="primary" variant={isMobile ? "scrollable" : "fullWidth"}>
              <Tab label="General" />
              <Tab label="HW" disabled={equipo.id === 0} />
              <Tab label="GNSS/IO" disabled={equipo.id === 0} />
              <Tab label="SIM" disabled={equipo.id === 0} />
              <Tab label="Compra/Garantía" disabled={equipo.id === 0} />
              <Tab label="Imágenes" disabled={equipo.id === 0} />
              <Tab label="Observaciones" disabled={equipo.id === 0} />
            </Tabs>
          </Box>

          <Box sx={{ p: isMobile ? 1 : 3 }}>
            {/* GENERAL */}
            {tabIndex === 0 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField required label="IMEI" value={equipo.imei} onChange={(e) => editarValorEquipo("imei", e.target.value)} />
                  <TextField label="IMSI" value={equipo.imsi ?? ""} onChange={(e) => editarValorEquipo("imsi", e.target.value)} />
                  <TextField label="N° Serie" value={equipo.nro_serie ?? ""} onChange={(e) => editarValorEquipo("nro_serie", e.target.value)} />
                  <FormControlLabel control={<Switch checked={(equipo.estado ?? "activo") === "activo"} onChange={(_, ch) => editarValorEquipo("estado", ch ? "activo" : "inactivo")} />} label={(equipo.estado ?? "activo") === "activo" ? "Activo" : "Inactivo"} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField label="Marca" value={equipo.marca ?? ""} onChange={(e) => editarValorEquipo("marca", e.target.value)} />
                  <TextField label="Modelo" value={equipo.modelo ?? ""} onChange={(e) => editarValorEquipo("modelo", e.target.value)} />
                  <TextField label="HW Versión" value={equipo.hw_version ?? ""} onChange={(e) => editarValorEquipo("hw_version", e.target.value)} />
                  <TextField label="FW Versión" value={equipo.fw_version ?? ""} onChange={(e) => editarValorEquipo("fw_version", e.target.value)} />
                </Box>
                <TextField label="Protocolo" value={equipo.protocolo ?? ""} onChange={(e) => editarValorEquipo("protocolo", e.target.value)} />
              </Stack>
            )}

            {/* HW */}
            {equipo.id > 0 && tabIndex === 1 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 2 }}>
                  <TextField label="Batería (mAh)" type="number" value={equipo.bateria_mAh ?? ""} onChange={(e) => editarValorEquipo("bateria_mAh", Number(e.target.value))} />
                  <TextField label="Vmin (V)" type="number" value={equipo.voltaje_min_v ?? ""} onChange={(e) => editarValorEquipo("voltaje_min_v", Number(e.target.value))} />
                  <TextField label="Vmax (V)" type="number" value={equipo.voltaje_max_v ?? ""} onChange={(e) => editarValorEquipo("voltaje_max_v", Number(e.target.value))} />
                  <TextField label="Standby (mA)" type="number" value={equipo.consumo_standby_mA ?? ""} onChange={(e) => editarValorEquipo("consumo_standby_mA", Number(e.target.value))} />
                  <TextField label="Sensibilidad (dBm)" type="number" value={equipo.sensibilidad_dbm ?? ""} onChange={(e) => editarValorEquipo("sensibilidad_dbm", Number(e.target.value))} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField label="Temp. mín (°C)" type="number" value={equipo.temperatura_min_c ?? ""} onChange={(e) => editarValorEquipo("temperatura_min_c", Number(e.target.value))} />
                  <TextField label="Temp. máx (°C)" type="number" value={equipo.temperatura_max_c ?? ""} onChange={(e) => editarValorEquipo("temperatura_max_c", Number(e.target.value))} />
                  <TextField label="Entradas" type="number" value={equipo.entradas ?? ""} onChange={(e) => editarValorEquipo("entradas", Number(e.target.value))} />
                  <TextField label="Salidas" type="number" value={equipo.salidas ?? ""} onChange={(e) => editarValorEquipo("salidas", Number(e.target.value))} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
                  <FormControlLabel control={<Switch checked={!!equipo.soporta_can} onChange={(_, ch) => editarValorEquipo("soporta_can", ch)} />} label="Soporta CAN" />
                  <FormControlLabel control={<Switch checked={!!equipo.soporta_ble} onChange={(_, ch) => editarValorEquipo("soporta_ble", ch)} />} label="Soporta BLE" />
                </Box>
              </Stack>
            )}

            {/* GNSS / IO */}
            {equipo.id > 0 && tabIndex === 2 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 2 }}>
                  <FormControlLabel control={<Switch checked={!!equipo.gps} onChange={(_, ch) => editarValorEquipo("gps", ch)} />} label="GPS" />
                  <FormControlLabel control={<Switch checked={!!equipo.glonass} onChange={(_, ch) => editarValorEquipo("glonass", ch)} />} label="GLONASS" />
                  <FormControlLabel control={<Switch checked={!!equipo.beidou} onChange={(_, ch) => editarValorEquipo("beidou", ch)} />} label="BeiDou" />
                  <FormControlLabel control={<Switch checked={!!equipo.galileo} onChange={(_, ch) => editarValorEquipo("galileo", ch)} />} label="Galileo" />
                  <FormControlLabel control={<Switch checked={!!equipo.qzss} onChange={(_, ch) => editarValorEquipo("qzss", ch)} />} label="QZSS" />
                </Box>
              </Stack>
            )}

            {/* SIM (registro, sin enlace a unidad) */}
            {equipo.id > 0 && tabIndex === 3 && (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                <TextField label="Operador" value={equipo.operador ?? ""} onChange={(e) => editarValorEquipo("operador", e.target.value)} />
                <TextField label="N° SIM" value={equipo.sim_numero ?? ""} onChange={(e) => editarValorEquipo("sim_numero", e.target.value)} />
                <TextField label="ICCID" value={equipo.iccid ?? ""} onChange={(e) => editarValorEquipo("iccid", e.target.value)} />
                <TextField label="APN" value={equipo.apn ?? ""} onChange={(e) => editarValorEquipo("apn", e.target.value)} />
              </Box>
            )}

            {/* COMPRA / GARANTÍA */}
            {equipo.id > 0 && tabIndex === 4 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                  <TextField label="Proveedor" value={equipo.proveedor ?? ""} onChange={(e) => editarValorEquipo("proveedor", e.target.value)} />
                  <TextField label="Fecha Compra" type="date" value={equipo.fecha_compra ?? ""} onChange={(e) => editarValorEquipo("fecha_compra", e.target.value)} InputLabelProps={{ shrink: true }} />
                  <TextField label="Garantía (meses)" type="number" value={equipo.garantia_meses ?? ""} onChange={(e) => editarValorEquipo("garantia_meses", Number(e.target.value))} />
                </Box>
                <TextField label="Certificaciones" value={equipo.certificaciones ?? ""} onChange={(e) => editarValorEquipo("certificaciones", e.target.value)} placeholder="CE, FCC, Anatel, etc." />
              </Stack>
            )}

            {/* IMÁGENES */}
            {equipo.id > 0 && tabIndex === 5 && (
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight="bold">Foto del equipo</Typography>
                <Box
                  sx={{
                    width: isMobile ? "100%" : 360,
                    minWidth: 240,
                    height: 240,
                    background: "#f9f9f9",
                    border: "2px dashed #bdbdbd",
                    borderRadius: 3,
                    boxShadow: "0 2px 12px #e3e3e3",
                    position: "relative",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    transition: "background 0.2s",
                    "&:hover": { background: "#f1f1f1" },
                  }}
                  onClick={() => document.getElementById("imageInputEquipo")?.click()}
                >
                  <input id="imageInputEquipo" type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
                  {imagenPrincipal ? (
                    <>
                      <img src={imagenPrincipal} alt="Equipo" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 12, filter: "brightness(0.95)" }} />
                      <IconButton size="small" sx={{ position: "absolute", top: 10, right: 10, bgcolor: "rgba(255,255,255,0.85)", "&:hover": { bgcolor: "rgba(255,255,255,1)" }, boxShadow: 2 }} onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}>
                        ✖
                      </IconButton>
                    </>
                  ) : (
                    <Box sx={{ textAlign: "center", color: "#999", width: "100%" }}>
                      <AddPhotoAlternateIcon sx={{ fontSize: 60, color: "#bdbdbd" }} />
                      <Typography variant="body2" sx={{ mt: 1, color: "#888" }}>Subir foto del equipo</Typography>
                      <Typography variant="caption" sx={{ color: "#bbb" }}>JPG, PNG o WEBP • máx. 2MB</Typography>
                    </Box>
                  )}
                </Box>
              </Stack>
            )}

            {/* OBSERVACIONES */}
            {equipo.id > 0 && tabIndex === 6 && (
              <TextField label="Observaciones" value={equipo.observaciones ?? ""} onChange={(e) => editarValorEquipo("observaciones", e.target.value)} multiline minRows={5} fullWidth />
            )}

            {equipo.id === 0 && tabIndex !== 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "300px", textAlign: "center", p: 3 }}>
                <ErrorOutlineIcon color="info" sx={{ fontSize: 60, mb: 2 }} />
                <Typography variant="h6" color="textSecondary">Guarda primero la información general para habilitar esta sección</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </CustomModal>

      <CustomModal
        isOpen={isOpenModalEliminar}
        closeModal={() => setOpenModalEliminar(false)}
        action={() => eliminarEquipo(equipoEliminar?.id)}
        title="Eliminar Equipo"
        textButtons={{ confirm: "Sí, eliminar", denied: "Cancelar" }}
      >
        <Box sx={{ textAlign: "center" }}>
          <ErrorOutlineIcon color="warning" sx={{ fontSize: 72, mb: 1.2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>¿Está seguro de eliminar el equipo?</Typography>
          <Typography variant="h5" fontWeight="bold">IMEI {equipoEliminar?.imei ?? "—"}</Typography>
          {equipoEliminar?.imagen_principal && (
            <img src={equipoEliminar.imagen_principal} alt={equipoEliminar.imei} width={160} style={{ marginTop: 12, borderRadius: 8, boxShadow: "0 2px 12px #aaa2" }} />
          )}
        </Box>
      </CustomModal>
    </Box>
  );
}
