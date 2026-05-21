import { Route, Routes } from 'react-router-dom'
import NavBar from './components/global/NavBar'
import ProtectedRoute from './components/global/ProtectedRoute'
import HomePage from './pages/home'
import TutoresPage from './pages/tutoresPage'
import TutorDetailPage from './pages/tutorDetailPage'
import LoginPage from './pages/loginPage'
import SignupPage from './pages/signupPage'
import ReservasPage from './pages/reservasPage'
import PanelPage from './pages/panelPage'
import ChatPage from './pages/chatPage'
import NotFoundPage from './pages/notFoundPage'

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tutores" element={<TutoresPage />} />
        <Route path="/tutores/:id" element={<TutorDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/reservas" element={<ProtectedRoute><ReservasPage /></ProtectedRoute>} />
        <Route path="/panel" element={<ProtectedRoute requiredRole="Tutor"><PanelPage /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
