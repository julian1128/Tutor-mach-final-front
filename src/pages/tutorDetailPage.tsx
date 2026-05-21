import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { getTutor, getOfertas, getDisponibilidad, getResenas, crearReserva } from '../services/tutorService'
import type { Tutor, Oferta, Disponibilidad, Resena } from '../types'
import { formatCOP, formatFecha, inicial } from '../lib/formats'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import StateMessage from '../components/ui/StateMessage'

export default function TutorDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [tutor, setTutor] = useState<Tutor | null>(null)
  const [ofertasList, setOfertasList] = useState<Oferta[]>([])
  const [dispList, setDispList] = useState<Disponibilidad[]>([])
  const [resenasList, setResenasList] = useState<Resena[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Modal reserva
  const [modalAbierto, setModalAbierto] = useState(false)
  const [idOferta, setIdOferta] = useState('')
  const [fecha, setFecha] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errModal, setErrModal] = useState('')

  useEffect(() => {
    if (!id) return
    async function cargar() {
      try {
        setLoading(true); setError('')
        const [t, todasOfertas, disp, res] = await Promise.all([
          getTutor(id!),
          getOfertas(),
          getDisponibilidad(id!),
          getResenas(id!),
        ])
        setTutor(t)
        setOfertasList(todasOfertas.filter(o => o.idTutor === id && o.activa !== false))
        setDispList(disp)
        setResenasList(res)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error')
      } finally { setLoading(false) }
    }
    void cargar()
  }, [id])

  async function reservar() {
    if (!idOferta || !fecha) { setErrModal('Elige una clase y una fecha'); return }
    setEnviando(true); setErrModal('')
    try {
      await crearReserva({ idOferta, fechaHoraPropuesta: new Date(fecha).toISOString(), mensaje })
      setModalAbierto(false)
      navigate('/reservas')
    } catch (e) {
      setErrModal(e instanceof Error ? e.message : 'Error')
    } finally { setEnviando(false) }
  }

  const porDia = dispList.reduce<Record<string, Disponibilidad[]>>((acc, d) => {
    ;(acc[d.diaSemana] ??= []).push(d)
    return acc
  }, {})

  const inputCls = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition'
  const lblCls = 'block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5'

  if (loading) return <main className="mx-auto max-w-4xl px-6 py-10"><StateMessage type="loading" title="Cargando perfil..." /></main>
  if (error) return <main className="mx-auto max-w-4xl px-6 py-10"><StateMessage type="error" title="Error" description={error} actionText="Volver" onAction={() => navigate('/tutores')} /></main>
  if (!tutor) return null

  const materias = (tutor.materias ?? '').split(',').map(m => m.trim()).filter(Boolean)
  const isSold = tutor.activo === false

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/tutores" className="text-xs uppercase tracking-widest text-[var(--color-subtle)] hover:text-[var(--color-gold)] transition mb-8 inline-block">
        ← Volver a tutores
      </Link>

      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-bg4)] border border-[var(--color-line2)] flex items-center justify-center font-[family-name:var(--font-display)] font-bold text-2xl text-[var(--color-gold)] mx-auto mb-4">
              {inicial(tutor.email)}
            </div>
            <p className="font-medium text-[var(--color-text)] text-sm">{tutor.email}</p>
            <p className="text-xs text-[var(--color-subtle)] mt-1 mb-4">{tutor.modalidad ?? 'virtual'}</p>

            <div className="grid grid-cols-2 gap-1 mb-5">
              <div className="bg-[var(--color-bg3)] rounded-[var(--radius-sm)] p-3">
                <div className="font-[family-name:var(--font-display)] font-bold text-[var(--color-gold)] text-lg">
                  {tutor.calificacionPromedio ? `★ ${tutor.calificacionPromedio.toFixed(1)}` : 'Nuevo'}
                </div>
                <div className="text-[0.65rem] text-[var(--color-subtle)] mt-0.5">Calificación</div>
              </div>
              <div className="bg-[var(--color-bg3)] rounded-[var(--radius-sm)] p-3">
                <div className="font-[family-name:var(--font-display)] font-bold text-[var(--color-text)] text-lg">
                  {formatCOP(tutor.tarifaHora)}
                </div>
                <div className="text-[0.65rem] text-[var(--color-subtle)] mt-0.5">por hora</div>
              </div>
            </div>

            {!isSold && (
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  if (!user) { navigate('/login'); return }
                  if (!ofertasList.length) return
                  setIdOferta(ofertasList[0].idOferta)
                  setModalAbierto(true)
                }}
                disabled={ofertasList.length === 0}
              >
                Reservar sesión
              </Button>
            )}
            {isSold && <Badge variant="neutral">Tutor inactivo</Badge>}
          </div>

          {/* Materias */}
          {materias.length > 0 && (
            <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5">
              <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-3">Materias</p>
              <div className="flex flex-wrap gap-1.5">
                {materias.map(m => (
                  <span key={m} className="bg-[var(--color-bg4)] border border-[var(--color-line2)] rounded-[2px] px-2 py-0.5 text-xs text-[var(--color-muted)]">{m}</span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Main */}
        <div className="space-y-5">
          {/* Bio */}
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5">
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-3">Sobre el tutor</p>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed font-light">
              {tutor.biografia || 'Este tutor aún no ha escrito una biografía.'}
            </p>
          </div>

          {/* Ofertas */}
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5">
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Clases disponibles</p>
            {ofertasList.length === 0
              ? <p className="text-sm text-[var(--color-subtle)]">Sin clases publicadas.</p>
              : ofertasList.map(o => (
                <div key={o.idOferta} className="flex items-start justify-between py-3 border-b border-[var(--color-line)] last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text)]">{o.materia}</p>
                    <p className="text-xs text-[var(--color-subtle)] mt-0.5">{o.nivel}{o.opcionesDuracion ? ` · ${o.opcionesDuracion} min` : ''}</p>
                    {o.descripcion && <p className="text-xs text-[var(--color-muted)] mt-1 font-light">{o.descripcion}</p>}
                  </div>
                  <Badge variant="ok">Activa</Badge>
                </div>
              ))
            }
          </div>

          {/* Disponibilidad */}
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5">
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Horarios</p>
            {Object.keys(porDia).length === 0
              ? <p className="text-sm text-[var(--color-subtle)]">Sin horarios registrados.</p>
              : Object.entries(porDia).map(([dia, franjas]) => (
                <div key={dia} className="mb-3">
                  <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5">{dia}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {franjas.map(f => (
                      <span key={f.idDisponibilidad} className="bg-[var(--color-bg4)] border border-[var(--color-line2)] rounded-[2px] px-2 py-0.5 text-xs text-[var(--color-muted)]">
                        {f.horaInicio} – {f.horaFin}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            }
          </div>

          {/* Reseñas */}
          <div>
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Opiniones</p>
            {resenasList.length === 0
              ? <p className="text-sm text-[var(--color-subtle)]">Sin reseñas todavía.</p>
              : resenasList.map(r => (
                <div key={r.idResena} className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-md)] p-4 mb-3">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-medium text-[var(--color-text)]">{r.idEstudiante?.substring(0, 8) ?? 'Estudiante'}...</p>
                    {r.fechaCreacion && <p className="text-xs text-[var(--color-subtle)]">{formatFecha(r.fechaCreacion)}</p>}
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={`text-sm ${i < r.calificacion ? 'text-[var(--color-gold)]' : 'text-[var(--color-line2)]'}`}>★</span>
                    ))}
                  </div>
                  {r.comentario && <p className="text-xs text-[var(--color-muted)] italic font-light leading-relaxed">{r.comentario}</p>}
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* Modal reserva */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={e => { if (e.target === e.currentTarget) setModalAbierto(false) }}>
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line2)] rounded-[var(--radius-lg)] p-6 w-full max-w-md">
            <h2 className="font-[family-name:var(--font-display)] font-bold text-lg text-[var(--color-text)] mb-5">Solicitar sesión</h2>

            {errModal && <p className="text-xs text-[var(--color-danger)] bg-[var(--color-danger-dim)] border border-[var(--color-danger)]/30 rounded-[var(--radius-sm)] px-3 py-2 mb-4">{errModal}</p>}

            <div className="space-y-4">
              <label>
                <span className={lblCls}>Clase</span>
                <select className={inputCls} value={idOferta} onChange={e => setIdOferta(e.target.value)}>
                  {ofertasList.map(o => <option key={o.idOferta} value={o.idOferta}>{o.materia} — {o.nivel}</option>)}
                </select>
              </label>
              <label>
                <span className={lblCls}>Fecha y hora propuesta</span>
                <input type="datetime-local" className={inputCls} value={fecha} onChange={e => setFecha(e.target.value)} />
              </label>
              <label>
                <span className={lblCls}>Mensaje (opcional)</span>
                <textarea className={inputCls} rows={3} placeholder="Cuéntale tu nivel y qué necesitas aprender..." value={mensaje} onChange={e => setMensaje(e.target.value)} />
              </label>
            </div>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-[var(--color-line)]">
              <Button variant="secondary" size="sm" onClick={() => setModalAbierto(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" disabled={enviando} onClick={reservar}>
                {enviando ? 'Enviando...' : 'Enviar solicitud'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
