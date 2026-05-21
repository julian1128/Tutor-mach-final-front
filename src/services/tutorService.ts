import { apiCandidates } from '../config/api'
import { getStoredToken } from './authService'
import type { Tutor, Oferta, Reserva, Disponibilidad, Mensaje, Resena, FiltrosBusqueda } from '../types'

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getStoredToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  for (const url of apiCandidates(path)) {
    try {
      const r = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      })
      if (r.status === 204) return null as T
      if (r.ok) return r.json() as Promise<T>
      if (r.status === 401) throw new Error('Sesión expirada. Por favor inicia sesión de nuevo.')
      let msg = `Error ${r.status}`
      try { const d = await r.json() as { Mensaje?: string; message?: string }; msg = d.Mensaje || d.message || msg } catch { /* */ }
      throw new Error(msg)
    } catch (e) {
      if ((e as Error).message.includes('Sesión')) throw e
      continue
    }
  }
  throw new Error('No se pudo conectar con el servidor')
}

// Tutores
export const getTutores = () => req<Tutor[]>('GET', '/api/ControladorTutor')
export const buscarTutores = (f: FiltrosBusqueda) => {
  const p = new URLSearchParams()
  Object.entries(f).forEach(([k, v]) => { if (v !== undefined && v !== '') p.append(k, String(v)) })
  return req<Tutor[]>('GET', `/api/ControladorTutor/buscar?${p}`)
}
export const getTutor = (id: string) => req<Tutor>('GET', `/api/ControladorTutor/${id}`)
export const crearTutor = (d: Partial<Tutor>) => req<Tutor>('POST', '/api/ControladorTutor', d)
export const actualizarTutor = (id: string, d: Partial<Tutor>) => req<Tutor>('PUT', `/api/ControladorTutor/${id}`, d)

// Ofertas
export const getOfertas = () => req<Oferta[]>('GET', '/api/ControladorOferta')
export const crearOferta = (d: Partial<Oferta>) => req<Oferta>('POST', '/api/ControladorOferta', d)
export const toggleOferta = (id: string) => req<void>('PATCH', `/api/ControladorOferta/${id}/cambiar-estado`)

// Reservas
export const getMisReservas = () => req<Reserva[]>('GET', '/api/ControladorReserva/mis-reservas')
export const crearReserva = (d: { idOferta: string; fechaHoraPropuesta: string; mensaje?: string }) =>
  req<Reserva>('POST', '/api/ControladorReserva', d)
export const aceptarReserva = (id: string) => req<void>('PATCH', `/api/ControladorReserva/${id}/aceptar`)
export const rechazarReserva = (id: string) => req<void>('PATCH', `/api/ControladorReserva/${id}/rechazar`)
export const completarReserva = (id: string) => req<void>('PATCH', `/api/ControladorReserva/${id}/completar`)
export const cancelarReserva = (id: string) => req<void>('PATCH', `/api/ControladorReserva/${id}/cancelar`)

// Disponibilidad
export const getDisponibilidad = (idTutor: string) =>
  req<Disponibilidad[]>('GET', `/api/ControladorDisponibilidad/tutor/${idTutor}`)
export const crearDisponibilidad = (d: { diaSemana: string; horaInicio: string; horaFin: string }) =>
  req<Disponibilidad>('POST', '/api/ControladorDisponibilidad', d)
export const eliminarDisponibilidad = (id: string) =>
  req<void>('DELETE', `/api/ControladorDisponibilidad/${id}`)

// Chat
export const getMensajes = (idReserva: string) => req<Mensaje[]>('GET', `/api/ControladorChat/${idReserva}`)
export const enviarMensaje = (d: { idReserva: string; contenido: string }) =>
  req<Mensaje>('POST', '/api/ControladorChat', d)

// Reseñas
export const getResenas = (idTutor: string) => req<Resena[]>('GET', `/api/ControladorResena/tutor/${idTutor}`)
export const crearResena = (d: { idReserva: string; calificacion: number; comentario?: string }) =>
  req<Resena>('POST', '/api/ControladorResena', d)
