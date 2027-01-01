import type { VideoRecord } from "./video-data";

export function RankingVideos({ videos, onVideo }: { videos: VideoRecord[]; onVideo: (video: VideoRecord) => void }) {
  const top = [...videos].sort((a,b) => b.likes - a.likes || b.views - a.views).slice(0, 3);
  return <section className="section-block ranking-section">
    <div className="section-heading"><div><div className="eyebrow">LA COMUNIDAD EN ACCIÓN</div><h2>Top de videos con más likes <span>✳</span></h2></div></div>
    <div className="ranking-list">{top.map((video, i) => <button key={video.id} className={`rank-row ${i === 0 ? "rank-first" : ""}`} onClick={() => onVideo(video)}>
      <span className="rank-number">{String(i + 1).padStart(2, "0")}{i === 0 && " ✦"}</span>
      <span className="avatar rank-avatar">{video.icon}</span><span className="rank-person"><strong>{video.author}</strong><small>{video.title}</small></span>
      <b className="rank-points">♥ {video.likes} <small>likes</small></b>
    </button>)}</div>
    {!top.length && <p>Aún no hay videos con visitas.</p>}
    <p className="ranking-note">Selecciona un video para abrirlo.{top.some(v => v.id.startsWith("sample-")) && " Incluye datos de muestra."}</p>
  </section>;
}
