import type * as L from "leaflet";
import { Theme } from "@mui/material/styles";

export async function buildCarIcon(
  Lmod: typeof import("leaflet"),
  theme: Theme,
  estado: "online" | "detenido" | "offline" | "alerta",
  heading?: number,
): Promise<L.DivIcon> {
  const stroke = estado === "online"
    ? theme.palette.success.main
    : estado === "alerta"
      ? theme.palette.error.main
      : estado === "detenido"
        ? theme.palette.info.main
        : theme.palette.grey[600];

  const bg = theme.palette.background.paper;
  const angle = typeof heading === "number" && !Number.isNaN(heading) ? heading : 0;

  const svg = `
  <div style="transform: rotate(${angle}deg); transform-origin:center;">
    <svg width="36" height="36" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <g>
        <circle cx="32" cy="32" r="30" fill="${bg}" stroke="${stroke}" stroke-width="4"/>
        <g transform="translate(10,18)" fill="${stroke}">
          <path d="M7 10h30l5 7v8H2v-8l5-7Z"/>
          <rect x="9" y="3" width="18" height="10" rx="2"/>
          <circle cx="12" cy="27" r="4"/>
          <circle cx="32" cy="27" r="4"/>
        </g>
      </g>
    </svg>
  </div>`;

  return Lmod.divIcon({ html: svg, className: "vehicle-marker", iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -24] });
}