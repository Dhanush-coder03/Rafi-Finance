import mongoose, { Document, Schema } from 'mongoose';

export type ExpenseCategory =
  | 'OFFICE_RENT'
  | 'EMPLOYEE_SALARY'
  | 'TRANSPORT'
  | 'ELECTRICITY'
  | 'MAINTENANCE'
  | 'OTHER_EXPENSES';

export interface IExpense extends Document {
  expenseId: string;
  category: ExpenseCategory;
  date: Date;
  amount: number;
  paymentMethod: 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'OTHER';
  description: string;
  supportingDocument?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    expenseId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        'OFFICE_RENT',
        'EMPLOYEE_SALARY',
        'TRANSPORT',
        'ELECTRICITY',
        'MAINTENANCE',
        'OTHER_EXPENSES',
      ],
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'],
      default: 'CASH',
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    supportingDocument: {
      type: String,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

ExpenseSchema.index({ date: -1 });

export const Expense = mongoose.model<IExpense>('Expense', ExpenseSchema);
