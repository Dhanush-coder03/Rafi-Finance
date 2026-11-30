import mongoose, { Document, Schema } from 'mongoose';

export type PenaltyType = 'FIXED' | 'PER_DAY' | 'PERCENTAGE';
export type PenaltyStatus = 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'WAIVED';

export interface IPenalty extends Document {
  penaltyId: string;
  loanId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  installmentNumber: number;
  dueDate: Date;
  actualPaymentDate?: Date;
  daysLate: number;
  penaltyType: PenaltyType;
  penaltyRate: number;
  penaltyAmount: number;
  penaltyPaid: number;
  penaltyWaived: number;
  waiverReason?: string;
  waivedBy?: string;
  status: PenaltyStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PenaltySchema = new Schema<IPenalty>(
  {
    penaltyId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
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
    },
    actualPaymentDate: {
      type: Date,
    },
    daysLate: {
      type: Number,
      required: true,
      default: 0,
    },
    penaltyType: {
      type: String,
      enum: ['FIXED', 'PER_DAY', 'PERCENTAGE'],
      default: 'PER_DAY',
    },
    penaltyRate: {
      type: Number,
      default: 50, // e.g. Rs 50/day or 2%
    },
    penaltyAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    penaltyPaid: {
      type: Number,
      default: 0,
    },
    penaltyWaived: {
      type: Number,
      default: 0,
    },
    waiverReason: {
      type: String,
      trim: true,
    },
    waivedBy: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'WAIVED'],
      default: 'PENDING',
      index: true,
    },
  },
  { timestamps: true }
);

PenaltySchema.index({ loanId: 1, installmentNumber: 1 });

export const Penalty = mongoose.model<IPenalty>('Penalty', PenaltySchema);
