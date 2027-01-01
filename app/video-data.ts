export type VideoRecord = {
  id: string; title: string; description: string; species: string; author: string;
  duration: number; views: number; likes: number; liked: boolean; content: Blob | null;
  icon: string; color: string;
  estado?: string;
  revision?: 'pendiente' | 'aprobado' | 'rechazado';
  creadoEn?: number;
};

export function estadoRevision(video: VideoRecord) {
  return video.revision ?? (video.id.startsWith('sample-') ? 'aprobado' : 'pendiente');
}

// Ejemplos visuales. Los archivos reales se añaden desde la biblioteca.
export const sampleVideos: VideoRecord[] = [
  { id: 'sample-1', icon: '🐒', title: 'El recorrido del mono aullador', description: 'Un circuito de equilibrio inspirado en la selva de Los Tuxtlas.', species: 'Mono aullador', author: 'María G.', estado: '30', duration: 90, color: 'sage', views: 128, likes: 24, liked: false, content: null },
  { id: 'sample-2', icon: '🐵', title: 'Saltos entre las copas', description: 'Una actividad motriz para conocer el hábitat del mono araña.', species: 'Mono araña', author: 'Equipo BioAula', estado: '30', duration: 120, color: 'gold', views: 96, likes: 18, liked: false, content: null },
  { id: 'sample-3', icon: '🦜', title: 'El vuelo de la guacamaya', description: 'Representamos el vuelo de la guacamaya con movimientos y equilibrio.', species: 'Guacamaya', author: 'Diego R.', estado: '30', duration: 75, color: 'blue', views: 214, likes: 32, liked: false, content: null },
];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('guardianes-catemaco-videos', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('videos', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function loadVideos(): Promise<VideoRecord[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('videos', 'readonly');
    const request = tx.objectStore('videos').getAll();
    request.onsuccess = () => resolve(request.result as VideoRecord[]);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
}
export async function saveVideo(video: VideoRecord): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('videos', 'readwrite');
    tx.objectStore('videos').put(video);
    tx.oncomplete = () => {
      db.close();
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('guardianes-videos');
        channel.postMessage('actualizado');
        channel.close();
      }
      resolve();
    };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
export async function loadCatalogVideos() {
  const saved = await loadVideos();
  const restored = saved.map(video => {
    const sample = sampleVideos.find(item => item.id === video.id);
    return sample && !video.estado ? { ...video, estado: sample.estado } : video;
  });
  return [...restored, ...sampleVideos.filter(sample => !restored.some(video => video.id === sample.id))];
}
export function watchVideos(callback: () => void) {
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('guardianes-videos') : null;
  if (channel) channel.onmessage = callback;
  window.addEventListener('focus', callback);
  return () => { channel?.close(); window.removeEventListener('focus', callback); };
}
export function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
