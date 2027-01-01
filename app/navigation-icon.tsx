type IconName = "inicio" | "especies" | "videos" | "mapa" | "usuario" | "ajustes";

export function NavigationIcon({ name }: { name: IconName }) {
  const paths = {
    inicio: <><path d="m3 10 9-7 9 7"/><path d="M5.5 9.5V21h13V9.5M9.5 21v-7h5v7"/></>,
    especies: <><ellipse cx="5" cy="10" rx="2" ry="2.7" transform="rotate(-25 5 10)"/><ellipse cx="10" cy="6.5" rx="2" ry="2.7" transform="rotate(-10 10 6.5)"/><ellipse cx="15.5" cy="6.5" rx="2" ry="2.7" transform="rotate(12 15.5 6.5)"/><ellipse cx="20" cy="10.5" rx="2" ry="2.7" transform="rotate(25 20 10.5)"/><path d="M7.2 17c.8-1.3 2.2-2.2 3.2-3.6a2.5 2.5 0 0 1 4 0c1 1.4 2.5 2.3 3.3 3.6 1.5 2.7-.3 4.5-2.5 4-1.2-.3-2.1-1-3.1-1s-2 .7-3.2 1c-2.2.5-4-1.3-2.5-4Z"/></>,
    videos: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/></>,
    mapa: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15m6-12v15"/></>,
    usuario: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.1 3.3-6 8-6s7.4 1.9 8 6"/></>,
    ajustes: <><path d="m9.5 3-.6 2.2-2 .9-2-.9-2.4 4 1.8 1.5v2.6l-1.8 1.5 2.4 4 2-.9 2 .9.6 2.2h5l.6-2.2 2-.9 2 .9 2.4-4-1.8-1.5v-2.6l1.8-1.5-2.4-4-2 .9-2-.9-.6-2.2Z"/><circle cx="12" cy="12" r="3"/></>,
  };
  return <svg className="navigation-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
