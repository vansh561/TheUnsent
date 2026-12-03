
require('dotenv').config();
const path = require('path');

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/ideas', require('./routes/ideaRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/collaborations', require('./routes/collaborationRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
// Serve React frontend
app.use(express.static(
  path.join(__dirname, '../frontend/dist')
));

// Handle frontend routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();

  res.sendFile(
    path.join(__dirname, '../frontend/dist/index.html')
  );
});

app.get('/api/stats', async (req, res, next) => {
  try {
    const [ideas, members, collaborations] = await Promise.all([
      require('./models/Idea').countDocuments({ visibility: 'public' }),
      require('./models/User').countDocuments(),
      require('./models/Collaboration').countDocuments({ status: 'accepted' }),
    ]);

    res.json({ ideas, members, collaborations });
  } catch (err) {
    next(err);
  }
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => console.log(`API running on port ${PORT}`));
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use`);
      } else {
        console.error('Server startup failed:', err.message);
      }
      process.exitCode = 1;
    });
  } catch (err) {
    console.error('Server startup failed:', err.message);
    process.exitCode = 1;
  }
}

startServer();
