import { createSlice } from '@reduxjs/toolkit'

const chatSlice = createSlice({
  name: 'chat',
  initialState: { conversations: [], activeConversation: null, messages: [], onlineUsers: [] },
  reducers: {
    setConversations: (state, action) => { state.conversations = action.payload },
    setMessages: (state, action) => { state.messages = action.payload },
    addMessage: (state, action) => { state.messages.push(action.payload) },
    setActiveConversation: (state, action) => { state.activeConversation = action.payload },
    setOnlineUsers: (state, action) => { state.onlineUsers = action.payload }
  }
})

export const { setConversations, setMessages, addMessage, setActiveConversation, setOnlineUsers } = chatSlice.actions
export default chatSlice.reducer
