import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

// Garde de route : confort d'affichage seulement. La vraie sécurité est celle du serveur (protect, adminOnly).
export default function ProtectedRoute({ children, adminOnly = false }) {
  const user = useSelector((state) => state.auth.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return children
}
