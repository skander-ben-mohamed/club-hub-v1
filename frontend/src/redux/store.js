import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice.js'
import favoritesReducer from './favoritesSlice.js'
import filtersReducer from './filtersSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favorites: favoritesReducer,
    filters: filtersReducer,
  },
})

// Après chaque changement du store, on recopie les favoris et la session dans localStorage
store.subscribe(() => {
  const { auth, favorites } = store.getState()
  const { token, user } = auth

  localStorage.setItem('favorites', JSON.stringify(favorites))

  if (token) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
  } else {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
})

export default store
