import { calculateEMI, generateSchedule, checkEligibility } from '../utils/loanMath';

function check(label: string, condition: boolean) {
  console.log(condition ? `PASS: ${label}` : `FAIL: ${label}`);
}

const emi = calculateEMI(500000, 10, 24);
console.log('EMI:', emi);
check('EMI in expected range 22900-23200', emi >= 22900 && emi <= 23200);

const schedule = generateSchedule(500000, 10, 24);
check('schedule has 24 months', schedule.length === 24);
check('final balance is exactly zero', schedule[23].balance === 0);

const totalPrincipal = schedule.reduce((sum, m) => sum + m.principal, 0);
check('principal portions add up to original loan amount', Math.abs(totalPrincipal - 500000) < 1);

const rejected = checkEligibility(500000, 10, 24, 40000);
check('40k income gets rejected', rejected.eligible === false);

const accepted = checkEligibility(500000, 10, 24, 60000);
check('60k income gets accepted', accepted.eligible === true);

const zeroRateEmi = calculateEMI(120000, 0, 12);
check('0% interest gives clean division', zeroRateEmi === 10000);