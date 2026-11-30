import { InterestType, RepaymentFrequency } from '../models/Loan';
import { roundToTwo } from '../utils/currency';
import { addDays, addWeeks, addMonths } from '../utils/dateUtils';

export interface CalculatedInstallment {
  installmentNumber: number;
  dueDate: Date;
  principalDue: number;
  interestDue: number;
  totalDue: number;
  remainingPrincipal: number;
}

export interface LoanCalculationResult {
  principalAmount: number;
  totalInterest: number;
  totalRepayment: number;
  installmentAmount: number;
  totalInstallments: number;
  maturityDate: Date;
  schedule: CalculatedInstallment[];
}

export interface CalculateLoanInput {
  principalAmount: number;
  interestType: InterestType;
  interestRate: number; // Annual % (e.g. 12 for 12% per year)
  durationMonths: number;
  repaymentFrequency: RepaymentFrequency;
  firstDueDate: Date;
  roundToWholeRupee?: boolean;
}

export const calculateLoan = (input: CalculateLoanInput): LoanCalculationResult => {
  const {
    principalAmount,
    interestType,
    interestRate,
    durationMonths,
    repaymentFrequency,
    firstDueDate,
    roundToWholeRupee = false,
  } = input;

  const round = (val: number) => (roundToWholeRupee ? Math.round(val) : roundToTwo(val));

  // Determine total installments and interval
  let totalInstallments = 1;
  const getNextDueDate = (baseDate: Date, index: number): Date => {
    switch (repaymentFrequency) {
      case 'DAILY':
        return addDays(baseDate, index);
      case 'WEEKLY':
        return addWeeks(baseDate, index);
      case 'MONTHLY':
      case 'CUSTOM':
      default:
        return addMonths(baseDate, index);
    }
  };

  switch (repaymentFrequency) {
    case 'DAILY':
      totalInstallments = Math.max(1, durationMonths * 30);
      break;
    case 'WEEKLY':
      totalInstallments = Math.max(1, Math.round((durationMonths * 52) / 12));
      break;
    case 'MONTHLY':
    case 'CUSTOM':
    default:
      totalInstallments = Math.max(1, durationMonths);
      break;
  }

  let totalInterest = 0;
  let totalRepayment = 0;
  let installmentAmount = 0;
  const schedule: CalculatedInstallment[] = [];

  const durationYears = durationMonths / 12;

  if (interestType === 'SIMPLE') {
    // Interest = (Principal * Annual Interest Rate * Duration in Years) / 100
    totalInterest = round((principalAmount * interestRate * durationYears) / 100);
    totalRepayment = round(principalAmount + totalInterest);
    installmentAmount = round(totalRepayment / totalInstallments);

    const basePrincipalPerInstallment = round(principalAmount / totalInstallments);
    const baseInterestPerInstallment = round(totalInterest / totalInstallments);

    let runningPrincipal = principalAmount;

    for (let i = 1; i <= totalInstallments; i++) {
      const isLast = i === totalInstallments;
      const principalDue = isLast ? runningPrincipal : basePrincipalPerInstallment;
      const interestDue = isLast
        ? round(totalInterest - baseInterestPerInstallment * (totalInstallments - 1))
        : baseInterestPerInstallment;
      const totalDue = round(principalDue + interestDue);

      runningPrincipal = round(Math.max(0, runningPrincipal - principalDue));
      const dueDate = getNextDueDate(firstDueDate, i - 1);

      schedule.push({
        installmentNumber: i,
        dueDate,
        principalDue,
        interestDue,
        totalDue,
        remainingPrincipal: runningPrincipal,
      });
    }
  } else if (interestType === 'FLAT') {
    // Flat interest rate applied across the tenure
    totalInterest = round(principalAmount * (interestRate / 100) * durationYears);
    totalRepayment = round(principalAmount + totalInterest);
    installmentAmount = round(totalRepayment / totalInstallments);

    const basePrincipalPerInstallment = round(principalAmount / totalInstallments);
    const baseInterestPerInstallment = round(totalInterest / totalInstallments);

    let runningPrincipal = principalAmount;

    for (let i = 1; i <= totalInstallments; i++) {
      const isLast = i === totalInstallments;
      const principalDue = isLast ? runningPrincipal : basePrincipalPerInstallment;
      const interestDue = isLast
        ? round(totalInterest - baseInterestPerInstallment * (totalInstallments - 1))
        : baseInterestPerInstallment;
      const totalDue = round(principalDue + interestDue);

      runningPrincipal = round(Math.max(0, runningPrincipal - principalDue));
      const dueDate = getNextDueDate(firstDueDate, i - 1);

      schedule.push({
        installmentNumber: i,
        dueDate,
        principalDue,
        interestDue,
        totalDue,
        remainingPrincipal: runningPrincipal,
      });
    }
  } else if (interestType === 'REDUCING_BALANCE') {
    // Reducing balance / EMI amortization
    let periodsPerYear = 12;
    if (repaymentFrequency === 'DAILY') periodsPerYear = 360;
    else if (repaymentFrequency === 'WEEKLY') periodsPerYear = 52;
    else periodsPerYear = 12;

    const periodicRate = interestRate / 100 / periodsPerYear;
    let emi = 0;

    if (periodicRate === 0) {
      emi = principalAmount / totalInstallments;
    } else {
      const rateFactor = Math.pow(1 + periodicRate, totalInstallments);
      emi = (principalAmount * periodicRate * rateFactor) / (rateFactor - 1);
    }

    installmentAmount = round(emi);
    let runningPrincipal = principalAmount;
    let accumulatedInterest = 0;

    for (let i = 1; i <= totalInstallments; i++) {
      const interestDue = round(runningPrincipal * periodicRate);
      accumulatedInterest = round(accumulatedInterest + interestDue);

      const isLast = i === totalInstallments;
      const principalDue = isLast ? runningPrincipal : round(installmentAmount - interestDue);
      const totalDue = round(principalDue + interestDue);

      runningPrincipal = round(Math.max(0, runningPrincipal - principalDue));
      const dueDate = getNextDueDate(firstDueDate, i - 1);

      schedule.push({
        installmentNumber: i,
        dueDate,
        principalDue,
        interestDue,
        totalDue,
        remainingPrincipal: runningPrincipal,
      });
    }

    totalInterest = round(accumulatedInterest);
    totalRepayment = round(principalAmount + totalInterest);
  }

  const maturityDate = schedule.length > 0 ? schedule[schedule.length - 1].dueDate : firstDueDate;

  return {
    principalAmount,
    totalInterest,
    totalRepayment,
    installmentAmount,
    totalInstallments,
    maturityDate,
    schedule,
  };
};
