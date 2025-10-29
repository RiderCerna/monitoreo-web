import React from "react";
import "../../styles/loading.css";

export const Loading = () => (
  <div className="loading-overlay gps-theme" role="status" aria-live="polite">
    {/* Capa de estrellas con parallax */}
    <div className="stars layer back" aria-hidden="true"></div>
    <div className="stars layer mid" aria-hidden="true"></div>
    <div className="stars layer front" aria-hidden="true"></div>

    <div className="satellite-loader" aria-hidden="true">
      {/* Tierra */}
      <div className="earth">
        <div className="earth-glow"></div>
        {/* Meridianos / paralelos */}
        <div className="grid lat"></div>
        <div className="grid lon lon-1"></div>
        <div className="grid lon lon-2"></div>
        <div className="grid lon lon-3"></div>

        {/* Barrido radar + pulso GPS */}
        <div className="radar-sweep"></div>
        <div className="gps-pulse"></div>
      </div>

      {/* Órbita inclinada + satélite */}
      <div className="orbit-tilted">
        <div className="orbit-ring"></div>

        {/* El grupo rota; el satélite va montado en el borde */}
        <div className="satellite-orbit">
          <div className="satellite-wrap">
            <div className="satellite">
              <div className="panel left"></div>
              <div className="body">
                <div className="stripe"></div>
                <div className="stripe"></div>
                <div className="beacon"></div>
              </div>
              <div className="panel right"></div>
              <div className="antenna">
                <div className="mast"></div>
                <div className="dish"></div>
              </div>
            </div>
            <div className="trail"></div>
          </div>
        </div>
      </div>
    </div>

    <div className="textCargando" aria-label="Cargando">
      <span>C</span><span>a</span><span>r</span><span>g</span><span>a</span>
      <span>n</span><span>d</span><span>o</span><span>.</span><span>.</span><span>.</span>
    </div>
  </div>
);
