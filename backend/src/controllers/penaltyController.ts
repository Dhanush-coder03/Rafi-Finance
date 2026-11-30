import { Request, Response } from 'express';
import { z } from 'zod';
import { Penalty } from '../models/Penalty';
import { Installment } from '../models/Installment';
import { Loan } from '../models/Loan';
import { generateId } from '../utils/idGenerator';
import { roundToTwo } from '../utils/currency';
import { getDaysDiff } from '../utils/dateUtils';
import { AuthRequest } from '../middleware/authMiddleware';

const waiverSchema = z.object({
  waiverAmount: z.number().min(1, 'Waiver amount must be at least ₹1'),
  reason: z.string().min(5, 'Mandatory reason of at least 5 characters is required'),
});

const scanOverdueSchema = z.object({
  penaltyType: z.enum(['FIXED', 'PER_DAY', 'PERCENTAGE']).default('PER_DAY'),
  penaltyRate: z.number().default(50), // ₹50/day or 2% or ₹200 fixed
  graceDays: z.number().default(3),
});

export const getPenalties = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const status = req.query.status as string;
  const loanId = req.query.loanId as string;

  const query: any = {};
  if (status && status !== 'ALL') {
    query.status = status;
  }
  if (loanId) {
    const loan = await Loan.findOne({
      $or: [{ _id: loanId.match(/^[0-9a-fA-F]{24}$/) ? loanId : null }, { loanId }],
    });
    if (loan) query.loanId = loan._id;
  }

  const skip = (page - 1) * limit;
  const [penalties, total] = await Promise.all([
    Penalty.find(query)
      .populate('loanId', 'loanId customerName principalAmount status')
      .populate('customerId', 'customerId fullName mobile')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Penalty.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: penalties,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getPenaltySummary = async (req: Request, res: Response): Promise<void> => {
  const now = new Date();

  // Find overdue installments
  const overdueInstallments = await Installment.find({
    dueDate: { $lt: now },
    status: { $in: ['UNPAID', 'PARTIALLY_PAID', 'OVERDUE'] },
  }).lean();

  const totalOverdueAmount = overdueInstallments.reduce((sum, inst) => {
    const unpaid = inst.totalDue - (inst.principalPaid + inst.interestPaid);
    return sum + Math.max(0, unpaid);
  }, 0);

  const uniqueOverdueCustomers = new Set(
    overdueInstallments.map((inst) => String(inst.customerId))
  ).size;

  // Aggregate penalties
  const penaltyStats = await Penalty.aggregate([
    {
      $group: {
        _id: null,
        totalGenerated: { $sum: '$penaltyAmount' },
        totalCollected: { $sum: '$penaltyPaid' },
        totalWaived: { $sum: '$penaltyWaived' },
      },
    },
  ]);

  const stats = penaltyStats[0] || { totalGenerated: 0, totalCollected: 0, totalWaived: 0 };
  const pendingPenalty = Math.max(0, stats.totalGenerated - (stats.totalCollected + stats.totalWaived));

  res.json({
    success: true,
    data: {
      totalOverdueAmount: roundToTwo(totalOverdueAmount),
      totalPenaltyGenerated: roundToTwo(stats.totalGenerated),
      totalPenaltyCollected: roundToTwo(stats.totalCollected),
      totalPenaltyWaived: roundToTwo(stats.totalWaived),
      pendingPenalty: roundToTwo(pendingPenalty),
      numberOfOverdueCustomers: uniqueOverdueCustomers,
      numberOfOverdueInstallments: overdueInstallments.length,
    },
  });
};

export const scanAndGeneratePenalties = async (req: AuthRequest, res: Response): Promise<void> => {
  const { penaltyType, penaltyRate, graceDays } = scanOverdueSchema.parse(req.body);
  const now = new Date();

  // Find all active loans
  const activeLoans = await Loan.find({
    status: { $in: ['ACTIVE', 'PARTIALLY_PAID', 'OVERDUE'] },
    isDeleted: false,
  });

  const activeLoanIds = activeLoans.map((l) => l._id);

  // Find installments that are overdue past graceDays
  const overdueInstallments = await Installment.find({
    loanId: { $in: activeLoanIds },
    dueDate: { $lt: now },
    status: { $in: ['UNPAID', 'PARTIALLY_PAID', 'OVERDUE'] },
  });

  let generatedCount = 0;
  let updatedCount = 0;

  for (const inst of overdueInstallments) {
    const daysLate = Math.max(0, getDaysDiff(inst.dueDate, now));
    if (daysLate <= graceDays) continue;

    // Mark installment overdue
    if (inst.status !== 'OVERDUE') {
      inst.status = 'OVERDUE';
    }
    inst.daysOverdue = daysLate;
    await inst.save();

    // Calculate penalty amount
    let calculatedPenalty = 0;
    if (penaltyType === 'FIXED') {
      calculatedPenalty = penaltyRate;
    } else if (penaltyType === 'PER_DAY') {
      calculatedPenalty = (daysLate - graceDays) * penaltyRate;
    } else if (penaltyType === 'PERCENTAGE') {
      const remainingDue = inst.totalDue - (inst.principalPaid + inst.interestPaid);
      calculatedPenalty = (remainingDue * penaltyRate) / 100;
    }

    calculatedPenalty = roundToTwo(calculatedPenalty);

    // Check if penalty record already exists for this loan & installment
    const existingPenalty = await Penalty.findOne({
      loanId: inst.loanId,
      installmentNumber: inst.installmentNumber,
    });

    if (existingPenalty) {
      if (existingPenalty.status === 'PENDING' || existingPenalty.status === 'PARTIALLY_PAID') {
        const diff = calculatedPenalty - existingPenalty.penaltyAmount;
        if (diff > 0) {
          existingPenalty.penaltyAmount = calculatedPenalty;
          existingPenalty.daysLate = daysLate;
          await existingPenalty.save();

          // Update loan outstanding penalty
          await Loan.findByIdAndUpdate(inst.loanId, {
            $inc: { outstandingPenalty: diff, outstandingTotal: diff },
            $set: { status: 'OVERDUE' },
          });
          updatedCount++;
        }
      }
    } else {
      const penaltyId = await generateId('PEN');
      await Penalty.create({
        penaltyId,
        loanId: inst.loanId,
        customerId: inst.customerId,
        installmentNumber: inst.installmentNumber,
        dueDate: inst.dueDate,
        daysLate,
        penaltyType,
        penaltyRate,
        penaltyAmount: calculatedPenalty,
        penaltyPaid: 0,
        penaltyWaived: 0,
        status: 'PENDING',
      });

      // Update loan outstanding penalty
      await Loan.findByIdAndUpdate(inst.loanId, {
        $inc: { outstandingPenalty: calculatedPenalty, outstandingTotal: calculatedPenalty },
        $set: { status: 'OVERDUE' },
      });

      // Update installment penalty due
      inst.penaltyDue = calculatedPenalty;
      await inst.save();

      generatedCount++;
    }
  }

  res.json({
    success: true,
    message: `Scan complete: ${generatedCount} penalties created, ${updatedCount} updated`,
    data: {
      generatedCount,
      updatedCount,
      totalScanned: overdueInstallments.length,
    },
  });
};

export const waivePenalty = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { waiverAmount, reason } = waiverSchema.parse(req.body);

  const penalty = await Penalty.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { penaltyId: id }],
  });

  if (!penalty) {
    res.status(404).json({ success: false, message: 'Penalty record not found' });
    return;
  }

  const pending = Math.max(0, penalty.penaltyAmount - penalty.penaltyPaid - penalty.penaltyWaived);
  if (waiverAmount > pending) {
    res.status(400).json({
      success: false,
      message: `Waiver amount ₹${waiverAmount} exceeds pending penalty of ₹${pending}`,
    });
    return;
  }

  penalty.penaltyWaived = roundToTwo(penalty.penaltyWaived + waiverAmount);
  penalty.waiverReason = reason;
  penalty.waivedBy = req.admin?.name || req.admin?.username || 'Admin';

  if (penalty.penaltyPaid + penalty.penaltyWaived >= penalty.penaltyAmount) {
    penalty.status = 'WAIVED';
  }
  await penalty.save();

  // Deduct from loan outstanding penalty
  const loan = await Loan.findById(penalty.loanId);
  if (loan) {
    loan.outstandingPenalty = roundToTwo(Math.max(0, loan.outstandingPenalty - waiverAmount));
    loan.outstandingTotal = roundToTwo(
      loan.outstandingPrincipal + loan.outstandingInterest + loan.outstandingPenalty
    );
    await loan.save();
  }

  res.json({
    success: true,
    message: `Waived ₹${waiverAmount.toLocaleString()} penalty successfully`,
    data: penalty,
  });
};
