"use client";

import { useState } from "react";

// La fecha de inicio queda por confirmar.
const equipo = [
  "Rafael Cornejo Vazquez · Supervisor",
  "Benito Gael Rodríguez Martínez · Desarrollador",
];
const fechaInicio: string | null = null;

export function ProyectoInfo() {
  const [open, setOpen] = useState(false);
  return <>
    <button className="project-button" aria-label="Acerca del proyecto" onClick={() => setOpen(true)}><span aria-hidden="true">ⓘ</span> <span className="project-button-label">Acerca del proyecto</span></button>
    {open && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="modal-panel project-info" role="dialog" aria-modal="true" aria-label="Acerca del proyecto">
        <button className="modal-close" onClick={() => setOpen(false)} aria-label="Cerrar">×</button>
        <div className="eyebrow">GUARDIANES DE CATEMACO</div><h2>Acerca del proyecto <span>✳</span></h2>
        <p>Guardianes de Veracruz en movimiento propone aprender sobre la fauna mediante circuitos motrices que representan sus movimientos, hábitats y desafíos.</p>
        <h3>Objetivo y fines</h3><p>Promover la educación física, el trabajo en equipo y el reconocimiento de las especies y sus regiones mediante videos educativos.</p>
        <h3>Equipo desarrollador</h3>{equipo.length ? <ul>{equipo.map(name => <li key={name}>{name}</li>)}</ul> : <p>Nombres del equipo por confirmar.</p>}
        <p>Inicio del proyecto · {fechaInicio ?? "Fecha por definir"}</p>
        <h3>Aviso sobre el uso de imagen</h3><p>Los videos se comparten con fines exclusivamente informativos y educativos para difundir los aprendizajes sobre educación física y biodiversidad. Antes de compartir imágenes de personas, solicita su autorización y, cuando corresponda, la de sus madres, padres o tutores.</p>
      </section>
    </div>}
  </>;
}
