import { Request, Response } from 'express';
import { z } from 'zod';
import { Customer } from '../models/Customer';
import { Loan } from '../models/Loan';
import { generateId } from '../utils/idGenerator';
import { maskAadhaar, maskPAN } from '../utils/currency';
import { AuthRequest } from '../middleware/authMiddleware';

const customerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  fatherOrHusbandName: z.string().optional(),
  dob: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other']).default('Male'),
  mobile: z.string().min(10, 'Valid 10-digit mobile number is required'),
  alternateMobile: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  district: z.string().optional(),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(4, 'Pincode is required'),
  occupation: z.string().optional(),
  monthlyIncome: z.number().optional().default(0),
  aadhaarNumber: z.string().optional(),
  panNumber: z.string().optional(),
  voterId: z.string().optional(),
  otherGovId: z.string().optional(),
});

export const createCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  const validatedData = customerSchema.parse(req.body);

  // Check if mobile already exists
  const existing = await Customer.findOne({ mobile: validatedData.mobile, isDeleted: false });
  if (existing) {
    res.status(409).json({
      success: false,
      message: 'A customer with this mobile number already exists',
    });
    return;
  }

  const customerId = await generateId('CUST');

  const customer = new Customer({
    ...validatedData,
    customerId,
    dob: validatedData.dob ? new Date(validatedData.dob) : undefined,
    monthlyIncome: Number(validatedData.monthlyIncome) || 0,
    documents: [],
  });

  await customer.save();

  res.status(201).json({
    success: true,
    message: 'Customer registered successfully',
    data: customer,
  });
};

export const getCustomers = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const search = (req.query.search as string || '').trim();
  const status = req.query.status as string;

  const query: any = { isDeleted: false };

  if (status && ['active', 'blocked', 'inactive'].includes(status)) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { customerId: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [customers, total] = await Promise.all([
    Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Customer.countDocuments(query),
  ]);

  // Mask sensitive ID numbers for safe display
  const maskedCustomers = customers.map((c) => ({
    ...c,
    aadhaarMasked: maskAadhaar(c.aadhaarNumber),
    panMasked: maskPAN(c.panNumber),
  }));

  res.json({
    success: true,
    data: maskedCustomers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getCustomerById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const customer = await Customer.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { customerId: id }],
    isDeleted: false,
  });

  if (!customer) {
    res.status(404).json({ success: false, message: 'Customer not found' });
    return;
  }

  // Get customer loan history
  const loans = await Loan.find({ customerId: customer._id, isDeleted: false })
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: {
      ...customer.toObject(),
      aadhaarMasked: maskAadhaar(customer.aadhaarNumber),
      panMasked: maskPAN(customer.panNumber),
      loans,
      totalLoans: loans.length,
      activeLoans: loans.filter((l) => ['ACTIVE', 'APPROVED', 'OVERDUE', 'PARTIALLY_PAID'].includes(l.status)).length,
    },
  });
};

export const updateCustomer = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const updateData = req.body;

  const customer = await Customer.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { customerId: id }],
    isDeleted: false,
  });

  if (!customer) {
    res.status(404).json({ success: false, message: 'Customer not found' });
    return;
  }

  // Check if mobile update conflicts
  if (updateData.mobile && updateData.mobile !== customer.mobile) {
    const mobileExists = await Customer.findOne({
      mobile: updateData.mobile,
      _id: { $ne: customer._id },
      isDeleted: false,
    });
    if (mobileExists) {
      res.status(409).json({ success: false, message: 'Mobile number already used by another customer' });
      return;
    }
  }

  Object.assign(customer, updateData);
  if (updateData.dob) {
    customer.dob = new Date(updateData.dob);
  }

  await customer.save();

  res.json({
    success: true,
    message: 'Customer updated successfully',
    data: customer,
  });
};

export const deleteCustomer = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const customer = await Customer.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { customerId: id }],
    isDeleted: false,
  });

  if (!customer) {
    res.status(404).json({ success: false, message: 'Customer not found' });
    return;
  }

  // Check for active loans before deletion
  const activeLoans = await Loan.countDocuments({
    customerId: customer._id,
    status: { $in: ['ACTIVE', 'APPROVED', 'OVERDUE', 'PARTIALLY_PAID'] },
    isDeleted: false,
  });

  if (activeLoans > 0) {
    res.status(400).json({
      success: false,
      message: `Cannot delete customer with ${activeLoans} active or pending loan(s).`,
    });
    return;
  }

  customer.isDeleted = true;
  await customer.save();

  res.json({
    success: true,
    message: 'Customer soft-deleted successfully',
  });
};

export const uploadCustomerDocument = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { docType } = req.body;

  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded' });
    return;
  }

  const customer = await Customer.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { customerId: id }],
    isDeleted: false,
  });

  if (!customer) {
    res.status(404).json({ success: false, message: 'Customer not found' });
    return;
  }

  const newDoc = {
    docType: docType || 'OTHER',
    fileUrl: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    uploadedAt: new Date(),
  };

  customer.documents.push(newDoc as any);
  await customer.save();

  res.json({
    success: true,
    message: 'Document uploaded successfully',
    data: newDoc,
  });
};
