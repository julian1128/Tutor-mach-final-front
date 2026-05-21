import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTutores } from '../services/tutorService'
import type { Tutor } from '../types'
import TutorCard from '../components/tutors/TutorCard'
import StateMessage from '../components/ui/StateMessage'

export default function HomePage() {
  const [tutores, setTutores] = useState<Tutor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function cargar() {
    try {
      setLoading(true); setError('')
      setTutores(await getTutores())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar')
    } finally { setLoading(false) }
  }

  useEffect(() => { void cargar() }, [])

  return (
    <main>
      {/* Hero */}
      <section className="border-b border-[var(--color-line)]">
        <div className="mx-auto max-w-6xl px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-widest text-[var(--color-gold)] mb-6">
              <span className="w-6 h-px bg-[var(--color-gold)]" />
              Plataforma de tutorías
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold leading-[1.06] tracking-tight text-[var(--color-text)] mb-6">
              Aprende con quien<br />
              <em className="text-[var(--color-gold)] not-italic">ya lo domina</em>
            </h1>
            <p className="text-[var(--color-muted)] font-light text-lg leading-relaxed mb-8 max-w-md">
              Encuentra tutores especializados, filtra por materia y horario, y reserva en minutos.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link to="/tutores" className="inline-flex items-center gap-2 bg-[var(--color-gold)] text-[#0e0e0f] font-medium text-sm px-6 py-2.5 rounded-[var(--radius-btn)] hover:bg-[var(--color-gold2)] transition">
                Ver tutores disponibles
              </Link>
              <Link to="/signup" className="inline-flex items-center gap-2 border border-[var(--color-line2)] text-[var(--color-muted)] text-sm px-6 py-2.5 rounded-[var(--radius-btn)] hover:text-[var(--color-text)] hover:border-[var(--color-subtle)] transition">
                Registrarse como tutor
              </Link>
            </div>
          </div>

          {/* Stats panel */}
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--color-line)]">
              <span className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)]">Resumen</span>
            </div>
            <div className="grid grid-cols-2">
              {[
                { val: tutores.length || '—', lbl: 'Tutores activos', gold: true },
                { val: '100%', lbl: 'Verificados', gold: false },
                { val: 'Virtual', lbl: 'y presencial', gold: false },
                { val: '24/7', lbl: 'Horarios flexibles', gold: false },
              ].map((s, i) => (
                <div key={i} className="p-6 border-r border-b border-[var(--color-line)] last:border-r-0 [&:nth-child(2)]:border-r-0">
                  <div className={`font-[family-name:var(--font-display)] text-3xl font-bold mb-1 ${s.gold ? 'text-[var(--color-gold)]' : 'text-[var(--color-text)]'}`}>
                    {s.val}
                  </div>
                  <div className="text-xs text-[var(--color-subtle)]">{s.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tutores recientes */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)]">Tutores disponibles</h2>
            <p className="text-sm text-[var(--color-subtle)] mt-1">Profesionales listos para esta semana</p>
          </div>
          <Link to="/tutores" className="text-xs uppercase tracking-widest text-[var(--color-gold)] hover:text-[var(--color-gold2)] transition">
            Ver todos →
          </Link>
        </div>

        {loading && <StateMessage type="loading" title="Cargando tutores..." />}
        {!loading && error && <StateMessage type="error" title="No se pudo cargar" description={error} actionText="Reintentar" onAction={cargar} />}
        {!loading && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tutores.slice(0, 6).map(t => <TutorCard key={t.idTutor} tutor={t} />)}
          </div>
        )}
      </section>

      {/* Pasos */}
      <section className="border-t border-[var(--color-line)] bg-[var(--color-bg2)]">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)] mb-10">Así funciona</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { n: '01', titulo: 'Busca y filtra', desc: 'Encuentra tutores por materia, precio, modalidad y disponibilidad horaria.' },
              { n: '02', titulo: 'Reserva una sesión', desc: 'Propón fecha y hora. El tutor acepta o ajusta. Todo queda confirmado.' },
              { n: '03', titulo: 'Aprende y evalúa', desc: 'Usa el chat integrado, completa la sesión y deja tu reseña.' },
            ].map(s => (
              <div key={s.n} className="border border-[var(--color-line)] rounded-[var(--radius-lg)] p-6">
                <div className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-gold)] mb-4 opacity-60">{s.n}</div>
                <h3 className="font-semibold text-[var(--color-text)] mb-2">{s.titulo}</h3>
                <p className="text-sm text-[var(--color-muted)] font-light leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
