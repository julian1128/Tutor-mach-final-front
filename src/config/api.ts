const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim()
export const API_BASE_URLS: string[] = configured
  ? configured.split(',').map(s => s.trim()).filter(Boolean)
  : []

export function apiCandidates(path: string): string[] {
  const p = path.startsWith('/') ? path : `/${path}`;
  
  // Leemos la URL que pusiste en el .env
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  
  if (configured) {
    // Forzamos a que devuelva la URL directa del backend C#
    return [`${configured.replace(/\/$/, '')}${p}`];
  }
  
  // Si por alguna razón el .env falla, queda esto como respaldo
  return [p];
}
