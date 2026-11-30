import mongoose, { Document, Schema } from 'mongoose';

export type InstallmentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE';

export interface IInstallment extends Document {
  loanId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  installmentNumber: number;
  dueDate: Date;
  principalDue: number;
  interestDue: number;
  totalDue: number;
  principalPaid: number;
  interestPaid: number;
  penaltyDue: number;
  penaltyPaid: number;
  status: InstallmentStatus;
  paidAt?: Date;
  daysOverdue: number;
  createdAt: Date;
  updatedAt: Date;
}

const InstallmentSchema = new Schema<IInstallment>(
  {
    loanId: {
      type: Schema.Types.ObjectId,
      ref: 'Loan',
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    installmentNumber: {
      type: Number,
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
      index: true,
    },
    principalDue: {
      type: Number,
      required: true,
      min: 0,
    },
    interestDue: {
      type: Number,
      required: true,
      min: 0,
    },
    totalDue: {
      type: Number,
      required: true,
      min: 0,
    },
    principalPaid: {
      type: Number,
      default: 0,
    },
    interestPaid: {
      type: Number,
      default: 0,
    },
    penaltyDue: {
      type: Number,
      default: 0,
    },
    penaltyPaid: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'],
      default: 'UNPAID',
      index: true,
    },
    paidAt: {
      type: Date,
    },
    daysOverdue: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

InstallmentSchema.index({ loanId: 1, installmentNumber: 1 }, { unique: true });
InstallmentSchema.index({ dueDate: 1, status: 1 });

export const Installment = mongoose.model<IInstallment>('Installment', InstallmentSchema);
