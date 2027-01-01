"use client";

import { useState, type FormEvent } from "react";
import { entidades } from "./catalogo-videos";
import type { VideoRecord } from "./video-data";

export function AsignarEstado({ video, onSave }: { video: VideoRecord; onSave: (video: VideoRecord) => Promise<void> }) {
  const [estado, setEstado] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try { await onSave({ ...video, estado }); setMessage("Estado guardado."); }
    catch { setMessage("No se pudo guardar el estado."); }
  }
  return <form className="assign-state" onSubmit={submit}>
    <label>Estado relacionado con la especie<select required value={estado} onChange={e => setEstado(e.target.value)}>
      <option value="" disabled>Selecciona una entidad</option>{entidades.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    <button className="text-link" type="submit">Guardar estado</button><span role="status">{message}</span>
  </form>;
}
