const initSocket = (io) => {
  const onlineUsers = new Map()

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id)

    // User joins their personal room
    socket.on('join', (userId) => {
      socket.join(userId)
      onlineUsers.set(userId, socket.id)
      io.emit('onlineUsers', Array.from(onlineUsers.keys()))
    })

    // Join a chat conversation
    socket.on('joinConversation', (conversationId) => {
      socket.join(conversationId)
    })

    // Typing indicator
    socket.on('typing', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('typing', { userId })
    })

    socket.on('stopTyping', ({ conversationId }) => {
      socket.to(conversationId).emit('stopTyping')
    })

    // Mark messages read
    socket.on('markRead', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('messagesRead', { userId })
    })

    // Kanban card moved — notify recruiter's team
    socket.on('kanbanUpdate', ({ jobId, applicationId, newStage }) => {
      socket.broadcast.emit('kanbanUpdate', { jobId, applicationId, newStage })
    })

    socket.on('disconnect', () => {
      onlineUsers.forEach((socketId, userId) => {
        if (socketId === socket.id) onlineUsers.delete(userId)
      })
      io.emit('onlineUsers', Array.from(onlineUsers.keys()))
      console.log('Socket disconnected:', socket.id)
    })
  })
}

module.exports = initSocket
