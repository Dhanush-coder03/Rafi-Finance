import mongoose, { Document, Schema } from 'mongoose';

export interface IGuarantorDocument {
  docType: 'PHOTOGRAPH' | 'AADHAAR' | 'PAN_CARD' | 'ADDRESS_PROOF' | 'OTHER';
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: Date;
}

export interface IGuarantor extends Document {
  guarantorId: string;
  fullName: string;
  relationship: string;
  mobile: string;
  alternateMobile?: string;
  address: string;
  occupation?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  photograph?: string;
  documents: IGuarantorDocument[];
  remarks?: string;
  supportedLoans: mongoose.Types.ObjectId[];
  customerId?: mongoose.Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GuarantorSchema = new Schema<IGuarantor>(
  {
    guarantorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    relationship: {
      type: String,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    alternateMobile: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    occupation: {
      type: String,
      trim: true,
    },
    aadhaarNumber: {
      type: String,
      trim: true,
    },
    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    photograph: {
      type: String,
    },
    documents: [
      {
        docType: {
          type: String,
          enum: ['PHOTOGRAPH', 'AADHAAR', 'PAN_CARD', 'ADDRESS_PROOF', 'OTHER'],
          required: true,
        },
        fileUrl: { type: String, required: true },
        fileName: { type: String, required: true },
        mimeType: { type: String, required: true },
        fileSize: { type: Number, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    remarks: {
      type: String,
      trim: true,
    },
    supportedLoans: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Loan',
      },
    ],
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

GuarantorSchema.index({ fullName: 'text', guarantorId: 'text', mobile: 'text' });

export const Guarantor = mongoose.model<IGuarantor>('Guarantor', GuarantorSchema);
