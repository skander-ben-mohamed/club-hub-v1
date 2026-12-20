import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import api from '../services/api.js'
import './ReviewSection.css'

// eventId : l'événement concerné. canReview : vrai si l'utilisateur est inscrit à cet événement.
export default function ReviewSection({ eventId, canReview }) {
  const user = useSelector((state) => state.auth.user)

  const [data, setData] = useState({ count: 0, average: null, reviews: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0) // on l'incrémente pour relancer le chargement

  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const response = await api.get(`/reviews/event/${eventId}`)
        setData(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les avis')
      } finally {
        setLoading(false)
      }
    }

    loadReviews()
  }, [eventId, reloadCount])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    try {
      await api.post('/reviews', { event: eventId, rating: Number(rating), comment })
      setComment('')
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || "Impossible d'envoyer l'avis")
    }
  }

  const handleDelete = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`)
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setFormError(err.response?.data?.message || "Impossible de supprimer l'avis")
    }
  }

  const alreadyReviewed = data.reviews.some((review) => review.author._id === user?._id)

  if (loading) return <p className="state">Chargement des avis…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <section className="reviews">
      <h2>Avis</h2>
      <p className="reviews__summary">
        {data.count === 0 ? 'Aucun avis pour le moment.' : `${data.average} / 5 · ${data.count} avis`}
      </p>

      {canReview && !alreadyReviewed && (
        <form className="reviews__form" onSubmit={handleSubmit}>
          <label htmlFor="rating">Note</label>
          <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>

          <label htmlFor="comment">Commentaire</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            required
          />
          <button type="submit">Publier mon avis</button>
        </form>
      )}
      {formError && <p className="state state--error">{formError}</p>}

      <ul className="reviews__list">
        {data.reviews.map((review) => (
          <li key={review._id}>
            <strong>{review.author.name}</strong> · {review.rating} / 5
            <p>{review.comment}</p>
            {(review.author._id === user?._id || user?.role === 'admin') && (
              <button className="link-back" onClick={() => handleDelete(review._id)}>
                Supprimer
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
