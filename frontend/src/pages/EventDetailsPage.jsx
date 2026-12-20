import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import ReviewSection from '../components/ReviewSection.jsx'
import api from '../services/api.js'
import './EventDetailsPage.css'

export default function EventDetailsPage() {
  const { id } = useParams() // lit :id dans l'URL /events/:id
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)

  const [event, setEvent] = useState(null)
  const [workshops, setWorkshops] = useState([])
  const [isRegistered, setIsRegistered] = useState(false)
  const [actionError, setActionError] = useState(null)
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

        // Le détail public ne liste pas les participants : on regarde dans "mes événements"
        if (user) {
          const myEventsResponse = await api.get('/events/my-events')
          setIsRegistered(myEventsResponse.data.some((e) => e._id === id))
        }
      } catch (err) {
        setError(err.response?.data?.message || "Impossible de charger l'événement")
      } finally {
        setLoading(false)
      }
    }

    loadEvent()
  }, [id, user]) // on recharge si l'URL change ou si l'utilisateur se connecte / déconnecte

  const handleRegister = async () => {
    setActionError(null)
    try {
      const response = await api.post(`/events/${id}/register`)
      setIsRegistered(true)
      setEvent({ ...event, participantsCount: response.data.participantsCount })
    } catch (err) {
      setActionError(err.response?.data?.message || "Inscription impossible")
    }
  }

  const handleUnregister = async () => {
    setActionError(null)
    try {
      const response = await api.delete(`/events/${id}/register`)
      setIsRegistered(false)
      setEvent({ ...event, participantsCount: response.data.participantsCount })
    } catch (err) {
      setActionError(err.response?.data?.message || 'Désinscription impossible')
    }
  }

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

      {user ? (
        <button
          className="details__action"
          onClick={isRegistered ? handleUnregister : handleRegister}
        >
          {isRegistered ? 'Se désinscrire' : "S'inscrire à l'événement"}
        </button>
      ) : (
        <p>
          <Link to="/login">Connecte-toi</Link> pour t'inscrire.
        </p>
      )}
      {actionError && <p className="state state--error">{actionError}</p>}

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

      <ReviewSection eventId={id} canReview={isRegistered} />
    </article>
  )
}
