import { useEffect, useState } from 'react'
import api from '../../services/api.js'

const EMPTY_FORM = {
  title: '',
  description: '',
  date: '',
  location: '',
  category: 'autre',
  capacity: '50',
}

// datetime-local travaille en heure locale : on retire le décalage avant d'afficher la date d'un événement
const toInputDate = (isoDate) => {
  const date = new Date(isoDate)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function AdminEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null) // null : on crée, sinon on modifie cet événement
  const [formError, setFormError] = useState(null)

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
  }, [reloadCount])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleEdit = (event) => {
    setEditingId(event._id)
    setForm({
      title: event.title,
      description: event.description,
      date: toInputDate(event.date),
      location: event.location,
      category: event.category,
      capacity: String(event.capacity),
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    // Le navigateur donne une heure locale : on l'envoie en ISO (UTC) pour que le serveur la lise correctement
    const body = { ...form, date: new Date(form.date).toISOString(), capacity: Number(form.capacity) }
    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, body)
      } else {
        await api.post('/events', body)
      }
      resetForm()
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || "Enregistrement impossible")
    }
  }

  const handleDelete = async (event) => {
    if (!window.confirm(`Supprimer « ${event.title} » ainsi que ses ateliers et ses avis ?`)) return
    try {
      await api.delete(`/events/${event._id}`)
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <div>
      <h2>{editingId ? "Modifier l'événement" : 'Nouvel événement'}</h2>
      <form className="admin-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Titre</label>
        <input id="title" name="title" value={form.title} onChange={handleChange} required />

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" value={form.description} onChange={handleChange} required />

        <label htmlFor="date">Date et heure</label>
        <input id="date" name="date" type="datetime-local" value={form.date} onChange={handleChange} required />

        <label htmlFor="location">Lieu</label>
        <input id="location" name="location" value={form.location} onChange={handleChange} required />

        <label htmlFor="category">Catégorie</label>
        <select id="category" name="category" value={form.category} onChange={handleChange}>
          <option value="conference">Conférence</option>
          <option value="atelier">Atelier</option>
          <option value="hackathon">Hackathon</option>
          <option value="sportif">Sport</option>
          <option value="social">Vie sociale</option>
          <option value="autre">Autre</option>
        </select>

        <label htmlFor="capacity">Capacité</label>
        <input id="capacity" name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange} required />

        {formError && <p className="state state--error">{formError}</p>}

        <div className="admin-form__buttons">
          <button type="submit">{editingId ? 'Enregistrer' : 'Créer'}</button>
          {editingId && (
            <button type="button" className="admin-secondary" onClick={resetForm}>
              Annuler
            </button>
          )}
        </div>
      </form>

      <h2>Événements ({events.length})</h2>
      <ul className="admin-list">
        {events.map((event) => (
          <li key={event._id}>
            <div>
              <strong>{event.title}</strong>
              <br />
              <span className="admin-meta">
                {new Date(event.date).toLocaleDateString('fr-FR')} · {event.participantsCount} / {event.capacity}
              </span>
            </div>
            <div className="admin-actions">
              <button className="link-back" onClick={() => handleEdit(event)}>
                Modifier
              </button>
              <button className="link-back" onClick={() => handleDelete(event)}>
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
