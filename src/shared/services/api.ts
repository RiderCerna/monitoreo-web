// src/shared/services/api.ts
import { useNotifier } from "@/shared/components/Notifier";

/** Lee la sesión actual desde localStorage (como ya tenías) */
export function getSessionData() {
  try {
    const pmSession = localStorage.getItem("pm-session");
    if (!pmSession) return null;
    return JSON.parse(atob(pmSession));
  } catch {
    return null;
  }
}

/** Envelope común de tu API */
type Envelope<T> = { success: boolean; content: T | null; error?: string | null };

type AuthFetchParams = {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  /** Compatibilidad con tu firma actual: puedes mandar JSON stringificado o FormData */
  body?: FormData | string | null;
  /** Cómo quieres parsear la respuesta base (sin envelope) */
  typeResponse?: "json" | "text" | "blob";
  /** Si true, valida { success:true } y devuelve env.content; si false, deja el comportamiento actual */
  validateSuccess?: boolean;
  /** Timeout real en ms (default 15000) */
  timeoutMs?: number;
  /** Mostrar toasts en errores (default true) */
  notifyErrors?: boolean;
};

/** Tipo auxiliar para detectar AbortSignal.timeout() sin usar `any` */
type AbortSignalStatic = typeof AbortSignal;
type AbortSignalWithTimeout = AbortSignalStatic & { timeout: (ms: number) => AbortSignal };

/** Type guard sin `any` para saber si existe AbortSignal.timeout */
function hasAbortSignalTimeout(s: AbortSignalStatic): s is AbortSignalWithTimeout {
  // comprobamos de forma segura sin `any`
  return typeof (s as Partial<{ timeout: unknown }>).timeout === "function";
}

function getTimeoutSignal(ms: number): AbortSignal | undefined {
  // MDN: AbortSignal.timeout() (con fallback a AbortController para entornos antiguos)
  // https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  if (typeof AbortSignal !== "undefined" && hasAbortSignalTimeout(AbortSignal)) {
    return AbortSignal.timeout(ms);
  }
  if (typeof AbortController !== "undefined") {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), ms);
    return ctrl.signal;
  }
  return undefined;
}

export function useAuthFetch() {
  const notifier = useNotifier();

  async function authFetch<T = unknown>({
    url,
    method = "GET",
    headers,
    body = null,
    typeResponse = "json",
    validateSuccess = false,
    timeoutMs = 15000,
    notifyErrors = true,
  }: AuthFetchParams): Promise<T> {
    const datosSession = getSessionData();
    const token = datosSession?.token ? `Bearer ${datosSession.token}` : "";

    // Construimos headers de forma segura con la clase Headers (evita unions con undefined)
    // https://developer.mozilla.org/en-US/docs/Web/API/Headers
    const hdrs = new Headers();

    // Si envías FormData, NO seteamos Content-Type; el navegador añade el boundary.
    // https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    if (!isFormData) {
      hdrs.set("Content-Type", "application/json");
    }

    // Headers custom del caller
    if (headers) {
      Object.entries(headers).forEach(([k, v]) => {
        if (typeof v === "string") hdrs.set(k, v);
      });
    }

    // Authorization si hay token
    if (token) {
      hdrs.set("Authorization", token);
    }

    // Cuerpo: FormData tal cual, o string (JSON stringificado) tal cual
    const requestBody: BodyInit | undefined =
      body instanceof FormData ? body : typeof body === "string" ? body : undefined;

    const signal = getTimeoutSignal(timeoutMs);

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers: hdrs,
        body: requestBody,
        signal,
      });
    } catch {
      if (notifyErrors) notifier.show("No se pudo conectar con el servidor.", "error");
      throw new Error("Network error");
    }

    // Manejo de sesión expirada
    if (res.status === 401 || res.status === 403) {
      localStorage.clear();
      if (notifyErrors) notifier.show("Sesión caducada", "info");
      setTimeout(() => window.location.reload(), 1200);
      throw new Error("Unauthorized");
    }

    // Parseo de respuesta según preferencia y content-type
    const ct = res.headers.get("Content-Type") || "";
    const parse = async (): Promise<unknown> => {
      if (typeResponse === "blob") return await res.blob();
      if (typeResponse === "text") return await res.text();
      // JSON por defecto. Si es 204, no hay cuerpo. (204 es éxito sin contenido) 
      // https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204
      if (res.status === 204) return null;
      if (/application\/json/i.test(ct)) return await res.json();

      // Si esperábamos JSON pero llegó otra cosa, intentamos texto -> JSON best-effort
      const txt = await res.text();
      try {
        return JSON.parse(txt);
      } catch {
        return txt;
      }
    };

    const data = await parse();

    // Chequeo HTTP (Response.ok = 2xx) — fetch no rechaza 4xx/5xx por sí solo
    // https://developer.mozilla.org/en-US/docs/Web/API/Response/ok
    // https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch
    if (!res.ok) {
      const obj = (data && typeof data === "object") ? (data as Record<string, unknown>) : null;
      const message =
        (obj && typeof obj.error === "string" && obj.error) ||
        (typeof data === "string" && data) ||
        `Error HTTP ${res.status}`;
      const msg = String(message ?? `Error HTTP ${res.status}`);
      if (notifyErrors) notifier.show(msg, "error");
      throw new Error(msg);
    }

    // Validación opcional del envelope {success, content, error}
    if (validateSuccess) {
      const env = data as Envelope<T> | null;
      if (!env || typeof env !== "object") {
        if (notifyErrors) notifier.show("Respuesta no válida del servidor.", "error");
        throw new Error("Invalid JSON envelope");
      }
      if (env.success !== true) {
        const msg = env.error || "Operación no válida.";
        if (notifyErrors) notifier.show(msg, "error");
        throw new Error(msg);
      }
      // OK: devolvemos el content tipado
      return (env.content ?? null) as T;
    }

    // Comportamiento original: devolver data según typeResponse
    return data as T;
  }

  return authFetch;
}
