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

type Conductor = {
  id: number;
  // Identidad
  nombres: string;
  apellidos: string;
  dni: string;
  fecha_nacimiento?: string;
  sexo?: string;
  estado_civil?: string;

  // Licencia
  licencia_numero?: string;
  licencia_categoria?: string;
  licencia_restricciones?: string;
  licencia_emisor?: string;
  licencia_vencimiento?: string;

  // Contacto
  telefono?: string;
  email?: string;
  direccion?: string;
  distrito?: string;
  provincia?: string;
  departamento?: string;

  // Emergencia
  contacto_emergencia?: string;
  telefono_emergencia?: string;
  parentesco_emergencia?: string;

  // Salud
  grupo_sanguineo?: string;
  alergias?: string;
  medicacion?: string;

  // Documentos
  psicofisico_venc?: string;
  antecedentes_venc?: string;
  revalidacion_venc?: string;

  // Laboral (solo registro)
  fecha_ingreso?: string;
  nro_contrato?: string;

  estado?: "activo" | "inactivo";
  foto?: string;
  observaciones?: string;
};

const nuevoConductor = (): Conductor => ({
  id: 0,
  nombres: "",
  apellidos: "",
  dni: "",
  estado: "activo",
});

export default function ConductoresView() {
  const isMobile = useMediaQuery("(max-width:600px)");

  const [conductores, setConductores] = useState<Conductor[]>([
    {
      id: 1,
      nombres: "Juan",
      apellidos: "Quispe",
      dni: "41234567",
      fecha_nacimiento: "1990-06-11",
      sexo: "M",
      licencia_numero: "A1234567",
      licencia_categoria: "A2B",
      licencia_vencimiento: "2027-01-15",
      telefono: "999123456",
      email: "juan.quispe@empresa.com",
      estado: "activo",
      grupo_sanguineo: "O+",
      contacto_emergencia: "Rosa Quispe",
      telefono_emergencia: "987654321",
    },
  ]);

  const [conductor, setConductor] = useState<Conductor>(nuevoConductor());
  const [isOpenModal, setOpenModal] = useState(false);

  const [isOpenModalEliminar, setOpenModalEliminar] = useState(false);
  const [conductorEliminar, setConductorEliminar] = useState<Conductor | null>(null);

  const [imagenPrincipal, setImagenPrincipal] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    if (conductor.id === 0) {
      setImagenPrincipal(null);
      setTabIndex(0);
    } else {
      setImagenPrincipal(conductor.foto || null);
    }
  }, [conductor.id]);

  const filtrados = useMemo(
    () =>
      conductores.filter((c) =>
        `${c.nombres} ${c.apellidos} ${c.dni}`.toLowerCase().includes(search.toLowerCase())
      ),
    [conductores, search]
  );

  const obtenerConductor = (id?: number) => {
    if (!id) {
      setConductor(nuevoConductor());
      setOpenModal(true);
      return;
    }
    const found = conductores.find((c) => c.id === id);
    if (found) {
      setConductor({ ...found });
      setOpenModal(true);
    }
  };

  const editarValorConductor = <K extends keyof Conductor>(campo: K, valor: Conductor[K]) => {
    setConductor((prev) => ({ ...prev, [campo]: valor }));
  };

  const guardarEditarConductor = async () => {
    const datos: Conductor = { ...conductor, foto: imagenPrincipal ?? conductor.foto };
    if (datos.id === 0) {
      const newId = (conductores.at(-1)?.id ?? 0) + 1;
      setConductores((prev) => [...prev, { ...datos, id: newId }]);
    } else {
      setConductores((prev) => prev.map((c) => (c.id === datos.id ? datos : c)));
    }
    setOpenModal(false);
    setConductor(nuevoConductor());
  };

  const abrirEliminar = (id: number) => {
    const found = conductores.find((c) => c.id === id) ?? null;
    setConductorEliminar(found);
    setOpenModalEliminar(true);
  };

  const eliminarConductor = (id?: number) => {
    if (!id) return;
    setConductores((prev) => prev.filter((c) => c.id !== id));
    setOpenModalEliminar(false);
    setConductorEliminar(null);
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
        title="Registro de Conductores"
        search={search}
        setSearch={setSearch}
        onNewClick={() => obtenerConductor()}
        searchPlaceholder="Buscar por nombre o DNI..."
      />

      <CardsContainer
        data={filtrados}
        renderCard={(c) => (
          <ProductCard
            key={c.id}
            nombre={`${c.nombres} ${c.apellidos}`}
            descripcion={`DNI ${c.dni} • Lic. ${c.licencia_numero ?? "—"} (${c.licencia_categoria ?? "—"})`}
            imagen={c.foto}
            onEdit={() => obtenerConductor(c.id)}
            onDelete={() => abrirEliminar(c.id)}
          />
        )}
      />

      <CustomModal
        title={conductor.id > 0 ? "Editar Conductor" : "Registrar Conductor"}
        isOpen={isOpenModal}
        closeModal={() => setOpenModal(false)}
        width={isMobile ? "98%" : "80%"}
        action={guardarEditarConductor}
      >
        <Box sx={{ height: "90%", display: "flex", flexDirection: "column" }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider", background: "#fff", position: "sticky", top: "-25px", zIndex: 10 }}>
            <Tabs value={tabIndex} onChange={(_, i) => setTabIndex(i)} indicatorColor="primary" textColor="primary" variant={isMobile ? "scrollable" : "fullWidth"}>
              <Tab label="General" />
              <Tab label="Licencia" disabled={conductor.id === 0} />
              <Tab label="Contacto" disabled={conductor.id === 0} />
              <Tab label="Emergencia" disabled={conductor.id === 0} />
              <Tab label="Salud" disabled={conductor.id === 0} />
              <Tab label="Documentos" disabled={conductor.id === 0} />
              <Tab label="Laboral" disabled={conductor.id === 0} />
              <Tab label="Foto" disabled={conductor.id === 0} />
              <Tab label="Observaciones" disabled={conductor.id === 0} />
            </Tabs>
          </Box>

          <Box sx={{ p: isMobile ? 1 : 3 }}>
            {/* GENERAL */}
            {tabIndex === 0 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField required label="Nombres" value={conductor.nombres} onChange={(e) => editarValorConductor("nombres", e.target.value)} />
                  <TextField required label="Apellidos" value={conductor.apellidos} onChange={(e) => editarValorConductor("apellidos", e.target.value)} />
                  <TextField required label="DNI" value={conductor.dni} onChange={(e) => editarValorConductor("dni", e.target.value)} />
                  <FormControlLabel control={<Switch checked={(conductor.estado ?? "activo") === "activo"} onChange={(_, ch) => editarValorConductor("estado", ch ? "activo" : "inactivo")} />} label={(conductor.estado ?? "activo") === "activo" ? "Activo" : "Inactivo"} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField label="Fecha Nac." type="date" value={conductor.fecha_nacimiento ?? ""} onChange={(e) => editarValorConductor("fecha_nacimiento", e.target.value)} InputLabelProps={{ shrink: true }} />
                  <TextField label="Sexo" value={conductor.sexo ?? ""} onChange={(e) => editarValorConductor("sexo", e.target.value)} />
                  <TextField label="Estado Civil" value={conductor.estado_civil ?? ""} onChange={(e) => editarValorConductor("estado_civil", e.target.value)} />
                </Box>
              </Stack>
            )}

            {/* LICENCIA */}
            {conductor.id > 0 && tabIndex === 1 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                  <TextField label="N° Licencia" value={conductor.licencia_numero ?? ""} onChange={(e) => editarValorConductor("licencia_numero", e.target.value)} />
                  <TextField label="Categoría" value={conductor.licencia_categoria ?? ""} onChange={(e) => editarValorConductor("licencia_categoria", e.target.value)} />
                  <TextField label="Restricciones" value={conductor.licencia_restricciones ?? ""} onChange={(e) => editarValorConductor("licencia_restricciones", e.target.value)} />
                  <TextField label="Emisor" value={conductor.licencia_emisor ?? ""} onChange={(e) => editarValorConductor("licencia_emisor", e.target.value)} />
                </Box>
                <TextField label="Vencimiento" type="date" value={conductor.licencia_vencimiento ?? ""} onChange={(e) => editarValorConductor("licencia_vencimiento", e.target.value)} InputLabelProps={{ shrink: true }} />
              </Stack>
            )}

            {/* CONTACTO */}
            {conductor.id > 0 && tabIndex === 2 && (
              <Stack spacing={2}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                  <TextField label="Teléfono" value={conductor.telefono ?? ""} onChange={(e) => editarValorConductor("telefono", e.target.value)} />
                  <TextField label="Correo" value={conductor.email ?? ""} onChange={(e) => editarValorConductor("email", e.target.value)} />
                  <TextField label="Dirección" value={conductor.direccion ?? ""} onChange={(e) => editarValorConductor("direccion", e.target.value)} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                  <TextField label="Distrito" value={conductor.distrito ?? ""} onChange={(e) => editarValorConductor("distrito", e.target.value)} />
                  <TextField label="Provincia" value={conductor.provincia ?? ""} onChange={(e) => editarValorConductor("provincia", e.target.value)} />
                  <TextField label="Departamento" value={conductor.departamento ?? ""} onChange={(e) => editarValorConductor("departamento", e.target.value)} />
                </Box>
              </Stack>
            )}

            {/* EMERGENCIA */}
            {conductor.id > 0 && tabIndex === 3 && (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                <TextField label="Contacto Emergencia" value={conductor.contacto_emergencia ?? ""} onChange={(e) => editarValorConductor("contacto_emergencia", e.target.value)} />
                <TextField label="Teléfono Emergencia" value={conductor.telefono_emergencia ?? ""} onChange={(e) => editarValorConductor("telefono_emergencia", e.target.value)} />
                <TextField label="Parentesco" value={conductor.parentesco_emergencia ?? ""} onChange={(e) => editarValorConductor("parentesco_emergencia", e.target.value)} />
              </Box>
            )}

            {/* SALUD */}
            {conductor.id > 0 && tabIndex === 4 && (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                <TextField label="Grupo Sanguíneo" value={conductor.grupo_sanguineo ?? ""} onChange={(e) => editarValorConductor("grupo_sanguineo", e.target.value)} />
                <TextField label="Alergias" value={conductor.alergias ?? ""} onChange={(e) => editarValorConductor("alergias", e.target.value)} />
                <TextField label="Medicación" value={conductor.medicacion ?? ""} onChange={(e) => editarValorConductor("medicacion", e.target.value)} />
              </Box>
            )}

            {/* DOCUMENTOS */}
            {conductor.id > 0 && tabIndex === 5 && (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                <TextField label="Psicofísico Venc." type="date" value={conductor.psicofisico_venc ?? ""} onChange={(e) => editarValorConductor("psicofisico_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                <TextField label="Antecedentes Venc." type="date" value={conductor.antecedentes_venc ?? ""} onChange={(e) => editarValorConductor("antecedentes_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
                <TextField label="Revalidación Venc." type="date" value={conductor.revalidacion_venc ?? ""} onChange={(e) => editarValorConductor("revalidacion_venc", e.target.value)} InputLabelProps={{ shrink: true }} />
              </Box>
            )}

            {/* LABORAL */}
            {conductor.id > 0 && tabIndex === 6 && (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
                <TextField label="Fecha Ingreso" type="date" value={conductor.fecha_ingreso ?? ""} onChange={(e) => editarValorConductor("fecha_ingreso", e.target.value)} InputLabelProps={{ shrink: true }} />
                <TextField label="N° Contrato" value={conductor.nro_contrato ?? ""} onChange={(e) => editarValorConductor("nro_contrato", e.target.value)} />
              </Box>
            )}

            {/* FOTO */}
            {conductor.id > 0 && tabIndex === 7 && (
              <Stack spacing={2} alignItems="center">
                <Typography variant="h6" fontWeight="bold">Foto del Conductor</Typography>
                <Box
                  sx={{
                    width: isMobile ? 220 : 260, height: isMobile ? 220 : 260,
                    background: "#f9f9f9", border: "2px dashed #bdbdbd",
                    borderRadius: "50%", boxShadow: "0 2px 12px #e3e3e3",
                    position: "relative", cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center", overflow: "hidden",
                    transition: "background 0.2s", "&:hover": { background: "#f1f1f1" },
                  }}
                  onClick={() => document.getElementById("imageInputConductor")?.click()}
                >
                  <input id="imageInputConductor" type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
                  {imagenPrincipal ? (
                    <>
                      <img src={imagenPrincipal} alt="Conductor" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <IconButton size="small" sx={{ position: "absolute", top: 10, right: 10, bgcolor: "rgba(255,255,255,0.85)", "&:hover": { bgcolor: "rgba(255,255,255,1)" }, boxShadow: 2 }} onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}>
                        ✖
                      </IconButton>
                    </>
                  ) : (
                    <Box sx={{ textAlign: "center", color: "#999", width: "100%" }}>
                      <AddPhotoAlternateIcon sx={{ fontSize: 60, color: "#bdbdbd" }} />
                      <Typography variant="body2" sx={{ mt: 1, color: "#888" }}>Subir foto del conductor</Typography>
                      <Typography variant="caption" sx={{ color: "#bbb" }}>JPG, PNG o WEBP • máx. 2MB</Typography>
                    </Box>
                  )}
                </Box>
              </Stack>
            )}

            {/* OBSERVACIONES */}
            {conductor.id > 0 && tabIndex === 8 && (
              <TextField label="Observaciones" value={conductor.observaciones ?? ""} onChange={(e) => editarValorConductor("observaciones", e.target.value)} multiline minRows={5} fullWidth />
            )}

            {conductor.id === 0 && tabIndex !== 0 && (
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
        action={() => eliminarConductor(conductorEliminar?.id)}
        title="Eliminar Conductor"
        textButtons={{ confirm: "Sí, eliminar", denied: "Cancelar" }}
      >
        <Box sx={{ textAlign: "center" }}>
          <ErrorOutlineIcon color="warning" sx={{ fontSize: 72, mb: 1.2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>¿Está seguro de eliminar el conductor?</Typography>
          <Typography variant="h5" fontWeight="bold">{conductorEliminar?.nombres} {conductorEliminar?.apellidos}</Typography>
          {conductorEliminar?.foto && (
            <img src={conductorEliminar.foto} alt={`${conductorEliminar?.nombres}`} width={160} style={{ marginTop: 12, borderRadius: 8, boxShadow: "0 2px 12px #aaa2" }} />
          )}
        </Box>
      </CustomModal>
    </Box>
  );
}
