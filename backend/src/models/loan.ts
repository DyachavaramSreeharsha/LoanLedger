import { Schema, model, Document, Types } from 'mongoose';

export interface ScheduleEntryDoc {
  month: number;
  emiPaise: number;
  interestPaise: number;
  principalPaise: number;
  balancePaise: number;
  status: 'pending' | 'paid' | 'flagged';
  paidDate: Date | null;
  paidAmountPaise: number | null;
  mismatchNote: string | null;
}

export interface LoanDoc extends Document {
  _id: Types.ObjectId;
  principalPaise: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyIncomePaise: number;
  eligible: boolean;
  emiPaise: number;
  eligibilityThresholdPaise: number;
  rejectionReason: string | null;
  schedule: ScheduleEntryDoc[];
  createdAt: Date;
}

const scheduleEntrySchema = new Schema(
  {
    month: { type: Number, required: true },
    emiPaise: { type: Number, required: true },
    interestPaise: { type: Number, required: true },
    principalPaise: { type: Number, required: true },
    balancePaise: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'paid', 'flagged'], default: 'pending' },
    paidDate: { type: Date, default: null },
    paidAmountPaise: { type: Number, default: null },
    mismatchNote: { type: String, default: null },
  },
  { _id: false }
);

const loanSchema = new Schema(
  {
    principalPaise: { type: Number, required: true },
    annualRatePercent: { type: Number, required: true },
    tenureMonths: { type: Number, required: true },
    monthlyIncomePaise: { type: Number, required: true },
    eligible: { type: Boolean, required: true },
    emiPaise: { type: Number, required: true },
    eligibilityThresholdPaise: { type: Number, required: true },
    rejectionReason: { type: String, default: null },
    schedule: { type: [scheduleEntrySchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  }
);

export const Loan = model<LoanDoc>('Loan', loanSchema);