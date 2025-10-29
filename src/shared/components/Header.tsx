"use client";
import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  // Badge,
  // Menu as MuiMenu,
  // Typography,
  // Fade,
  // Divider,
  useTheme,
  useMediaQuery,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
// import NotificationsIcon from "@mui/icons-material/Notifications";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { useAuthCtx } from "@/shared/components/AuthProvider";
import UserMenu from "@/shared/components/UserMenu";
import Image from "next/image";

type HeaderProps = {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  openMenu?: () => void;
  showHamburger?: boolean;
  showModuleMenu?: boolean;
};

export default function Header({
  darkMode,
  onToggleDarkMode,
  openMenu,
  showHamburger = false,
}: HeaderProps) {
  const { user, signOut } = useAuthCtx();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // const [anchorNotif, setAnchorNotif] = useState<null | HTMLElement>(null);
  // const handleNotifOpen = (event: React.MouseEvent<HTMLElement>) =>
    // setAnchorNotif(event.currentTarget);
  // const handleNotifClose = () => setAnchorNotif(null);

  // const [notificaciones] = useState([
  //   { id: 1, mensaje: "Nuevo pedido registrado", fecha: "hace 2 min" },
  //   { id: 2, mensaje: "El inventario bajó de 10 unidades", fecha: "hace 1 h" },
  // ]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  if (!user) return null;

  const fotoUrl = user.foto || "https://icons.veryicon.com/png/o/miscellaneous/two-color-icon-library/user-286.png";
  const nombres = user.nombres || user.nombre_usuario || "Usuario";
  const apellido = user.apellido_paterno || "";
  const tipoUsuario = user.email || "Administrador";

  // Acciones menú usuario
  const handleSignOut = () => {
    signOut();
    handleMenuClose();
    window.location.href = "/login";
  };
  const goToProfile = () => {
    window.location.href = "/perfil";
    handleMenuClose();
  };

  return (
    <AppBar
      position="fixed"
      elevation={4}
      sx={{
        background: theme.palette.mode === "dark"
          ? "rgba(16, 26, 36, 0.97)"
          : "rgba(28, 57, 88, 0.96)",
        backdropFilter: "blur(14px)",
        boxShadow: "0 2px 20px 2px #0003",
        zIndex: 1201,
        borderBottomLeftRadius: { xs: 0, sm: 16 },
        borderBottomRightRadius: { xs: 0, sm: 16 },
        px: { xs: 0.5, sm: 3 },
        minHeight: { xs: 54, sm: 70 },
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: { xs: 54, sm: 70 },
          px: { xs: 0.5, sm: 2 },
        }}
      >
        {/* Left: Hamburguesa o logo compacto */}
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {showHamburger && openMenu && (
            <IconButton
              color="inherit"
              aria-label="Abrir menú"
              onClick={openMenu}
              sx={{
                borderRadius: 2,
                bgcolor: "rgba(255,255,255,0.08)",
                mr: 1,
                "&:hover": {
                  bgcolor: "#ff9800",
                  color: "#fff",
                  boxShadow: "0 2px 8px 0 #ff980099",
                },
              }}
            >
              <MenuIcon sx={{ fontSize: isMobile ? 26 : 28 }} />
            </IconButton>
          )}
          {/* Logo pequeño en mobile */}
          <Box
            sx={{
              display: { xs: "flex", sm: "none" },
              alignItems: "center",
            }}
          >
            <Image src="/images/logoPrometheuslargo.png" width={100} height={30} alt="Logo" />
          </Box>
        </Box>

        {/* Center: Logo desktop */}
        <Box
          sx={{
            flexGrow: 1,
            display: { xs: "none", sm: "flex" },
            justifyContent: "center",
            alignItems: "center",
            px: 2,
          }}
        >
          <Image src="/images/logoPrometheuslargo.png" width={260} height={42} alt="Logo Prometheus" />
        </Box>

        {/* Right: Acciones */}
        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1.5 } }}>

          <Tooltip title={darkMode ? "Modo claro" : "Modo oscuro"}>
            <IconButton
              color="inherit"
              aria-label="Cambiar modo"
              onClick={onToggleDarkMode}
              sx={{
                borderRadius: 2.5,
                bgcolor: "rgba(255,255,255,0.10)",
                "&:hover": { bgcolor: "#ffe1b7", color: "#ff9800" },
                mx: { xs: 0, sm: 0.5 },
              }}
            >
              {darkMode ? (
                <LightModeIcon sx={{ fontSize: 23 }} />
              ) : (
                <DarkModeIcon sx={{ fontSize: 23 }} />
              )}
            </IconButton>
          </Tooltip>
          {/* Notificaciones */}
          {/* <Tooltip title="Notificaciones">
            <IconButton
              color="inherit"
              aria-label="Notificaciones"
              onClick={handleNotifOpen}
              sx={{
                borderRadius: 2.5,
                bgcolor: "rgba(255,255,255,0.10)",
                "&:hover": { bgcolor: "#ffe1b7", color: "#ff9800" },
                mx: { xs: 0, sm: 0.5 },
              }}
            >
              <Badge badgeContent={notificaciones.length} color="error" max={9}>
                <NotificationsIcon sx={{ fontSize: 24 }} />
              </Badge>
            </IconButton>
          </Tooltip> */}
          {/* Menú de notificaciones */}
          {/* <MuiMenu
            anchorEl={anchorNotif}
            open={Boolean(anchorNotif)}
            onClose={handleNotifClose}
            TransitionComponent={Fade}
            PaperProps={{
              elevation: 6,
              sx: {
                background: theme.palette.mode === "dark" ? "#1C2534" : "rgba(255,255,255,0.97)",
                minWidth: { xs: "94vw", sm: "310px" },
                maxWidth: 400,
                boxShadow: "0 4px 24px 0 #1c395855",
                borderRadius: "16px",
                mt: 1.5,
                mx: { xs: 1, sm: 0 },
              },
            }}
            MenuListProps={{
              sx: { p: 0 },
            }}
          >
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight="bold" color="#1c3958" mb={1}>
                Notificaciones
              </Typography>
              <Divider sx={{ mb: 1 }} />
              {notificaciones.length === 0 ? (
                <Typography color="#aaa" sx={{ py: 2 }}>
                  Sin notificaciones.
                </Typography>
              ) : (
                notificaciones.map((notif) => (
                  <Box key={notif.id} sx={{ mb: 1.5 }}>
                    <Typography variant="body1" color="#263959">
                      {notif.mensaje}
                    </Typography>
                    <Typography variant="caption" color="#888">
                      {notif.fecha}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </MuiMenu> */}

          {/* Menú de usuario (foto, perfil, logout) */}
          <UserMenu
            fotoUrl={fotoUrl}
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            handleMenuOpen={handleMenuOpen}
            handleMenuClose={handleMenuClose}
            goToProfile={goToProfile}
            handleSignOut={handleSignOut}
            nombres={nombres}
            apellido={apellido}
            tipoUsuario={tipoUsuario}
          />
        </Box>
      </Toolbar>
    </AppBar>
  );
}
