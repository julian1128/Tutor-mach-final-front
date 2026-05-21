export type TutorStatus = 'ACTIVE' | 'INACTIVE'

export interface Tutor {
  idTutor: string
  email: string
  biografia?: string
  materias?: string
  tarifaHora: number
  modalidad?: string
  calificacionPromedio?: number
  activo?: boolean
}

export interface Oferta {
  idOferta: string
  idTutor: string
  materia: string
  nivel: string
  descripcion?: string
  opcionesDuracion?: string
  activa?: boolean
}

export interface Reserva {
  idReserva: string
  idOferta: string
  idEstudiante?: string
  fechaHoraPropuesta: string
  mensaje?: string
  estado: 'pendiente' | 'aceptada' | 'rechazada' | 'completada' | 'cancelada'
}

export interface Disponibilidad {
  idDisponibilidad: string
  idTutor: string
  diaSemana: string
  horaInicio: string
  horaFin: string
}

export interface Mensaje {
  idMensaje: string
  idReserva: string
  contenido: string
  fechaEnvio: string
  esPropio?: boolean
}

export interface Resena {
  idResena: string
  idReserva: string
  idEstudiante?: string
  calificacion: number
  comentario?: string
  fechaCreacion?: string
}

export interface FiltrosBusqueda {
  materia?: string
  modalidad?: string
  nivel?: string
  precioMaximo?: number
  calificacionMinima?: number
  diaSemana?: string
}
