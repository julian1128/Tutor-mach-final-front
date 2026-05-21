import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'
import { decodeJwt } from '../lib/jwt'
import { getStoredToken, loginRequest, registerRequest, setStoredToken } from '../services/authService'

export type User = { email: string | null; token: string; role: string | null }

type AuthCtx = {
  user: User | null
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>
  register: (email: string, password: string, role?: string) => Promise<{ ok: true; message: string } | { ok: false; error: string }>
  logout: () => void
}

const Ctx = createContext<AuthCtx | null>(null)
const EVENT = 'tutormatch-auth-changed'

function readToken() { return getStoredToken() }

function subscribe(cb: () => void) {
  const run = () => cb()
  window.addEventListener('storage', run)
  window.addEventListener(EVENT, run)
  return () => { window.removeEventListener('storage', run); window.removeEventListener(EVENT, run) }
}

function notify() { window.dispatchEvent(new Event(EVENT)) }

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const token = useSyncExternalStore(subscribe, readToken, readToken)

  const user = useMemo((): User | null => {
    if (!token) return null
    const p = decodeJwt(token)
    // .NET Identity emite el rol en el claim largo o en "role"
    const roleClaim =
      p?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
      p?.role
    return {
      token,
      email: typeof p?.email === 'string' ? p.email : null,
      role: typeof roleClaim === 'string' ? roleClaim : null,
    }
  }, [token])

  const login = useCallback(async (email: string, password: string) => {
    const r = await loginRequest(email, password)
    if ('error' in r) return { ok: false as const, error: r.error }
    setStoredToken(r.token); notify()
    return { ok: true as const }
  }, [])

  const register = useCallback(async (email: string, password: string, role = 'User') => {
    const r = await registerRequest(email, password, role)
    if ('error' in r) return { ok: false as const, error: r.error }
    return { ok: true as const, message: r.message }
  }, [])

  const logout = useCallback(() => { setStoredToken(null); notify() }, [])

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
