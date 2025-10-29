// src/theme.ts
import { createTheme } from "@mui/material/styles";

const paletteBase = {
  // Azules tecnológicos (marca/acciones)
  primaryMain: "#0077B6",
  primaryLight: "#0096C7",
  primaryDark: "#023E8A",

  // Alertas/incidencias
  secondaryMain: "#E63946",
  secondaryLight: "#FF6B6B",
  secondaryDark: "#9B2226",

  // Estados y énfasis (online/ok)
  accentMain: "#06D6A0",
  accentLight: "#70E6C2",
  accentDark: "#038C73",

  // Neutros
  white: "#F8FAFC",
  black: "#0B132B",

  // Grises UI
  grayLight: "#F1F5F9",
  gray: "#E2E8F0",
  grayMedium: "#94A3B8",
  grayDark: "#475569",

  // Estados
  success: "#06D6A0",
  warning: "#FFD166",
  info: "#118AB2",
  error: "#E63946",

  // Divisores dark
  dividerDark: "#2C3145",
};

// Radio menos redondeado para una UI profesional
const borderRadiusValue = 18;

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: paletteBase.primaryMain,
      light: paletteBase.primaryLight,
      dark: paletteBase.primaryDark,
      contrastText: paletteBase.white,
    },
    secondary: {
      main: paletteBase.secondaryMain,
      light: paletteBase.secondaryLight,
      dark: paletteBase.secondaryDark,
      contrastText: paletteBase.white,
    },
    background: {
      default: paletteBase.grayLight, // Layout/fondo claro
      paper: paletteBase.white,       // Tarjetas/paneles
    },
    text: {
      primary: paletteBase.primaryDark, // Títulos azules profundos
      secondary: paletteBase.grayDark,  // Cuerpo/soporte
      disabled: paletteBase.grayMedium,
    },
    success: { main: paletteBase.success },
    warning: { main: paletteBase.warning },
    info: { main: paletteBase.info },
    error: { main: paletteBase.error },
    divider: paletteBase.gray, // separadores sutiles
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  shape: {
    borderRadius: borderRadiusValue,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          fontWeight: 700,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          // Sombra nítida para UI operativa
          boxShadow: "0 2px 10px rgba(2, 62, 138, 0.15)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: `0 0 ${borderRadiusValue}px ${borderRadiusValue}px`,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          fontWeight: 600,
        },
      },
    },
  },
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: paletteBase.primaryLight, // mejor legibilidad en dark
      light: paletteBase.primaryMain,
      dark: paletteBase.primaryDark,
      contrastText: paletteBase.white,
    },
    secondary: {
      main: paletteBase.secondaryMain,
      light: paletteBase.secondaryLight,
      dark: paletteBase.secondaryDark,
      contrastText: paletteBase.white,
    },
    background: {
      default: paletteBase.black,   // #0B132B — ideal para mapas y turnos nocturnos
      paper: "#1C2541",             // paneles/pistas
    },
    text: {
      primary: "#E0E6ED",           // alto contraste
      secondary: "#A9BCD0",
      disabled: "#6C7A89",
    },
    success: { main: paletteBase.success },
    warning: { main: paletteBase.warning },
    info: { main: paletteBase.info },
    error: { main: paletteBase.error },
    divider: paletteBase.dividerDark,
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  shape: {
    borderRadius: borderRadiusValue,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          fontWeight: 700,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue + 2,
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          // Sombra profunda sin saturar (mejor en dark)
          boxShadow: "0 6px 28px rgba(18, 30, 49, 0.45)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: `0 0 ${borderRadiusValue}px ${borderRadiusValue}px`,
          background: "rgba(20, 29, 40, 0.97)",
          backdropFilter: "saturate(110%) blur(6px)",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: borderRadiusValue,
          fontWeight: 600,
        },
      },
    },
  },
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
});
