import { calculateLoan } from '../src/services/loanCalculator';

describe('Loan Calculator Financial Engine', () => {
  test('should accurately calculate simple interest as per spec formula: (P * R * T) / 100', () => {
    // Principal: 100000, 12% annual rate, 12 months (1 year)
    const result = calculateLoan({
      principalAmount: 100000,
      interestType: 'SIMPLE',
      interestRate: 12,
      durationMonths: 12,
      repaymentFrequency: 'MONTHLY',
      firstDueDate: new Date('2026-01-01'),
    });

    expect(result.principalAmount).toBe(100000);
    // Interest = (100000 * 12 * 1) / 100 = 12000
    expect(result.totalInterest).toBe(12000);
    expect(result.totalRepayment).toBe(112000);
    expect(result.totalInstallments).toBe(12);
    expect(result.schedule.length).toBe(12);

    const sumPrincipal = result.schedule.reduce((acc, cur) => acc + cur.principalDue, 0);
    expect(Math.round(sumPrincipal)).toBe(100000);
  });

  test('should accurately calculate flat interest rate', () => {
    // Principal: 50000, 10% annual rate, 6 months
    const result = calculateLoan({
      principalAmount: 50000,
      interestType: 'FLAT',
      interestRate: 10,
      durationMonths: 6,
      repaymentFrequency: 'MONTHLY',
      firstDueDate: new Date('2026-01-01'),
    });

    // 50000 * (10 / 100) * (6 / 12) = 2500
    expect(result.totalInterest).toBe(2500);
    expect(result.totalRepayment).toBe(52500);
    expect(result.totalInstallments).toBe(6);
  });

  test('should accurately amortize reducing balance EMI schedule', () => {
    const result = calculateLoan({
      principalAmount: 100000,
      interestType: 'REDUCING_BALANCE',
      interestRate: 12,
      durationMonths: 12,
      repaymentFrequency: 'MONTHLY',
      firstDueDate: new Date('2026-01-01'),
    });

    expect(result.totalInstallments).toBe(12);
    expect(result.installmentAmount).toBeGreaterThan(8000);
    expect(result.schedule[result.schedule.length - 1].remainingPrincipal).toBe(0);
  });
});
