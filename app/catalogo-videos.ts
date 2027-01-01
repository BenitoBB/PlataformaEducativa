import states from "./mexico-estados.json";

export const entidades = states.map(({ id, name }) => ({ id, name }));
export const especiesVideo = [
  { nombre: "Ajolote de Alchichica", icono: "🦎" },
  { nombre: "Tortuga lora", icono: "🐢" },
  { nombre: "Mono araña", icono: "🐵" },
  { nombre: "Manatí antillano", icono: "🦭" },
  { nombre: "Jaguar", icono: "🐆" },
  { nombre: "Guacamaya roja", icono: "🦜" },
  { nombre: "Mono aullador", icono: "🐒" },
  { nombre: "Tigrillo", icono: "🐈" },
  { nombre: "General", icono: "🌿" },
];
export function iconoEspecie(nombre: string) {
  if (nombre.toLowerCase() === "guacamaya") return "🦜";
  return especiesVideo.find(item => item.nombre.toLowerCase() === nombre.toLowerCase())?.icono ?? "🌿";
}
