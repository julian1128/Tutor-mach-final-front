import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMisReservas, cancelarReserva, crearResena } from '../services/tutorService'
import type { Reserva } from '../types'
import { formatFecha } from '../lib/formats'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import StateMessage from '../components/ui/StateMessage'

const TABS = ['todas','pendiente','aceptada','completada','rechazada','cancelada'] as const
type Tab = typeof TABS[number]

function estadoBadge(e: string) {
  const m: Record<string, 'gold'|'ok'|'danger'|'neutral'|'info'> = {
    pendiente: 'gold', aceptada: 'ok', rechazada: 'danger', completada: 'info', cancelada: 'neutral'
  }
  return m[e.toLowerCase()] ?? 'neutral'
}

export default function ReservasPage() {
  const { user } = useAuth()
  const [lista, setLista] = useState<Reserva[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('todas')

  // Modal reseña
  const [resenaModal, setResenaModal] = useState<string | null>(null)
  const [cal, setCal] = useState(0)
  const [comentario, setComentario] = useState('')
  const [enviandoResena, setEnviandoResena] = useState(false)
  const [errResena, setErrResena] = useState('')

  useEffect(() => { void cargar() }, [user])

  async function cargar() {
    try { setLoading(true); setError(''); setLista(await getMisReservas()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Error') }
    finally { setLoading(false) }
  }

  async function cancelar(id: string) {
    if (!confirm('¿Cancelar esta reserva?')) return
    try { await cancelarReserva(id); cargar() } catch (e) { alert((e as Error).message) }
  }

  async function enviarResena() {
    if (!cal) { setErrResena('Elige una calificación'); return }
    setEnviandoResena(true); setErrResena('')
    try {
      await crearResena({ idReserva: resenaModal!, calificacion: cal, comentario })
      setResenaModal(null); setCal(0); setComentario('')
    } catch (e) { setErrResena((e as Error).message) }
    finally { setEnviandoResena(false) }
  }

  const filtrada = tab === 'todas' ? lista : lista.filter(r => r.estado?.toLowerCase() === tab)

  const inputCls = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition'

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-text)] mb-1">Mis reservas</h1>
      <p className="text-sm text-[var(--color-subtle)] mb-8">Historial de sesiones</p>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-line)] mb-6 gap-0 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-[0.72rem] uppercase tracking-wider font-medium border-b-2 transition whitespace-nowrap cursor-pointer -mb-px ${tab === t ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-transparent text-[var(--color-subtle)] hover:text-[var(--color-muted)]'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && <StateMessage type="loading" title="Cargando reservas..." />}
      {!loading && error && <StateMessage type="error" title="Error" description={error} actionText="Reintentar" onAction={cargar} />}

      {!loading && !error && filtrada.length === 0 && (
        <StateMessage type="empty" title="Sin reservas aquí" description="No tienes reservas en esta categoría.">
          <div className="mt-4 flex justify-center"><Link to="/tutores"><Button variant="primary" size="sm">Buscar tutor</Button></Link></div>
        </StateMessage>
      )}

      {!loading && !error && filtrada.length > 0 && (
        <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--color-line)]">
                {['Reserva','Fecha propuesta','Mensaje','Estado','Acciones'].map(h => (
                  <th key={h} className="text-left text-[0.65rem] uppercase tracking-widest text-[var(--color-subtle)] px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrada.map(r => {
                const estado = r.estado?.toLowerCase() ?? 'pendiente'
                return (
                  <tr key={r.idReserva} className="border-b border-[var(--color-line)] last:border-b-0 hover:bg-[var(--color-bg3)] transition">
                    <td className="px-4 py-3 text-xs text-[var(--color-muted)] font-mono">{r.idReserva.substring(0, 8)}…</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-muted)]">{formatFecha(r.fechaHoraPropuesta)}</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-subtle)] max-w-[180px] truncate">{r.mensaje || '—'}</td>
                    <td className="px-4 py-3"><Badge variant={estadoBadge(estado)}>{estado}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {estado === 'pendiente' && (
                          <Button variant="danger" size="sm" onClick={() => cancelar(r.idReserva)}>Cancelar</Button>
                        )}
                        {estado === 'aceptada' && (
                          <>
                            <Link to={`/chat?id=${r.idReserva}`}><Button variant="secondary" size="sm">Chat</Button></Link>
                            <Button variant="danger" size="sm" onClick={() => cancelar(r.idReserva)}>Cancelar</Button>
                          </>
                        )}
                        {estado === 'completada' && (
                          <Button variant="primary" size="sm" onClick={() => { setResenaModal(r.idReserva); setCal(0); setComentario(''); setErrResena('') }}>
                            Reseñar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal reseña */}
      {resenaModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={e => { if (e.target === e.currentTarget) setResenaModal(null) }}>
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line2)] rounded-[var(--radius-lg)] p-6 w-full max-w-sm">
            <h2 className="font-[family-name:var(--font-display)] font-bold text-lg text-[var(--color-text)] mb-5">Dejar reseña</h2>

            {errResena && <p className="text-xs text-[var(--color-danger)] bg-[var(--color-danger-dim)] border border-[var(--color-danger)]/30 rounded-[var(--radius-sm)] px-3 py-2 mb-3">{errResena}</p>}

            <div className="space-y-4">
              <div>
                <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-2">Calificación</p>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => setCal(n)}
                      className={`text-2xl cursor-pointer transition ${n <= cal ? 'text-[var(--color-gold)]' : 'text-[var(--color-line2)] hover:text-[var(--color-gold)]/60'}`}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5">Comentario</p>
                <textarea className={inputCls} rows={3} placeholder="¿Cómo fue la sesión?" value={comentario} onChange={e => setComentario(e.target.value)} />
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-5 pt-4 border-t border-[var(--color-line)]">
              <Button variant="secondary" size="sm" onClick={() => setResenaModal(null)}>Cancelar</Button>
              <Button variant="primary" size="sm" disabled={enviandoResena} onClick={enviarResena}>
                {enviandoResena ? 'Publicando...' : 'Publicar'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
