import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'

export default function NavBar() {
  const { user, logout } = useAuth()

  const base = 'text-xs tracking-widest uppercase text-[var(--color-subtle)] hover:text-[var(--color-text)] transition'
  const active = 'text-[var(--color-text)]'

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-line)] bg-[var(--color-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 h-14">

        <NavLink to="/" className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-text)] tracking-tight">
          Tutor<span className="text-[var(--color-gold)]">Match</span>
        </NavLink>

        <nav className="flex items-center gap-6" aria-label="Navegación principal">
          <NavLink to="/" end className={({ isActive }) => `${base} ${isActive ? active : ''}`}>
            Inicio
          </NavLink>
          <NavLink to="/tutores" className={({ isActive }) => `${base} ${isActive ? active : ''}`}>
            Tutores
          </NavLink>
          {user && (
            <>
              <NavLink to="/reservas" className={({ isActive }) => `${base} ${isActive ? active : ''}`}>
                Reservas
              </NavLink>
              {user.role?.toLowerCase() === 'tutor' && (
                <NavLink to="/panel" className={({ isActive }) => `${base} ${isActive ? active : ''}`}>
                  Panel
                </NavLink>
              )}
              <NavLink to="/chat" className={({ isActive }) => `${base} ${isActive ? active : ''}`}>
                Chat
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-xs text-[var(--color-subtle)] max-w-[160px] truncate hidden sm:block">
                {user.email}
              </span>
              <Button variant="secondary" size="sm" onClick={logout}>Salir</Button>
            </>
          ) : (
            <>
              <NavLink to="/login">
                <Button variant="ghost" size="sm">Iniciar sesión</Button>
              </NavLink>
              <NavLink to="/signup">
                <Button variant="primary" size="sm">Registrarse</Button>
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
