import mongoose, { Document, Schema } from 'mongoose';

export type InterestType = 'FLAT' | 'REDUCING_BALANCE' | 'SIMPLE';
export type RepaymentFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
export type LoanStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'ACTIVE'
  | 'OVERDUE'
  | 'PARTIALLY_PAID'
  | 'COMPLETED'
  | 'DEFAULTED'
  | 'CANCELLED';

export interface ILoan extends Document {
  loanId: string;
  customerId: mongoose.Types.ObjectId;
  customerName: string;
  customerMobile: string;
  guarantorIds: mongoose.Types.ObjectId[];
  issueDate: Date;
  principalAmount: number;
  interestType: InterestType;
  interestRate: number; // Annual %
  interestCalculationFrequency: 'Daily' | 'Weekly' | 'Monthly' | 'Annual';
  durationMonths: number;
  repaymentFrequency: RepaymentFrequency;
  firstDueDate: Date;
  maturityDate: Date;
  purpose?: string;
  notes?: string;

  // Financial calculations
  totalInterest: number;
  totalRepayment: number;
  installmentAmount: number;
  totalInstallments: number;

  // Real-time tracking
  totalPrincipalPaid: number;
  totalInterestPaid: number;
  totalPenaltyPaid: number;
  outstandingPrincipal: number;
  outstandingInterest: number;
  outstandingPenalty: number;
  outstandingTotal: number;

  status: LoanStatus;
  approvedBy?: mongoose.Types.ObjectId;
  disbursedAt?: Date;
  disbursementMethod?: 'CASH' | 'BANK_TRANSFER' | 'UPI';
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LoanSchema = new Schema<ILoan>(
  {
    loanId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerMobile: {
      type: String,
      required: true,
      trim: true,
    },
    guarantorIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Guarantor',
      },
    ],
    issueDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    principalAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    interestType: {
      type: String,
      enum: ['FLAT', 'REDUCING_BALANCE', 'SIMPLE'],
      required: true,
    },
    interestRate: {
      type: Number,
      required: true,
      min: 0,
    },
    interestCalculationFrequency: {
      type: String,
      enum: ['Daily', 'Weekly', 'Monthly', 'Annual'],
      default: 'Annual',
    },
    durationMonths: {
      type: Number,
      required: true,
      min: 1,
    },
    repaymentFrequency: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'],
      default: 'MONTHLY',
    },
    firstDueDate: {
      type: Date,
      required: true,
    },
    maturityDate: {
      type: Date,
      required: true,
    },
    purpose: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },

    // Calculated amounts (paise-accurate integers or 2-decimal floats)
    totalInterest: {
      type: Number,
      required: true,
      default: 0,
    },
    totalRepayment: {
      type: Number,
      required: true,
      default: 0,
    },
    installmentAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    totalInstallments: {
      type: Number,
      required: true,
      default: 1,
    },

    // Tracking
    totalPrincipalPaid: {
      type: Number,
      default: 0,
    },
    totalInterestPaid: {
      type: Number,
      default: 0,
    },
    totalPenaltyPaid: {
      type: Number,
      default: 0,
    },
    outstandingPrincipal: {
      type: Number,
      required: true,
      default: 0,
    },
    outstandingInterest: {
      type: Number,
      required: true,
      default: 0,
    },
    outstandingPenalty: {
      type: Number,
      default: 0,
    },
    outstandingTotal: {
      type: Number,
      required: true,
      default: 0,
    },

    status: {
      type: String,
      enum: [
        'PENDING_APPROVAL',
        'APPROVED',
        'ACTIVE',
        'OVERDUE',
        'PARTIALLY_PAID',
        'COMPLETED',
        'DEFAULTED',
        'CANCELLED',
      ],
      default: 'PENDING_APPROVAL',
      index: true,
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },
    disbursedAt: {
      type: Date,
    },
    disbursementMethod: {
      type: String,
      enum: ['CASH', 'BANK_TRANSFER', 'UPI'],
      default: 'CASH',
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

LoanSchema.index({ customerId: 1, status: 1 });
LoanSchema.index({ issueDate: -1 });

export const Loan = mongoose.model<ILoan>('Loan', LoanSchema);
