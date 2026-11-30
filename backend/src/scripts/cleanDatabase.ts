import { connectDB, disconnectDB } from '../config/database';
import { Customer } from '../models/Customer';
import { Guarantor } from '../models/Guarantor';
import { Loan } from '../models/Loan';
import { Installment } from '../models/Installment';
import { Payment } from '../models/Payment';
import { CapitalTransaction } from '../models/CapitalTransaction';
import { Expense } from '../models/Expense';
import { Notification } from '../models/Notification';
import { Penalty } from '../models/Penalty';
import { Admin } from '../models/Admin';
import { env } from '../config/env';

const cleanData = async () => {
  try {
    await connectDB();
    console.log('[Clean] Purging all dummy and static demo records...');

    const resCust = await Customer.deleteMany({});
    const resGuar = await Guarantor.deleteMany({});
    const resLoan = await Loan.deleteMany({});
    const resInst = await Installment.deleteMany({});
    const resPay = await Payment.deleteMany({});
    const resCap = await CapitalTransaction.deleteMany({});
    const resExp = await Expense.deleteMany({});
    const resNotif = await Notification.deleteMany({});
    const resPen = await Penalty.deleteMany({});

    console.log(`[Clean] Deleted:
- Customers: ${resCust.deletedCount}
- Guarantors: ${resGuar.deletedCount}
- Loans: ${resLoan.deletedCount}
- Installments: ${resInst.deletedCount}
- Payments: ${resPay.deletedCount}
- Capital Records: ${resCap.deletedCount}
- Expenses: ${resExp.deletedCount}
- Notifications: ${resNotif.deletedCount}
- Penalties: ${resPen.deletedCount}`);

    // Verify Admin is present
    let admin = await Admin.findOne({ username: env.ADMIN_USERNAME });
    if (!admin) {
      console.log(`[Clean] Re-creating initial admin account (${env.ADMIN_USERNAME})...`);
      await Admin.create({
        username: env.ADMIN_USERNAME,
        password: env.ADMIN_PASSWORD,
        name: 'Rafi Finance Administrator',
        role: 'superadmin',
        email: 'admin@rafifinance.com',
        status: 'active',
      });
    }
    const adminCount = await Admin.countDocuments();
    console.log(`[Clean] Admin account active: ${adminCount} administrator account(s).`);

    await disconnectDB();
    console.log('[Clean] Database is now 100% clean and ready for real production usage! ✨');
    process.exit(0);
  } catch (err) {
    console.error('[Clean Error]', err);
    process.exit(1);
  }
};

cleanData();
