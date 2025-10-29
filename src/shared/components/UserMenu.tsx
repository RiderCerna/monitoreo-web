import React from "react";
import {
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Box,
  Typography,
  Fade,
  Paper,
  IconButton,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

type UserMenuProps = {
  fotoUrl: string;
  anchorEl: null | HTMLElement;
  open: boolean;
  handleMenuOpen: (event: React.MouseEvent<HTMLElement>) => void;
  handleMenuClose: () => void;
  goToProfile: () => void;
  handleSignOut: () => void;
  nombres: string;
  apellido?: string;
  tipoUsuario?: string;
};

const UserMenu: React.FC<UserMenuProps> = ({
  fotoUrl,
  anchorEl,
  open,
  handleMenuOpen,
  handleMenuClose,
  goToProfile,
  handleSignOut,
  nombres,
  apellido,
  tipoUsuario,
}) => (
  <>
    <IconButton
      onClick={handleMenuOpen}
      sx={{
        ml: 1,
        borderRadius: 2.5,
        boxShadow: "0 0 0px 0px #fff0",
        transition: ".18s",
        p: 0.2,
        "&:hover": {
          boxShadow: "0 2px 18px 0 #ff980099",
        },
      }}
    >
      <Avatar
        src={fotoUrl}
        sx={{
          width: 42,
          height: 42,
          border: "2.5px solid #ff9800",
          boxShadow: "0 2px 6px #ff980033",
        }}
      />
    </IconButton>

    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={handleMenuClose}
      TransitionComponent={Fade}
      PaperProps={{
        elevation: 6,
        sx: {
          background: "rgba(255,255,255,0.96)",
          minWidth: "220px",
          boxShadow: "0 4px 24px 0 #ff980033",
          borderRadius: "18px",
          mt: 1.5,
          px: 1,
          py: 1,
        },
      }}
    >
      <Paper elevation={0} sx={{ background: "none", boxShadow: "none", mb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", p: 1.2 }}>
          <Avatar
            src={fotoUrl}
            sx={{ width: 48, height: 48, mr: 2, border: "2px solid #ff9800" }}
          />
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" color="#1c3958">
              {nombres || "Nombre"} {apellido || ""}
            </Typography>
            <Typography variant="body2" color="#777">
              {tipoUsuario || "Administrador"}
            </Typography>
          </Box>
        </Box>
      </Paper>
      <Divider sx={{ my: 0.5 }} />
      <MenuItem onClick={goToProfile} sx={{ borderRadius: 2 }}>
        <PersonIcon sx={{ mr: 1, color: "#1c3958" }} /> Perfil
      </MenuItem>
      <MenuItem onClick={() => {}} sx={{ borderRadius: 2 }}>
        <SettingsIcon sx={{ mr: 1, color: "#1c3958" }} /> Configuración
      </MenuItem>
      <Divider sx={{ my: 0.5 }} />
      <MenuItem
        onClick={handleSignOut}
        sx={{
          color: "red",
          fontWeight: 600,
          borderRadius: 2,
          "&:hover": {
            bgcolor: "#ffe0e0",
          },
        }}
      >
        <ExitToAppIcon sx={{ mr: 1 }} /> Cerrar Sesión
      </MenuItem>
    </Menu>
  </>
);

export default UserMenu;
