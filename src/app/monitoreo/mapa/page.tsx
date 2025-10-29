"use client";

import React from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  TextField,
  IconButton,
  Card,
  CardContent,
  Avatar,
  Button,
  useTheme,
  useMediaQuery,
  Tooltip,
  Divider,
  GlobalStyles,
  Skeleton,
  LinearProgress,
  Popover,
  ButtonBase,
  Chip,
} from "@mui/material";
import NearMeIcon from "@mui/icons-material/NearMe";
import SearchIcon from "@mui/icons-material/Search";
import DirectionsCarFilledIcon from "@mui/icons-material/DirectionsCarFilled";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ViewListIcon from "@mui/icons-material/ViewList";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { alpha } from "@mui/material/styles";
import type * as L from "leaflet";
import { useTelemetry, type UnidadEstado } from "@/shared/mqtt/useTelemetry";
import { buildCarIcon } from "@/shared/map/buildCarIcon";
import { useAuthCtx } from "@/shared/components/AuthProvider";

/* ========= Config ========= */
const API_BASE = "https://mapa-webapi.henrycerna.com";
const PAGE_LIMIT = 50;
const PAGE_OFFSET = 0;

/* ========= Tipos ========= */
type UnitsApiItem = {
  client_id: number; code: string; plate: string;
  vin: string | null; brand: string | null; model: string | null;
  year: number | null; color: string | null; capacity: number | null;
  is_active: boolean; notes: string | null; id: number;
  created_at: string; updated_at: string;
};
type UnitsApiEnvelope = { sucess: boolean; content: UnitsApiItem[]; error: unknown; };

type TelemetrySnapshot = {
  plate: string; lat?: number; lon?: number; speedKmh?: number; headingDeg?: number;
  state?: UnidadEstado | "offline"; timestampISO?: string; driver?: string; batteryPct?: number;
  sats?: number; altitudeM?: number; postFreqS?: number;
};

type DisplayUnit = {
  id: number; plate: string; alias?: string; brand?: string | null; model?: string | null; year?: number | null;
  lat: number; lon: number; speedKmh: number; headingDeg?: number; state: UnidadEstado | "offline";
  timestampISO?: string; driver?: string; batteryPct?: number; sats?: number; altitudeM?: number; postFreqS?: number;
};

/* ========= Utils ========= */
function toKmh(n?: number) { if (typeof n !== "number" || !Number.isFinite(n)) return 0; return n <= 60 ? Math.round(n * 3.6) : Math.round(n); }

/* ========= REST ========= */
function useInitialUnits(clientId: number, limit: number, offset: number) {
  const [units, setUnits] = React.useState<UnitsApiItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const ac = new AbortController();
    const url = `${API_BASE}/units?client_id=${clientId}&limit=${limit}&offset=${offset}`;
    (async () => {
      try {
        setLoading(true); setError(null);
        const resp = await fetch(url, { headers: { accept: "application/json" }, signal: ac.signal, cache: "no-store" });
        const ct = resp.headers.get("content-type") || "";
        if (!resp.ok || !ct.includes("application/json")) {
          const text = await resp.text().catch(() => "");
          throw new Error(`Error ${resp.status}. ${text.slice(0,120)}…`);
        }
        const data = (await resp.json()) as UnitsApiEnvelope;
        if (!data.sucess || !Array.isArray(data.content)) throw new Error("Respuesta inesperada del servidor.");
        setUnits(data.content.filter(u => typeof u.plate === "string" && u.plate.trim()));
      } catch (e) { setError(e instanceof Error ? e.message : "desconocido"); }
      finally { setLoading(false); }
    })();
    return () => ac.abort();
  }, [clientId, limit, offset]);

  return { units, loading, error };
}

/* ========= Vista ========= */
export default function MapaEnVivoPage() {
  const { user } = useAuthCtx();
  const theme = useTheme();
  const isMdDown = useMediaQuery(theme.breakpoints.down("md"));

  // Offsets respetando tu header
  const headerH = React.useMemo(() => (isMdDown ? 25 : 2), [isMdDown]);
  const topOffsetCss = `calc(${headerH}px + env(safe-area-inset-top, 0px))`;
  const PANEL_TOP_GAP = 2;
  const OPEN_BTN_EXTRA = 10;

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const [q, setQ] = React.useState("");
  const qDeferred = React.useDeferredValue(q);
  const [panelOpen, setPanelOpen] = React.useState(!isMdDown);

  // MQTT (tu hook)
  const tel = useTelemetry();
  const mqttStatus = tel.status;
  type MqttLevel = "up" | "degraded" | "down";
  const mqttLevel: MqttLevel =
    mqttStatus === "connected" ? "up"
    : (mqttStatus === "connecting" || mqttStatus === "reconnecting") ? "degraded"
    : "down";
  const mqttColor =
    mqttLevel === "up" ? theme.palette.success.main
    : mqttLevel === "degraded" ? theme.palette.warning.main
    : theme.palette.error.main;

  // Index por placa desde tu hook
  const telemetryIndex = React.useMemo(() => {
    const idx = new Map<string, TelemetrySnapshot>();
    for (const u of tel.list) {
      idx.set(u.placa, {
        plate: u.placa,
        lat: u.lat,
        lon: u.lon,
        speedKmh: toKmh(u.velocidadKmh),
        headingDeg: u.angulo,
        state: u.estado,
        timestampISO: u.ultimaISO,
        driver: u.conductor,
        sats: u.satelites,
        altitudeM: u.altitudM,
      });
    }
    return idx;
  }, [tel.list]);

  const { units: baseUnits, loading: baseLoading } = useInitialUnits(user?.clientes?.[0]?.id ?? 0, PAGE_LIMIT, PAGE_OFFSET);

  // Merge
  const merged: DisplayUnit[] = React.useMemo(() =>
    baseUnits.map(b => {
      const s = telemetryIndex.get(b.plate);
      return s ? {
        id: b.id, plate: b.plate, alias: b.code, brand: b.brand, model: b.model, year: b.year,
        lat: typeof s.lat === "number" ? s.lat : Number.NaN,
        lon: typeof s.lon === "number" ? s.lon : Number.NaN,
        speedKmh: typeof s.speedKmh === "number" ? s.speedKmh : 0,
        headingDeg: s.headingDeg, state: s.state ?? "online", timestampISO: s.timestampISO,
        driver: s.driver, batteryPct: s.batteryPct, sats: s.sats, altitudeM: s.altitudeM, postFreqS: s.postFreqS,
      } : {
        id: b.id, plate: b.plate, alias: b.code, brand: b.brand, model: b.model, year: b.year,
        lat: Number.NaN, lon: Number.NaN, speedKmh: 0, state: "offline",
      };
    })
  , [baseUnits, telemetryIndex]);

  // Filtro
  const filtradas: DisplayUnit[] = React.useMemo(() => {
    const t = qDeferred.trim().toLowerCase();
    if (!t) return merged;
    return merged.filter(u =>
      u.plate.toLowerCase().includes(t) ||
      (u.alias ?? "").toLowerCase().includes(t) ||
      (u.driver ?? "").toLowerCase().includes(t)
    );
  }, [merged, qDeferred]);

  /* ===== Leaflet refs ===== */
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const markersLayerRef = React.useRef<L.LayerGroup | null>(null);
  const LRef = React.useRef<typeof import("leaflet") | null>(null);
  const markerIndexRef = React.useRef<Map<string, L.Marker>>(new Map());
  const iconCacheRef = React.useRef<Record<string, L.DivIcon>>({});
  const initializedRef = React.useRef(false);

  /* ===== Colores ===== */
  const estadoColor = React.useCallback((s: UnidadEstado | "offline") =>
    s === "online" ? theme.palette.success.main :
    s === "alerta" ? theme.palette.error.main :
    s === "detenido" ? theme.palette.info.main :
    theme.palette.grey[600], [theme.palette]
  );

  /* ===== Popup moderno (HTML) ===== */
  const buildPopupHTML = React.useCallback((u: DisplayUnit): string => {
    const fecha = u.timestampISO
      ? new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeStyle: "medium" }).format(new Date(u.timestampISO))
      : "—";
    const rumbo = typeof u.headingDeg === "number" ? `${Math.round(u.headingDeg)}°` : "—";
    const estadoTxt = u.state === "online" ? "Online" : u.state === "alerta" ? "Alerta" : u.state === "detenido" ? "Detenido" : "Offline";
    const posTxt = Number.isFinite(u.lat) && Number.isFinite(u.lon) ? `${u.lat.toFixed(5)}, ${u.lon.toFixed(5)}` : "—";
    const batLabel = typeof u.batteryPct === "number" ? `${u.batteryPct}%` : "—";
    const sats = typeof u.sats === "number" ? u.sats : "—";
    const alt = typeof u.altitudeM === "number" ? `${u.altitudeM} m` : "—";
    const vel = `${Math.round(u.speedKmh || 0)} km/h`;
    const freq = typeof u.postFreqS === "number" ? `${u.postFreqS} s` : "—";

    return `
    <section class="nv-card">
      <header class="nv-head">
        <div class="nv-title">
          <div class="nv-plate">${u.plate}</div>
          ${u.alias ? `<div class="nv-sub">${u.alias}</div>` : ""}
        </div>
        <div class="nv-headchips">
          <span class="nv-chip ${estadoTxt.toLowerCase()}">${estadoTxt}</span>
          <span class="nv-chip">${rumbo}</span>
        </div>
      </header>

      <div class="nv-kpirow">
        <div class="nv-kpi"><div class="nv-kpi_lbl">Velocidad</div><div class="nv-kpi_val">${vel}</div></div>
        <div class="nv-kpi"><div class="nv-kpi_lbl">Satélites</div><div class="nv-kpi_val">${sats}</div></div>
        <div class="nv-kpi"><div class="nv-kpi_lbl">Altitud</div><div class="nv-kpi_val">${alt}</div></div>
        <div class="nv-kpi"><div class="nv-kpi_lbl">Batería</div><div class="nv-kpi_val">${batLabel}</div></div>
      </div>

      <div class="nv-grid">
        <div class="g-l">Conductor</div><div class="g-v">${u.driver ?? "—"}</div>
        <div class="g-l">Posición</div><div class="g-v mono">${posTxt}</div>
        <div class="g-l">Frecuencia</div><div class="g-v">${freq}</div>
        <div class="g-l">Último reporte</div><div class="g-v">${fecha}</div>
      </div>
    </section>
    `;
  }, []);

  const ensurePlateTooltip = React.useCallback((marker: L.Marker, u: DisplayUnit): void => {
    const c = estadoColor(u.state);
    const html =
      `<div class="plate-card" style="border-color:${alpha(c,0.45)}">
        <div class="plate-card__title">${u.plate}</div>
        ${u.alias ? `<div class="plate-card__sub">${u.alias}</div>` : ""}
      </div>`;
    const existing = marker.getTooltip();
    if (existing) existing.setContent(html);
    else {
      marker.bindTooltip(html, { permanent: true, direction: "top", offset: [0, -12], opacity: 1, className: "plate-tooltip" });
    }
  }, [estadoColor]);

  const updateMarkerPopup = React.useCallback((marker: L.Marker, u: DisplayUnit): void => {
    const html = buildPopupHTML(u);
    const existing = marker.getPopup();
    if (existing) existing.setContent(html);
    else marker.bindPopup(html, { closeButton: true, autoPan: true, autoClose: true, className: "imei-popup" });
  }, [buildPopupHTML]);

  /* ===== Mapa helpers ===== */
  const flyTo = React.useCallback((lat: number, lon: number) => {
    const map = mapRef.current; if (!map) return;
    map.flyTo([lat, lon], Math.max(map.getZoom?.() ?? 13, 15), { duration: 0.6 });
  }, []);

  const handleFocus = React.useCallback((u: DisplayUnit, collapseOnMobile?: boolean) => {
    if (Number.isFinite(u.lat) && Number.isFinite(u.lon)) flyTo(u.lat, u.lon);
    if (collapseOnMobile) setPanelOpen(false);
  }, [flyTo]);

  const getIcon = React.useCallback(async (u: DisplayUnit) => {
    const Lmod = LRef.current; if (!Lmod) return null;
    const key = `${u.state}-${theme.palette.mode}-${Math.round(u.headingDeg ?? 0)}`;
    if (iconCacheRef.current[key]) return iconCacheRef.current[key];
    const effectiveState: UnidadEstado = u.state === "offline" ? "detenido" : u.state;
    const icon = await buildCarIcon(Lmod, theme, effectiveState, u.headingDeg);
    iconCacheRef.current[key] = icon; return icon;
  }, [theme]);

  const syncMarkers = React.useCallback(async (lista: DisplayUnit[]) => {
    const Lmod = LRef.current, layer = markersLayerRef.current, map = mapRef.current;
    if (!Lmod || !layer || !map) return;
    const newKeys = new Set(lista.filter(u => Number.isFinite(u.lat) && Number.isFinite(u.lon)).map(u => u.plate));
    for (const [key, m] of markerIndexRef.current.entries()) {
      if (!newKeys.has(key)) { layer.removeLayer(m); markerIndexRef.current.delete(key); }
    }
    for (const u of lista) {
      if (!Number.isFinite(u.lat) || !Number.isFinite(u.lon)) continue;
      const key = u.plate, pos = Lmod.latLng(u.lat, u.lon), existing = markerIndexRef.current.get(key);
      if (existing) {
        existing.setLatLng(pos); const newIcon = await getIcon(u); if (newIcon) existing.setIcon(newIcon);
        ensurePlateTooltip(existing, u); updateMarkerPopup(existing, u);
      } else {
        const icon = await getIcon(u); const marker = Lmod.marker(pos, { icon: icon ?? undefined });
        ensurePlateTooltip(marker, u); updateMarkerPopup(marker, u);
        marker.on("click", () => { flyTo(u.lat, u.lon); marker.openPopup(); });
        marker.addTo(layer); markerIndexRef.current.set(key, marker);
      }
    }
  }, [ensurePlateTooltip, updateMarkerPopup, getIcon, flyTo]);

  /* ===== Leaflet effects ===== */
  React.useEffect(() => { (async () => { await import("leaflet/dist/leaflet.css"); })(); }, []);
  React.useEffect(() => {
    if (!mounted || initializedRef.current) return; initializedRef.current = true;
    let cancelled = false;
    (async () => {
      if (!containerRef.current) return;
      const Lmod = (await import("leaflet")) as typeof import("leaflet");
      if (cancelled) return; LRef.current = Lmod;

      const proto = Lmod.Icon.Default.prototype as unknown as Record<string, unknown>;
      if ("_getIconUrl" in proto) delete (proto as { _getIconUrl?: unknown })._getIconUrl;
      Lmod.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = Lmod.map(containerRef.current, { center: [-12.05, -77.04], zoom: 13, zoomControl: true, preferCanvas: true, inertia: true, renderer: Lmod.canvas() });
      if (cancelled) return; mapRef.current = map;

      Lmod.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap", updateWhenIdle: true, updateWhenZooming: false, keepBuffer: 4 }).addTo(map);
      markersLayerRef.current = Lmod.layerGroup().addTo(map);
    })();

    return () => {
      cancelled = true;
      try { mapRef.current?.remove(); } catch {}
      mapRef.current = null; markersLayerRef.current = null; markerIndexRef.current.clear();
    };
  }, [mounted]);

  React.useEffect(() => { if (!mapRef.current || !markersLayerRef.current) return; (async () => { await syncMarkers(filtradas); })(); }, [filtradas, theme.palette.mode, syncMarkers]);
  React.useEffect(() => { const t = setTimeout(() => { try { mapRef.current?.invalidateSize({ animate: true }); } catch {} }, 140); return () => clearTimeout(t); }, [panelOpen]);

  /* ====== Esperando MQTT por unidad ====== */
  const [firstAwaitAt, setFirstAwaitAt] = React.useState<Map<string, number>>(new Map());
  React.useEffect(() => {
    setFirstAwaitAt(prev => {
      const next = new Map(prev);
      for (const u of merged) {
        const hasPos = Number.isFinite(u.lat) && Number.isFinite(u.lon);
        if (!hasPos && !next.has(u.plate)) next.set(u.plate, Date.now());
        if (hasPos && next.has(u.plate)) next.delete(u.plate);
      }
      return next;
    });
  }, [merged]);
  const [, tick] = React.useState(0);
  React.useEffect(() => { const id = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(id); }, []);

  /* ====== Info popover ====== */
  const [infoAnchor, setInfoAnchor] = React.useState<HTMLElement | null>(null);
  const [infoPlate, setInfoPlate] = React.useState<string | null>(null);
  const openInfo = Boolean(infoAnchor);
  // const handleInfoOpen = (plate: string) => (e: React.MouseEvent<HTMLElement>) => { setInfoAnchor(e.currentTarget); setInfoPlate(plate); };
  const handleInfoClose = () => { setInfoAnchor(null); setInfoPlate(null); };

  /* ====== Styles ====== */
  const styles = (t: typeof theme) => ({
    "#map-wrap": { position: "relative" },
    "#map-canvas": { position: "absolute" as const, inset: 0, zIndex: 0 },

    ".panel": { zIndex: 2000 },
    ".panel-open-btn": { zIndex: 2200 },

    "@keyframes mqtt-pulse": {
      "0%": { transform: "scale(1)", opacity: 0.9 },
      "50%": { transform: "scale(1.25)", opacity: 0.6 },
      "100%": { transform: "scale(1)", opacity: 0.9 },
    },

    // Tooltip placa
    ".plate-tooltip": { background: "transparent", border: "none", boxShadow: "none", padding: 0, pointerEvents: "none" },
    ".plate-tooltip .leaflet-tooltip-content": { padding: 0, margin: 0 },
    ".plate-card": {
      display: "inline-flex", flexDirection: "column", gap: 1,
      padding: "4px 6px",
      background: alpha(t.palette.background.paper, 0.98),
      border: `1px solid ${t.palette.divider}`,
      borderRadius: 8, boxShadow: "0 4px 10px rgba(0,0,0,.14)",
      transform: "translateY(-1px)",
    },
    ".plate-card__title": { fontWeight: 800, fontSize: 11, letterSpacing: .2, color: t.palette.text.primary, textTransform: "uppercase" },
    ".plate-card__sub": { fontSize: 9, color: t.palette.text.secondary, marginTop: -2 },

    // ========= POPUP MODERNO =========
    ".leaflet-container .imei-popup .leaflet-popup-content-wrapper": {
      background: "transparent", boxShadow: "none", border: "none", padding: 0,
    },
    ".leaflet-container .imei-popup .leaflet-popup-content": {
      margin: 0, padding: 0,
    },
    ".leaflet-container .imei-popup .leaflet-popup-tip": { display: "none" },

    ".leaflet-container .nv-card": {
      background: t.palette.background.paper,
      borderRadius: 14,
      border: `1px solid ${alpha(t.palette.primary.main, 0.22)}`,
      boxShadow: "0 14px 32px rgba(0,0,0,.22)",
      overflow: "hidden",
      minWidth: 300, maxWidth: 420,
      fontFamily: t.typography.fontFamily,
    },
    ".leaflet-container .nv-head": {
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
      padding: "10px 12px",
      background: `linear-gradient(180deg, ${alpha(t.palette.primary.main, .12)}, ${alpha(t.palette.background.paper, 1)})`,
      borderBottom: `1px solid ${alpha(t.palette.primary.main, 0.25)}`,
    },
    ".leaflet-container .nv-title": { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
    ".leaflet-container .nv-plate": { fontWeight: 900, letterSpacing: .3, color: t.palette.primary.dark, fontSize: 15, textTransform: "uppercase", lineHeight: 1.05 },
    ".leaflet-container .nv-sub": { fontSize: 11, color: t.palette.text.secondary, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", maxWidth: 220 },
    ".leaflet-container .nv-headchips": { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" },
    ".leaflet-container .nv-chip": {
      fontSize: 11, padding: "4px 8px", borderRadius: 999, border: `1px solid ${alpha(t.palette.text.primary, .2)}`,
      background: alpha(t.palette.text.primary, .04), fontWeight: 800, letterSpacing: .2, color: t.palette.text.primary,
    },
    ".leaflet-container .nv-chip.online": { color: t.palette.success.main, borderColor: alpha(t.palette.success.main, .35), background: alpha(t.palette.success.main, .12) },
    ".leaflet-container .nv-chip.alerta": { color: t.palette.error.main, borderColor: alpha(t.palette.error.main, .35), background: alpha(t.palette.error.main, .12) },
    ".leaflet-container .nv-chip.detenido": { color: t.palette.info.main, borderColor: alpha(t.palette.info.main, .35), background: alpha(t.palette.info.main, .12) },
    ".leaflet-container .nv-chip.offline": { color: t.palette.grey[700], borderColor: alpha(t.palette.grey[700], .35), background: alpha(t.palette.grey[700], .12) },

    ".leaflet-container .nv-kpirow": {
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, padding: "10px 12px 6px",
    },
    ".leaflet-container .nv-kpi": {
      background: alpha(t.palette.background.default, .6),
      border: `1px solid ${t.palette.divider}`, borderRadius: 10, padding: "8px 10px",
    },
    ".leaflet-container .nv-kpi_lbl": { fontSize: 11, color: t.palette.text.secondary, marginBottom: 2 },
    ".leaflet-container .nv-kpi_val": { fontSize: 13, fontWeight: 900, letterSpacing: .2 },

    ".leaflet-container .nv-grid": {
      display: "grid", gridTemplateColumns: "minmax(96px,120px) 1fr",
      columnGap: 12, rowGap: 8, alignItems: "center",
      padding: "8px 12px 12px",
    },
    ".leaflet-container .nv-grid .g-l": { color: t.palette.text.secondary, whiteSpace: "nowrap", position: "relative", paddingRight: 4, fontSize: 12 },
    '.leaflet-container .nv-grid .g-l::after': { content: '":"', marginLeft: 6, opacity: .6 },
    ".leaflet-container .nv-grid .g-v": { color: t.palette.text.primary, fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", fontSize: 12 },
    ".leaflet-container .nv-grid .g-v.mono": {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      letterSpacing: .2, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden",
    },
  });

  if (!mounted) {
    return (
      <>
        <GlobalStyles styles={styles(theme)} />
        <Box sx={{ height: isMdDown ? "88vh" : "92vh", borderRadius: 2, border: `1px solid ${theme.palette.divider}` }} />
      </>
    );
  }

  /* ===== render estado de espera ===== */
  const renderAwaitState = (plate: string) => {
    const since = firstAwaitAt.get(plate);
    if (!since) return null;
    const elapsed = Math.floor((Date.now() - since) / 1000);
    const timeoutReached = elapsed >= 30;

    return (
      <Box sx={{ mt: 0.5, display: "flex", alignItems: "center", gap: 0.75 }}>
        {!timeoutReached ? (
          <>
            <LinearProgress
              variant="indeterminate"
              sx={{
                flex: 1,
                height: 3,
                borderRadius: 999,
                bgcolor: alpha(theme.palette.text.primary, 0.08),
                "& .MuiLinearProgress-bar": { borderRadius: 999 },
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
              Obteniendo ubicación…
            </Typography>
          </>
        ) : (
          <Typography variant="caption" color="text.secondary">
            Sin ubicación aún.
          </Typography>
        )}
        <Tooltip title="Más información">
          <IconButton size="small" onClick={(e) => { setInfoAnchor(e.currentTarget); setInfoPlate(plate); }}>
            <InfoOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    );
  };

  return (
    <Stack spacing={1.25} pb={1}>
      <GlobalStyles styles={styles(theme)} />

      <Box
        id="map-wrap"
        sx={{
          position: "relative",
          borderRadius: 2,
          overflow: "hidden",
          border: `1px solid ${theme.palette.divider}`,
          height: isMdDown ? "88vh" : "92vh",
          boxShadow: "0 6px 24px rgba(0,0,0,.15)",
          bgcolor: theme.palette.background.default,
        }}
      >
        {/* MAPA */}
        <Box id="map-canvas" ref={containerRef} />

        {/* Botón abrir panel */}
        {!panelOpen && (
          <Button
            className="panel-open-btn"
            variant="contained"
            color="primary"
            startIcon={<ViewListIcon />}
            onClick={() => setPanelOpen(true)}
            sx={{
              position: "absolute",
              top: `calc(${topOffsetCss} + ${OPEN_BTN_EXTRA}px)`,
              right: 12,
              zIndex: Math.max(0, theme.zIndex.appBar - 1),
              borderRadius: 999,
              boxShadow: "0 10px 24px rgba(0,0,0,.22)",
              px: 2,
              minHeight: 50,
              fontWeight: 900,
              letterSpacing: 0.3,
              textTransform: "none",
            }}
          >
            Unidades
          </Button>
        )}

        {/* PANEL */}
        <Paper
          className="panel"
          elevation={12}
          sx={{
            position: "absolute",
            top: `calc(${topOffsetCss} + ${PANEL_TOP_GAP}px)`,
            right: 0,
            height: `calc(100% - ${topOffsetCss} - ${PANEL_TOP_GAP}px)`,
            width: { xs: "96%", sm: 360 },
            transform: panelOpen ? "translateX(0)" : "translateX(110%)",
            transition: "transform .22s ease, opacity .22s ease",
            opacity: panelOpen ? 1 : 0,
            borderLeft: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            borderRadius: { xs: "16px 0 0 16px", sm: "16px 0 0 16px" },
            bgcolor: alpha(theme.palette.background.paper, 0.96),
            backdropFilter: "saturate(130%) blur(8px)",
            display: "flex",
            flexDirection: "column",
            pointerEvents: "auto",
            willChange: "transform",
            zIndex: Math.max(0, theme.zIndex.appBar - 1),
          }}
        >
          {/* Header + buscador */}
          <Stack
            sx={{
              px: 1.5, pt: 1, pb: 1,
              position: "sticky", top: 0, zIndex: 2,
              bgcolor: alpha(theme.palette.background.paper, 0.9),
              borderBottom: `1px solid ${theme.palette.divider}`,
              backdropFilter: "saturate(130%) blur(6px)",
            }}
            spacing={1}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ gap: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1" fontWeight={900} letterSpacing={0.3}>Unidades</Typography>

                {/* Indicador MQTT 3 estados */}
                <Tooltip
                  title={
                    mqttLevel === "up"
                      ? "MQTT conectado"
                      : mqttLevel === "degraded"
                      ? `MQTT ${mqttStatus}…`
                      : `MQTT ${mqttStatus}`
                  }
                >
                  <ButtonBase
                    sx={{
                      borderRadius: 999,
                      px: 0.5,
                      py: 0.5,
                      fontSize: 11,
                      fontWeight: 800,
                      // letterSpacing: 0.3,
                      bgcolor: alpha(mqttColor, 0.18),
                      color: mqttColor,
                      border: `1px solid ${alpha(mqttColor, 0.4)}`,
                    }}
                  >
                    
                    <Box
                      component="span"
                      sx={{
                        // ml: 0.75,
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: mqttColor,
                        boxShadow: `0 0 0 2px ${alpha(mqttColor, 0.25)} inset`,
                        ...(mqttLevel === "degraded" ? { animation: "mqtt-pulse 1.5s ease-in-out infinite" } : null),
                      }}
                    />
                  </ButtonBase>
                </Tooltip>
              </Stack>

              <Tooltip title="Ocultar">
                <IconButton onClick={() => setPanelOpen(false)} size="small">
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>

            <Paper
              elevation={0}
              variant="outlined"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 1.1,
                borderRadius: 999,
                borderColor: alpha(theme.palette.primary.main, 0.25),
                boxShadow: "inset 0 0 0 1px " + alpha(theme.palette.primary.main, 0.06),
              }}
            >
              <SearchIcon sx={{ opacity: 0.75 }} />
              <TextField
                variant="standard"
                fullWidth
                placeholder="Buscar placa, alias o conductor…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                InputProps={{ disableUnderline: true }}
                inputProps={{ inputMode: "search" }}
              />
              {q && (
                <Tooltip title="Limpiar">
                  <IconButton size="small" onClick={() => setQ("")}>
                    <CloseRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Paper>
          </Stack>

          <Divider />

          {/* Lista */}
          <Box sx={{ flex: 1, overflowY: "auto", p: 1 }}>
            <Stack spacing={1}>
              {filtradas.map((u) => {
                const hasPos = Number.isFinite(u.lat) && Number.isFinite(u.lon);
                return (
                  <Card
                    key={u.plate}
                    variant="outlined"
                    sx={{
                      borderRadius: 2, px: 1, py: 0.5, boxShadow: "none",
                      transition: "transform .12s ease, box-shadow .12s ease",
                      "&:hover": { transform: "translateY(-1px)", boxShadow: theme.shadows[2] },
                    }}
                  >
                    <CardContent
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "auto 1fr auto",
                        alignItems: "center",
                        gap: 1,
                        py: 0.75,
                        "&:last-child": { pb: 0.75 },
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 36, height: 36,
                          bgcolor:
                            u.state === "online" ? theme.palette.success.main :
                            u.state === "alerta" ? theme.palette.error.main :
                            u.state === "detenido" ? theme.palette.info.main :
                            theme.palette.grey[600],
                        }}
                      >
                        <DirectionsCarFilledIcon sx={{ color: "#fff", fontSize: 20 }} />
                      </Avatar>

                      <Box sx={{ minWidth: 0, cursor: "pointer" }} onClick={() => handleFocus(u, isMdDown)}>
                        <Typography variant="subtitle2" fontWeight={900} noWrap sx={{ letterSpacing: 0.2 }}>
                          {u.plate}
                        </Typography>

                        {!hasPos ? (
                          <>
                            <Skeleton variant="text" width="60%" height={16} sx={{ my: 0.25, borderRadius: 4 }} />
                            {renderAwaitState(u.plate)}
                          </>
                        ) : (
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {(u.alias ?? "Unidad") + " · " + (Math.round(u.speedKmh || 0) + " km/h")}
                          </Typography>
                        )}
                      </Box>

                      <Tooltip title={hasPos ? "Ver en mapa" : "Aún sin posición"}>
                        <span>
                          <IconButton size="small" onClick={() => handleFocus(u, isMdDown)} disabled={!hasPos}>
                            <NearMeIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </CardContent>
                  </Card>
                );
              })}
              {filtradas.length === 0 && (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={1.5}>
                  {baseLoading ? "Cargando unidades…" : "No hay unidades para el término de búsqueda."}
                </Typography>
              )}
            </Stack>
          </Box>

          {/* Footer */}
          <Box px={1.5} py={0.75} display="flex" justifyContent="space-between" alignItems="center" borderTop={`1px solid ${theme.palette.divider}`}>
            <Button size="small" variant="text" onClick={() => setQ("")} sx={{ minWidth: 0, px: 0.5 }}>
              Limpiar
            </Button>
            <Typography variant="caption" color="text.secondary">{filtradas.length} resultados</Typography>
          </Box>
        </Paper>
      </Box>

      {/* Popover info */}
      <Popover
        open={openInfo}
        anchorEl={infoAnchor}
        onClose={handleInfoClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ elevation: 10, sx: { p: 0, borderRadius: 2, overflow: "hidden", border: `1px solid ${alpha(theme.palette.divider, 1)}`, minWidth: 280, maxWidth: 360 } }}
      >
        <Box sx={{ px: 1.5, py: 1, display: "flex", alignItems: "center", gap: 1, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.12)}, ${alpha(theme.palette.background.paper, 0.9)})`, borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.25)}` }}>
          <InfoOutlinedIcon fontSize="small" sx={{ opacity: 0.9 }} />
          <Typography variant="subtitle2" fontWeight={800} sx={{ flex: 1 }}>{infoPlate ? `Unidad ${infoPlate}` : "Información"}</Typography>
          <Chip
            size="small"
            label={mqttLevel === "up" ? "Conectado" : mqttLevel === "degraded" ? "Reconectando…" : "Sin conexión"}
            sx={{ fontWeight: 700, bgcolor: alpha(mqttColor, 0.18), color: mqttColor, border: `1px solid ${alpha(mqttColor, 0.35)}` }}
          />
        </Box>
        <Box sx={{ p: 1.25 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: .75 }}>
            Si no aparece la ubicación, puede deberse a:
          </Typography>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.45 }}>
            <li><Typography variant="body2">Equipo apagado.</Typography></li>
            <li><Typography variant="body2">Sin datos móviles o señal inestable.</Typography></li>
            <li><Typography variant="body2">GPS bloqueado (bajo techo/túnel).</Typography></li>
            <li><Typography variant="body2">Aún no envía un nuevo reporte.</Typography></li>
          </ul>
          <Divider sx={{ my: 1 }} />
          <Typography variant="body2">
            El sistema está conectado al servidor cuando el indicador está en verde. Apenas la unidad envíe su ubicación, se mostrará de inmediato.
          </Typography>
        </Box>
        <Box sx={{ px: 1, py: .75, display: "flex", justifyContent: "flex-end", background: alpha(theme.palette.background.default, .6), borderTop: `1px solid ${theme.palette.divider}` }}>
          <Button size="small" onClick={handleInfoClose}>Entendido</Button>
        </Box>
      </Popover>
    </Stack>
  );
}
