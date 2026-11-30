import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType =
  | 'UPCOMING_INSTALLMENT'
  | 'DUE_TODAY'
  | 'OVERDUE'
  | 'LOAN_MATURITY'
  | 'PAYMENT_RECEIVED'
  | 'NEW_LOAN'
  | 'LOAN_COMPLETED'
  | 'SYSTEM';

export type NotificationSeverity = 'info' | 'warning' | 'alert' | 'success';

export interface INotification extends Document {
  title: string;
  message: string;
  type: NotificationType;
  severity: NotificationSeverity;
  link?: string;
  isRead: boolean;
  metadata?: any;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'UPCOMING_INSTALLMENT',
        'DUE_TODAY',
        'OVERDUE',
        'LOAN_MATURITY',
        'PAYMENT_RECEIVED',
        'NEW_LOAN',
        'LOAN_COMPLETED',
        'SYSTEM',
      ],
      default: 'SYSTEM',
      index: true,
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'alert', 'success'],
      default: 'info',
    },
    link: {
      type: String,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: false }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
