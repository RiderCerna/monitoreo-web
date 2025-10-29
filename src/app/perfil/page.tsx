// src/app/perfil/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Card,
  CardContent,
  Divider,
  Chip,
  useMediaQuery,
  Button,
  TextField,
  InputAdornment,
  Alert,
  Snackbar,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import LockResetIcon from "@mui/icons-material/LockReset";
import { useAuthCtx } from "@/shared/components/AuthProvider";
import { CustomModal } from "@/shared/components/CustomModal";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { UserData, Cliente } from "@/shared/components/AuthProvider";


export default function PerfilPage() {
  const { user, signIn } = useAuthCtx();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [userData, setUserData] = useState<UserData>({
    id: 0,
    nombre_usuario: "",
    email: "",
    fecha_ultimo_acceso: "",
    activo: false,
    sexo: "",
    id_tipo_documento_identidad: undefined,
    numero_documento: "",
    apellido_paterno: "",
    apellido_materno: "",
    nombres: "",
    fecha_nacimiento: "",
    telefono: "",
    direccion: "",
    foto: "",
    clientes: [],
    token: "",
    tokenExpire: undefined,
    baseDatos: "",
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info" | "warning",
  });
  const isMobile = useMediaQuery("(max-width:600px)");
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Foto
  const fotoUrl =
    user?.foto ||
    "https://avatars.githubusercontent.com/u/46975748?v=4";

  // Carga datos actuales al editar
  useEffect(() => {
    if (user) {
      setUserData({id: 0,
        nombre_usuario: "",
        email: "",
        fecha_ultimo_acceso: "",
        activo: false,
        sexo: "",
        id_tipo_documento_identidad: undefined,
        numero_documento: "",
        apellido_paterno: "",
        apellido_materno: "",
        nombres: "",
        fecha_nacimiento: "",
        telefono: "",
        direccion: "",
        foto: "",
        clientes: [],
        token: "",
        tokenExpire: undefined,
        baseDatos: "",});
    }
  }, [user]);

  // Handlers
  const handleEditChange = (field: keyof UserData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setUserData((ud) => ({ ...ud, [field]: e.target.value }));
  
  

  const handlePasswordChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPasswordData((pd) => ({ ...pd, [field]: e.target.value }));

  const handleSave = () => {
    // Aquí actualiza en tu backend si lo necesitas
    signIn({ ...user, ...userData });
    setIsEditing(false);
    showSnackbar("Perfil actualizado correctamente", "success");
  };

  const handlePasswordSave = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showSnackbar("Las contraseñas no coinciden", "error");
      return;
    }
    // Aquí actualizarías la contraseña en tu backend
    setIsChangingPassword(false);
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    showSnackbar("Contraseña cambiada correctamente", "success");
  };

  const showSnackbar = (message: string, severity: "success" | "error" | "info" | "warning") => {
    setSnackbar({ open: true, message, severity });
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "No disponible";
    try {
      return format(new Date(dateString), "dd/MM/yyyy HH:mm:ss", { locale: es });
    } catch {
      return dateString;
    }
  };

  // const formatBirthDate = (dateString: string) => {
  //   if (!dateString) return "No disponible";
  //   try {
  //     return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
  //   } catch {
  //     return dateString;
  //   }
  // };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        gap: 4,
        p: { xs: 1.5, sm: 3 },
        maxWidth: 1200,
        margin: "0 auto",
        minHeight: "calc(100vh - 100px)",
      }}
    >
      {/* Izquierda: Foto y Acciones */}
      <Box sx={{ width: isMobile ? "100%" : 340, mb: isMobile ? 3 : 0 }}>
        <Card
          sx={{
            boxShadow: 6,
            borderRadius: 3,
            mb: 3,
            backdropFilter: "blur(12px)",
            background: isDark ? "rgba(30,33,45,0.93)" : "rgba(255,255,255,0.80)",
            border: isDark ? "1.5px solid #232b39" : "1.5px solid #eee",
            minHeight: 410,
            position: "relative",
          }}
        >
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              p: 3,
              pb: 2,
            }}
          >
            <Box
              sx={{
                background:
                  "linear-gradient(135deg, #ff9800 65%, #f3d7ba 100%)",
                borderRadius: "50%",
                boxShadow: "0 4px 30px #ff980055",
                mb: 1.5,
                p: 1.5,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Avatar
                src={fotoUrl}
                sx={{
                  width: 120,
                  height: 120,
                  border: "3.5px solid #ff9800",
                  boxShadow: "0 3px 24px #ff980055",
                }}
              />
            </Box>

            <Typography
              variant="h5"
              fontWeight="bold"
              textAlign="center"
              sx={{ color: isDark ? "#ff9800" : "#1c3958" }}
            >
              {user?.nombres} {user?.apellido_paterno}
            </Typography>

            <Chip
              label={`@${user?.nombre_usuario || ""}`}
              color="primary"
              variant="outlined"
              sx={{
                fontWeight: "bold",
                my: 1,
                fontSize: "1.08em",
                letterSpacing: 0.5,
              }}
            />

            <Typography
              variant="body2"
              color={isDark ? "#ffc980" : "text.secondary"}
              textAlign="center"
              sx={{ mb: 2 }}
            >
              {user?.clientes?.[0]?.nombre_cliente || "Sin cliente asignado"}
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: 2,
                mt: 2,
                width: "100%",
                justifyContent: "center",
              }}
            >
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={() => setIsEditing(true)}
                sx={{
                  bgcolor: "#ff9800",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 2.5,
                  "&:hover": {
                    bgcolor: "#fb8c00",
                  },
                }}
                fullWidth={isMobile}
              >
                Editar
              </Button>
              <Button
                variant="outlined"
                startIcon={<LockResetIcon />}
                onClick={() => setIsChangingPassword(true)}
                fullWidth={isMobile}
                color="primary"
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 2.5,
                }}
              >
                Cambiar clave
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Card de Estado */}
        <Card
          sx={{
            boxShadow: 4,
            borderRadius: 3,
            backdropFilter: "blur(8px)",
            background: isDark ? "rgba(36,39,58,0.95)" : "rgba(255,255,255,0.96)",
            border: isDark ? "1.5px solid #232b39" : "1.5px solid #f2f2f2",
          }}
        >
          <CardContent>
            <Typography
              variant="subtitle1"
              fontWeight="bold"
              gutterBottom
              color="primary"
            >
              Estado de la cuenta
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <InfoItem
              label="Último acceso"
              value={formatDate(userData?.fecha_ultimo_acceso)}
            />
            <InfoItem
              label="Estado"
              value={
                <Chip
                  label={user?.activo ? "Activo" : "Inactivo"}
                  color={user?.activo ? "success" : "error"}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              }
            />
          </CardContent>
        </Card>
      </Box>

      {/* Derecha: Info Detallada */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Card
          sx={{
            boxShadow: 6,
            borderRadius: 3,
            backdropFilter: "blur(12px)",
            background: isDark ? "rgba(27,29,35,0.93)" : "rgba(255,255,255,0.93)",
            border: isDark ? "1.5px solid #232b39" : "1.5px solid #eaeaea",
          }}
        >
          <CardContent>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ color: isDark ? "#ff9800" : "#1c3958", mb: 1 }}
            >
              Información Personal
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)",
                gap: 3,
              }}
            >
              <InfoItem
                label="Nombre Completo"
                value={`${user?.nombres || ""} ${user?.apellido_paterno || ""} ${user?.apellido_materno || ""}`.trim()}
              />
              <InfoItem label="Documento" value={user?.numero_documento} />
              <InfoItem label="Fecha de Nacimiento" value={userData?.fecha_nacimiento} />
              <InfoItem
                label="Sexo"
                value={
                  user?.sexo === "M"
                    ? "Masculino"
                    : user?.sexo === "F"
                    ? "Femenino"
                    : "Otro"
                }
              />
              <InfoItem label="Teléfono" value={user?.telefono} />
              <InfoItem label="Dirección" value={user?.direccion} />
              <InfoItem label="Email" value={user?.email} />
              <InfoItem
                label="Tipo Documento"
                value={user?.id_tipo_documento_identidad === 1 ? "DNI" : "Otro"}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Clientes/Organizaciones */}
        {user?.clientes && user.clientes.length > 0 && (
          <Card
            sx={{
              mt: 3,
              boxShadow: 6,
              borderRadius: 3,
              backdropFilter: "blur(8px)",
              background: isDark ? "rgba(36,39,58,0.94)" : "rgba(255,255,255,0.94)",
              border: isDark ? "1.5px solid #232b39" : "1.5px solid #f2f2f2",
            }}
          >
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                fontWeight="bold"
                sx={{ color: isDark ? "#ff9800" : "#1c3958" }}
              >
                Organización
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)",
                  gap: 3,
                }}
              >
                {user.clientes.map((cliente: Cliente) => (
                  <React.Fragment key={cliente.id}>
                    <InfoItem label="Empresa" value={cliente.nombre_cliente} />
                    <InfoItem label="Base de Datos" value={cliente.base_datos} />
                  </React.Fragment>
                ))}
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>

      {/* MODALS */}
      <CustomModal
        isOpen={isEditing}
        closeModal={() => setIsEditing(false)}
        action={handleSave}
        title="Editar Perfil"
        width="600px"
        cerrarAlGuardar={true}
        textButtons={{ confirm: "Guardar cambios", denied: "Cancelar" }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <TextField label="Nombres" value={userData.nombres} onChange={handleEditChange("nombres")} fullWidth variant="outlined" size="small" />
          <TextField label="Apellido Paterno" value={userData.apellido_paterno} onChange={handleEditChange("apellido_paterno")} fullWidth variant="outlined" size="small" />
          <TextField label="Apellido Materno" value={userData.apellido_materno} onChange={handleEditChange("apellido_materno")} fullWidth variant="outlined" size="small" />
          <TextField label="Teléfono" value={userData.telefono} onChange={handleEditChange("telefono")} fullWidth variant="outlined" size="small" />
          <TextField label="Dirección" value={userData.direccion} onChange={handleEditChange("direccion")} fullWidth multiline rows={2} variant="outlined" size="small" />
          <TextField label="Email" value={userData.email} onChange={handleEditChange("email")} fullWidth variant="outlined" type="email" size="small" />
        </Box>
      </CustomModal>

      <CustomModal
        isOpen={isChangingPassword}
        closeModal={() => setIsChangingPassword(false)}
        action={handlePasswordSave}
        title="Cambiar Contraseña"
        width="500px"
        textButtons={{ confirm: "Cambiar contraseña", denied: "Cancelar" }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <TextField
            label="Contraseña Actual"
            type="password"
            value={passwordData.currentPassword}
            onChange={handlePasswordChange("currentPassword")}
            fullWidth
            variant="outlined"
            size="small"
          />
          <TextField
            label="Nueva Contraseña"
            type="password"
            value={passwordData.newPassword}
            onChange={handlePasswordChange("newPassword")}
            fullWidth
            variant="outlined"
            size="small"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <LockResetIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Confirmar Nueva Contraseña"
            type="password"
            value={passwordData.confirmPassword}
            onChange={handlePasswordChange("confirmPassword")}
            fullWidth
            variant="outlined"
            size="small"
          />
        </Box>
      </CustomModal>

      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// InfoItem corregido (NO pone <div> dentro de <p>)
const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  return (
    <Box sx={{ mb: 1 }}>
      <Typography variant="caption" color={isDark ? "#c1c7d6" : "text.secondary"} sx={{ letterSpacing: 0.5 }}>
        {label}
      </Typography>
      {typeof value === "string" || typeof value === "number" ? (
        <Typography
          variant="body1"
          fontWeight={500}
          sx={{
            mt: 0.5,
            color: isDark ? "#f3f6ff" : "#34353c",
          }}
        >
          {value || <span style={{ color: "#bbb" }}>No especificado</span>}
        </Typography>
      ) : (
        <Box sx={{ mt: 0.5 }}>{value}</Box>
      )}
    </Box>
  );
};
