"use client";

import { useState, type FormEvent } from "react";

type Escuela = { cct: string; nombre: string; municipio: string | null; estado: string | null; tipo: string | null };

export function SchoolLookup() {
  const [student, setStudent] = useState(false);
  const [cct, setCct] = useState("");
  const [school, setSchool] = useState<Escuela | null>(null);
  const [local, setLocal] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSchool(null);
    setLocal(false);
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch(`/api/escuelas?cct=${encodeURIComponent(cct)}`);
      const data = await response.json();
      if (!response.ok) setMessage(data.error ?? "No se pudo consultar la escuela.");
      else {
        setSchool(data.escuela as Escuela);
        setLocal(data.origen === "catalogo_local");
      }
    } catch {
      setMessage("No se pudo consultar la escuela. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="school-lookup">
    <h3>Datos escolares</h3>
    <label className="school-choice"><input type="checkbox" checked={student} onChange={e => { setStudent(e.target.checked); setSchool(null); setMessage(""); }} /> ¿Eres estudiante?</label>
    {student && <>
      <form onSubmit={lookup} className="school-form">
        <label>Clave de Centro de Trabajo (CCT)<input value={cct} onChange={e => { setCct(e.target.value.toUpperCase()); setSchool(null); setMessage(""); }} minLength={10} maxLength={10} pattern="[A-Z0-9]{10}" required disabled={loading} placeholder="10 caracteres" /></label>
        <button type="submit" disabled={loading} aria-label={loading ? "Consultando escuela" : "Buscar escuela"} aria-busy={loading}>{loading ? <span className="school-spinner" aria-hidden="true"/> : "Buscar escuela"}</button>
      </form>
      {message && <p role="status">{message}</p>}
      {school && <div className="school-result" role="status"><strong>{school.nombre}</strong><span>{school.municipio ?? "Municipio sin dato"} · {school.estado ?? "Estado sin dato"}</span><span>Tipo: {school.tipo ?? "Sin clasificar"} · CCT {school.cct}</span>{local && <span>Fuente de respaldo local · SEP 2026</span>}</div>}
    </>}
    <p>Los datos escolares aún no se guardan en una cuenta.</p>
  </section>;
}
