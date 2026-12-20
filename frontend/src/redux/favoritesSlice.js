import { createSlice } from '@reduxjs/toolkit'

// Les favoris sont une liste d'identifiants d'événements, relue dans localStorage au démarrage
const savedFavorites = JSON.parse(localStorage.getItem('favorites') || '[]')

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: savedFavorites,
  reducers: {
    toggleFavorite(state, action) {
      const index = state.indexOf(action.payload)
      if (index === -1) {
        state.push(action.payload) // autorisé ici : Immer transforme ceci en copie immuable
      } else {
        state.splice(index, 1)
      }
    },
  },
})

export const { toggleFavorite } = favoritesSlice.actions
export default favoritesSlice.reducer
