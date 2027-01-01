"use client";

import { useEffect, useState } from "react";
import { sampleVideos, loadCatalogVideos, watchVideos, estadoRevision, saveVideo, formatDuration, type VideoRecord } from "./video-data";
import { UploadVideo, VideoPlayer, VideoPoster } from "./video-tools";
import { ProyectoInfo } from "./proyecto-info";
import { RankingVideos } from "./ranking-videos";
import { RankingEstados } from "./ranking-estados";
import { VideoFeed } from "./vertical-feed";
import { AsignarEstado } from "./asignar-estado";
import { SchoolLookup } from "./school-lookup";
import { MapaDidactico } from "./mapa-didactico";
import "./school-lookup.css";
import "./styles.css";
import "./profile.css";
import "./modal.css";
import "./map.css";
import "./map-visual.css";
import "./global-themes.css";
import "./interaction-fixes.css";
import "./filter-scope.css";
import "./details-map.css";
import "./final-polish.css";
import "./experience.css";

const species = [
  { icon: "🐒", name: "Mono aullador", latin: "Alouatta palliata", status: "En peligro", group: "Mamíferos", color: "sage", text: "Habita en las copas de las selvas húmedas y se comunica con llamados potentes.", habitat: "Selvas húmedas", threat: "Fragmentación de la selva", fact: "Contribuye a dispersar semillas." },
  { icon: "🐵", name: "Mono araña", latin: "Ateles geoffroyi", status: "En peligro", group: "Mamíferos", color: "gold", text: "Se desplaza entre las ramas con brazos largos y una cola prensil.", habitat: "Selvas tropicales", threat: "Pérdida de hábitat y tráfico ilegal", fact: "Ayuda a regenerar la selva al dispersar semillas." },
  { icon: "🐈", name: "Tigrillo", latin: "Leopardus wiedii", status: "En peligro", group: "Mamíferos", color: "clay", text: "Pequeño felino de hábitos nocturnos y gran habilidad para trepar.", habitat: "Bosques y selvas", threat: "Pérdida de hábitat", fact: "Sus patas le permiten desplazarse con agilidad en los árboles." },
  { icon: "🦜", name: "Guacamaya roja", latin: "Ara macao", status: "En peligro", group: "Aves", color: "moss", text: "Ave de plumaje rojo que vuelve a verse en Los Tuxtlas gracias a esfuerzos de reintroducción.", habitat: "Selva tropical", threat: "Captura ilegal y pérdida de selva", fact: "Participa en la dispersión de semillas." },
];


const extinctSpecies = [
  { icon: "🐺", name: "Lobo mexicano", range: "Norte y centro de México", note: "Desapareció de vida libre en México; existen poblaciones bajo manejo y reintroducción.", pos: "marker-wolf" },
  { icon: "🐦", name: "Carpintero imperial", range: "Sierra Madre Occidental", note: "Asociado a bosques maduros de pino y encino del occidente mexicano.", pos: "marker-woodpecker" },
  { icon: "🕊️", name: "Paloma de Isla Socorro", range: "Isla Socorro, Revillagigedo", note: "Ave endémica de la isla; desapareció en estado silvestre.", pos: "marker-socorro" },
  { icon: "🦭", name: "Foca monje del Caribe", range: "Golfo de México y Caribe", note: "Antiguamente ocupaba aguas y costas del Golfo y el Caribe.", pos: "marker-seal" },
];

export default function Home() {
  const [view, setView] = useState("Inicio");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [settings, setSettings] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState("");
  const [selectedVideo, setSelectedVideo] = useState("");
  const [videos, setVideos] = useState<VideoRecord[]>(sampleVideos);
  const [uploadOpen, setUploadOpen] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("vista") === "Videos") setView("Videos");
    const refresh = () => loadCatalogVideos().then(setVideos).catch(() => setNotice("No se pudo abrir el almacenamiento local."));
    refresh();
    return watchVideos(refresh);
  }, []);
  async function persistVideo(video: VideoRecord) {
    await saveVideo(video);
    setVideos(old => [video, ...old.filter(v => v.id !== video.id)]);
  }
  function openVideo(video: VideoRecord) {
    setSelectedVideo(video.id);
    persistVideo({ ...video, views: video.views + 1 }).catch(() => setNotice("No se pudo guardar la vista."));
  }
  function toggleLike(video: VideoRecord) {
    persistVideo({ ...video, liked: !video.liked, likes: video.likes + (video.liked ? -1 : 1) }).catch(() => setNotice("No se pudo guardar el like."));
  }
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterGroup, setFilterGroup] = useState("Todos");
  const [filterStatus, setFilterStatus] = useState("Todos");
  const [selectedUser, setSelectedUser] = useState("");
  const [largeText, setLargeText] = useState(false);
  const [fontScale, setFontScale] = useState(100);
  const [visualMode, setVisualMode] = useState("natural");
  const menu = ["Inicio", "Especies", "Videos", "Mapa nacional"];
  const filtered = species.filter((s) => `${s.name} ${s.latin} ${s.group}`.toLowerCase().includes(query.toLowerCase()) && (filterGroup === "Todos" || s.group === filterGroup) && (filterStatus === "Todos" || s.status === filterStatus));
  const publicVideos = videos.filter(video => estadoRevision(video) === "aprobado");
  const filteredVideos = publicVideos.filter((v) => `${v.title} ${v.description} ${v.species} ${v.author}`.toLowerCase().includes(query.toLowerCase().trim()));
  function recordView(video: VideoRecord) {
    persistVideo({ ...video, views: video.views + 1 }).catch(() => setNotice("No se pudo guardar la vista."));
  }

  return <main className={`app-shell visual-${visualMode}`}>
    <aside className="sidebar">
      <a className="brand" href="#inicio" onClick={() => setView("Inicio")}><span className="brand-mark">✳</span><span>GUARDIANES<small>DE CATEMACO</small></span></a>
      <div className="side-label">EXPLORA</div>
      <nav>{menu.map((item, i) => <button key={item} className={`nav-item ${view === item ? "active" : ""}`} onClick={() => { setView(item); setQuery(""); setFilterOpen(false); }}><span>{["⌂", "♧", "▷", "⌖"][i]}</span>{item}</button>)}</nav>
            <div className="side-user"><div className="avatar">🌞</div><div className="side-user-info"><strong>Explorador</strong><small>Miembro de la comunidad</small></div></div>
    </aside>

    <section className="main-area">
      <header className="topbar"><div className="topbar-spacer"/><div className="top-actions"><ProyectoInfo/><button className="settings-button" aria-label="Configuración" onClick={() => { setSettings(true); setProfileOpen(false); }}>⚙</button><button className="profile-shortcut" onClick={() => { setProfileOpen(true); setSettings(false); }} aria-label="Abrir perfil"><div className="avatar small">🌞</div></button></div></header>
      <div className={`content ${largeText ? "large-text" : ""}`} style={{"--font-scale": `${fontScale / 100}`} as React.CSSProperties}>
        {view === "Inicio" && <div className="welcome-row"><div><h1>La naturaleza te<br/><em>está esperando.</em></h1><p className="intro">Muévete como la fauna de Catemaco y comparte circuitos motrices que enseñan a cuidar su biodiversidad.</p></div><div className="welcome-art"><span className="sun">☀</span><span className="bird">⌁</span><span className="art-leaf leaf-one">❧</span><span className="art-leaf leaf-two">❧</span><span className="art-water">〰 〰 〰</span><span className="art-caption">LOS TUXTLAS · VERACRUZ</span></div></div>}

        {view === "Especies" && <div className="search-row"><label className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca especies, videos, temas..."/></label><button className={`filter-btn ${filterOpen?"filter-active":""}`} onClick={() => setFilterOpen(!filterOpen)}>☷ <span>Filtros</span></button>{filterOpen&&<div className="filter-panel"><label>Grupo<select value={filterGroup} onChange={e=>setFilterGroup(e.target.value)}><option>Todos</option><option>Mamíferos</option><option>Aves</option><option>Reptiles</option></select></label><label>Conservación<select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}><option>Todos</option><option>En peligro</option><option>Amenazada</option></select></label><button onClick={()=>{setFilterGroup("Todos");setFilterStatus("Todos")}}>Limpiar</button></div>}</div>}

        {view === "Mapa nacional" && <div className="map-with-ranking"><MapaDidactico videos={publicVideos} onVideo={openVideo} dark={visualMode === "dark"}/><RankingEstados videos={publicVideos}/></div>}
{view === "Inicio" && <RankingVideos videos={publicVideos} onVideo={openVideo}/>}
{(view === "Inicio" || view === "Especies") && <section className="section-block"><div className="section-heading"><div><div className="eyebrow">CONOCE Y PROTEGE</div><h2>Especies destacadas <span>✳</span></h2></div><button className="text-link" onClick={() => setView("Especies")}>Ver todas <span>↗</span></button></div><div className="species-grid">{filtered.map((s) => <article className="species-card" key={s.name} role="button" tabIndex={0} onClick={()=>setSelectedSpecies(s.name)} onKeyDown={e=>e.key==="Enter"&&setSelectedSpecies(s.name)}><div className={`species-image ${s.color}`}><span className="species-emoji">{s.icon}</span><span className="image-chip">{s.group}</span><button className="heart" aria-label="Guardar especie" onClick={e=>e.stopPropagation()}>♡</button><span className="image-decor">✳</span></div><div className="species-info"><div className="status">● {s.status}</div><h3>{s.name}</h3><i>{s.latin}</i><p>{s.text}</p><div className="species-facts"><div><span>Hábitat</span><b>{s.habitat}</b></div><div><span>Principal amenaza</span><b>{s.threat}</b></div></div><div className="species-factline">✦ {s.fact}</div><button className="card-link" onClick={e=>{e.stopPropagation();setSelectedSpecies(s.name)}}>Ver ficha completa <span>→</span></button></div></article>)}</div></section>}

        {view === "Inicio" && <section className="section-block video-section"><div className="section-heading"><div><div className="eyebrow">APRENDE DE LA COMUNIDAD</div><h2>Videos recientes <span>✳</span></h2></div>{view === "Inicio" && <button className="text-link" onClick={() => setView("Videos")}>Explorar biblioteca <span>↗</span></button>}</div><div className="video-grid">{filteredVideos.map(v => <article className="video-card" key={v.id} role="button" tabIndex={0} onClick={() => openVideo(v)} onKeyDown={e=>{if(e.target===e.currentTarget && (e.key==="Enter" || e.key===" ")){e.preventDefault();openVideo(v)}}}><VideoPoster video={v}/><div className="video-info"><span className="video-tag">{v.species}</span><h3>{v.title}</h3><p>{v.description}</p><small>Por {v.author}</small><div className="video-metrics"><span>◉ {v.views} vistas</span><button aria-label="Me gusta" onClick={e=>{e.stopPropagation();toggleLike(v)}}>{v.liked?"♥":"♡"} {v.likes} likes</button></div></div></article>)}</div></section>}


        

        {view === "Videos" && <section className="video-feed-wrap">
          <div className="section-heading"><div><div className="eyebrow">CIRCUITOS MOTRICES</div><h2>Videos de la comunidad <span>✳</span></h2></div></div>
          <div className="feed-toolbar">
            <label className="search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar videos, especies o autores..." aria-label="Buscar videos"/></label>
            <button onClick={() => setUploadOpen(true)}>＋ Subir video</button>
            <a href="/supervision">Supervisión ↗</a>
          </div>
          <VideoFeed key={query} videos={filteredVideos} onLike={toggleLike} onView={recordView}/>
        </section>}
      </div>
    </section>
    {(profileOpen||settings)&&<div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget){setProfileOpen(false);setSettings(false);}}}><section className="modal-panel" role="dialog" aria-modal="true" aria-label={profileOpen?"Mi perfil":"Configuración"}><button className="modal-close" onClick={()=>{setProfileOpen(false);setSettings(false);}} aria-label="Cerrar">×</button>{profileOpen&&<><div className="section-heading"><div><div className="eyebrow">TU ESPACIO PERSONAL</div><h2>Mi perfil <span>✳</span></h2></div></div><div className="profile-card"><div className="profile-cover"><span>🌿</span></div><div className="profile-main"><div className="profile-photo">🌞<button aria-label="Cambiar foto" onClick={() => setNotice("Selecciona una foto de perfil")}>＋</button></div><div className="profile-heading"><h3>Explorador de Catemaco</h3><span>Miembro de la comunidad</span><p>Miembro desde diciembre de 2026</p></div></div><SchoolLookup/><div className="profile-fields"><label>Nombre completo<input defaultValue="Explorador de Catemaco"/></label><label>Ciudad de origen<input defaultValue="Catemaco, Veracruz"/></label><label>Correo electrónico<input type="email" defaultValue="explorador@ejemplo.com"/></label><label>Nombre de usuario<input defaultValue="@explorador"/></label></div><button className="save-profile" onClick={() => setNotice("Tus cambios de perfil se guardaron en esta vista de muestra.")}>Guardar cambios</button></div></>}{settings&&<><div className="eyebrow">PREFERENCIAS DE ACCESIBILIDAD</div><h2>Visualización</h2><div className="font-setting"><label htmlFor="font-size-range">Tamaño de letra <b>{fontScale}%</b></label><input id="font-size-range" type="range" min="85" max="130" step="5" value={fontScale} onChange={e=>setFontScale(Number(e.target.value))}/><div className="range-ends"><span>Pequeña</span><span>Grande</span></div><p className="font-preview" style={{fontSize:`${fontScale}%`}}>Vista previa · Explora y protege la biodiversidad.</p></div><label className="setting-row">Tipografía <span className="font-current">DM Sans + Playfair Display</span></label><div className="theme-options"><span>Tema de color</span><div>{[{id:"natural",label:"Natural",icon:"🌿"},{id:"light",label:"Claro",icon:"☀️"},{id:"dark",label:"Oscuro",icon:"🌙"},{id:"contrast",label:"Alto contraste",icon:"◐"}].map(t=><button key={t.id} className={visualMode===t.id?"theme-option selected":"theme-option"} onClick={()=>setVisualMode(t.id)}><span>{t.icon}</span>{t.label}</button>)}</div></div></>}</section></div>}
    {(selectedSpecies||selectedVideo)&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget){setSelectedSpecies("");setSelectedVideo("")}}}><section className="modal-panel detail-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={()=>{setSelectedSpecies("");setSelectedVideo("")}}>×</button>{selectedSpecies&&(()=>{const s=species.find(item=>item.name===selectedSpecies)!;return <><div className={`detail-art ${s.color}`}>{s.icon}</div><div className="eyebrow">FICHA DE ESPECIE · {s.group.toUpperCase()}</div><h2>{s.name}</h2><i>{s.latin}</i><p>{s.text}</p><div className="detail-facts"><div><span>Estado</span><b>{s.status}</b></div><div><span>Hábitat</span><b>{s.habitat}</b></div><div><span>Principal amenaza</span><b>{s.threat}</b></div><div><span>Importancia ecológica</span><b>{s.fact}</b></div></div></>})()}{selectedVideo&&(()=>{const v=videos.find(item=>item.id===selectedVideo);if(!v)return null;return <><VideoPlayer video={v}/><div className="eyebrow">VIDEO EDUCATIVO · {v.species.toUpperCase()}</div><h2>{v.title}</h2><p>{v.description}</p><div className="video-metrics"><span>◉ {v.views} vistas</span><span>⏱ {formatDuration(v.duration)}</span><button onClick={()=>toggleLike(v)}>{v.liked?"♥":"♡"} {v.likes} likes</button></div><small>Publicado por {v.author}</small>{!v.estado && <AsignarEstado key={v.id} video={v} onSave={persistVideo}/>}</>})()}</section></div>}
    {uploadOpen && <UploadVideo onClose={()=>setUploadOpen(false)} onSave={async video => { await persistVideo(video); setNotice("Video enviado a supervisión."); }}/>}
    {notice && <div className="toast" onClick={() => setNotice("")}>{notice}<button>×</button></div>}
  </main>;
}
