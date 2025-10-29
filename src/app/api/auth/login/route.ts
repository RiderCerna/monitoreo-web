// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    const BASE = process.env.AUTH_BASE_URL || "https://mapa-webapi.henrycerna.com";
    const r = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });

    if (!r.ok) {
      const txt = await r.text().catch(() => "");
      return NextResponse.json(
        { ok: false, message: `Auth ${r.status}. ${txt}`.trim() },
        { status: 401 }
      );
    }

    const data = await r.json();

    if (!data?.sucess || !data?.content?.access_token) {
      return NextResponse.json(
        { ok: false, message: "Respuesta inesperada del servidor." },
        { status: 401 }
      );
    }

    // (Opcional) setear cookie httpOnly con el token:
    const res = NextResponse.json({
      ok: true,
      user: {
        user_id: data.content.user_id,
        email: data.content.email,
        full_name: data.content.full_name,
        username: data.content.username,
        clients: data.content.clients,
      },
    });

    res.cookies.set("access_token", data.content.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: data.content.expires_at ? new Date(data.content.expires_at) : undefined,
    });

    // (Opcional) cookie ligera para hidratar UI
    res.cookies.set(
      "user_info",
      JSON.stringify({
        user_id: data.content.user_id,
        email: data.content.email,
        full_name: data.content.full_name,
        username: data.content.username,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: data.content.expires_at ? new Date(data.content.expires_at) : undefined,
      }
    );

    return res;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "desconocido";
    return NextResponse.json({ ok: false, message: `Error login: ${msg}` }, { status: 500 });
  }
}
