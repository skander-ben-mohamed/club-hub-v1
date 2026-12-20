import { createSlice } from '@reduxjs/toolkit'

const filtersSlice = createSlice({
  name: 'filters',
  initialState: { searchTerm: '', category: '', favoritesOnly: false },
  reducers: {
    setSearchTerm(state, action) {
      state.searchTerm = action.payload
    },
    setCategory(state, action) {
      state.category = action.payload
    },
    setFavoritesOnly(state, action) {
      state.favoritesOnly = action.payload
    },
  },
})

export const { setSearchTerm, setCategory, setFavoritesOnly } = filtersSlice.actions
export default filtersSlice.reducer
