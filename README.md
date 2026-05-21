# TutorMatch — Frontend

Plataforma web para conectar tutores con estudiantes. Permite buscar tutores, ver sus perfiles, reservar sesiones, chatear en tiempo real y gestionar clases desde un panel de tutor.

---

## Tecnologías

- **React 18** + **TypeScript**
- **Vite** (bundler)
- **React Router v6** (navegación SPA)
- **Tailwind CSS** (estilos)

---

## Requisitos

- Node.js ≥ 18
- npm ≥ 9

---

## Configuración

Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_API_BASE_URL=https://tu-backend.com
```

Si la variable no está definida, la app intenta conectarse a `http://localhost:5000` por defecto (ver `src/config/api.ts`).

---

## Instalación y ejecución

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

Para generar el build de producción:

```bash
npm run build
```

---

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Página principal |
| `/tutores` | Listado de tutores con filtros |
| `/tutores/:id` | Perfil detallado de un tutor, reservar sesión |
| `/login` | Inicio de sesión |
| `/signup` | Registro de cuenta |
| `/panel` | Panel del tutor (perfil, clases, horarios, solicitudes) |
| `/reservas` | Reservas del estudiante |
| `/chat` | Chat de una reserva aceptada |

---

## Estructura del proyecto

```
src/
├── components/
│   ├── global/       # NavBar
│   └── ui/           # Button, Badge, StateMessage
├── context/          # AuthContext (JWT, sesión)
├── lib/              # Helpers: formatos, JWT decode
├── pages/            # Páginas de la app
├── services/         # authService, tutorService (llamadas a la API)
├── types/            # Tipos TypeScript globales
└── config/
    └── api.ts        # URLs base del backend
```

---

## Credenciales de prueba

> Usuarios precargados en la base de datos para la demo.

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Tutor | carlos.tutor@tutormatch.com | Tutor123! |
| Tutor | maria.tutor@tutormatch.com | Tutor123! |
| Estudiante | juan.est@tutormatch.com | Student123! |
| Estudiante | sofia.est@tutormatch.com | Student123! |

---

## Módulos principales

- **authService**: login, registro, almacenamiento del token JWT en `localStorage`.
- **tutorService**: CRUD de tutores, ofertas, disponibilidad, reservas, reseñas y mensajes de chat.
- **AuthContext**: proveedor de sesión; expone `user` y `logout` a toda la app.
- **panelPage**: gestión completa del perfil de tutor (bio, materias, tarifa, clases, horarios, solicitudes de reserva).
- **chatPage**: polling cada 3 s para mensajes de una reserva aceptada.

