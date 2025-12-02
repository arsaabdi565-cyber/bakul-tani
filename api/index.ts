import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import connectDB from '../lib/mongodb';
import apiRoutes from '../backend/controllers';

const app = express();

// Konfigurasi CORS agar bisa diakses dari frontend
// Casting 'as any' diperlukan jika @types/cors tidak sinkron dengan versi express di environment Vercel
app.use(cors() as unknown as express.RequestHandler);
app.use(express.json());

// Middleware untuk koneksi database di setiap request
app.use(async (req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error);
    // Explicit casting untuk menghindari error 'Property status does not exist' pada tipe Response strict
    (res as any).status(500).json({ error: 'Database connection failed' });
  }
});

// Gunakan route yang sudah didefinisikan di controller
app.use('/api', apiRoutes);

// Default route untuk cek status
app.get('/api', (req: Request, res: Response) => {
  (res as any).send('Bakul Tani API is running on Vercel (TypeScript)!');
});

export default app;
