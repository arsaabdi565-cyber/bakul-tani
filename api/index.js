import express from 'express';
import cors from 'cors';
import connectDB from '../lib/mongodb.js';
import apiRoutes from '../backend/controllers.js';

const app = express();

// Konfigurasi CORS agar bisa diakses dari frontend
app.use(cors());
app.use(express.json());

// Middleware untuk koneksi database di setiap request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Gunakan route yang sudah didefinisikan di controller
app.use('/api', apiRoutes);

// Default route untuk cek status
app.get('/api', (req, res) => {
  res.send('Bakul Tani API is running on Vercel!');
});

export default app;