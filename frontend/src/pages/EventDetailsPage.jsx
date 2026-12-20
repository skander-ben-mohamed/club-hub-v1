import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api.js'
import './EventDetailsPage.css'

export default function EventDetailsPage() {
  const { id } = useParams() // lit :id dans l'URL /events/:id
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [workshops, setWorkshops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true)
      setError(null)
      try {
        const eventResponse = await api.get(`/events/${id}`)
        const workshopsResponse = await api.get(`/workshops/event/${id}`)
        setEvent(eventResponse.data)
        setWorkshops(workshopsResponse.data)
      } catch (err) {
        setError(err.response?.data?.message || "Impossible de charger l'événement")
      } finally {
        setLoading(false)
      }
    }

    loadEvent()
  }, [id]) // on recharge si l'identifiant de l'URL change

  if (loading) return <p className="state">Chargement…</p>
  if (error) {
    return (
      <div>
        <p className="state state--error">{error}</p>
        <button className="link-back" onClick={() => navigate(-1)}>
          Retour
        </button>
      </div>
    )
  }

  return (
    <article className="details">
      <button className="link-back" onClick={() => navigate(-1)}>
        ← Retour
      </button>

      <h1>{event.title}</h1>
      <p className="details__meta">
        {new Date(event.date).toLocaleDateString('fr-FR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}{' '}
        à{' '}
        {new Date(event.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        {' · '}
        {event.location}
      </p>
      <p>{event.description}</p>
      <p>
        <strong>
          {event.participantsCount} / {event.capacity}
        </strong>{' '}
        places occupées
      </p>

      <h2>Ateliers</h2>
      {workshops.length === 0 ? (
        <p className="state">Aucun atelier pour cet événement.</p>
      ) : (
        <ul className="details__workshops">
          {workshops.map((workshop) => (
            <li key={workshop._id}>
              <strong>{workshop.title}</strong> avec {workshop.trainer}
              <br />
              <span className="details__meta">
                {new Date(workshop.startTime).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <p>{workshop.description}</p>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
