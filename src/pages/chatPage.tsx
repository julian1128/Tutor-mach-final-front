import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getMisReservas, getMensajes, enviarMensaje } from '../services/tutorService'
import type { Reserva, Mensaje } from '../types'
import { formatFecha, formatHora } from '../lib/formats'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

export default function ChatPage() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const idInicial = params.get('id')

  const [reservas, setReservas] = useState<Reserva[]>([])
  const [idActual, setIdActual] = useState<string | null>(idInicial)
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [texto, setTexto] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const intervalo = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => { void cargarReservas() }, [user])

  async function cargarReservas() {
    try {
      const todas = await getMisReservas()
      const aceptadas = todas.filter(r => r.estado?.toLowerCase() === 'aceptada')
      setReservas(aceptadas)
      if (idInicial && aceptadas.some(r => r.idReserva === idInicial)) {
        abrirChat(idInicial)
      } else if (!idInicial && aceptadas.length > 0) {
        abrirChat(aceptadas[0].idReserva)
      }
    } catch { /* */ }
  }

  function abrirChat(id: string) {
    setIdActual(id)
    if (intervalo.current) clearInterval(intervalo.current)
    void cargarMensajes(id)
    intervalo.current = setInterval(() => cargarMensajes(id), 5000)
  }

  useEffect(() => () => { if (intervalo.current) clearInterval(intervalo.current) }, [])

  async function cargarMensajes(id: string) {
    try {
      const msgs = await getMensajes(id)
      setMensajes(msgs)
      setTimeout(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' }) }, 50)
    } catch { /* */ }
  }

  async function enviar() {
    if (!idActual || !texto.trim()) return
    const contenido = texto.trim()
    setTexto('')
    try {
      await enviarMensaje({ idReserva: idActual, contenido })
      await cargarMensajes(idActual)
    } catch (e) { alert((e as Error).message) }
  }

  const reservaActual = reservas.find(r => r.idReserva === idActual)

  return (
    <div className="flex h-[calc(100vh-56px)] border-t border-[var(--color-line)]">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[var(--color-bg2)] border-r border-[var(--color-line)] hidden sm:flex flex-col">
        <p className="text-[0.65rem] uppercase tracking-widest text-[var(--color-subtle)] px-4 py-3 border-b border-[var(--color-line)]">
          Conversaciones
        </p>
        <div className="overflow-y-auto flex-1">
          {reservas.length === 0 && (
            <p className="text-xs text-[var(--color-subtle)] px-4 py-4">Sin reservas aceptadas con chat activo.</p>
          )}
          {reservas.map(r => (
            <button key={r.idReserva} onClick={() => abrirChat(r.idReserva)}
              className={`w-full text-left px-4 py-3 border-b border-[var(--color-line)] transition cursor-pointer ${idActual === r.idReserva ? 'bg-[var(--color-bg3)]' : 'hover:bg-[var(--color-bg3)]'}`}>
              <p className="text-xs font-medium text-[var(--color-text)] truncate">Reserva {r.idReserva.substring(0,8)}…</p>
              <p className="text-[0.68rem] text-[var(--color-subtle)] mt-0.5">{formatFecha(r.fechaHoraPropuesta)}</p>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat */}
      <div className="flex-1 flex flex-col bg-[var(--color-bg)]">
        {/* Header */}
        <div className="px-5 py-3 border-b border-[var(--color-line)] bg-[var(--color-bg2)] flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-[var(--color-bg4)] border border-[var(--color-line2)] flex items-center justify-center text-xs font-bold text-[var(--color-gold)]">
            {reservaActual ? 'R' : '?'}
          </div>
          <span className="text-sm font-medium text-[var(--color-text)]">
            {reservaActual ? `Reserva ${reservaActual.idReserva.substring(0,8)}…` : 'Selecciona una conversación'}
          </span>
        </div>

        {/* Mensajes */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto p-5 flex flex-col gap-2">
          {!idActual && (
            <div className="m-auto text-center text-sm text-[var(--color-subtle)]">
              Elige una reserva aceptada para ver el chat.
            </div>
          )}
          {mensajes.map((m, i) => {
            const esPropio = m.esPropio ?? false
            return (
              <div key={m.idMensaje ?? i} className={`flex flex-col ${esPropio ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[68%] px-3.5 py-2 rounded-[var(--radius-md)] text-sm leading-relaxed
                  ${esPropio
                    ? 'bg-[var(--color-gold)] text-[#0e0e0f] rounded-br-[var(--radius-sm)]'
                    : 'bg-[var(--color-bg3)] border border-[var(--color-line2)] text-[var(--color-text)] rounded-bl-[var(--radius-sm)]'}`}>
                  {m.contenido}
                </div>
                <span className="text-[0.63rem] text-[var(--color-subtle)] mt-1 px-1">{formatHora(m.fechaEnvio)}</span>
              </div>
            )
          })}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-[var(--color-line)] bg-[var(--color-bg2)] flex gap-2 items-end">
          <textarea
            className="flex-1 bg-[var(--color-bg3)] border border-[var(--color-line2)] rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-gold)] resize-none h-10 transition"
            placeholder="Escribe un mensaje..."
            value={texto}
            onChange={e => setTexto(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar() } }}
          />
          <Button variant="primary" size="sm" onClick={enviar} disabled={!texto.trim() || !idActual}>
            Enviar
          </Button>
        </div>
      </div>
    </div>
  )
}
