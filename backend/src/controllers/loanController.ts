import { Request, Response } from 'express';
import { Loan, ScheduleEntryDoc } from '../models/Loan';
import { generateSchedule, checkEligibility } from '../utils/loanMath';

const toPaise = (rupees: number) => Math.round(rupees * 100);
const toRupees = (paise: number) => Math.round(paise) / 100;

function getParam(param: string | string[]): string {
  return Array.isArray(param) ? param[0] : param;
}

function serializeLoan(loan: Loan) {
  return {
    id: loan.id,
    principal: toRupees(loan.principalPaise),
    annualRatePercent: loan.annualRatePercent,
    tenureMonths: loan.tenureMonths,
    monthlyIncome: toRupees(loan.monthlyIncomePaise),
    eligible: loan.eligible,
    emi: toRupees(loan.emiPaise),
    eligibilityThreshold: toRupees(loan.eligibilityThresholdPaise),
    rejectionReason: loan.rejectionReason,
    createdAt: loan.createdAt,
    schedule: loan.schedule.map((e: ScheduleEntryDoc) => ({
      month: e.month,
      emi: toRupees(e.emiPaise),
      interest: toRupees(e.interestPaise),
      principal: toRupees(e.principalPaise),
      balance: toRupees(e.balancePaise),
      status: e.status,
      paidDate: e.paidDate,
      paidAmount: e.paidAmountPaise != null ? toRupees(e.paidAmountPaise) : null,
      mismatchNote: e.mismatchNote,
    })),
  };
}

export async function createLoan(req: Request, res: Response) {
  try {
    const { principal, annualRatePercent, tenureMonths, monthlyIncome } = req.body;

    if (!principal || !tenureMonths || !monthlyIncome || annualRatePercent < 0) {
      return res.status(400).json({ error: 'Missing or invalid fields.' });
    }

    const elig = checkEligibility(principal, annualRatePercent, tenureMonths, monthlyIncome);

    let scheduleData: ScheduleEntryDoc[] = [];

    if (elig.eligible) {
      const schedule = generateSchedule(principal, annualRatePercent, tenureMonths);
      scheduleData = schedule.map((m) => ({
        month: m.month,
        emiPaise: toPaise(m.emi),
        interestPaise: toPaise(m.interest),
        principalPaise: toPaise(m.principal),
        balancePaise: toPaise(m.balance),
        status: 'pending' as const,
        paidDate: null,
        paidAmountPaise: null,
        mismatchNote: null,
      }));
    }

    const loan = await Loan.create({
      principalPaise: toPaise(principal),
      annualRatePercent,
      tenureMonths,
      monthlyIncomePaise: toPaise(monthlyIncome),
      eligible: elig.eligible,
      emiPaise: toPaise(elig.emi),
      eligibilityThresholdPaise: toPaise(elig.threshold),
      rejectionReason: elig.reason,
      schedule: scheduleData,
    });

    return res.status(elig.eligible ? 201 : 200).json(serializeLoan(loan));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create loan.' });
  }
}

export async function listLoans(req: Request, res: Response) {
  const loans = await Loan.findAll({ order: [['createdAt', 'DESC']] });
  return res.json(loans.map(serializeLoan));
}

export async function getLoan(req: Request, res: Response) {
  const id = parseInt(getParam(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid loan id.' });
  const loan = await Loan.findByPk(id);
  if (!loan) return res.status(404).json({ error: 'Loan not found.' });
  return res.json(serializeLoan(loan));
}

export async function getSchedule(req: Request, res: Response) {
  const id = parseInt(getParam(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid loan id.' });
  const loan = await Loan.findByPk(id);
  if (!loan) return res.status(404).json({ error: 'Loan not found.' });
  if (!loan.eligible) return res.status(400).json({ error: 'No schedule, application was rejected.' });
  return res.json(serializeLoan(loan).schedule);
}

export async function recordRepayment(req: Request, res: Response) {
  try {
    const { month, amount, paidDate } = req.body;
    if (!month || !amount) return res.status(400).json({ error: 'month and amount are required.' });

    const id = parseInt(getParam(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid loan id.' });

    const loan = await Loan.findByPk(id);
    if (!loan) return res.status(404).json({ error: 'Loan not found.' });
    if (!loan.eligible) return res.status(400).json({ error: 'No schedule on this loan.' });

    const schedule = [...loan.schedule];
    const entry = schedule.find((e: ScheduleEntryDoc) => e.month === month);
    if (!entry) return res.status(404).json({ error: `Month ${month} doesn't exist on this schedule.` });

    if (entry.status === 'paid') {
      return res.status(409).json({ error: `Month ${month} is already paid, can't record it again.` });
    }

    const amountPaise = toPaise(amount);
    const notes: string[] = [];

    const earlierUnpaid = schedule.filter((e: ScheduleEntryDoc) => e.month < month && e.status !== 'paid');
    if (earlierUnpaid.length > 0) {
      const earlierMonths = earlierUnpaid.map((e: ScheduleEntryDoc) => e.month).join(', ');
      notes.push(`Out of order: month(s) ${earlierMonths} still unpaid.`);
    }

    if (amountPaise !== entry.emiPaise) {
      const paidRs = toRupees(amountPaise);
      const scheduledRs = toRupees(entry.emiPaise);
      notes.push(`Amount mismatch: paid Rs.${paidRs}, scheduled EMI was Rs.${scheduledRs}. Flagged for review, rest of schedule unchanged.`);
    }

    entry.paidAmountPaise = amountPaise;
    entry.paidDate = paidDate ? new Date(paidDate).toISOString() : new Date().toISOString();
    entry.mismatchNote = notes.length > 0 ? notes.join(' ') : null;
    entry.status = notes.length > 0 ? 'flagged' : 'paid';

    loan.set('schedule', schedule);
    loan.changed('schedule', true);
    await loan.save();

    return res.json({
      message: entry.status === 'paid' ? 'Repayment recorded.' : 'Recorded but flagged for review.',
      entry: {
        month: entry.month,
        status: entry.status,
        paidAmount: toRupees(entry.paidAmountPaise!),
        scheduledEmi: toRupees(entry.emiPaise),
        mismatchNote: entry.mismatchNote,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to record repayment.' });
  }
}

export async function getSummary(req: Request, res: Response) {
  const id = parseInt(getParam(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid loan id.' });

  const loan = await Loan.findByPk(id);
  if (!loan) return res.status(404).json({ error: 'Loan not found.' });
  if (!loan.eligible) return res.status(400).json({ error: 'No schedule on this loan.' });

  let totalPaidPaise = 0;
  let monthsPaid = 0;
  let monthsFlagged = 0;
  let totalScheduledPaise = 0;

  for (const entry of loan.schedule) {
    totalScheduledPaise += entry.emiPaise;
    if (entry.status === 'paid') {
      totalPaidPaise += entry.paidAmountPaise || 0;
      monthsPaid++;
    } else if (entry.status === 'flagged') {
      totalPaidPaise += entry.paidAmountPaise || 0;
      monthsFlagged++;
    }
  }

  const totalMonths = loan.schedule.length;

  return res.json({
    totalScheduled: toRupees(totalScheduledPaise),
    totalPaid: toRupees(totalPaidPaise),
    totalRemaining: toRupees(Math.max(totalScheduledPaise - totalPaidPaise, 0)),
    totalMonths,
    monthsPaid,
    monthsFlagged,
    monthsRemaining: totalMonths - monthsPaid - monthsFlagged,
    isFullyClosed: monthsPaid === totalMonths,
  });
}