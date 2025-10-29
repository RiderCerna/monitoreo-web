// src/shared/components/FloatingFab.tsx
import React from "react";
import { Fab, Box, SxProps, Theme } from "@mui/material";

type FloatingFabProps = {
  onClick: () => void;
  icon: React.ReactNode;
  label?: string;
  sx?: SxProps<Theme>;
};

export const FloatingFab = ({ onClick, icon, label, sx }: FloatingFabProps) => (
  <Box
    sx={{
      position: "fixed",
      bottom: 30,
      right: 30,
      display: { xs: "flex", sm: "none" },
      zIndex: 1200,
      ...sx,
    }}
  >
    <Fab color="primary" aria-label={label || "Agregar"} onClick={onClick}>
      {icon}
    </Fab>
  </Box>
);
