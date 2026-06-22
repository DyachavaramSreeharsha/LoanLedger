import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import loanRoutes from './routes/loanRoutes';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', loanRoutes);

app.get('/api/health', (req: Request, res: Response) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/loanledger';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('connected to mongodb');
    app.listen(PORT, () => console.log(`server running on port ${PORT}`));
  })
  .catch((err: Error) => {
    console.error('mongodb connection failed:', err.message);
    process.exit(1);
  });