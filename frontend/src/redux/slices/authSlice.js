import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_SERVER_URL}/api`,
  withCredentials: true
})

const getToken = () => localStorage.getItem('accessToken')

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data)
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const verifyOTP = createAsyncThunk('auth/verifyOTP', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/verify-otp', data)
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data)
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout', {}, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
  } catch (err) { console.log(err) }
})

export const getProfile = createAsyncThunk('auth/getProfile', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/users/profile', {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    accessToken: localStorage.getItem('accessToken'),
    isLoading: false,
    error: null,
    pendingUserId: null
  },
  reducers: {
    setToken: (state, action) => {
      state.accessToken = action.payload
      localStorage.setItem('accessToken', action.payload)
    },
    clearError: (state) => { state.error = null },
    updateUser: (state, action) => { state.user = { ...state.user, ...action.payload } }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => { state.isLoading = true; state.error = null })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        if (action.payload.accessToken) {
          localStorage.setItem('accessToken', action.payload.accessToken)
        }
      })
      .addCase(register.rejected, (state, action) => { state.isLoading = false; state.error = action.payload })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        localStorage.setItem('accessToken', action.payload.accessToken)
      })
      .addCase(login.pending, (state) => { state.isLoading = true; state.error = null })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        localStorage.setItem('accessToken', action.payload.accessToken)
      })
      .addCase(login.rejected, (state, action) => { state.isLoading = false; state.error = action.payload })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.accessToken = null
        localStorage.removeItem('accessToken')
      })
      .addCase(getProfile.fulfilled, (state, action) => { state.user = action.payload.user })
  }
})

export const { setToken, clearError, updateUser } = authSlice.actions
export default authSlice.reducer