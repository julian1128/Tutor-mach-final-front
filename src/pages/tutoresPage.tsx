import { useEffect, useMemo, useState } from 'react'
import { getTutores } from '../services/tutorService'
import type { Tutor, FiltrosBusqueda } from '../types'
import TutorCard from '../components/tutors/TutorCard'
import FilterBar from '../components/tutors/FilterBar'
import StateMessage from '../components/ui/StateMessage'

const EMPTY_FILTROS: FiltrosBusqueda & { busqueda?: string } = {}

export default function TutoresPage() {
  const [todos, setTodos] = useState<Tutor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtros, setFiltros] = useState(EMPTY_FILTROS)

  async function cargar() {
    try {
      setLoading(true); setError('')
      setTodos(await getTutores())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally { setLoading(false) }
  }

  useEffect(() => { void cargar() }, [])

  const filtrados = useMemo(() => {
    const term = (filtros.busqueda ?? '').toLowerCase().trim()
    return todos.filter(t => {
      const matchBusqueda = !term ||
        (t.email ?? '').toLowerCase().includes(term) ||
        (t.materias ?? '').toLowerCase().includes(term) ||
        (t.biografia ?? '').toLowerCase().includes(term)
      const matchModal = !filtros.modalidad || t.modalidad === filtros.modalidad
      const matchPrecio = !filtros.precioMaximo || t.tarifaHora <= filtros.precioMaximo
      const matchCal = !filtros.calificacionMinima || (t.calificacionPromedio ?? 0) >= filtros.calificacionMinima
      return matchBusqueda && matchModal && matchPrecio && matchCal
    })
  }, [todos, filtros])

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-text)] mb-1">Tutores</h1>
      <p className="text-sm text-[var(--color-subtle)] mb-8">Encuentra al tutor que necesitas</p>

      <FilterBar filtros={filtros} onChange={setFiltros} onReset={() => setFiltros(EMPTY_FILTROS)} />

      {loading && <StateMessage type="loading" title="Cargando tutores..." />}
      {!loading && error && <StateMessage type="error" title="Error al cargar" description={error} actionText="Reintentar" onAction={cargar} />}

      {!loading && !error && (
        <>
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-[var(--color-subtle)]">
              {filtrados.length} resultado{filtrados.length !== 1 ? 's' : ''}
            </span>
          </div>
          {filtrados.length === 0
            ? <StateMessage type="empty" title="Sin resultados" description="Prueba con otros filtros" actionText="Limpiar" onAction={() => setFiltros(EMPTY_FILTROS)} />
            : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtrados.map(t => <TutorCard key={t.idTutor} tutor={t} />)}
              </div>
          }
        </>
      )}
    </main>
  )
}
