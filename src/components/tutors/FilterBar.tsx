import Button from '../ui/Button'
import type { FiltrosBusqueda } from '../../types'

type Props = {
  filtros: FiltrosBusqueda & { busqueda?: string }
  onChange: (f: FiltrosBusqueda & { busqueda?: string }) => void
  onReset: () => void
}

const DIAS = ['Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Domingo']
const NIVELES = ['Básico','Intermedio','Universitario']
const MODALIDADES = ['virtual','presencial','ambas']

export default function FilterBar({ filtros, onChange, onReset }: Props) {
  const field = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition placeholder:text-[var(--color-subtle)]'
  const lbl = 'block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5'

  return (
    <section className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5 mb-6">
      <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Filtros</p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label>
          <span className={lbl}>Buscar</span>
          <input
            type="text"
            className={field}
            placeholder="Materia, tutor..."
            value={filtros.busqueda ?? ''}
            onChange={e => onChange({ ...filtros, busqueda: e.target.value })}
          />
        </label>

        <label>
          <span className={lbl}>Modalidad</span>
          <select className={field} value={filtros.modalidad ?? ''} onChange={e => onChange({ ...filtros, modalidad: e.target.value })}>
            <option value="">Cualquiera</option>
            {MODALIDADES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>

        <label>
          <span className={lbl}>Nivel</span>
          <select className={field} value={filtros.nivel ?? ''} onChange={e => onChange({ ...filtros, nivel: e.target.value })}>
            <option value="">Cualquiera</option>
            {NIVELES.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>

        <label>
          <span className={lbl}>Precio máx. (COP/h)</span>
          <input
            type="number"
            className={field}
            placeholder="Ej: 80000"
            min={0}
            value={filtros.precioMaximo ?? ''}
            onChange={e => onChange({ ...filtros, precioMaximo: e.target.value ? +e.target.value : undefined })}
          />
        </label>

        <label>
          <span className={lbl}>Calificación mínima</span>
          <select className={field} value={filtros.calificacionMinima ?? ''} onChange={e => onChange({ ...filtros, calificacionMinima: e.target.value ? +e.target.value : undefined })}>
            <option value="">Cualquiera</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="4.5">4.5+</option>
          </select>
        </label>

        <label>
          <span className={lbl}>Día disponible</span>
          <select className={field} value={filtros.diaSemana ?? ''} onChange={e => onChange({ ...filtros, diaSemana: e.target.value })}>
            <option value="">Cualquier día</option>
            {DIAS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <Button variant="ghost" size="sm" onClick={onReset}>Limpiar filtros</Button>
      </div>
    </section>
  )
}
