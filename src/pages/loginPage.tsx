import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const inputCls = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition placeholder:text-[var(--color-subtle)]'

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSubmitting(true)
    try {
      const r = await login(email, password)
      if (!r.ok) { setError(r.error); return }
      navigate('/')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Panel izquierdo */}
      <div className="hidden lg:flex flex-col justify-between bg-[var(--color-bg2)] border-r border-[var(--color-line)] p-12">
        <Link to="/" className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--color-text)]">
          Tutor<span className="text-[var(--color-gold)]">Match</span>
        </Link>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--color-text)] leading-tight mb-4">
            Bienvenido de<br />nuevo
          </h2>
          <p className="text-[var(--color-subtle)] font-light leading-relaxed max-w-sm">
            Accede a tus sesiones, reservas y conversaciones desde un solo lugar.
          </p>
        </div>
        <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)]">© TutorMatch 2025</p>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <Link to="/" className="lg:hidden font-[family-name:var(--font-display)] text-xl font-bold text-[var(--color-text)] mb-8 block">
            Tutor<span className="text-[var(--color-gold)]">Match</span>
          </Link>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)] mb-1">Iniciar sesión</h1>
          <p className="text-sm text-[var(--color-subtle)] mb-8">Ingresa tu correo y contraseña</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5">Correo</label>
              <input type="email" autoComplete="email" required className={inputCls} placeholder="tu@correo.com"
                value={email} onChange={e => setEmail(e.target.value.trim().toLowerCase())} />
            </div>
            <div>
              <label className="block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5">Contraseña</label>
              <input type="password" autoComplete="current-password" required className={inputCls} placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} />
            </div>

            {error && <p className="text-xs text-[var(--color-danger)] bg-[var(--color-danger-dim)] border border-[var(--color-danger)]/30 rounded-[var(--radius-sm)] px-3 py-2">{error}</p>}

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--color-subtle)] mt-6">
            ¿No tienes cuenta?{' '}
            <Link to="/signup" className="text-[var(--color-gold)] hover:text-[var(--color-gold2)]">Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
