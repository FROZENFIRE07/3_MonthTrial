import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import { env, isDev } from './config/env.js';
import { errorHandler, notFound } from './middleware/index.js';
import {
  authRoutes,
  studentRoutes,
  batchRoutes,
  attendanceRoutes,
  testRoutes,
  analyticsRoutes,
} from './routes/index.js';

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: isDev ? ['http://localhost:3000', 'http://127.0.0.1:3000'] : env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = env.PORT;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   🚀 CoachPro Server Running                  ║
║                                               ║
║   Port: ${PORT}                                ║
║   Mode: ${isDev ? 'Development' : 'Production'}                       ║
║   API:  http://localhost:${PORT}/api           ║
║                                               ║
╚═══════════════════════════════════════════════╝
  `);
});

export default app;
