"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { formatDuration, type VideoRecord } from "./video-data";
import "./vertical-feed.css";

export function useInfiniteWindow(total: number) {
  const root = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(5);
  useEffect(() => {
    if (!root.current || !end.current || limit >= total) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setLimit(value => Math.min(value + 5, total));
    }, { root: root.current, rootMargin: "250px" });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [limit, total]);
  return { root, end, limit, loadMore: () => setLimit(value => Math.min(value + 5, total)) };
}

export function VerticalStage({ video, root, children, onView, onSwipe }: {
  video: VideoRecord; root: RefObject<HTMLDivElement | null>; children: ReactNode;
  onView?: (video: VideoRecord) => void; onSwipe?: (direction: "left" | "right") => void;
}) {
  const item = useRef<HTMLElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const viewed = useRef(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(false);
  const [url, setUrl] = useState("");
  const [drag, setDrag] = useState(0);
  useEffect(() => {
    if (!video.content) return;
    const source = URL.createObjectURL(video.content);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [video.content]);
  useEffect(() => {
    if (!item.current || !root.current) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting && entry.intersectionRatio >= .65), { root: root.current, threshold: [0, .65, 1] });
    observer.observe(item.current);
    return () => observer.disconnect();
  }, [root]);
  useEffect(() => {
    if (!media.current) return;
    if (active) media.current.play().catch(() => {});
    else media.current.pause();
  }, [active, url]);

  return <article ref={item} className={`vertical-item ${onSwipe ? "review-item" : ""}`}
    onPointerDown={event => {
      if (!onSwipe || (event.target as HTMLElement).closest("button")) return;
      start.current = { x: event.clientX, y: event.clientY };
    }}
    onPointerMove={event => {
      if (!start.current) return;
      const dx = event.clientX - start.current.x, dy = event.clientY - start.current.y;
      if (Math.abs(dx) > Math.abs(dy)) setDrag(dx);
    }}
    onPointerUp={event => {
      if (start.current && onSwipe) {
        const dx = event.clientX - start.current.x, dy = event.clientY - start.current.y;
        if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.4) onSwipe(dx > 0 ? "right" : "left");
      }
      start.current = null; setDrag(0);
    }}
    onPointerCancel={() => { start.current = null; setDrag(0); }}
    onPointerLeave={() => { start.current = null; setDrag(0); }}>
    <div className="vertical-media" style={onSwipe && drag ? { transform: `translateX(${drag * .15}px)` } : undefined}>
      {url ? <video ref={media} src={url} muted playsInline controls loop preload="metadata" onPlay={() => {
        if (!viewed.current && onView) { viewed.current = true; onView(video); }
      }}/> : <div className={`vertical-placeholder ${video.color}`}><span>{video.icon}</span><small>{video.content ? "Cargando video…" : "Ejemplo sin archivo"}</small></div>}
    </div>
    {onSwipe && Math.abs(drag) > 30 && <div className="swipe-indicator">{drag > 0 ? "Aceptar →" : "← Rechazar"}</div>}
    <div className="vertical-info">{children}</div>
  </article>;
}

export function VideoFeed({ videos, onLike, onView }: {
  videos: VideoRecord[]; onLike: (video: VideoRecord) => void; onView: (video: VideoRecord) => void;
}) {
  const { root, end, limit, loadMore } = useInfiniteWindow(videos.length);
  if (!videos.length) return <p className="feed-empty">No hay videos aprobados para esta búsqueda.</p>;
  return <div className="vertical-scroll" ref={root} aria-label="Videos aprobados">
    {videos.slice(0, limit).map(video => <VerticalStage key={video.id} video={video} root={root} onView={onView}>
      <span className="vertical-tag">{video.species} · {formatDuration(video.duration)}</span>
      <h3>{video.title}</h3><p>{video.description}</p><small>Por {video.author}</small>
      <div className="vertical-actions"><span>◉ {video.views} vistas</span><button onClick={() => onLike(video)} aria-pressed={video.liked}>{video.liked ? "♥" : "♡"} {video.likes} likes</button></div>
    </VerticalStage>)}
    {limit < videos.length && <div className="feed-end" ref={end}><button onClick={loadMore}>Cargar más videos</button></div>}
  </div>;
}
