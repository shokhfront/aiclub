import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error';
import authRoutes from './routes/auth';
import courseRoutes from './routes/courses';
import lessonRoutes from './routes/lessons';
import progressRoutes from './routes/progress';
import typingRoutes from './routes/typing';
import badgeRoutes from './routes/badges';
import adminRoutes from './routes/admin';
import contactRoutes from './routes/contact';
import leaderboardRoutes from './routes/leaderboard';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: env.frontendUrl, credentials: true },
});

// Real-time typing rooms (aio when multiple students practice together)
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('typing:join', (room: string) => {
    socket.join(room);
    socket.emit('typing:joined', room);
  });
  socket.on('typing:progress', (data: { room: string; wpm: number; progress: number }) => {
    socket.to(data.room).emit('typing:progress', data);
  });
  socket.on('typing:finish', (data: { room: string; wpm: number; accuracy: number }) => {
    io.to(data.room).emit('typing:finish', data);
  });
  socket.on('disconnect', () => {
    console.log('socket disconnected', socket.id);
  });
});

app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-code-club-api', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/typing', typingRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

server.listen(env.port, () => {
  console.log(`🚀 AI & Code Club API ishga tushdi: ${env.backendUrl} (port ${env.port})`);
});
