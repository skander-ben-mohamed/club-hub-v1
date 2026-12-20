import { createSlice } from '@reduxjs/toolkit'

// L'état est lu de façon synchrone dans localStorage : la session survit au rechargement (F5)
const token = localStorage.getItem('token')
const user = JSON.parse(localStorage.getItem('user') || 'null')

const authSlice = createSlice({
  name: 'auth',
  initialState: { user, token },
  reducers: {
    // Les reducers restent purs : la sauvegarde dans localStorage est faite par store.subscribe
    loginSuccess(state, action) {
      state.token = action.payload.token
      state.user = action.payload.user
    },
    logout(state) {
      state.token = null
      state.user = null
    },
  },
})

export const { loginSuccess, logout } = authSlice.actions
export default authSlice.reducer
