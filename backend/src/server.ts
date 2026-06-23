import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize from './db';
import loanRoutes from './routes/loanRoutes';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', loanRoutes);

app.get('/api/health', (req: Request, res: Response) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;

sequelize
  .authenticate()
  .then(() => {
    console.log('connected to mysql');
    // sync creates the loans table if it doesn't exist yet
    return sequelize.sync();
  })
  .then(() => {
    app.listen(PORT, () => console.log(`server running on port ${PORT}`));
  })
  .catch((err: Error) => {
    console.error('mysql connection failed:', err.message);
    process.exit(1);
  });