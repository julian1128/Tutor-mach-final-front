import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <p className="font-[family-name:var(--font-display)] text-8xl font-bold text-[var(--color-line2)] mb-4">404</p>
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)] mb-2">Página no encontrada</h1>
      <p className="text-sm text-[var(--color-subtle)] mb-8">La ruta que buscas no existe.</p>
      <Link to="/" className="text-xs uppercase tracking-widest text-[var(--color-gold)] hover:text-[var(--color-gold2)] transition">
        ← Volver al inicio
      </Link>
    </main>
  )
}
