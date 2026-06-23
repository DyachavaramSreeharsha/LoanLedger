export interface ScheduleEntry {
  month: number;
  emi: number;
  interest: number;
  principal: number;
  balance: number;
}

export interface EligibilityResult {
  eligible: boolean;
  emi: number;
  threshold: number;
  reason: string | null;
}

const toPaise = (rupees: number) => Math.round(rupees * 100);
const toRupees = (paise: number) => Math.round(paise) / 100;

export function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
  const r = annualRate / 12 / 100;

  if (r === 0) {
    return Math.round(principal / tenureMonths);
  }

  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (principal * r * factor) / (factor - 1);
  return Math.round(emi);
}

export function generateSchedule(principal: number, annualRate: number, tenureMonths: number): ScheduleEntry[] {
  const emi = calculateEMI(principal, annualRate, tenureMonths);
  const emiPaise = toPaise(emi);
  const r = annualRate / 12 / 100;

  let balancePaise = toPaise(principal);
  const schedule: ScheduleEntry[] = [];

  for (let month = 1; month <= tenureMonths; month++) {
    const interestPaise = Math.round(balancePaise * r);
    const isLastMonth = month === tenureMonths;

    let paymentPaise: number;
    let principalPaise: number;

    if (isLastMonth) {
      principalPaise = balancePaise;
      paymentPaise = balancePaise + interestPaise;
    } else {
      paymentPaise = emiPaise;
      principalPaise = paymentPaise - interestPaise;
    }

    balancePaise -= principalPaise;
    if (balancePaise < 0) balancePaise = 0;

    schedule.push({
      month,
      emi: toRupees(paymentPaise),
      interest: toRupees(interestPaise),
      principal: toRupees(principalPaise),
      balance: toRupees(balancePaise),
    });
  }

  return schedule;
}

export function checkEligibility(
  principal: number,
  annualRate: number,
  tenureMonths: number,
  monthlyIncome: number
): EligibilityResult {
  const emi = calculateEMI(principal, annualRate, tenureMonths);
  const threshold = monthlyIncome * 0.5; // treating income as gross/as-stated, not specified otherwise

  if (emi > threshold) {
    return {
      eligible: false,
      emi,
      threshold,
      reason: `EMI of Rs.${emi.toLocaleString('en-IN')} exceeds 50% of monthly income (Rs.${threshold.toLocaleString('en-IN')}).`,
    };
  }

  return { eligible: true, emi, threshold, reason: null };
}