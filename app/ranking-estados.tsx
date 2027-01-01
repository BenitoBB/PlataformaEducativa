import { entidades } from "./catalogo-videos";
import type { VideoRecord } from "./video-data";

export function RankingEstados({ videos }: { videos: VideoRecord[] }) {
  const top = entidades.map(state => {
    const regional = videos.filter(video => video.estado === state.id);
    return { ...state, count: regional.length, likes: regional.reduce((sum, video) => sum + video.likes, 0) };
  }).filter(state => state.count > 0 && state.likes > 0)
    .sort((a,b) => b.likes - a.likes || b.count - a.count || a.name.localeCompare(b.name)).slice(0, 5);
  return <aside className="state-ranking ranking-section">
    <div className="eyebrow">LA COMUNIDAD EN EL MAPA</div><h2>Top de estados <span>✳</span></h2>
    <div className="ranking-list">{top.map((state, i) => <div className="rank-row" key={state.id}>
      <span className="rank-number">{String(i+1).padStart(2,"0")}</span>
      <span className="rank-person"><strong>{state.name}</strong><small>{state.count} videos</small></span>
      <b className="rank-points">♥ {state.likes}</b>
    </div>)}</div>
    {!top.length && <p>Aún no hay likes en videos asociados a estados.</p>}
    <p className="ranking-note">Suma de likes de los videos aprobados por estado.</p>
  </aside>;
}
