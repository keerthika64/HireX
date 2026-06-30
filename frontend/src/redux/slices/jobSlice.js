import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/api'

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params) => {
  const res = await api.get('/jobs', { params })
  return res.data
})

export const fetchJob = createAsyncThunk('jobs/fetchOne', async (id) => {
  const res = await api.get(`/jobs/${id}`)
  return res.data
})

const jobSlice = createSlice({
  name: 'jobs',
  initialState: { jobs: [], job: null, total: 0, pages: 0, currentPage: 1, isLoading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.isLoading = true })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.isLoading = false
        state.jobs = action.payload.jobs
        state.total = action.payload.total
        state.pages = action.payload.pages
        state.currentPage = action.payload.currentPage
      })
      .addCase(fetchJob.fulfilled, (state, action) => { state.job = action.payload.job })
  }
})

export default jobSlice.reducer