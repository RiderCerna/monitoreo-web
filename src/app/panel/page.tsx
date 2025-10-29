"use client";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  useTheme,
} from "@mui/material";
import { motion } from "framer-motion";
import StoreMallDirectoryIcon from "@mui/icons-material/StoreMallDirectory";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import GroupsIcon from "@mui/icons-material/Groups";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import Header from "@/shared/components/Header";
import { useThemeMode } from "@/shared/components/ThemeProviderClient";
import '../../styles/scrollstyle.css'

// --- Tipado del módulo
interface Modulo {
  nombre: string;
  descripcion: string;
  ruta: string;
  icono: React.ReactNode;
  colorFondo?: string; // Para personalizar el color del círculo
}

// --- Módulos del sistema
const MODULOS: Modulo[] = [
  {
    nombre: "Ecommerce Admin",
    descripcion: "Gestiona tu tienda online de manera profesional y eficiente.",
    ruta: "/ecommerce",
    icono: <StoreMallDirectoryIcon sx={{ fontSize: 36, color: "#5daaff" }} />,
    colorFondo: "#e3f2fd",
  },
  {
    nombre: "POS",
    descripcion: "Controla tu punto de venta físico, ventas y stock al instante.",
    ruta: "/pos",
    icono: <PointOfSaleIcon sx={{ fontSize: 36, color: "#ff9800" }} />,
    colorFondo: "#fff8e1",
  },
  {
    nombre: "Ventas",
    descripcion: "Gestiona y revisa tus ventas desde todos los canales.",
    ruta: "/ventas",
    icono: <ShoppingCartIcon sx={{ fontSize: 36, color: "#43a047" }} />,
    colorFondo: "#e8f5e9",
  },
  {
    nombre: "CRM",
    descripcion: "Administra tus clientes, contactos y oportunidades.",
    ruta: "/crm",
    icono: <GroupsIcon sx={{ fontSize: 36, color: "#4caf50" }} />,
    colorFondo: "#e9fbe7",
  },
  {
    nombre: "Contable",
    descripcion: "Gestiona la contabilidad de tu negocio sin complicaciones.",
    ruta: "/contable",
    icono: <AccountBalanceIcon sx={{ fontSize: 36, color: "#a1887f" }} />,
    colorFondo: "#f5e7e2",
  },
  {
    nombre: "Facturación",
    descripcion: "Emite y controla tus facturas electrónicas y boletas.",
    ruta: "/facturacion",
    icono: <ReceiptLongIcon sx={{ fontSize: 36, color: "#e57373" }} />,
    colorFondo: "#ffebee",
  },
];

// Card animada, rectangular, moderna y responsiva
const MotionCard = motion(Box);

function ModuleCard({ modulo }: { modulo: Modulo }) {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  return (
    <MotionCard
      initial={{ y: 0, scale: 1 }}
      whileHover={{
        y: -9, scale: 1.045,
        boxShadow: isDark
          ? "0 8px 40px 0 #000a, 0 1.5px 8px 0 #fff2"
          : "0 8px 40px 0 #2578d133, 0 1.5px 8px 0 #b3c0df33",
      }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      tabIndex={0}
      aria-label={`Ingresar al módulo ${modulo.nombre}`}
      onClick={() => router.push(modulo.ruta)}
      sx={{
        width: { xs: "97vw", sm: 290, md: 300 },
        maxWidth: 340,
        minHeight: { xs: 205, sm: 205, md: 220 },
        borderRadius: 3,
        background: isDark ? "#202a37" : "#fafdff",
        border: isDark ? "1.5px solid #2b394f" : "1.5px solid #e3eefa",
        boxShadow: isDark
          ? "0 4px 28px 0 #12213b50, 0 1.5px 8px 0 #fff1"
          : "0 4px 28px 0 #1855910a, 0 1.5px 8px 0 #b3c0df33",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        p: { xs: 2.5, sm: 2.5, md: 2.6 },
        m: 1.4,
        cursor: "pointer",
        transition: "box-shadow .24s, transform .14s",
        outline: "none",
        userSelect: "none",
        "&:focus": {
          border: "2.2px solid #5daaff70",
        },
      }}
    >
      <Box
        sx={{
          mb: 1.4,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: modulo.colorFondo ?? (isDark ? "#233653" : "#f3f6fa"),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 1px 8px #b3c0df14",
          transition: "background 0.18s",
        }}
      >
        {modulo.icono}
      </Box>
      <Typography
        fontWeight={700}
        textAlign="center"
        sx={{
          fontSize: { xs: 17, sm: 18.5, md: 20 },
          mb: 0.7,
          letterSpacing: 0.09,
          color: isDark ? "#fff" : "#1c3958",
          textShadow: isDark ? "0 2px 10px #0005" : undefined,
        }}
      >
        {modulo.nombre}
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: 14.5, sm: 15.2, md: 16 },
          mb: 1.5,
          color: isDark ? "#b5d1fc" : "#54728e",
          minHeight: 38,
          textAlign: "center",
          letterSpacing: 0.01,
        }}
      >
        {modulo.descripcion}
      </Typography>
      <Button
        variant="contained"
        size="medium"
        sx={{
          borderRadius: 4,
          px: 2.6,
          fontWeight: 700,
          fontSize: { xs: 14, sm: 15 },
          boxShadow: "0 2px 7px #1976d233",
          minWidth: 110,
          bgcolor: "#2569c4",
          "&:hover": { bgcolor: "#185591" },
        }}
        onClick={e => {
          e.stopPropagation();
          router.push(modulo.ruta);
        }}
      >
        Ingresar
      </Button>
    </MotionCard>
  );
}

export default function PanelPage() {
  const { darkMode, toggleDarkMode } = useThemeMode();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          darkMode
            ? "linear-gradient(135deg, #212a39 0%, #193356 100%)"
            : "linear-gradient(135deg, #f7fafd 0%, #e3f0ff 100%)",
      }}
    >
      <Header
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        showHamburger={false}
        showModuleMenu
      />

      <Box
        sx={{
          maxWidth: 1320,
          mx: "auto",
          pt: { xs: 10, sm: 10 },
          px: { xs: 1, sm: 2, md: 3 },
        }}
      >
        <Typography
          variant="h4"
          fontWeight="bold"
          color={darkMode ? "#fff" : "#1c3958"}
          textAlign="center"
          sx={{
            letterSpacing: 1,
            textShadow: darkMode
              ? "0 2px 18px #0008"
              : "0 2px 8px #b3c0df33",
            mb: 1,
            fontSize: { xs: 24, sm: 30, md: 36 },
          }}
        >
          ¡Bienvenido a tu Centro de Gestión!
        </Typography>
        <Typography
          variant="subtitle1"
          color={darkMode ? "#9ecbff" : "#3766a6"}
          fontWeight={400}
          letterSpacing={0.35}
          textAlign="center"
          sx={{
            mb: 4,
            fontSize: { xs: 15, sm: 17, md: 19 },
            maxWidth: 730,
            mx: "auto",
            textShadow: darkMode ? "0 2px 8px #0005" : undefined,
          }}
        >
          Selecciona un módulo para comenzar a potenciar tu negocio.
        </Typography>

        <Box
          className="custom-scroll"
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: { xs: 2, sm: 3.5, md: 4.3 },
            justifyContent: "center",
            alignItems: "flex-start",
            minHeight: 340,
            maxHeight: "calc(98vh - 230px)",
            overflowY: "auto",
            px: { xs: 0, sm: 0.5 },
            py: { xs: 1, md: 2 },
          }}
        >
          {MODULOS.map((modulo) => (
            <ModuleCard key={modulo.ruta} modulo={modulo} />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
