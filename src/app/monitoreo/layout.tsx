"use client";
import React from "react";
import Header from "@/shared/components/Header";
import Menu from "@/shared/components/Menu";
import { useMenu } from "@/shared/hooks/useMenu";
import { useThemeMode } from "@/shared/components/ThemeProviderClient";

// ICONOS
import DashboardIcon from "@mui/icons-material/Dashboard";
import MapIcon from "@mui/icons-material/Map";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
// import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
// import PeopleIcon from "@mui/icons-material/People";
import ReplayCircleFilledIcon from "@mui/icons-material/ReplayCircleFilled";
// import WarningAmberIcon from "@mui/icons-material/WarningAmber";
// import FmdGoodIcon from "@mui/icons-material/FmdGood";
// import TimelineIcon from "@mui/icons-material/Timeline";
// import BusinessIcon from "@mui/icons-material/Business";
// import BadgeIcon from "@mui/icons-material/Badge";
// import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
// import SettingsIcon from "@mui/icons-material/Settings";
// import LanIcon from "@mui/icons-material/Lan";
// import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
// import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
// import GpsFixedIcon from "@mui/icons-material/GpsFixed";
// import AssessmentIcon from "@mui/icons-material/Assessment";
// import LinkIcon from "@mui/icons-material/Link";

// =====================================================
// 1) Tipos internos (con metadata) y menú base
// =====================================================
type Role = "owner" | "admin" | "ops" | "viewer";
type FeatureFlag = "biPanel" | "iotIntegrations" | "fuelModule" | "maintenance" | "geofences";

type AppMenuItem = {
  label: string;
  icon: React.ReactNode;       // obligatorio
  path?: string;               // se permite undefined SOLO en secciones con submenu
  submenu?: AppMenuItem[];
  roles?: Role[];
  featureFlags?: FeatureFlag[];
  badgeKey?: "alerts" | "pendingTasks" | "devicesOffline";
  badgeCount?: number;         // se inyecta en runtime
};

const baseMenu: AppMenuItem[] = [
  { label: "Inicio", path: "/monitoreo", icon: <DashboardIcon /> },

  {
    label: "Operación",
    icon: <MapIcon />,
    submenu: [
      { label: "Mapa en vivo", path: "/monitoreo/mapa", icon: <MapIcon /> },
      { label: "Reproductor", path: "/monitoreo/reproductor", icon: <ReplayCircleFilledIcon /> },
      // { label: "Telemetría", path: "/monitoreo/tracks", icon: <GpsFixedIcon /> },
      // { label: "Bitácoras", path: "/monitoreo/bitacoras", icon: <ReceiptLongIcon /> },
    ],
  },

  {
    label: "Registros",
    icon: <DirectionsCarIcon />,
    submenu: [
      { label: "Unidades", path: "/monitoreo/unidades", icon: <DirectionsCarIcon /> },
      // { label: "Dispositivos (GPS)", path: "/monitoreo/dispositivos", icon: <PrecisionManufacturingIcon /> },
      // { label: "Conductores", path: "/monitoreo/conductores", icon: <PeopleIcon /> },
      // { label: "Propietarios/Empresas", path: "/monitoreo/empresas", icon: <BusinessIcon /> },
    ],
  },

  // {
  //   label: "Vinculaciones",
  //   icon: <LinkIcon />,
  //   submenu: [
  //     { label: "Unidad ↔ GPS", path: "/monitoreo/vinculos/unidad-gps", icon: <PrecisionManufacturingIcon /> },
  //     { label: "Unidad ↔ Conductor", path: "/monitoreo/vinculos/unidad-conductor", icon: <PeopleIcon /> },
  //   ],
  // },

  // {
  //   label: "Seguridad",
  //   icon: <WarningAmberIcon />,
  //   submenu: [
  //     { label: "Alertas", path: "/monitoreo/alertas", icon: <WarningAmberIcon />, badgeKey: "alerts" },
  //     { label: "Geocercas", path: "/monitoreo/geocercas", icon: <FmdGoodIcon />, featureFlags: ["geofences"] },
  //   ],
  // },

  // {
  //   label: "Mantenimiento & Combustible",
  //   icon: <LocalGasStationIcon />,
  //   submenu: [
  //     { label: "Combustible", path: "/monitoreo/combustible", icon: <LocalGasStationIcon />, featureFlags: ["fuelModule"] },
  //     { label: "Mantenimiento", path: "/monitoreo/mantenimiento", icon: <ReceiptLongIcon />, featureFlags: ["maintenance"] },
  //   ],
  // },

  // {
  //   label: "Análisis",
  //   icon: <TimelineIcon />,
  //   submenu: [
  //     { label: "Reportes", path: "/monitoreo/reportes", icon: <AssessmentIcon /> },
  //     { label: "Panel BI", path: "/monitoreo/bi", icon: <TimelineIcon />, featureFlags: ["biPanel"] },
  //   ],
  // },

  // {
  //   label: "Administración",
  //   icon: <AdminPanelSettingsIcon />,
  //   submenu: [
  //     { label: "Usuarios", path: "/monitoreo/usuarios", icon: <BadgeIcon />, roles: ["owner", "admin"] },
  //     { label: "Roles y permisos", path: "/monitoreo/roles", icon: <AdminPanelSettingsIcon />, roles: ["owner", "admin"] },
  //   ],
  // },

  // {
  //   label: "Configuración",
  //   icon: <SettingsIcon />,
  //   submenu: [
  //     { label: "Parámetros del sistema", path: "/monitoreo/configuracion", icon: <SettingsIcon />, roles: ["owner", "admin"] },
  //     { label: "Integraciones IoT/Teltonika", path: "/monitoreo/integraciones", icon: <LanIcon />, featureFlags: ["iotIntegrations"], roles: ["owner", "admin"] },
  //   ],
  // },
];

// =====================================================
// 2) Filtro por roles/flags + badges (sobre AppMenuItem)
// =====================================================
const hasAllFlags = (need: FeatureFlag[] | undefined, active: FeatureFlag[]) =>
  !need || need.every(f => active.includes(f));
const hasRole = (allow: Role[] | undefined, role: Role) =>
  !allow || allow.includes(role);

function filterAppMenu(
  items: AppMenuItem[],
  role: Role,
  flags: FeatureFlag[],
  badges: Record<string, number>
): AppMenuItem[] {
  const withBadge = (it: AppMenuItem): AppMenuItem => ({
    ...it,
    badgeCount: it.badgeKey ? badges[it.badgeKey] ?? undefined : it.badgeCount,
  });

  return items
    .filter(it => hasAllFlags(it.featureFlags, flags) && hasRole(it.roles, role))
    .map(it => {
      const children = it.submenu ? filterAppMenu(it.submenu, role, flags, badges) : undefined;
      return withBadge({ ...it, submenu: children });
    })
    .filter(it => (it.submenu ? it.submenu.length > 0 : true));
}

// =====================================================
// 3) ADAPTADOR a la forma estricta que espera <Menu />
//    (SubMenuItem debe tener path: string obligatorio)
// =====================================================
// Estas formas son "compatibles estructuralmente" con lo que espera tu Menu.tsx
type SidebarSubMenuItem = {
  label: string;
  path: string;                // <- obligatorio en submenús
  icon: React.ReactNode;
  badgeCount?: number;
};
type SidebarMenuItem = {
  label: string;
  icon: React.ReactNode;
  path?: string;               // top-level puede no tener path si tiene submenu
  submenu?: SidebarSubMenuItem[];
  badgeCount?: number;
};

function adaptToSidebarMenu(items: AppMenuItem[]): SidebarMenuItem[] {
  return items.map((it) => {
    if (it.submenu && it.submenu.length) {
      // Adaptamos hijos garantizando path obligatorio
      const children: SidebarSubMenuItem[] = it.submenu.map((c) => ({
        label: c.label,
        // Sabemos que los hijos tienen path definido en el baseMenu:
        path: c.path!,                      // <- aseguramos al tipo que existe
        icon: c.icon,
        badgeCount: c.badgeCount,
      }));
      return {
        label: it.label,
        icon: it.icon,
        // it.path puede existir o no; no es necesario para secciones
        path: it.path,
        submenu: children,
        badgeCount: it.badgeCount,
      };
    }
    // Ítem hoja (sin submenu): si no hay path, ponemos "#" para cumplir posible contrato
    return {
      label: it.label,
      icon: it.icon,
      path: it.path ?? "#",
      badgeCount: it.badgeCount,
    };
  });
}

// =====================================================
// 4) Simulaciones de role/flags/badges (conecta a tu store real)
// =====================================================
function useAuthRole(): Role { return "admin"; }
function useActiveFeatureFlags(): FeatureFlag[] { return ["biPanel", "iotIntegrations", "geofences"]; }
function useBadgeCounts(): Record<string, number> { return { alerts: 5, devicesOffline: 2, pendingTasks: 0 }; }

// =====================================================
// 5) Layout principal
// =====================================================
export default function MonitoringLayout({ children }: { children: React.ReactNode }) {
  const { darkMode, toggleDarkMode } = useThemeMode();
  const [isOpen, openMenu, closeMenu] = useMenu(false);

  const role = useAuthRole();
  const flags = useActiveFeatureFlags();
  const badges = useBadgeCounts();

  // 1) Filtras con metadata
  const filtered = React.useMemo(
    () => filterAppMenu(baseMenu, role, flags, badges),
    [role, flags, badges]
  );

  // 2) Adaptas al tipo que espera tu <Menu />
  const menuItems = React.useMemo(
    () => adaptToSidebarMenu(filtered),
    [filtered]
  );

  return (
    <>
      <Header
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        openMenu={openMenu}
        showHamburger={true}
        showModuleMenu={true}
      />
      {/* Asegúrate de que tu <Menu /> pueda leer opcionalmente item.badgeCount para dibujar chips */}
      <Menu isOpen={isOpen} closeMenu={closeMenu} menuItems={menuItems} />
      <main
        style={{
          paddingTop: 75,
          margin: "auto",
          maxWidth: "99%",
          minHeight: "calc(100vh - 120px)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </main>
    </>
  );
}
