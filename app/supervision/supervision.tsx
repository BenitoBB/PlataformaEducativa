"use client";

import { useEffect, useState } from "react";
import { estadoRevision, loadCatalogVideos, saveVideo, watchVideos, type VideoRecord } from "../video-data";
import { useInfiniteWindow, VerticalStage } from "../vertical-feed";

function ReviewQueue({ videos, onDecision, pending }: {
  videos: VideoRecord[]; onDecision: (video: VideoRecord, decision: "aprobado" | "rechazado") => void; pending: boolean;
}) {
  const { root, end, limit, loadMore } = useInfiniteWindow(videos.length);
  if (!videos.length) return <p className="feed-empty">{pending ? "No hay videos pendientes de revisión." : "Todavía no hay decisiones registradas."}</p>;
  return <div className="vertical-scroll" ref={root} aria-label="Cola de supervisión">
    {videos.slice(0,limit).map(video => <VerticalStage key={video.id} video={video} root={root}
      onSwipe={pending ? direction => onDecision(video, direction === "right" ? "aprobado" : "rechazado") : undefined}>
      <span className="vertical-tag">{video.species} · {estadoRevision(video)}</span>
      <h3>{video.title}</h3><p>{video.description}</p><small>Por {video.author}</small>
      {pending && <div className="review-actions"><button className="reject" onClick={() => onDecision(video,"rechazado")}>← Rechazar</button>
        <button className="accept" onClick={() => onDecision(video,"aprobado")}>Aceptar →</button></div>}
    </VerticalStage>)}
    {limit < videos.length && <div className="feed-end" ref={end}><button onClick={loadMore}>Cargar más videos</button></div>}
  </div>;
}

export function Supervision() {
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [tab, setTab] = useState<"pendiente" | "historial">("pendiente");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const refresh = () => loadCatalogVideos().then(setVideos).catch(() => setMessage("No se pudo leer el almacenamiento local.")).finally(() => setLoading(false));
    refresh();
    return watchVideos(refresh);
  }, []);
  const pending = videos.filter(v => estadoRevision(v) === "pendiente");
  const reviewed = videos.filter(v => estadoRevision(v) !== "pendiente");
  async function decide(video: VideoRecord, revision: "aprobado" | "rechazado") {
    try {
      const updated = { ...video, revision };
      await saveVideo(updated);
      setVideos(old => old.map(item => item.id === video.id ? updated : item));
      setMessage(revision === "aprobado" ? "Video aprobado." : "Video rechazado.");
    } catch { setMessage("No se pudo guardar la decisión."); }
  }
  return <main className="review-page">
    <header className="review-header"><div><div className="eyebrow">GUARDIANES DE CATEMACO</div><h2>Supervisión de videos <span>✳</span></h2></div>
      <a href="/?vista=Videos">← Volver a videos</a></header>
    <p className="didactic-intro">Desliza a la derecha para aceptar o a la izquierda para rechazar. También puedes usar los botones.</p>
    <p className="ranking-note">Vista local de prueba · Las decisiones se guardan en este navegador.</p>
    <div className="review-tabs"><button aria-pressed={tab === "pendiente"} onClick={() => setTab("pendiente")}>Pendientes ({pending.length})</button>
      <button aria-pressed={tab === "historial"} onClick={() => setTab("historial")}>Historial ({reviewed.length})</button></div>
    {message && <p role="status">{message}</p>}
    {loading ? <p>Cargando videos…</p> : <ReviewQueue key={tab} videos={tab === "pendiente" ? pending : reviewed} pending={tab === "pendiente"} onDecision={decide}/>}
  </main>;
}
