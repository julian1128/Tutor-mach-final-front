import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

const ROLES = [
  { value: 'User', label: 'Estudiante', desc: 'Busco tutores y reservo sesiones' },
  { value: 'Tutor', label: 'Tutor', desc: 'Ofrezco clases y gestiono reservas' },
]

export default function SignupPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [role, setRole] = useState('User')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const inputCls = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition placeholder:text-[var(--color-subtle)]'
  const lblCls = 'block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5'

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Las contraseñas no coinciden'); return }
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres'); return }
    setSubmitting(true)
    try {
      const r = await register(email, password, role)
      if (!r.ok) { setError(r.error); return }
      navigate('/login', { state: { registered: true } })
    } finally { setSubmitting(false) }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-[var(--color-bg2)] border-r border-[var(--color-line)] p-12">
        <Link to="/" className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--color-text)]">
          Tutor<span className="text-[var(--color-gold)]">Match</span>
        </Link>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--color-text)] leading-tight mb-4">
            Únete a la<br />comunidad
          </h2>
          <p className="text-[var(--color-subtle)] font-light leading-relaxed max-w-sm">
            Regístrate como estudiante para reservar sesiones, o como tutor para publicar tus clases.
          </p>
        </div>
        <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)]">© TutorMatch 2025</p>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)] mb-1">Crear cuenta</h1>
          <p className="text-sm text-[var(--color-subtle)] mb-8">Gratis, toma un momento</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className={lblCls}>Correo</label>
              <input type="email" autoComplete="email" required className={inputCls} placeholder="tu@correo.com"
                value={email} onChange={e => setEmail(e.target.value.trim().toLowerCase())} />
            </div>
            <div>
              <label className={lblCls}>Contraseña</label>
              <input type="password" required className={inputCls} placeholder="Mínimo 8 caracteres"
                value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div>
              <label className={lblCls}>Confirmar contraseña</label>
              <input type="password" required className={inputCls} placeholder="••••••••"
                value={confirm} onChange={e => setConfirm(e.target.value)} />
            </div>

            <div>
              <label className={lblCls}>Tipo de cuenta</label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`text-left p-3 border rounded-[var(--radius-sm)] transition ${role === r.value ? 'border-[var(--color-gold)] bg-[var(--color-gold-dim)]' : 'border-[var(--color-line2)] bg-[var(--color-bg3)] hover:border-[var(--color-subtle)]'}`}
                  >
                    <p className={`text-sm font-medium ${role === r.value ? 'text-[var(--color-gold)]' : 'text-[var(--color-text)]'}`}>{r.label}</p>
                    <p className="text-[0.7rem] text-[var(--color-subtle)] mt-0.5">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-[var(--color-danger)] bg-[var(--color-danger-dim)] border border-[var(--color-danger)]/30 rounded-[var(--radius-sm)] px-3 py-2">{error}</p>}

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--color-subtle)] mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-[var(--color-gold)] hover:text-[var(--color-gold2)]">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
