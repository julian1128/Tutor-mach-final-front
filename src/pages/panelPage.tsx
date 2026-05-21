import { useEffect, useState } from 'react'

import { getTutores, crearTutor, actualizarTutor, getOfertas, crearOferta, toggleOferta,
         getDisponibilidad, crearDisponibilidad, eliminarDisponibilidad,
         getMisReservas, aceptarReserva, rechazarReserva, completarReserva } from '../services/tutorService'
import type { Tutor, Oferta, Disponibilidad, Reserva } from '../types'
import { formatFecha } from '../lib/formats'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import StateMessage from '../components/ui/StateMessage'
import { Link } from 'react-router-dom'

const TABS = ['perfil','clases','horarios','solicitudes'] as const
type Tab = typeof TABS[number]
const DIAS = ['Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Domingo']

function estadoBadge(e: string): 'gold'|'ok'|'danger'|'neutral'|'info' {
  const m: Record<string, 'gold'|'ok'|'danger'|'neutral'|'info'> = {
    pendiente: 'gold', aceptada: 'ok', rechazada: 'danger', completada: 'info', cancelada: 'neutral'
  }
  return m[e.toLowerCase()] ?? 'neutral'
}

export default function PanelPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('perfil')
  const [tutorId, setTutorId] = useState<string | null>(null)

  // Perfil
  const [bio, setBio] = useState('')
  const [materias, setMaterias] = useState('')
  const [tarifa, setTarifa] = useState('')
  const [modalidad, setModalidad] = useState('virtual')
  const [guardandoPerfil, setGuardandoPerfil] = useState(false)
  const [msgPerfil, setMsgPerfil] = useState('')

  // Ofertas
  const [ofertasList, setOfertasList] = useState<Oferta[]>([])
  const [oMateria, setOMateria] = useState('')
  const [oNivel, setONivel] = useState('Básico')
  const [oDesc, setODesc] = useState('')
  const [oDur, setODur] = useState('')
  const [creandoOferta, setCreandoOferta] = useState(false)
  const [errOferta, setErrOferta] = useState('')

  // Disponibilidad
  const [dispList, setDispList] = useState<Disponibilidad[]>([])
  const [diaSel, setDiaSel] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [errDisp, setErrDisp] = useState('')

  // Reservas
  const [reservasList, setReservasList] = useState<Reserva[]>([])
  const [loadingReservas, setLoadingReservas] = useState(false)
  const [errAccion, setErrAccion] = useState('')

  useEffect(() => { void cargarPerfil() }, [user])

  async function cargarPerfil() {
    try {
      const todos = await getTutores()
      const mio = todos.find(t => t.email === user?.email)
      if (mio) {
        setTutorId(mio.idTutor)
        setBio(mio.biografia ?? '')
        setMaterias(mio.materias ?? '')
        setTarifa(String(mio.tarifaHora ?? ''))
        setModalidad(mio.modalidad ?? 'virtual')
      }
    } catch { /* */ }
  }

  async function guardarPerfil() {
    setGuardandoPerfil(true); setMsgPerfil('')
    const datos: Partial<Tutor> = { biografia: bio, materias, tarifaHora: parseFloat(tarifa) || 0, modalidad }
    try {
      if (tutorId) { await actualizarTutor(tutorId, datos); setMsgPerfil('Guardado') }
      else { const t = await crearTutor(datos); setTutorId(t.idTutor); setMsgPerfil('Perfil creado') }
      setTimeout(() => setMsgPerfil(''), 3000)
    } catch (e) { setMsgPerfil('Error: ' + (e as Error).message) }
    finally { setGuardandoPerfil(false) }
  }

  async function cargarOfertas() {
    if (!tutorId) return
    try { const todas = await getOfertas(); setOfertasList(todas.filter(o => o.idTutor === tutorId)) }
    catch { /* */ }
  }

  async function publicarOferta() {
    if (!tutorId) { setErrOferta('Guarda tu perfil primero'); return }
    if (!oMateria) return
    setCreandoOferta(true); setErrOferta('')
    try {
      await crearOferta({ materia: oMateria, nivel: oNivel, descripcion: oDesc, opcionesDuracion: oDur })
      setOMateria(''); setODesc(''); setODur('')
      cargarOfertas()
    } catch (e) { setErrOferta((e as Error).message) }
    finally { setCreandoOferta(false) }
  }

  async function cargarDisp() {
    if (!tutorId) return
    try { setDispList(await getDisponibilidad(tutorId)) } catch { /* */ }
  }

  async function agregarFranja() {
    if (!tutorId) { setErrDisp('Guarda tu perfil primero'); return }
    if (!diaSel || !desde || !hasta) { setErrDisp('Completa día, hora inicio y fin'); return }
    setErrDisp('')
    try { await crearDisponibilidad({ diaSemana: diaSel, horaInicio: desde, horaFin: hasta }); cargarDisp() }
    catch (e) { setErrDisp((e as Error).message) }
  }

  async function cargarReservas() {
    setLoadingReservas(true)
    try { setReservasList(await getMisReservas()) } catch { /* */ }
    finally { setLoadingReservas(false) }
  }

  async function accion(id: string, tipo: 'aceptar'|'rechazar'|'completar') {
    setErrAccion('')
    try {
      if (tipo === 'aceptar') await aceptarReserva(id)
      else if (tipo === 'rechazar') await rechazarReserva(id)
      else await completarReserva(id)
      cargarReservas()
    } catch (e) { setErrAccion((e as Error).message) }
  }

  function onTab(t: Tab) {
    setTab(t)
    if (t === 'clases') cargarOfertas()
    if (t === 'horarios') cargarDisp()
    if (t === 'solicitudes') cargarReservas()
  }

  const inputCls = 'w-full bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] transition'
  const lblCls = 'block text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-1.5'

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-text)] mb-1">Panel</h1>
      <p className="text-sm text-[var(--color-subtle)] mb-8">Gestiona tu perfil, clases y disponibilidad</p>

      <div className="flex border-b border-[var(--color-line)] mb-8 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => onTab(t)}
            className={`px-4 py-2.5 text-[0.72rem] uppercase tracking-wider font-medium border-b-2 transition whitespace-nowrap cursor-pointer -mb-px ${tab === t ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-transparent text-[var(--color-subtle)] hover:text-[var(--color-muted)]'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* PERFIL */}
      {tab === 'perfil' && (
        <div className="max-w-lg space-y-4">
          <div><label className={lblCls}>Biografía</label><textarea className={inputCls} rows={4} placeholder="Cuéntales a los estudiantes quién eres..." value={bio} onChange={e => setBio(e.target.value)} /></div>
          <div><label className={lblCls}>Materias (separadas por coma)</label><input className={inputCls} placeholder="Ej: Cálculo, Python, Estadística" value={materias} onChange={e => setMaterias(e.target.value)} /></div>
          <div><label className={lblCls}>Tarifa por hora (COP)</label><input type="number" className={inputCls} placeholder="Ej: 60000" value={tarifa} onChange={e => setTarifa(e.target.value)} /></div>
          <div>
            <label className={lblCls}>Modalidad</label>
            <select className={inputCls} value={modalidad} onChange={e => setModalidad(e.target.value)}>
              {['virtual','presencial','ambas'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="primary" disabled={guardandoPerfil} onClick={guardarPerfil}>
              {guardandoPerfil ? 'Guardando...' : 'Guardar perfil'}
            </Button>
            {msgPerfil && <span className="text-xs text-[var(--color-muted)]">{msgPerfil}</span>}
          </div>
        </div>
      )}

      {/* CLASES */}
      {tab === 'clases' && (
        <div className="space-y-8">
          <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] p-5 max-w-lg">
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Nueva clase</p>
            <div className="space-y-3">
              <div><label className={lblCls}>Materia</label><input className={inputCls} placeholder="Ej: Álgebra Lineal" value={oMateria} onChange={e => setOMateria(e.target.value)} /></div>
              <div><label className={lblCls}>Nivel</label>
                <select className={inputCls} value={oNivel} onChange={e => setONivel(e.target.value)}>
                  {['Básico','Intermedio','Universitario'].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
              <div><label className={lblCls}>Descripción</label><textarea className={inputCls} rows={2} value={oDesc} onChange={e => setODesc(e.target.value)} /></div>
              <div><label className={lblCls}>Duraciones (min, con coma)</label><input className={inputCls} placeholder="60,90" value={oDur} onChange={e => setODur(e.target.value)} /></div>
              <Button variant="primary" disabled={creandoOferta || !oMateria} onClick={publicarOferta}>
                {creandoOferta ? 'Publicando...' : 'Publicar clase'}
              </Button>
              {errOferta && <p className="text-xs text-[var(--color-danger)] mt-2">{errOferta}</p>}
            </div>
          </div>

          <div>
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-4">Clases publicadas</p>
            {ofertasList.length === 0
              ? <p className="text-sm text-[var(--color-subtle)]">Sin clases publicadas.</p>
              : ofertasList.map(o => (
                <div key={o.idOferta} className="flex items-center justify-between py-3 border-b border-[var(--color-line)] last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text)]">{o.materia}</p>
                    <p className="text-xs text-[var(--color-subtle)]">{o.nivel} · {o.opcionesDuracion || '—'} min</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={o.activa ? 'ok' : 'neutral'}>{o.activa ? 'Activa' : 'Inactiva'}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => { toggleOferta(o.idOferta); setTimeout(cargarOfertas, 300) }}>
                      {o.activa ? 'Desactivar' : 'Activar'}
                    </Button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* HORARIOS */}
      {tab === 'horarios' && (
        <div className="space-y-6 max-w-lg">
          <div>
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-3">Día</p>
            <div className="flex flex-wrap gap-2">
              {DIAS.map(d => (
                <button key={d} onClick={() => setDiaSel(d)}
                  className={`px-3 py-1.5 text-xs border rounded-[2px] transition cursor-pointer ${diaSel === d ? 'bg-[var(--color-gold)] text-[#0e0e0f] border-[var(--color-gold)] font-semibold' : 'border-[var(--color-line2)] text-[var(--color-subtle)] hover:border-[var(--color-subtle)]'}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lblCls}>Hora inicio</label><input type="time" className={inputCls} value={desde} onChange={e => setDesde(e.target.value)} /></div>
            <div><label className={lblCls}>Hora fin</label><input type="time" className={inputCls} value={hasta} onChange={e => setHasta(e.target.value)} /></div>
          </div>
          <Button variant="primary" onClick={agregarFranja}>Agregar franja</Button>
          {errDisp && <p className="text-xs text-[var(--color-danger)] -mt-2">{errDisp}</p>}

          <div>
            <p className="text-[0.68rem] uppercase tracking-widest text-[var(--color-subtle)] mb-3 mt-4">Franjas registradas</p>
            {dispList.length === 0
              ? <p className="text-sm text-[var(--color-subtle)]">Sin franjas registradas.</p>
              : dispList.map(f => (
                <div key={f.idDisponibilidad} className="flex items-center justify-between py-2.5 border-b border-[var(--color-line)] last:border-b-0">
                  <span className="text-sm text-[var(--color-muted)]"><strong className="text-[var(--color-text)]">{f.diaSemana}</strong> · {f.horaInicio} – {f.horaFin}</span>
                  <Button variant="danger" size="sm" onClick={async () => { await eliminarDisponibilidad(f.idDisponibilidad); cargarDisp() }}>Eliminar</Button>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* SOLICITUDES */}
      {tab === 'solicitudes' && (
        <div>
          {errAccion && <p className="text-xs text-[var(--color-danger)] mb-4">{errAccion}</p>}
          {loadingReservas && <StateMessage type="loading" title="Cargando..." />}
          {!loadingReservas && reservasList.length === 0 && <StateMessage type="empty" title="Sin solicitudes" />}
          {!loadingReservas && reservasList.length > 0 && (
            <div className="bg-[var(--color-bg2)] border border-[var(--color-line)] rounded-[var(--radius-lg)] overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--color-line)]">
                    {['Reserva','Fecha','Mensaje','Estado','Acciones'].map(h => (
                      <th key={h} className="text-left text-[0.65rem] uppercase tracking-widest text-[var(--color-subtle)] px-4 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reservasList.map(r => {
                    const estado = r.estado?.toLowerCase() ?? 'pendiente'
                    return (
                      <tr key={r.idReserva} className="border-b border-[var(--color-line)] last:border-b-0 hover:bg-[var(--color-bg3)] transition">
                        <td className="px-4 py-3 text-xs text-[var(--color-muted)] font-mono">{r.idReserva.substring(0,8)}…</td>
                        <td className="px-4 py-3 text-xs text-[var(--color-muted)]">{formatFecha(r.fechaHoraPropuesta)}</td>
                        <td className="px-4 py-3 text-xs text-[var(--color-subtle)] max-w-[150px] truncate">{r.mensaje || '—'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={estadoBadge(estado)}>{estado}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {estado === 'pendiente' && <>
                              <Button variant="primary" size="sm" onClick={() => accion(r.idReserva,'aceptar')}>Aceptar</Button>
                              <Button variant="danger" size="sm" onClick={() => accion(r.idReserva,'rechazar')}>Rechazar</Button>
                            </>}
                            {estado === 'aceptada' && <>
                              <Link to={`/chat?id=${r.idReserva}`}><Button variant="secondary" size="sm">Chat</Button></Link>
                              <Button variant="primary" size="sm" onClick={() => accion(r.idReserva,'completar')}>Completar</Button>
                            </>}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
