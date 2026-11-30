import mongoose, { Document, Schema } from 'mongoose';

export type PaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'OTHER';

export interface IPayment extends Document {
  paymentId: string;
  loanId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  paymentDate: Date;
  amountReceived: number;
  principalComponent: number;
  interestComponent: number;
  penaltyComponent: number;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  collectedBy: string;
  remarks?: string;
  isReversed: boolean;
  reversalReason?: string;
  reversedAt?: Date;
  reversedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    paymentId: {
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
    paymentDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    amountReceived: {
      type: Number,
      required: true,
      min: 1,
    },
    principalComponent: {
      type: Number,
      required: true,
      default: 0,
    },
    interestComponent: {
      type: Number,
      required: true,
      default: 0,
    },
    penaltyComponent: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'],
      default: 'CASH',
    },
    transactionReference: {
      type: String,
      trim: true,
    },
    collectedBy: {
      type: String,
      required: true,
      default: 'Admin',
    },
    remarks: {
      type: String,
      trim: true,
    },
    isReversed: {
      type: Boolean,
      default: false,
      index: true,
    },
    reversalReason: {
      type: String,
      trim: true,
    },
    reversedAt: {
      type: Date,
    },
    reversedBy: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

PaymentSchema.index({ paymentDate: -1 });

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
