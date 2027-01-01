'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { formatDuration, type VideoRecord } from './video-data';
import { entidades, especiesVideo, iconoEspecie } from './catalogo-videos';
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

export function VideoPoster({ video }: { video: VideoRecord }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!video.content) { setUrl(''); return; }
    const src = URL.createObjectURL(video.content);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [video.content]);
  return <div className={`video-thumb vertical-poster ${video.color}`}>
    {url ? <video src={url} muted playsInline preload="metadata" aria-hidden="true"/> : <span className="thumb-emoji">{video.icon}</span>}
    <span className="play" aria-hidden="true">▶</span><span className="duration">{formatDuration(video.duration)}</span>
  </div>;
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
      if (element.videoWidth >= element.videoHeight) { setError('Selecciona un video vertical, con mayor altura que anchura.'); return; }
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
      const species = String(data.get('species'));
      await onSave({ id: crypto.randomUUID(), title, description, species, estado: String(data.get('estado')), author: String(data.get('author')).trim(), duration, views: 0, likes: 0, liked: false, content: file, icon: iconoEspecie(species), color: 'sage', revision: 'pendiente', creadoEn: Date.now() });
      onClose();
    } catch { setError('No se pudo guardar el video en este navegador.'); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal-panel upload-modal" role="dialog" aria-modal="true" aria-label="Subir video">
    <button className="modal-close" onClick={onClose} aria-label="Cerrar">×</button><div className="eyebrow">BIBLIOTECA</div><h2>Subir un video</h2>
    <p>El video se enviará a supervisión antes de aparecer en la biblioteca.</p>
    <form onSubmit={submit}><label>Título<input name="title" required maxLength={120}/></label><label>Descripción<textarea name="description" required rows={3}/></label>
      <label>Nombre del autor o grupo<input name="author" required maxLength={80}/></label>
      <label>Especie<select name="species">{especiesVideo.map(s => <option key={s.nombre}>{s.nombre}</option>)}</select></label>
      <label>Estado relacionado con la especie<select name="estado" required defaultValue=""><option value="" disabled>Selecciona una entidad</option>{entidades.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
      <label>Archivo de video vertical<input type="file" accept="video/*" required onChange={e => { setError(''); setFile(e.target.files?.[0] || null); }}/></label>
      <small>Comparte únicamente imágenes con el permiso correspondiente y con fines educativos.</small>
      {duration > 0 && <small>Duración {formatDuration(duration)}</small>}{error && <p role="alert">{error}</p>}
      <button className="save-profile" disabled={busy || !duration} type="submit">Enviar a supervisión</button>
    </form>
  </section></div>;
}
