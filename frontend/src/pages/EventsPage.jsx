import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import EventTicket from '../components/EventTicket.jsx'
import api from '../services/api.js'
import { toggleFavorite } from '../redux/favoritesSlice.js'
import { setCategory, setFavoritesOnly, setSearchTerm } from '../redux/filtersSlice.js'
import './EventsPage.css'

const CATEGORIES = [
  { value: 'conference', label: 'Conférence' },
  { value: 'atelier', label: 'Atelier' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'sportif', label: 'Sport' },
  { value: 'social', label: 'Vie sociale' },
  { value: 'autre', label: 'Autre' },
]

export default function EventsPage() {
  const dispatch = useDispatch()
  const favorites = useSelector((state) => state.favorites)
  const { searchTerm, category, favoritesOnly } = useSelector((state) => state.filters)

  // Les trois états du chargement asynchrone : données, chargement, erreur
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const response = await api.get('/events')
        setEvents(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les événements')
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
  }, []) // tableau vide : une seule fois, au montage de la page

  // Filtrage côté client : la liste complète reste en mémoire, on n'affiche qu'une partie
  const visibleEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = category === '' || event.category === category
    const matchesFavorite = !favoritesOnly || favorites.includes(event._id)
    return matchesSearch && matchesCategory && matchesFavorite
  })

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <section>
      <h1>Événements</h1>

      <div className="filters">
        <input
          type="search"
          placeholder="Rechercher par titre"
          value={searchTerm}
          onChange={(e) => dispatch(setSearchTerm(e.target.value))}
        />
        <select value={category} onChange={(e) => dispatch(setCategory(e.target.value))}>
          <option value="">Toutes les catégories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => dispatch(setFavoritesOnly(e.target.checked))}
          />{' '}
          Favoris seulement
        </label>
      </div>

      {visibleEvents.length === 0 ? (
        <p className="state">Aucun événement ne correspond.</p>
      ) : (
        <div className="events-list">
          {visibleEvents.map((event) => (
            <EventTicket
              key={event._id}
              event={event}
              isFavorite={favorites.includes(event._id)}
              onToggleFavorite={() => dispatch(toggleFavorite(event._id))}
            />
          ))}
        </div>
      )}
    </section>
  )
}
