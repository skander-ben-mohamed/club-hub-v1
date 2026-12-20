import { useEffect, useState } from 'react'
import api from '../../services/api.js'

export default function AdminMembers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await api.get('/users')
        setUsers(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les membres')
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [reloadCount])

  const handleDelete = async (user) => {
    if (!window.confirm(`Supprimer ${user.name} ainsi que ses avis et sa carte ?`)) return
    setActionError(null)
    try {
      await api.delete(`/users/${user._id}`)
      setReloadCount(reloadCount + 1)
    } catch (err) {
      setActionError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  if (loading) return <p className="state">Chargement…</p>
  if (error) return <p className="state state--error">{error}</p>

  return (
    <div>
      <h2>Membres ({users.length})</h2>
      {actionError && <p className="state state--error">{actionError}</p>}
      <ul className="admin-list">
        {users.map((user) => (
          <li key={user._id}>
            <div>
              <strong>{user.name}</strong> ({user.role})
              <br />
              <span className="admin-meta">{user.email}</span>
            </div>
            {user.role !== 'admin' && (
              <button className="link-back" onClick={() => handleDelete(user)}>
                Supprimer
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
