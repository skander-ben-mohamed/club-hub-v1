import { useEffect, useState } from 'react'
import EventTicket from '../components/EventTicket.jsx'
import api from '../services/api.js'
import './EventsPage.css'

export default function EventsPage() {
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

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <section>
      <h1>Événements</h1>
      {events.length === 0 ? (
        <p className="state">Aucun événement pour le moment.</p>
      ) : (
        <div className="events-list">
          {events.map((event) => (
            <EventTicket key={event._id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}
