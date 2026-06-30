import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useDispatch, useSelector } from 'react-redux'
import { addNotification } from '../redux/slices/notifSlice'
import { addMessage, setOnlineUsers } from '../redux/slices/chatSlice'
import toast from 'react-hot-toast'

let socket = null

export const useSocket = () => {
  const dispatch = useDispatch()
  const { user } = useSelector(state => state.auth)

  useEffect(() => {
    if (!user) return

    socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000', {
      withCredentials: true
    })

    socket.emit('join', user._id)

    socket.on('notification', (notif) => {
      dispatch(addNotification(notif))
      toast(notif.message, { icon: '🔔' })
    })

    socket.on('newMessage', (message) => {
      dispatch(addMessage(message))
    })

    socket.on('onlineUsers', (users) => {
      dispatch(setOnlineUsers(users))
    })

    return () => {
      socket?.disconnect()
      socket = null
    }
  }, [user?._id])

  return socket
}

export const getSocket = () => socket
