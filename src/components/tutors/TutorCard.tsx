import { Link } from 'react-router-dom'
import type { Tutor } from '../../types'
import { formatCOP, inicial } from '../../lib/formats'

type Props = { tutor: Tutor }

export default function TutorCard({ tutor }: Props) {
  const materias = (tutor.materias || '').split(',').map(m => m.trim()).filter(Boolean)

  return (
    <Link
      to={`/tutores/${tutor.idTutor}`}
      className="block bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5 hover:border-[var(--color-line2)] hover:bg-[var(--color-bg3)] transition-all group"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-bg4)] border border-[var(--color-line2)] flex items-center justify-center font-[family-name:var(--font-display)] font-bold text-[var(--color-gold)] flex-shrink-0">
          {inicial(tutor.email)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-text)] truncate">{tutor.email}</p>
          <p className="text-xs text-[var(--color-subtle)] uppercase tracking-wider mt-0.5">
            {tutor.modalidad || 'virtual'}
          </p>
        </div>
      </div>

      {tutor.biografia && (
        <p className="text-xs text-[var(--color-muted)] mb-3 line-clamp-2 leading-relaxed">
          {tutor.biografia}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-4">
        {materias.slice(0, 4).map(m => (
          <span key={m} className="bg-[var(--color-bg4)] border border-[var(--color-line2)] rounded-[2px] px-2 py-0.5 text-[0.68rem] text-[var(--color-muted)]">
            {m}
          </span>
        ))}
        {materias.length > 4 && (
          <span className="text-[0.68rem] text-[var(--color-subtle)]">+{materias.length - 4}</span>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[var(--color-line)]">
        <span className="font-[family-name:var(--font-display)] font-bold text-[var(--color-text)]">
          {formatCOP(tutor.tarifaHora)}<span className="text-xs text-[var(--color-subtle)] font-normal">/h</span>
        </span>
        <span className="text-xs text-[var(--color-subtle)] flex items-center gap-1">
          <span className="text-[var(--color-gold)]">★</span>
          {tutor.calificacionPromedio?.toFixed(1) ?? 'Nuevo'}
        </span>
      </div>
    </Link>
  )
}
