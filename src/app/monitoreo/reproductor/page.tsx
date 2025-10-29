"use client";

import React from "react";
import {
  Box,
  Stack,
  Paper,
  IconButton,
  TextField,
  Button,
  Typography,
  Tooltip,
  GlobalStyles,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  ButtonGroup,
  useTheme,
  // CircularProgress,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import SpeedIcon from "@mui/icons-material/Speed";
import MapIcon from "@mui/icons-material/Map";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { alpha } from "@mui/material/styles";
import type * as L from "leaflet";
import { buildCarIcon } from "@/shared/map/buildCarIcon";
import { Loading } from "@/shared/components/Loading";
import { useAuthCtx } from "@/shared/components/AuthProvider";

/* ================= Tipos ================= */

// Frames de la ruta
export type Frame = {
  t: string; // "YYYY-MM-DDTHH:MM:SS"
  lat: number;
  lon: number;
  speed: number;
  heading: number;
  ignition: boolean;
  movement: boolean;
  ext_v: number;
  bat_v: number;
  bat_a: number;
  gsm_signal: number;
  gnss_status: number;
  pdop: number;
  hdop: number;
};

// Parámetros para el fetch de frames
export type FetchParams = {
  imei: string;
  from: string; // "YYYY-MM-DD HH:MM:SS"
  to: string; // "YYYY-MM-DD HH:MM:SS"
};

// Dispositivos del endpoint de IMEIs
export type GpsDevice = {
  client_id: number;
  imei: string;
  vendor: string | null;
  model: string | null;
  status: string | null;
  is_active: boolean;
  id: number;
  plate: string;
  created_at: string;
  updated_at: string;
};

export type GpsDevicesResponse = {
  sucess?: boolean; // viene mal escrito en el backend
  success?: boolean; // por si lo corrigen
  content: GpsDevice[];
  error: string | null;
};

/* ================ Const & Utils ================ */

const FRAMES_BASE = "https://mapa-webapi.henrycerna.com"; // API pública para frames
const FRAMES_PATH = "/api/ruta/frames/raw";

/* DEVICES_* desde .env (base) */
const DEVICES_BASE =
  process.env.NEXT_PUBLIC_MAPA_API_BASE ?? "https://mapa-webapi.henrycerna.com";
// Path fijo /gps (como lo tienes ahora)
// const DEVICES_PATH = process.env.NEXT_PUBLIC_DEVICES_PATH ?? "/gps";

const PAGE_LIMIT = 50;
const PAGE_OFFSET = 0;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// datetime-local helpers (sin zona horaria)
const pad2 = (n: number) => String(n).padStart(2, "0");
const toLocalDT = (d: Date) => {
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth() + 1);
  const dd = pad2(d.getDate());
  const hh = pad2(d.getHours());
  const mi = pad2(d.getMinutes());
  const ss = pad2(d.getSeconds());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`;
};

const buildFramesUrl = ({ imei, from, to }: FetchParams): string => {
  const q = new URLSearchParams({ imei, from, to });
  return `${FRAMES_BASE}${FRAMES_PATH}?${q.toString()}`;
};

const buildDevicesUrl = (clientId: number, limit: number, offset: number): string => {
  const q = new URLSearchParams({
    client_id: String(clientId),
    limit: String(limit),
    offset: String(offset),
  });
  return `${DEVICES_BASE}/gps?${q.toString()}`;
};

/* ================== Componente ================== */

type ImeiOption = { value: string; label: string }; // ⬅️ NUEVO

export default function PlayerRutaPage() {
  const theme = useTheme();
  const { user } = useAuthCtx();

  const CLIENT_ID = React.useMemo(
    () => user?.clientes?.[0]?.id ?? 0,
    [user?.clientes]
  );

  // ---- IMEIs desde API ----
  const [imeiOptions, setImeiOptions] = React.useState<ImeiOption[]>([]); // ⬅️ CAMBIO (antes string[])
  const [imeisLoading, setImeisLoading] = React.useState<boolean>(false);
  const [imeisError, setImeisError] = React.useState<string | null>(null);

  // Fechas por defecto
  const now = React.useMemo(() => new Date(), []);
  const yesterday = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // --- Filtros controlados ---
  const [imei, setImei] = React.useState<string>("");
  const [from, setFrom] = React.useState<string>(toLocalDT(yesterday));
  const [to, setTo] = React.useState<string>(toLocalDT(now));

  // --- Data de frames ---
  const [frames, setFrames] = React.useState<Frame[]>([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  // --- Player ---
  const [idx, setIdx] = React.useState<number>(0);
  const [playing, setPlaying] = React.useState<boolean>(false);
  const [speedMul, setSpeedMul] = React.useState<1 | 2 | 4 | 8>(1);

  // --- Leaflet ---
  const mapRef = React.useRef<L.Map | null>(null);
  const LRef = React.useRef<typeof import("leaflet") | null>(null);
  const layerRef = React.useRef<L.LayerGroup | null>(null);
  const markerRef = React.useRef<L.Marker | null>(null);
  const lineRef = React.useRef<L.Polyline | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const initializedRef = React.useRef<boolean>(false);

  // Timeline drag
  const timelineRef = React.useRef<HTMLDivElement | null>(null);
  const draggingRef = React.useRef<boolean>(false);

  // Cargar estilos de Leaflet solo una vez
  React.useEffect(() => {
    (async () => {
      await import("leaflet/dist/leaflet.css");
    })();
  }, []);

  // Inicializar Leaflet
  React.useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let cancelled = false;
    (async () => {
      const Lmod = (await import("leaflet")) as typeof import("leaflet");
      if (cancelled) return;
      LRef.current = Lmod;

      if (!containerRef.current) return;
      const map = Lmod.map(containerRef.current, {
        center: [-12.06, -77.04],
        zoom: 13,
        preferCanvas: true,
      });
      mapRef.current = map;

      Lmod.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      layerRef.current = Lmod.layerGroup().addTo(map);
    })();

    return () => {
      cancelled = true;
      try {
        mapRef.current?.remove();
      } catch {}
      mapRef.current = null;
      lineRef.current = null;
      markerRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Popup HTML (compacto)
  const popupHTML = (f: Frame): string => {
    const fecha = new Intl.DateTimeFormat(undefined, {
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date(f.t));
    return `
    <div class="mini-card">
      <div class="mini-card__row"><span class="k">Fecha</span><span class="v">${fecha}</span></div>
      <div class="mini-card__row"><span class="k">Posición</span><span class="v">${f.lat.toFixed(6)}, ${f.lon.toFixed(6)}</span></div>
      <div class="mini-card__row"><span class="k">Velocidad</span><span class="v">${Math.round(f.speed)} km/h</span></div>
      <div class="mini-card__row"><span class="k">Rumbo</span><span class="v">${Math.round(f.heading)}°</span></div>
      <div class="mini-card__row"><span class="k">Ignición</span><span class="v">${f.ignition ? "ON" : "OFF"}</span></div>
      <div class="mini-card__row"><span class="k">Movimiento</span><span class="v">${f.movement ? "Sí" : "No"}</span></div>
      <div class="mini-card__row"><span class="k">Ext V</span><span class="v">${f.ext_v?.toFixed(3)} V</span></div>
      <div class="mini-card__row"><span class="k">Bat V</span><span class="v">${f.bat_v?.toFixed(3)} V</span></div>
      <div class="mini-card__row"><span class="k">GSM</span><span class="v">${f.gsm_signal}</span></div>
      <div class="mini-card__row"><span class="k">PDOP</span><span class="v">${f.pdop}</span></div>
      <div class="mini-card__row"><span class="k">HDOP</span><span class="v">${f.hdop}</span></div>
    </div>`;
  };

  // Pintar ruta en el mapa
  const renderRoute = React.useCallback(
    async (list: Frame[]) => {
      const Lmod = LRef.current;
      const map = mapRef.current;
      const layer = layerRef.current;
      if (!Lmod || !map || !layer) return;

      // limpiar
      layer.clearLayers();
      lineRef.current = null;
      markerRef.current = null;

      if (list.length === 0) return;

      const latlngs = list.map((f) => Lmod.latLng(f.lat, f.lon));
      const bounds = Lmod.latLngBounds(latlngs);
      const line = Lmod.polyline(latlngs, { weight: 4, opacity: 0.95 });
      line.addTo(layer);
      lineRef.current = line;

      // Primer punto
      const first = list[0];
      const icon = await buildCarIcon(Lmod, theme, "online", first.heading);
      const marker = Lmod.marker([first.lat, first.lon], {
        icon: icon ?? undefined,
      });
      marker.bindPopup(popupHTML(first), {
        className: "mini-popup",
        autoPan: true,
        closeButton: true,
      });
      marker.addTo(layer);
      markerRef.current = marker;

      try {
        map.fitBounds(bounds.pad(0.12));
      } catch {}
      try {
        marker.openPopup();
      } catch {}
    },
    [theme]
  );

  // Mover marcador en animación
  const moveMarker = React.useCallback(
    async (i: number) => {
      const f = frames[i];
      const Lmod = LRef.current;
      const marker = markerRef.current;
      const map = mapRef.current;
      if (!f || !Lmod || !marker || !map) return;

      marker.setLatLng(Lmod.latLng(f.lat, f.lon));
      const icon = await buildCarIcon(Lmod, theme, "online", f.heading);
      if (icon) marker.setIcon(icon);

      if ((marker as unknown as { isPopupOpen?: () => boolean }).isPopupOpen?.()) {
        marker.setPopupContent(popupHTML(f));
      }

      map.panTo([f.lat, f.lon], { animate: true });
    },
    [frames, theme]
  );

  // Reproductor (tick)
  React.useEffect(() => {
    if (!playing || frames.length === 0) return;
    const baseMs = 600;
    const interval = Math.max(60, Math.floor(baseMs / speedMul));
    const id = setInterval(() => {
      setIdx((prev) =>
        prev + 1 >= frames.length ? frames.length - 1 : prev + 1
      );
    }, interval);
    return () => clearInterval(id);
  }, [playing, frames.length, speedMul]);

  // Cuando cambia el índice, mover marcador
  React.useEffect(() => {
    (async () => {
      await moveMarker(idx);
    })();
  }, [idx, moveMarker]);

  // Fetch de FRAMES
  const onFetchFrames = async () => {
    if (!imei) return; // no hay IMEI aún
    setLoading(true);
    setError(null);
    try {
      const fmt = (s: string) => s.replace("T", " "); // datetime-local → "YYYY-MM-DD HH:MM:SS"
      const url = buildFramesUrl({ imei, from: fmt(from), to: fmt(to) });

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Frame[];

      setFrames(data);
      setIdx(0);
      setPlaying(false);
      await renderRoute(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error desconocido";
      setError(msg);
      setFrames([]);
      setIdx(0);
      setPlaying(false);
      layerRef.current?.clearLayers();
    } finally {
      setLoading(false);
    }
  };

  /* Cargar IMEIs solo cuando CLIENT_ID > 0 y cuando cambie */
  React.useEffect(() => {
    if (!CLIENT_ID || CLIENT_ID <= 0) {
      setImeiOptions([]);
      setImei("");
      return;
    }

    const ac = new AbortController();
    (async () => {
      setImeisLoading(true);
      setImeisError(null);
      try {
        const url = buildDevicesUrl(CLIENT_ID, PAGE_LIMIT, PAGE_OFFSET);
        const res = await fetch(url, {
          signal: ac.signal,
          headers: { accept: "application/json" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as GpsDevicesResponse;

        const ok = (json.success ?? json.sucess ?? false) as boolean;
        if (!ok && !json.content) {
          throw new Error(json.error || "Respuesta inválida del servidor");
        }

        // ⬇️ construir opciones: value=IMEI (lo que envías), label="IMEI · Modelo"
        const list: ImeiOption[] = (json.content || [])
          .filter((d) => d && d.imei)
          .map((d) => ({
            value: d.imei,
            label: d.model ? `${d.plate} · ${d.imei} (${d.model})` : d.imei,
          }));

        setImeiOptions(list);
        setImei((prev) => prev || (list[0]?.value ?? ""));
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Error desconocido";
        setImeisError(msg);
        setImeiOptions([]);
        setImei("");
      } finally {
        setImeisLoading(false);
      }
    })();

    return () => ac.abort();
  }, [CLIENT_ID]);

  // Timeline drag
  const updateIdxFromPointer = React.useCallback(
    (clientX: number) => {
      const el = timelineRef.current;
      if (!el || frames.length <= 1) return;
      const rect = el.getBoundingClientRect();
      const rel = clamp((clientX - rect.left) / rect.width, 0, 1);
      const i = Math.round(rel * (frames.length - 1));
      setIdx(i);
    },
    [frames.length]
  );

  const onPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (frames.length === 0) return;
    draggingRef.current = true;
    (ev.currentTarget as HTMLDivElement).setPointerCapture(ev.pointerId);
    updateIdxFromPointer(ev.clientX);
    setPlaying(false);
  };
  const onPointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateIdxFromPointer(ev.clientX);
  };
  const onPointerUp = (ev: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      (ev.currentTarget as HTMLDivElement).releasePointerCapture(ev.pointerId);
    } catch {}
  };

  const fmtTs = (iso?: string): string => {
    if (!iso) return "—";
    try {
      const dt = new Date(iso);
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "short",
        timeStyle: "medium",
      }).format(dt);
    } catch {
      return "—";
    }
  };

  const progressPct =
    frames.length > 1 ? (idx / (frames.length - 1)) * 100 : 0;

  return (
    <Stack spacing={1.25} pb={1} sx={{ mt: { xs: 1.5, md: 2.5 } }}>
      <GlobalStyles
        styles={(t) => ({
          ":root": { "--inset-bottom": "max(env(safe-area-inset-bottom), 12px)" },

          /* Caja del mapa (deja hueco para el reproductor fijo) */
          "#player-map": {
            position: "relative",
            height: "70vh",
            minHeight: 420,
            borderRadius: 12,
            overflow: "hidden",
            border: "1px solid",
            borderColor: t.palette.divider,
            boxShadow: "0 6px 24px rgba(0,0,0,.12)",
            paddingBottom: "92px", // hueco para el panel fijo
          },

          /* Panel reproductor fijo */
          ".player-fixed": {
            position: "fixed",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: "var(--inset-bottom)",
            zIndex: 4000,
            width: "clamp(300px, 92vw, 1140px)",
            backdropFilter: "saturate(120%) blur(8px)",
            background: alpha(t.palette.background.paper, 0.92),
            border: `1px solid ${alpha(t.palette.divider, 0.9)}`,
            borderRadius: 14,
            boxShadow: "0 10px 24px rgba(0,0,0,.2)",
            padding: "10px 12px",
          },

          /* Timeline */
          ".timeline": {
            position: "relative",
            height: 12,
            borderRadius: 999,
            background: alpha(t.palette.text.primary, 0.12),
            border: `1px solid ${alpha(t.palette.text.primary, 0.18)}`,
            cursor: "pointer",
            userSelect: "none",
            touchAction: "none",
          },
          ".timeline__bar": {
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            borderRadius: 999,
            background: t.palette.primary.main,
            transition: "width .06s linear",
          },
          ".timeline__thumb": {
            position: "absolute",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 14,
            height: 14,
            borderRadius: 999,
            background: t.palette.primary.contrastText,
            border: `3px solid ${t.palette.primary.main}`,
            boxShadow: "0 2px 8px rgba(0,0,0,.25)",
            pointerEvents: "none",
          },

          /* Popup compacto */
          ".mini-popup .leaflet-popup-content-wrapper": {
            background: "transparent",
            border: "none",
            boxShadow: "none",
            padding: 0,
          },
          ".mini-popup .leaflet-popup-content": { margin: 0 },
          ".mini-popup .leaflet-popup-tip": { display: "none" },

          ".mini-card": {
            position: "relative",
            minWidth: 240,
            maxWidth: 320,
            background: `linear-gradient(180deg, ${alpha(
              t.palette.background.paper,
              0.85
            )}, ${alpha(t.palette.background.paper, 0.96)})`,
            border: `1px solid ${alpha(t.palette.divider, 0.9)}`,
            borderRadius: 12,
            boxShadow: "0 12px 26px rgba(0,0,0,.22)",
            overflow: "hidden",
            padding: "10px 12px 6px",
          },
          ".mini-card::after": {
            content: '""',
            position: "absolute",
            bottom: -6,
            left: "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: 12,
            height: 12,
            background: alpha(t.palette.background.paper, 0.96),
            borderLeft: `1px solid ${alpha(t.palette.divider, 0.9)}`,
            borderBottom: `1px solid ${alpha(t.palette.divider, 0.9)}`,
            boxShadow: "0 6px 16px rgba(0,0,0,.2)",
          },
          ".mini-card__row": {
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            columnGap: 10,
            rowGap: 4,
            alignItems: "center",
            fontSize: 12.5,
            lineHeight: 1.4,
            padding: "1px 0",
          },
          ".mini-card__row .k": { color: t.palette.text.secondary },
          ".mini-card__row .v": {
            color: t.palette.text.primary,
            fontWeight: 600,
          },
        })}
      />

      {/* Sección 1: Filtros (colapsable) */}
      <Accordion defaultExpanded sx={{ borderRadius: 2, position: "relative", zIndex: 2 }} disableGutters>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1" fontWeight={800}>
            Opciones de búsqueda
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.25}
            alignItems={{ xs: "stretch", md: "center" }}
          >
            <FormControl
              size="small"
              sx={{ minWidth: 220, width: { xs: "100%", md: 260 } }}
            >
              <InputLabel id="vehiculo-label">Vehículo</InputLabel>
              <Select
                labelId="vehiculo-label"
                label="Vehiculo"
                value={imei}
                onChange={(e) => setImei(e.target.value)}
                disabled={
                  imeisLoading ||
                  !!imeisError ||
                  imeiOptions.length === 0 ||
                  !CLIENT_ID
                }
                renderValue={(v) => v || "Selecciona un vehículo"}
              >
                {imeiOptions.map((opt) => ( // ⬅️ CAMBIO
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {/* Estado de carga/errores del combo */}
              {/* <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mt: 0.5,
                  minHeight: 20,
                }}
              >
                {imeisLoading && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <CircularProgress size={16} />
                    <Typography variant="caption" color="text.secondary">
                      Cargando vehículos…
                    </Typography>
                  </Stack>
                )}
                {!imeisLoading && imeisError && (
                  <Typography variant="caption" color="error">
                    {imeisError}
                  </Typography>
                )}
                {!imeisLoading && !imeisError && !CLIENT_ID && (
                  <Typography variant="caption" color="text.secondary">
                    Sesión sin cliente
                  </Typography>
                )}
                {!imeisLoading && !imeisError && CLIENT_ID && imeiOptions.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Sin dispositivos
                  </Typography>
                )}
              </Box> */}
            </FormControl>

            <TextField
              size="small"
              label="Desde"
              type="datetime-local"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              sx={{ minWidth: 220, width: { xs: "100%", md: 260 } }}
              inputProps={{ step: 1 }}
              // helperText="Ayer (00:00:00) por defecto"
            />
            <TextField
              size="small"
              label="Hasta"
              type="datetime-local"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              sx={{ minWidth: 220, width: { xs: "100%", md: 260 } }}
              inputProps={{ step: 1 }}
              // helperText="Hoy (ahora) por defecto"
            />

            <Tooltip title={!imei ? "Selecciona un IMEI" : "Cargar ruta"}>
              <span>
                <Button
                  variant="contained"
                  startIcon={<MapIcon />}
                  onClick={onFetchFrames}
                  disabled={loading || !imei}
                  sx={{ width: { xs: "100%", md: "auto" } }}
                >
                  {loading ? "Cargando…" : "Cargar ruta"}
                </Button>
              </span>
            </Tooltip>

            {error && (
              <Typography variant="body2" color="error">
                Error: {error}
              </Typography>
            )}
          </Stack>
        </AccordionDetails>
      </Accordion>

      {/* Sección 2: Mapa */}
      <Box id="player-map" ref={containerRef} sx={{ position: "relative" }}>
        {loading && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: 5,
              display: "grid",
              placeItems: "center",
              background: alpha(theme.palette.background.default, 0.35),
              backdropFilter: "blur(2px)",
            }}
          >
            <Loading />
          </Box>
        )}
      </Box>

      {/* Sección 3: Reproductor (fijo abajo) */}
      {frames.length > 0 && (
        <Paper variant="outlined" className="player-fixed">
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1}
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
          >
            {/* Botones */}
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title="Inicio">
                <span>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setPlaying(false);
                      setIdx(0);
                    }}
                    disabled={frames.length === 0 || idx === 0}
                  >
                    <SkipPreviousIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={playing ? "Pausar" : "Reproducir"}>
                <span>
                  <IconButton
                    size="small"
                    onClick={() => frames.length && setPlaying((p) => !p)}
                    disabled={frames.length === 0}
                  >
                    {playing ? (
                      <PauseIcon fontSize="small" />
                    ) : (
                      <PlayArrowIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Fin">
                <span>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setPlaying(false);
                      if (frames.length) setIdx(frames.length - 1);
                    }}
                    disabled={frames.length === 0 || idx === frames.length - 1}
                  >
                    <SkipNextIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>

            {/* Timeline arrastrable */}
            <Box
              ref={timelineRef}
              className="timeline"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              sx={{
                flex: 1,
                width: "100%",
                mx: { xs: 0, md: 2 },
                my: { xs: 0.5, md: 0 },
              }}
            >
              <Box className="timeline__bar" sx={{ width: `${progressPct}%` }} />
              <Box className="timeline__thumb" sx={{ left: `${progressPct}%` }} />
            </Box>

            {/* Velocidad */}
            <Stack direction="row" spacing={1} alignItems="center">
              <SpeedIcon fontSize="small" />
              <ButtonGroup size="small" variant="outlined" aria-label="speed">
                {[1, 2, 4, 8].map((m) => (
                  <Button
                    key={m}
                    onClick={() => setSpeedMul(m as 1 | 2 | 4 | 8)}
                    variant={m === speedMul ? "contained" : "outlined"}
                  >
                    x{m}
                  </Button>
                ))}
              </ButtonGroup>
            </Stack>
          </Stack>

          {/* Tiempos compactos */}
          <Stack direction="row" spacing={1} justifyContent="space-between" sx={{ mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              {frames.length ? fmtTs(frames[0]?.t) : "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {frames.length ? fmtTs(frames[idx]?.t) : "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {frames.length ? fmtTs(frames.at(-1)?.t) : "—"}
            </Typography>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
