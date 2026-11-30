import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomerDocument {
  docType: 'AADHAAR_FRONT' | 'AADHAAR_BACK' | 'PAN_CARD' | 'VOTER_ID' | 'CUSTOMER_PHOTO' | 'ADDRESS_PROOF' | 'OTHER';
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: Date;
}

export interface ICustomer extends Document {
  customerId: string;
  fullName: string;
  fatherOrHusbandName?: string;
  dob?: Date;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  alternateMobile?: string;
  email?: string;
  address: string;
  city: string;
  district?: string;
  state: string;
  pincode: string;
  occupation?: string;
  monthlyIncome?: number;
  aadhaarNumber?: string;
  panNumber?: string;
  voterId?: string;
  otherGovId?: string;
  documents: ICustomerDocument[];
  status: 'active' | 'blocked' | 'inactive';
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    customerId: {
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
    fatherOrHusbandName: {
      type: String,
      trim: true,
    },
    dob: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male',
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
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    occupation: {
      type: String,
      trim: true,
    },
    monthlyIncome: {
      type: Number,
      default: 0,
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
    voterId: {
      type: String,
      trim: true,
      uppercase: true,
    },
    otherGovId: {
      type: String,
      trim: true,
    },
    documents: [
      {
        docType: {
          type: String,
          enum: ['AADHAAR_FRONT', 'AADHAAR_BACK', 'PAN_CARD', 'VOTER_ID', 'CUSTOMER_PHOTO', 'ADDRESS_PROOF', 'OTHER'],
          required: true,
        },
        fileUrl: { type: String, required: true },
        fileName: { type: String, required: true },
        mimeType: { type: String, required: true },
        fileSize: { type: Number, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'blocked', 'inactive'],
      default: 'active',
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

CustomerSchema.index({ fullName: 'text', customerId: 'text', mobile: 'text' });

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
