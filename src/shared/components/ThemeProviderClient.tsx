// src/shared/components/ThemeProviderClient.tsx
"use client";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { createContext, useContext, useState, useEffect } from "react";
import { lightTheme, darkTheme } from "@/theme";
import ThemeToggle from "./ThemeToggle";

// 1. Crea el contexto
type ThemeModeContextType = {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  toggleDarkMode: () => void;
};
const ThemeModeContext = createContext<ThemeModeContextType>({
  darkMode: false,
  setDarkMode: () => {},
  toggleDarkMode: () => {},
});

// 2. Exporta un custom hook
export function useThemeMode() {
  return useContext(ThemeModeContext);
}

// 3. El provider principal
export default function ThemeProviderClient({
  children,
  hideToggle = false,
}: {
  children: React.ReactNode;
  hideToggle?: boolean;
}) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode) setDarkMode(savedMode === "true");
  }, []);
  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  const theme = darkMode ? darkTheme : lightTheme;
  const toggleDarkMode = () => setDarkMode((v) => !v);

  return (
    <ThemeModeContext.Provider value={{ darkMode, setDarkMode, toggleDarkMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {!hideToggle && (
          <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
        )}
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
