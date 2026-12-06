const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join role-based rooms
    socket.on('joinRoom', ({ role, userId } = {}) => {
      if (role)   socket.join(`role_${role}`);
      if (userId) socket.join(`user_${userId}`);
    });

    // Kitchen joins dedicated room
    socket.on('joinKitchen', () => {
      socket.join('kitchen');
    });

    // Kitchen pushes status updates
    socket.on('kitchenUpdateOrder', (data) => {
      io.emit('orderStatusUpdated', data);
    });

    // Table status change
    socket.on('tableStatusChange', (data) => {
      io.emit('tableStatusUpdated', data);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

export default socketHandler;
