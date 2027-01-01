"use client";

import { useEffect, useRef, useState } from "react";
import states from "./mexico-estados.json";
import centers from "./centros-estados.json";
import { iconoEspecie } from "./catalogo-videos";
import type { VideoRecord } from "./video-data";
import "./mapa-didactico.css";

const positions: Record<string, number[]> = centers;

export function MapaDidactico({ videos, onVideo, dark }: {
  videos: VideoRecord[]; onVideo: (video: VideoRecord) => void; dark: boolean;
}) {
  const [selected, setSelected] = useState("");
  const [selectedSpecies, setSelectedSpecies] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const state = states.find(item => item.id === selected);
  const regional = videos.filter(video => video.estado === selected);
  const visible = selectedSpecies ? regional.filter(video => video.species === selectedSpecies) : regional;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!selected) {
      if (element.open) element.close();
    } else if (!element.open) element.showModal();
  }, [selected]);

  function selectState(id: string, species = "") { setSelectedSpecies(species); setSelected(id); }
  function clearSelection() { setSelected(""); setSelectedSpecies(""); }
  const details = state && <div className="state-dialog-content">
    <button className="modal-close" onClick={clearSelection} aria-label="Cerrar información del estado">×</button>
    <div className="eyebrow">CIRCUITOS MOTRICES · MÉXICO</div><h2>{state.name}</h2>
    {selectedSpecies && <p className="state-explanation">{iconoEspecie(selectedSpecies)} {selectedSpecies} <button className="text-link" onClick={() => setSelectedSpecies("")}>Ver todo el estado</button></p>}
    <h3>Videos relacionados <small>({visible.length})</small></h3>
    {visible.length ? <div className="state-videos">{visible.map(video => <button key={video.id} onClick={() => { clearSelection(); onVideo(video); }}>
      <span>{iconoEspecie(video.species)}</span><div><strong>{video.title}</strong><small>{video.species} · {video.views} vistas</small><small>{video.description}</small></div><b>▷</b>
    </button>)}</div> : <p className="state-explanation">Todavía no hay videos asociados a este estado.</p>}
    <p className="didactic-source">El estado corresponde al indicado en el video.</p>
  </div>;

  return <section className="section-block didactic-map">
    <div className="section-heading"><div><div className="eyebrow mobile-hide-eyebrow">BIODIVERSIDAD EN MOVIMIENTO</div><h2>Mapa didáctico de México <span>✳</span></h2></div></div>
    <p className="didactic-intro">Selecciona un emoji para explorar los circuitos motrices asociados a cada estado.</p>
    <div className="didactic-map-frame"><div className="map-canvas">
      <svg viewBox="0 0 900 630" className="state-map-svg" aria-label="Mapa interactivo de los estados de México">
        {states.map(item => <path key={item.id} d={item.path} fillRule="evenodd" tabIndex={0} role="button"
          aria-label={`Explorar ${item.name}`} onClick={() => selectState(item.id)}
          onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectState(item.id); } }}>
          <title>{item.name}</title>
        </path>)}
      </svg>
      {states.map(item => {
        const names = [...new Set(videos.filter(video => video.estado === item.id && video.species !== "General").map(video => video.species))];
        if (!names.length) return null;
        const [x, y] = positions[item.id];
        return <div className="map-emoji-group" key={item.id} style={{ left: `${x / 9}%`, top: `${y / 6.3}%` }}>
          {names.map(name => <button key={name} title={`${name} · ${item.name}`} aria-label={`${name} en ${item.name}`}
            onClick={() => selectState(item.id, name)}>{iconoEspecie(name)}</button>)}
        </div>;
      })}
    </div><div className="map-hint">Los emojis indican especies asociadas a videos de cada estado.</div></div>
    <p className="didactic-source">Límites geoestadísticos · <a href="https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgee/" target="_blank" rel="noreferrer">INEGI, diciembre de 2025</a></p>
    <dialog ref={dialog} className={`state-dialog ${dark ? "state-dialog-dark" : ""}`} onClose={clearSelection}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      {details}
    </dialog>
  </section>;
}
