import { apiCandidates } from '../config/api'

const TOKEN_KEY = 'tutormatch_token'

export const getStoredToken = (): string | null => {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}

export const setStoredToken = (t: string | null): void => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t)
    else localStorage.removeItem(TOKEN_KEY)
  } catch { /* */ }
}

async function parseJson(r: Response): Promise<unknown> {
  const txt = await r.text()
  if (!txt) return null
  try { return JSON.parse(txt) } catch { return txt }
}

async function postJson<T>(path: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; status: number; payload: unknown }> {
  let lastStatus = 0
  let lastPayload: unknown = null
  for (const url of apiCandidates(path)) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body)
      })
      lastStatus = r.status
      lastPayload = await parseJson(r)
      if (r.ok) return { ok: true, data: lastPayload as T }
      if (r.status >= 400) continue
    } catch { continue }
  }
  return { ok: false, status: lastStatus, payload: lastPayload }
}

export async function loginRequest(email: string, password: string): Promise<{ token: string } | { error: string }> {
  const r = await postJson<{ token?: string }>('/api/Auth/login', { email: email.trim(), password })
  if (!r.ok) {
    const payload = (r as { ok: false; payload: unknown }).payload
    const msg = payload && typeof payload === 'object' && 'message' in payload
      ? String((payload as { message: unknown }).message)
      : r.status === 401 ? 'Credenciales incorrectas' : 'No se pudo conectar'
    return { error: msg }
  }
  const token = r.data?.token
  if (typeof token === 'string') return { token }
  return { error: 'Respuesta inesperada del servidor' }
}

export async function registerRequest(email: string, password: string, role: string): Promise<{ message: string } | { error: string }> {
  const r = await postJson<unknown>('/api/Auth/register', { email: email.trim(), password, role })
  if (!r.ok) {
    const p = (r as { ok: false; payload: unknown }).payload
    if (Array.isArray(p)) {
      const msgs = (p as { description?: string; code?: string }[])
        .map(e => e.description || e.code).filter(Boolean).join(' ')
      return { error: msgs || 'No se pudo completar el registro' }
    }
    return { error: 'No se pudo completar el registro' }
  }
  return { message: 'Cuenta creada' }
}
