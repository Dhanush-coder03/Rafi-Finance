import mongoose, { Document, Schema } from 'mongoose';

export type CapitalTransactionType =
  | 'INITIAL_CAPITAL'
  | 'ADDITIONAL_CAPITAL'
  | 'CAPITAL_WITHDRAWAL'
  | 'LOAN_DISBURSEMENT'
  | 'LOAN_COLLECTION'
  | 'BUSINESS_EXPENSE'
  | 'OTHER_INCOME';

export interface ICapitalTransaction extends Document {
  transactionId: string;
  type: CapitalTransactionType;
  amount: number;
  date: Date;
  source: string;
  referenceId?: string;
  paymentMethod: 'CASH' | 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'OTHER';
  description: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CapitalTransactionSchema = new Schema<ICapitalTransaction>(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'INITIAL_CAPITAL',
        'ADDITIONAL_CAPITAL',
        'CAPITAL_WITHDRAWAL',
        'LOAN_DISBURSEMENT',
        'LOAN_COLLECTION',
        'BUSINESS_EXPENSE',
        'OTHER_INCOME',
      ],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
      default: 'Business Capital',
    },
    referenceId: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'BANK_TRANSFER', 'UPI', 'CHEQUE', 'OTHER'],
      default: 'CASH',
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

CapitalTransactionSchema.index({ date: -1, type: 1 });

export const CapitalTransaction = mongoose.model<ICapitalTransaction>(
  'CapitalTransaction',
  CapitalTransactionSchema
);
