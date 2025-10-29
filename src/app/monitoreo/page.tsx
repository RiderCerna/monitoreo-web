"use client";
import React from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Avatar,
  Stack,
  Chip,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
  Tooltip,
  Divider,
  Fade,
} from "@mui/material";
import {
  LocalShipping as FleetIcon,
  Map as MapIcon,
  WarningAmber as WarningIcon,
  Insights as InsightsIcon,
  DirectionsCar as CarIcon,
  Route as RouteIcon,
  Speed as SpeedIcon,
  Sensors as SensorsIcon,
  InfoOutlined as InfoIcon,
  // PeopleAlt as CrewIcon,
} from "@mui/icons-material";
import { useAuthCtx } from "@/shared/components/AuthProvider";

export default function FleetHome() {
  const { user } = useAuthCtx();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMdDown = useMediaQuery(theme.breakpoints.down("md"));
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  // Acciones rápidas del centro de control
  const quickActions = [
    {
      label: "Mapa en Vivo",
      icon: <MapIcon />,
      color: theme.palette.primary.main,
      href: "/monitor/mapa",
      help: "Visualiza unidades en tiempo real, estado y rumbo.",
    },
    {
      label: "Unidades",
      icon: <CarIcon />,
      color: theme.palette.info.main,
      href: "/monitor/unidades",
      help: "Administra vehículos, conductores y dispositivos.",
    },
    {
      label: "Alertas",
      icon: <WarningIcon />,
      color: theme.palette.error.main,
      href: "/monitor/alertas",
      help: "Revisa alertas activas y configura reglas.",
    },
    {
      label: "Reportes",
      icon: <InsightsIcon />,
      color: theme.palette.warning.main,
      href: "/monitor/reportes",
      help: "Rendimiento, recorridos, tiempos de inactividad.",
    },
  ];

  // KPIs operativos (ejemplo estático; luego los puedes mapear a tus datos)
  const metrics = [
    {
      title: "Unidades Online",
      value: "18 / 24",
      change: "+2",
      icon: <SensorsIcon />,
      color: theme.palette.success.main,
    },
    {
      title: "Alertas Activas",
      value: "5",
      change: undefined,
      icon: <WarningIcon />,
      color: theme.palette.error.main,
    },
    {
      title: "Velocidad Promedio",
      value: "58 km/h",
      change: "+4%",
      icon: <SpeedIcon />,
      color: theme.palette.info.main,
    },
    {
      title: "Rutas Hoy",
      value: "32",
      change: "+7%",
      icon: <RouteIcon />,
      color: theme.palette.primary.main,
    },
  ];

  const novedades = [
    { text: "Soporte de geocercas con polígonos y rutas preferidas.", isNew: true },
    { text: "Detección de inactividad y ralentí prolongado.", isNew: true },
    { text: "Integración Teltonika con TLS y reintentos automáticos.", isNew: false },
    { text: "Exportación de recorridos a CSV/GPX y reporte PDF.", isNew: false },
  ];

  return (
    <Box
      className="custom-scroll"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: { xs: 1.5, sm: 3, md: 4 },
        justifyContent: "center",
        alignItems: "center",
        minHeight: 350,
        maxHeight: "calc(98vh - 80px)",
        overflowY: "auto",
        px: { xs: 0, sm: 0.5 },
        py: { xs: 1, md: 2 },
      }}
    >
      <Stack spacing={4} sx={{ width: "90%" }} maxWidth="1500px" mx="auto" px={2}>
        {/* Cabecera */}
        <Paper
          elevation={!isDark ? 3 : 0}
          sx={{
            p: { xs: 2.5, sm: 2 },
            borderRadius: 2,
            textAlign: "center",
            bgcolor: isDark ? "background.paper" : "common.white",
          }}
        >
          <Avatar
            sx={{
              mx: "auto",
              mb: 2,
              width: 60,
              height: 60,
              border: `3px solid ${
                isDark ? theme.palette.primary.light : theme.palette.primary.main
              }`,
            }}
          >
            <FleetIcon
              fontSize="large"
              sx={{ color: isDark ? theme.palette.primary.light : theme.palette.primary.main }}
            />
          </Avatar>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            ¡Hola{user?.nombres ? `, ${user.nombres}` : ""}!
          </Typography>
          <Typography color="text.secondary" fontSize={isSmDown ? 15 : 18}>
            Bienvenido al Centro de Monitoreo Vehicular. Gestiona unidades, rutas y alertas en tiempo real.
          </Typography>
        </Paper>

        {/* Contenido principal */}
        <Box>
          <Fade in timeout={400}>
            <Typography
              variant={isSmDown ? "h6" : "h5"}
              fontWeight="bold"
              textAlign="center"
              mb={1}
              color={isDark ? theme.palette.primary.light : theme.palette.primary.main}
            >
              ¿Qué necesitas hoy?
            </Typography>
          </Fade>

          {/* Botones de acción */}
          <Stack
            direction={isMdDown ? "column" : "row"}
            spacing={2}
            useFlexGap
            flexWrap="wrap"
            justifyContent="center"
            mb={4}
          >
            {quickActions.map((a) => (
              <Tooltip key={a.label} title={a.help} arrow>
                <Button
                  href={a.href}
                  variant="contained"
                  startIcon={a.icon}
                  sx={{
                    bgcolor: a.color,
                    color: "#fff",
                    borderRadius: 2,
                    fontWeight: 700,
                    minWidth: 200,
                    py: 1.5,
                    boxShadow: theme.shadows[2],
                    transition: theme.transitions.create(["box-shadow", "transform"], { duration: 200 }),
                    "&:hover": { boxShadow: theme.shadows[6], transform: "translateY(-2px)" },
                  }}
                  aria-label={a.label}
                >
                  {a.label}
                </Button>
              </Tooltip>
            ))}
          </Stack>

          {/* KPI cards */}
          <Stack direction="row" useFlexGap spacing={2} flexWrap="wrap" justifyContent="center" mb={3}>
            {metrics.map((m, i) => (
              <Card
                key={i}
                sx={{
                  flex: "1 1 220px",
                  borderRadius: 2,
                  boxShadow: theme.shadows[2],
                  transition: "transform .2s, box-shadow .2s",
                  "&:hover": { transform: "translateY(-3px)", boxShadow: theme.shadows[4] },
                  p: 1,
                }}
              >
                <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar sx={{ bgcolor: m.color + "33", color: m.color, width: 44, height: 44 }}>
                    {m.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {m.title}
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" sx={{ color: m.color }}>
                      {m.value}
                      {m.change && (
                        <Chip
                          label={m.change}
                          size="small"
                          sx={{
                            ml: 1,
                            bgcolor: theme.palette.success.main,
                            color: "#fff",
                            fontWeight: 700,
                            height: 22,
                          }}
                        />
                      )}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>

          {/* Novedades & Actualizaciones */}
          <Fade in timeout={500}>
            <Card
              sx={{
                borderRadius: 0.5,
                boxShadow: theme.shadows[2],
                "&:hover": { boxShadow: theme.shadows[4] },
                p: 2,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
                <InfoIcon color="primary" />
                <Typography variant="h6" fontWeight="bold">
                  Novedades & Actualizaciones
                </Typography>
              </Stack>
              <Divider sx={{ mb: 2 }} />

              <Box
                sx={{
                  maxHeight: 150,
                  overflowY: "auto",
                  overscrollBehavior: "contain",
                  pr: 1,
                }}
              >
                <Stack spacing={1}>
                  {novedades.map((n, idx) => (
                    <Stack key={idx} direction="row" spacing={1} alignItems="center">
                      {n.isNew && <Chip label="Nuevo" size="small" color="primary" />}
                      <Typography variant="body1">{n.text}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Card>
          </Fade>
        </Box>

        {/* Footer opcional con info del equipo/soporte */}
        {/* <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" pb={2}>
          <CrewIcon sx={{ fontSize: 20, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            Centro de Control · Monitoreo 24/7
          </Typography>
        </Stack> */}
      </Stack>
    </Box>
  );
}
