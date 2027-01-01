"use client";

import { SchoolLookup } from "./school-lookup";

export function ProfileContent({ notify }: { notify: (message: string) => void }) {
  return <>
    <div className="section-heading"><div><div className="eyebrow profile-eyebrow">TU ESPACIO PERSONAL</div><h2>Mi perfil <span>✳</span></h2></div></div>
    <div className="profile-card">
      <div className="profile-cover"><span>🌿</span></div>
      <div className="profile-main">
        <div className="profile-photo">🌞<button aria-label="Cambiar foto" onClick={() => notify("La foto de perfil estará disponible al conectar las cuentas.")}>＋</button></div>
        <div className="profile-heading"><h3>Explorador de Catemaco</h3><span>Miembro de la comunidad</span><p>Miembro desde diciembre de 2026</p></div>
      </div>
      <SchoolLookup/>
      <div className="profile-fields">
        <label>Nombre completo<input defaultValue="Explorador de Catemaco"/></label>
        <label>Ciudad de origen<input defaultValue="Catemaco, Veracruz"/></label>
        <label>Correo electrónico<input type="email" defaultValue="explorador@ejemplo.com"/></label>
        <label>Nombre de usuario<input defaultValue="@explorador"/></label>
      </div>
      <button className="save-profile" onClick={() => notify("Los cambios de perfil aún no se guardan en una cuenta.")}>Guardar cambios</button>
    </div>
  </>;
}
