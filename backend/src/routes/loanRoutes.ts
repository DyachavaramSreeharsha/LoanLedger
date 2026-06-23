import { Router } from 'express';
import {
  createLoan,
  listLoans,
  getLoan,
  getSchedule,
  recordRepayment,
  getSummary,
} from '../controllers/loanController';

const router = Router();

router.post('/loans', createLoan);
router.get('/loans', listLoans);
router.get('/loans/:id', getLoan);
router.get('/loans/:id/schedule', getSchedule);
router.get('/loans/:id/summary', getSummary);
router.post('/loans/:id/repayments', recordRepayment);

export default router;