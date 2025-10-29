import { useEffect, useMemo, useRef, useState } from "react";
import mqtt, { IClientOptions, MqttClient } from "mqtt";

export type UnidadEstado = "online" | "detenido" | "offline" | "alerta";
export type Unidad = {
  id: string;
  imei: string;
  placa: string;
  alias?: string;
  lat: number;
  lon: number;
  velocidadKmh: number;
  altitudM?: number;
  satelites?: number;
  angulo?: number; // heading
  estado: UnidadEstado;
  conductor?: string;
  ultimaISO?: string;
};

export type UseTelemetryOpts = {
  brokerUrl?: string; // Ej: ws://host:8083/mqtt o wss://dominio/mqtt
  topic?: string;     // Por defecto: users/cerhenry/devices/+/telemetry
  username?: string;
  password?: string;
  debug?: boolean;    // Logs en consola
  staleMs?: number;   // Antigüedad para considerar offline (default 5min)
};

const DEFAULT_TOPIC = "users/cerhenry/devices/+/telemetry";

function normalizeWsUrl(raw: string): string {
  try {
    const u = new URL(raw);
    if (!u.pathname || u.pathname === "/") u.pathname = "/mqtt";
    return u.toString();
  } catch {
    return raw.includes("/mqtt") ? raw : `${raw.replace(/\/?$/, "")}/mqtt`;
  }
}

function redact(o: IClientOptions): Record<string, unknown> {
  const { password, ...rest } = o as unknown as Record<string, unknown>;
  return { ...rest, password: password ? "***" : undefined };
}

export function useTelemetry({
  brokerUrl = (process.env.NEXT_PUBLIC_MQTT_URL || process.env.NEXT_PUBLIC_MQTT_WS_URL || "ws://161.132.41.237:8083/mqtt"),
  topic = DEFAULT_TOPIC,
  username = process.env.NEXT_PUBLIC_MQTT_USERNAME,
  password = process.env.NEXT_PUBLIC_MQTT_PASSWORD,
  debug = (process.env.NEXT_PUBLIC_DEBUG_TELEMETRY ?? "0") === "1",
  staleMs = Number(process.env.NEXT_PUBLIC_STALE_MS ?? 300000),
}: UseTelemetryOpts = {}) {
  const [units, setUnits] = useState<Map<string, Unidad>>(new Map());
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "reconnecting" | "offline" | "closed" | "error">("connecting");
  const [lastError, setLastError] = useState<string | null>(null);

  const clientRef = useRef<MqttClient | null>(null);
  const lastMsgRef = useRef<string | null>(null);
  const statsRef = useRef({ connect: 0, reconnect: 0, close: 0, offline: 0, end: 0, error: 0, message: 0 });

  const normalizedUrl = useMemo(() => normalizeWsUrl(brokerUrl), [brokerUrl]);

  const opts: IClientOptions = useMemo(() => ({
    username,
    password,
    keepalive: 60,
    reconnectPeriod: 2500,
    connectTimeout: 10000,
    clean: true,
  }), [username, password]);

  const log  = (...args: unknown[]) => { if (debug) console.log("[MQTT]", ...args); };
  const warn = (...args: unknown[]) => { if (debug) console.warn("[MQTT]", ...args); };
  const err  = (...args: unknown[]) => { if (debug) console.error("[MQTT]", ...args); };

  useEffect(() => {
    if (clientRef.current) return;

    setStatus("connecting");
    log("Conectando…", { url: normalizedUrl, opts: redact(opts) });

    const c = mqtt.connect(normalizedUrl, opts);
    clientRef.current = c;

    if (typeof window !== "undefined") {
      (window as unknown as { __MQTT?: { client: MqttClient; url: string } }).__MQTT = { client: c, url: normalizedUrl };
    }

    const onConnect = (): void => {
      statsRef.current.connect += 1;
      setStatus("connected");
      log("✅ Conectado", { clientId: c.options.clientId, count: statsRef.current.connect });
      c.subscribe(topic, { qos: 0 }, (subscribeErr, granted) => {
        if (subscribeErr) { err("subscribe error", subscribeErr.message); return; }
        log("📡 Suscrito", { topic, granted });
      });
    };

    const onReconnect = (): void => { statsRef.current.reconnect += 1; setStatus("reconnecting"); warn("↻ Reintentando…", { count: statsRef.current.reconnect }); };
    const onClose = (): void => { statsRef.current.close += 1; setStatus("closed"); warn("❌ Socket cerrado", { count: statsRef.current.close }); };
    const onOffline = (): void => { statsRef.current.offline += 1; setStatus("offline"); warn("⚠️ Offline", { count: statsRef.current.offline }); };
    const onEnd = (): void => { statsRef.current.end += 1; setStatus("closed"); warn("⏹️ End", { count: statsRef.current.end }); };
    const onError = (e: unknown): void => {
      statsRef.current.error += 1;
      setStatus("error");
      const msg = e instanceof Error ? e.message : String(e ?? "");
      setLastError(msg);
      if (/404/.test(msg)) warn("¿Falta la ruta '/mqtt' en el WS?");
      if (/401|403/.test(msg)) warn("¿Credenciales/ACL?");
      if (/ERR_CONNECTION_REFUSED|ECONNREFUSED/.test(msg)) warn("¿Puerto WS o firewall?");
      if (/Mixed Content/.test(msg)) warn("En HTTPS usa WSS (wss://)");
      err("💥 Error de MQTT", { msg, count: statsRef.current.error });
    };

    const onMessage = (_topic: string, payload: unknown): void => {
      try {
        statsRef.current.message += 1;
        let txt: string;
        if (typeof payload === "string") {
          txt = payload;
        } else if (payload instanceof Uint8Array) {
          txt = new TextDecoder().decode(payload);
        } else {
          txt = String(payload);
        }
        if (txt === lastMsgRef.current) return; // dedupe trivial
        lastMsgRef.current = txt;

        const parsed: unknown = JSON.parse(txt);
        const m = parsed as {
          imei?: unknown; lat?: unknown; lon?: unknown; speed?: unknown; heading?: unknown;
          altitude?: unknown; sats?: unknown; ts?: unknown;
          extra?: { has_fix?: boolean } | undefined;
          enrichment?: { placa?: string; alias?: string; conductor?: { nombre?: string } } | undefined;
          quality?: { validated?: boolean } | undefined;
        };

        const imeiVal = m.imei != null ? String(m.imei) : "";
        if (!imeiVal) { warn("Mensaje sin IMEI, se ignora", parsed); return; }

        const now = Date.now();
        const tsNum = typeof m.ts === "number" ? m.ts : Number(m.ts ?? now);
        const stale = now - tsNum > staleMs;
        const hasFix = m.extra?.has_fix !== false;
        const speedNum = typeof m.speed === "number" ? m.speed : Number(m.speed ?? 0);

        let estado: UnidadEstado = "offline";
        if (m.quality?.validated === false) estado = "alerta";
        else if (stale || !hasFix) estado = "offline";
        else if (speedNum > 0) estado = "online";
        else estado = "detenido";

        const u: Unidad = {
          id: imeiVal,
          imei: imeiVal,
          placa: m.enrichment?.placa ?? imeiVal,
          alias: m.enrichment?.alias,
          lat: typeof m.lat === "number" ? m.lat : Number(m.lat ?? 0),
          lon: typeof m.lon === "number" ? m.lon : Number(m.lon ?? 0),
          velocidadKmh: speedNum,
          altitudM: typeof m.altitude === "number" ? m.altitude : (m.altitude != null ? Number(m.altitude) : undefined),
          satelites: typeof m.sats === "number" ? m.sats : (m.sats != null ? Number(m.sats) : undefined),
          angulo: typeof m.heading === "number" ? m.heading : (m.heading != null ? Number(m.heading) : undefined),
          estado,
          conductor: m.enrichment?.conductor?.nombre,
          ultimaISO: new Date(tsNum).toISOString(),
        };

        setUnits((prev) => { const cloned = new Map(prev); cloned.set(imeiVal, u); return cloned; });
        if (debug && statsRef.current.message % 5 === 1) log("🛰️", { count: statsRef.current.message, imei: u.imei, lat: u.lat, lon: u.lon, v: u.velocidadKmh, estado });
      } catch (e) { err("parse error", e); }
    };

    c.on("connect", onConnect);
    c.on("reconnect", onReconnect);
    c.on("close", onClose);
    c.on("offline", onOffline);
    c.on("end", onEnd);
    c.on("error", onError);
    c.on("message", onMessage);

    return () => {
      try {
        c.removeListener("connect", onConnect);
        c.removeListener("reconnect", onReconnect);
        c.removeListener("close", onClose);
        c.removeListener("offline", onOffline);
        c.removeListener("end", onEnd);
        c.removeListener("error", onError);
        c.removeListener("message", onMessage);
        c.end(true);
      } catch { /* no-op */ }
      clientRef.current = null;
      setStatus("closed");
    };
  }, [normalizedUrl, topic, opts, debug, staleMs]);

  const list: Unidad[] = useMemo(() => Array.from(units.values()), [units]);
  const stats = statsRef.current;
  return { list, units, status, lastError, stats, url: normalizedUrl };
}
