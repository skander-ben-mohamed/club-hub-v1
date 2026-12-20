import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
})

// Après chaque changement du store, on recopie la session dans localStorage
store.subscribe(() => {
  const { token, user } = store.getState().auth

  if (token) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
  } else {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
})

export default store
