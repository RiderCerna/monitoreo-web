// src/shared/components/ThemeToggle.tsx
"use client";
import { IconButton, Tooltip } from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";

// En ThemeToggle.tsx
type Props = {
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
};
export default function ThemeToggle({ darkMode, setDarkMode }: Props) {
  return (
    <Tooltip title={darkMode ? "Modo claro" : "Modo oscuro"}>
      <IconButton
        sx={{ position: "fixed", top: 16, right: 16, zIndex: 1201 }}
        onClick={() => setDarkMode((m) => !m)}
        color="inherit"
      >
        {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
      </IconButton>
    </Tooltip>
  );
}
