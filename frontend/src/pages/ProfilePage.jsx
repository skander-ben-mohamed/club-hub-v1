import { useEffect, useState } from 'react'
import api from '../services/api.js'

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [card, setCard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profileResponse = await api.get('/users/profile')
        setUser(profileResponse.data.user)
        try {
          const cardResponse = await api.get('/member-cards/me')
          setCard(cardResponse.data)
        } catch (cardError) {
          // 404 : compte créé avant les cartes, ce n'est pas une erreur bloquante
          if (cardError.response?.status !== 404) throw cardError
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger le profil')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <section>
      <h1>Mon profil</h1>
      <p>
        <strong>{user.name}</strong> — {user.email} ({user.role})
      </p>
      <h2>Carte de membre</h2>
      {card ? (
        <p>
          N° {card.cardNumber} · membre depuis le{' '}
          {new Date(card.joinDate).toLocaleDateString('fr-FR')}
        </p>
      ) : (
        <p className="state">Aucune carte de membre.</p>
      )}
    </section>
  )
}
