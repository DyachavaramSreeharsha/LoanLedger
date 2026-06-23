import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';

export interface ScheduleEntryDoc {
  month: number;
  emiPaise: number;
  interestPaise: number;
  principalPaise: number;
  balancePaise: number;
  status: 'pending' | 'paid' | 'flagged';
  paidDate: string | null;
  paidAmountPaise: number | null;
  mismatchNote: string | null;
}

interface LoanAttributes {
  id?: number;
  principalPaise: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyIncomePaise: number;
  eligible: boolean;
  emiPaise: number;
  eligibilityThresholdPaise: number;
  rejectionReason: string | null;
  schedule: ScheduleEntryDoc[];
  createdAt?: Date;
}

export class Loan extends Model<LoanAttributes, LoanAttributes> {
  declare id: number;
  declare principalPaise: number;
  declare annualRatePercent: number;
  declare tenureMonths: number;
  declare monthlyIncomePaise: number;
  declare eligible: boolean;
  declare emiPaise: number;
  declare eligibilityThresholdPaise: number;
  declare rejectionReason: string | null;
  declare schedule: ScheduleEntryDoc[];
  declare createdAt: Date;
}

Loan.init(
  {
    principalPaise: DataTypes.INTEGER,
    annualRatePercent: DataTypes.FLOAT,
    tenureMonths: DataTypes.INTEGER,
    monthlyIncomePaise: DataTypes.INTEGER,
    eligible: DataTypes.BOOLEAN,
    emiPaise: DataTypes.INTEGER,
    eligibilityThresholdPaise: DataTypes.INTEGER,
    rejectionReason: DataTypes.TEXT,
    schedule: DataTypes.JSON,
  },
  {
    sequelize,
    tableName: 'loans',
    timestamps: true,
    updatedAt: false,
  }
);