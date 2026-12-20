import axios from 'axios'

// Instance Axios unique : toutes les pages l'importent au lieu de répéter l'URL du serveur
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

export default api
