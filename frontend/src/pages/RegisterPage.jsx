import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import './AuthPages.css'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await api.post('/users/register', formData)
      navigate('/login') // l'inscription ne connecte pas : on envoie vers la connexion
    } catch (err) {
      setError(err.response?.data?.message || 'Inscription impossible')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth">
      <h1>Inscription</h1>
      <form onSubmit={handleSubmit} className="auth__form">
        <label htmlFor="name">Nom</label>
        <input id="name" name="name" value={formData.name} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />

        <label htmlFor="password">Mot de passe (6 caractères minimum)</label>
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
          {submitting ? 'Inscription…' : "S'inscrire"}
        </button>
      </form>
      <p>
        Déjà un compte ? <Link to="/login">Connecte-toi</Link>
      </p>
    </section>
  )
}
