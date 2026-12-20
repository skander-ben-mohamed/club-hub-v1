import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/authSlice.js'
import { useTheme } from '../context/ThemeContext.jsx'
import './RootLayout.css'

export default function RootLayout() {
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <>
      <header className="navbar">
        <NavLink to="/" className="navbar__brand">
          Club Hub
        </NavLink>
        <nav className="navbar__links">
          {/* "end" : sans lui, le lien Accueil resterait actif sur toutes les pages */}
          <NavLink to="/" end>
            Accueil
          </NavLink>
          <NavLink to="/events">Événements</NavLink>
          {user ? (
            <>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <NavLink to="/profile">{user.name}</NavLink>
              <button className="navbar__logout" onClick={handleLogout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
          <button className="navbar__logout" onClick={toggleTheme}>
            {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
          </button>
        </nav>
      </header>

      <main className="page">
        {/* Outlet : emplacement où s'affiche la page correspondant à l'URL */}
        <Outlet />
      </main>

      <footer className="footer">Club Hub — projet MERN</footer>
    </>
  )
}
