import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import api from '../services/api.js'
import { loginSuccess } from '../redux/authSlice.js'
import './AuthPages.css'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Formulaire contrôlé : la valeur de chaque champ vient de l'état
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    // Copie de l'objet (jamais de mutation) puis on remplace le champ modifié
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // empêche le rechargement de la page
    setError(null)
    setSubmitting(true)
    try {
      const response = await api.post('/users/login', formData)
      dispatch(loginSuccess({ token: response.data.token, user: response.data.user }))
      navigate('/events')
    } catch (err) {
      setError(err.response?.data?.message || 'Connexion impossible')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth">
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit} className="auth__form">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />

        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        {error && <p className="state state--error">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
      <p>
        Pas de compte ? <Link to="/register">Inscris-toi</Link>
      </p>
    </section>
  )
}
