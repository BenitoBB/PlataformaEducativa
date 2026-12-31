'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { formatDuration, type VideoRecord } from './video-data';
import './responsive-videos.css';
import './responsive-layout.css';

export function VideoPlayer({ video }: { video: VideoRecord }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!video.content) return;
    const src = URL.createObjectURL(video.content);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [video.content]);
  return video.content && url
    ? <video className="video-player" src={url} controls playsInline />
    : <div className={`detail-video ${video.color}`}><span>{video.icon}</span><small>Ejemplo sin archivo</small></div>;
}

export function UploadVideo({ onSave, onClose }: { onSave: (video: VideoRecord) => Promise<void>; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setDuration(0);
    if (!file) return;
    const url = URL.createObjectURL(file);
    const element = document.createElement('video');
    element.preload = 'metadata';
    element.onloadedmetadata = () => {
      if (Number.isFinite(element.duration) && element.duration > 0) setDuration(element.duration);
      else setError('No se pudo obtener la duración del video.');
    };
    element.onerror = () => setError('No se pudo leer el archivo de video.');
    element.src = url;
    return () => { element.onloadedmetadata = null; element.onerror = null; element.removeAttribute('src'); URL.revokeObjectURL(url); };
  }, [file]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') || '').trim(), description = String(data.get('description') || '').trim();
    if (!file || !duration || !title || !description) { setError('Completa los datos y selecciona un video válido.'); return; }
    setBusy(true);
    try {
      await onSave({ id: crypto.randomUUID(), title, description, species: String(data.get('species')), author: 'Explorador', duration, views: 0, likes: 0, liked: false, content: file, icon: '🎬', color: 'sage' });
      onClose();
    } catch { setError('No se pudo guardar el video en este navegador.'); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal-panel upload-modal" role="dialog" aria-modal="true" aria-label="Subir video">
    <button className="modal-close" onClick={onClose} aria-label="Cerrar">×</button><div className="eyebrow">BIBLIOTECA</div><h2>Subir un video</h2>
    <form onSubmit={submit}><label>Título<input name="title" required maxLength={120}/></label><label>Descripción<textarea name="description" required rows={3}/></label>
      <label>Especie<select name="species"><option>Mono aullador</option><option>Mono araña</option><option>Tigrillo</option><option>Guacamaya</option><option>General</option></select></label>
      <label>Archivo de video<input type="file" accept="video/*" required onChange={e => { setError(''); setFile(e.target.files?.[0] || null); }}/></label>
      {duration > 0 && <small>Duración {formatDuration(duration)}</small>}{error && <p role="alert">{error}</p>}
      <button className="save-profile" disabled={busy || !duration} type="submit">Guardar video</button>
    </form>
  </section></div>;
}
