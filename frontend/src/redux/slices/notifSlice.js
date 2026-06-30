import { createSlice } from '@reduxjs/toolkit'

const notifSlice = createSlice({
  name: 'notifications',
  initialState: { notifications: [], unreadCount: 0 },
  reducers: {
    setNotifications: (state, action) => {
      state.notifications = action.payload.notifications
      state.unreadCount = action.payload.unreadCount
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload)
      state.unreadCount += 1
    },
    markAllRead: (state) => {
      state.notifications = state.notifications.map(n => ({ ...n, isRead: true }))
      state.unreadCount = 0
    }
  }
})

export const { setNotifications, addNotification, markAllRead } = notifSlice.actions
export default notifSlice.reducer
