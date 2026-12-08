require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const connectDB = require('./config/db');
const { createApp, getAllowedOrigins } = require('./app');
const { setIO } = require('./services/socketService');
const User = require('./models/User');

const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  cookieHeader.split(';').forEach((part) => {
    const [key, ...rest] = part.trim().split('=');
    if (key) {
      cookies[key] = decodeURIComponent(rest.join('='));
    }
  });
  return cookies;
};

const startServer = async () => {
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    console.warn('[Startup] JWT secrets missing in environment; using development fallback secrets.');
    process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'dev_findit_access_secret_change_me';
    process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev_findit_refresh_secret_change_me';
  }

  await connectDB(process.env.MONGO_URI);
  console.log('MongoDB connected successfully.');

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || '');
      const token =
        socket.handshake.auth?.token ||
        cookies.findit_access_token ||
        null;

      if (!token) {
        return next(new Error('Unauthorized socket connection'));
      }
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.sub).select('_id role accountStatus');
      if (!user || user.accountStatus !== 'active') {
        return next(new Error('Unauthorized socket user'));
      }
      socket.userId = user._id.toString();
      return next();
    } catch {
      return next(new Error('Invalid socket authentication token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });

  setIO(io);

  const port = Number(process.env.PORT || 5001);
  server.listen(port, () => {
    console.log(`FindIt API & Socket.IO server listening on port ${port}`);
  });

  return { app, server, io };
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start FindIt server:', err);
    process.exit(1);
  });
}

module.exports = { startServer };
