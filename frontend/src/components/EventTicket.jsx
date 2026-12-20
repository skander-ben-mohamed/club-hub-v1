import { Link } from 'react-router-dom'
import './EventTicket.css'

const CATEGORY_LABELS = {
  conference: 'Conférence',
  atelier: 'Atelier',
  hackathon: 'Hackathon',
  sportif: 'Sport',
  social: 'Vie sociale',
  autre: 'Autre',
}

// Le composant reçoit l'événement dans ses props et ne fait aucun appel API
export default function EventTicket({ event, isFavorite, onToggleFavorite }) {
  const date = new Date(event.date)
  const day = date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  return (
    <article className="ticket">
      <div className="ticket__main">
        <p className="ticket__category">{CATEGORY_LABELS[event.category]}</p>
        <h2 className="ticket__title">{event.title}</h2>
        <p className="ticket__place">
          {event.location} · {time}
        </p>
        <div className="ticket__actions">
          <Link to={`/events/${event._id}`}>Voir le détail</Link>
          <button className="ticket__favorite" onClick={onToggleFavorite} aria-pressed={isFavorite}>
            {isFavorite ? '★ Favori' : '☆ Ajouter aux favoris'}
          </button>
        </div>
      </div>
      <div className="ticket__stub">
        <p className="ticket__day">{day}</p>
        <p className="ticket__seats">
          {event.participantsCount} / {event.capacity} places
        </p>
      </div>
    </article>
  )
}
