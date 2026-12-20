import { useEffect, useState } from 'react'
import api from '../../services/api.js'

const EMPTY_FORM = { title: '', description: '', trainer: '', startTime: '' }

export default function AdminWorkshops() {
  const [events, setEvents] = useState([])
  const [eventId, setEventId] = useState('') // événement dont on gère les ateliers
  const [workshops, setWorkshops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)

  // 1) La liste des événements, chargée une fois
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const response = await api.get('/events')
        setEvents(response.data)
        if (response.data.length > 0) setEventId(response.data[0]._id)
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les événements')
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
  }, [])

  // 2) Les ateliers de l'événement choisi : rechargés quand le choix change
  useEffect(() => {
    if (!eventId) return

    const loadWorkshops = async () => {
      try {
        const response = await api.get(`/workshops/event/${eventId}`)
        setWorkshops(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les ateliers')
      }
    }

    loadWorkshops()
  }, [eventId, reloadCount])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    try {
      await api.post('/workshops', {
        ...form,
        startTime: new Date(form.startTime).toISOString(),
        event: eventId,
      })
      setForm(EMPTY_FORM)
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Création impossible')
    }
  }

  const handleDelete = async (workshop) => {
    if (!window.confirm(`Supprimer l'atelier « ${workshop.title} » ?`)) return
    try {
      await api.delete(`/workshops/${workshop._id}`)
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>
  if (events.length === 0) return <p className="state">Crée d'abord un événement.</p>

  return (
    <div>
      <label htmlFor="event-select">Événement</label>{' '}
      <select id="event-select" value={eventId} onChange={(e) => setEventId(e.target.value)}>
        {events.map((event) => (
          <option key={event._id} value={event._id}>
            {event.title}
          </option>
        ))}
      </select>

      <h2>Nouvel atelier</h2>
      <form className="admin-form" onSubmit={handleSubmit}>
        <label htmlFor="w-title">Titre</label>
        <input id="w-title" name="title" value={form.title} onChange={handleChange} required />

        <label htmlFor="w-description">Description</label>
        <textarea id="w-description" name="description" value={form.description} onChange={handleChange} required />

        <label htmlFor="w-trainer">Intervenant</label>
        <input id="w-trainer" name="trainer" value={form.trainer} onChange={handleChange} required />

        <label htmlFor="w-start">Début</label>
        <input id="w-start" name="startTime" type="datetime-local" value={form.startTime} onChange={handleChange} required />

        {formError && <p className="state state--error">{formError}</p>}
        <div className="admin-form__buttons">
          <button type="submit">Créer</button>
        </div>
      </form>

      <h2>Ateliers ({workshops.length})</h2>
      <ul className="admin-list">
        {workshops.map((workshop) => (
          <li key={workshop._id}>
            <div>
              <strong>{workshop.title}</strong>
              <br />
              <span className="admin-meta">
                {workshop.trainer} · {new Date(workshop.startTime).toLocaleString('fr-FR')}
              </span>
            </div>
            <button className="link-back" onClick={() => handleDelete(workshop)}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
