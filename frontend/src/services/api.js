import axios from 'axios'
import store from '../redux/store.js'
import { logout } from '../redux/authSlice.js'

// Instance Axios unique : toutes les pages l'importent au lieu de répéter l'URL du serveur
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

// Avant chaque requête : on ajoute le token s'il existe.
// On lit le store avec getState() car on est hors d'un composant (pas de useSelector ici).
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Après chaque réponse : un 401 (token expiré ou invalide) déconnecte l'utilisateur.
// Exception : une erreur de connexion (mauvais mot de passe) est aussi un 401, on la laisse à la page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config.url === '/users/login'

    if (error.response?.status === 401 && !isLoginRequest) {
      store.dispatch(logout())
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
