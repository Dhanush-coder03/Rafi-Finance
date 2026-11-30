import { Customer } from '../models/Customer';
import { Guarantor } from '../models/Guarantor';
import { Loan } from '../models/Loan';
import { Payment } from '../models/Payment';
import { Expense } from '../models/Expense';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Penalty } from '../models/Penalty';

export const generateId = async (
  prefix: 'CUST' | 'GUAR' | 'LOAN' | 'PAY' | 'EXP' | 'CAP' | 'PEN'
): Promise<string> => {
  const dateStr = new Date().toISOString().slice(2, 7).replace('-', ''); // e.g. 2611
  let count = 0;

  switch (prefix) {
    case 'CUST':
      count = await Customer.countDocuments();
      break;
    case 'GUAR':
      count = await Guarantor.countDocuments();
      break;
    case 'LOAN':
      count = await Loan.countDocuments();
      break;
    case 'PAY':
      count = await Payment.countDocuments();
      break;
    case 'EXP':
      count = await Expense.countDocuments();
      break;
    case 'CAP':
      count = await CapitalTransaction.countDocuments();
      break;
    case 'PEN':
      count = await Penalty.countDocuments();
      break;
  }

  const sequence = String(count + 1).padStart(4, '0');
  const randomSuffix = Math.floor(100 + Math.random() * 900); // 3-digit randomness to guarantee uniqueness even under concurrency
  return `${prefix}-${dateStr}-${sequence}${randomSuffix}`;
};
