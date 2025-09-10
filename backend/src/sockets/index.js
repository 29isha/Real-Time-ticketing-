const { Server } = require('socket.io');

let ioInstance;
function initSockets(server) {
  const io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', (socket) => {
    console.log('socket connected', socket.id);
    socket.on('join_trip', ({ tripId }) => {
      socket.join(`trip_${tripId}`);
    });
  });
  ioInstance = io;
  return io;
}

module.exports = { initSockets, getIO: () => ioInstance };
