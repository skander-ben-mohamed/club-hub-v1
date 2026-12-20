import { NavLink, Outlet } from 'react-router-dom'
import './RootLayout.css'

export default function RootLayout() {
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
