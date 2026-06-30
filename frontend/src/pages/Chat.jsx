import React, { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setMessages, addMessage } from '../redux/slices/chatSlice'
import { Send, Paperclip } from 'lucide-react'
import { getSocket } from '../hooks/useSocket'
import api from '../utils/api'
import { formatDistanceToNow } from 'date-fns'

export default function Chat() {
  const { userId } = useParams()
  const dispatch = useDispatch()
  const { user } = useSelector(s => s.auth)
  const { messages, onlineUsers } = useSelector(s => s.chat)
  const [text, setText] = useState('')
  const [conversations, setConversations] = useState([])
  const [activeUser, setActiveUser] = useState(null)
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)
  const typingTimeout = useRef(null)

  useEffect(() => {
    api.get('/chat/conversations').then(r => setConversations(r.data.conversations || []))
    if (userId) loadMessages(userId)
  }, [userId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return
    socket.on('typing', () => setTyping(true))
    socket.on('stopTyping', () => setTyping(false))
    return () => { socket.off('typing'); socket.off('stopTyping') }
  }, [])

  const loadMessages = async (uid) => {
    const res = await api.get(`/chat/${uid}`)
    dispatch(setMessages(res.data.messages || []))
    // Load the user info
    if (!activeUser || activeUser._id !== uid) {
      const allUsers = await api.get('/admin/users').catch(() => ({ data: { users: [] } }))
      const found = allUsers.data.users?.find(u => u._id === uid)
      setActiveUser(found || { _id: uid, name: 'User' })
    }
    const socket = getSocket()
    if (socket) {
      const convId = [user._id, uid].sort().join('_')
      socket.emit('joinConversation', convId)
    }
  }

  const handleTyping = () => {
    const socket = getSocket()
    if (!socket || !userId) return
    const convId = [user._id, userId].sort().join('_')
    socket.emit('typing', { conversationId: convId, userId: user._id })
    clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => socket.emit('stopTyping', { conversationId: convId }), 1500)
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!text.trim() || !userId) return
    const res = await api.post(`/chat/${userId}`, { content: text })
    dispatch(addMessage(res.data.message))
    setText('')
  }

  const isOnline = (uid) => onlineUsers.includes(uid)

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Messages</h1>
      <div className="flex gap-4 h-[70vh]">
        {/* Conversations sidebar */}
        <div className="w-72 flex-shrink-0 card overflow-y-auto">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800">
            <p className="font-semibold text-gray-800 dark:text-gray-200">Chats</p>
          </div>
          {conversations.length === 0 && (
            <div className="p-6 text-center text-gray-400 text-sm">No conversations yet</div>
          )}
          {conversations.map(conv => {
            const last = conv.lastMessage
            return (
              <button key={conv._id} onClick={() => loadMessages(last?.sender?._id !== user._id ? last?.sender?._id : last?.receiver?._id)}
                className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 text-left border-b border-gray-100 dark:border-gray-800 transition-colors">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 font-bold">
                    {last?.sender?.name?.[0] || 'U'}
                  </div>
                  {isOnline(last?.sender?._id) && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 dark:text-gray-200 text-sm truncate">{last?.sender?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{last?.content}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Chat window */}
        <div className="flex-1 card flex flex-col overflow-hidden">
          {userId ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 font-bold text-sm">
                    {activeUser?.name?.[0] || 'U'}
                  </div>
                  {isOnline(userId) && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{activeUser?.name || 'User'}</p>
                  <p className="text-xs text-gray-500">{isOnline(userId) ? '🟢 Online' : 'Offline'}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map(msg => {
                  const isMine = msg.sender?._id === user._id || msg.sender === user._id
                  return (
                    <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${isMine ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-sm'}`}>
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-primary-200' : 'text-gray-400'}`}>
                          {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  )
                })}
                {typing && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2.5 rounded-2xl rounded-bl-sm">
                      <div className="flex gap-1 items-center h-4">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center gap-3">
                <input className="input flex-1 py-2.5" placeholder="Type a message..."
                  value={text} onChange={e => { setText(e.target.value); handleTyping() }} />
                <button type="submit" disabled={!text.trim()} className="btn-primary p-2.5 rounded-xl">
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <div className="text-5xl mb-4">💬</div>
                <p className="font-semibold text-gray-700 dark:text-gray-300">Select a conversation</p>
                <p className="text-sm text-gray-400 mt-1">or start a new one from a job application</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
