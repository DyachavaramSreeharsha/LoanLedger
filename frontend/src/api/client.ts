import axios from 'axios';

// android emulator can't reach "localhost" the normal way, needs 10.0.2.2 instead
// physical phone needs your computer's actual LAN IP, same wifi as the phone
const BASE_URL = 'http://10.0.2.2:4000/api';

const client = axios.create({ baseURL: BASE_URL, timeout: 10000 });

export interface ScheduleEntry {
  month: number;
  emi: number;
  interest: number;
  principal: number;
  balance: number;
  status: 'pending' | 'paid' | 'flagged';
  paidDate: string | null;
  paidAmount: number | null;
  mismatchNote: string | null;
}

export interface Loan {
  id: string;
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyIncome: number;
  eligible: boolean;
  emi: number;
  eligibilityThreshold: number;
  rejectionReason: string | null;
  createdAt: string;
  schedule: ScheduleEntry[];
}

export interface Summary {
  totalScheduled: number;
  totalPaid: number;
  totalRemaining: number;
  totalMonths: number;
  monthsPaid: number;
  monthsFlagged: number;
  monthsRemaining: number;
  isFullyClosed: boolean;
}

export interface CreateLoanPayload {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyIncome: number;
}

export async function createLoan(payload: CreateLoanPayload): Promise<Loan> {
  const res = await client.post('/loans', payload);
  return res.data;
}

export async function listLoans(): Promise<Loan[]> {
  const res = await client.get('/loans');
  return res.data;
}

export async function getLoan(id: string): Promise<Loan> {
  const res = await client.get(`/loans/${id}`);
  return res.data;
}

export async function getSummary(id: string): Promise<Summary> {
  const res = await client.get(`/loans/${id}/summary`);
  return res.data;
}

export async function recordRepayment(id: string, month: number, amount: number) {
  const res = await client.post(`/loans/${id}/repayments`, { month, amount });
  return res.data;
}

export function extractErrorMessage(err: any): string {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.message === 'Network Error') return 'Could not reach the backend - check the server is running.';
  return err.message || 'Something went wrong.';
}