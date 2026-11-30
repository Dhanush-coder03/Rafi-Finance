import { Request, Response } from 'express';
import { z } from 'zod';
import { Guarantor } from '../models/Guarantor';
import { Loan } from '../models/Loan';
import { generateId } from '../utils/idGenerator';
import { maskAadhaar, maskPAN } from '../utils/currency';

const guarantorSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  mobile: z.string().min(10, 'Valid 10-digit mobile number is required'),
  alternateMobile: z.string().optional(),
  address: z.string().min(5, 'Address is required'),
  occupation: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  panNumber: z.string().optional(),
  remarks: z.string().optional(),
  customerId: z.string().optional(),
});

export const createGuarantor = async (req: Request, res: Response): Promise<void> => {
  const validated = guarantorSchema.parse(req.body);
  const guarantorId = await generateId('GUAR');

  const guarantor = new Guarantor({
    ...validated,
    guarantorId,
    documents: [],
    supportedLoans: [],
  });

  await guarantor.save();

  res.status(201).json({
    success: true,
    message: 'Guarantor created successfully',
    data: guarantor,
  });
};

export const getGuarantors = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const search = (req.query.search as string || '').trim();

  const query: any = { isDeleted: false };
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { guarantorId: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [guarantors, total] = await Promise.all([
    Guarantor.find(query)
      .populate('supportedLoans', 'loanId principalAmount status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Guarantor.countDocuments(query),
  ]);

  const masked = guarantors.map((g) => ({
    ...g,
    aadhaarMasked: maskAadhaar(g.aadhaarNumber),
    panMasked: maskPAN(g.panNumber),
  }));

  res.json({
    success: true,
    data: masked,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getGuarantorById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const guarantor = await Guarantor.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { guarantorId: id }],
    isDeleted: false,
  }).populate({
    path: 'supportedLoans',
    select: 'loanId customerName principalAmount status totalRepayment outstandingTotal firstDueDate maturityDate',
  });

  if (!guarantor) {
    res.status(404).json({ success: false, message: 'Guarantor not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      ...guarantor.toObject(),
      aadhaarMasked: maskAadhaar(guarantor.aadhaarNumber),
      panMasked: maskPAN(guarantor.panNumber),
    },
  });
};

export const updateGuarantor = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const updateData = req.body;

  const guarantor = await Guarantor.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { guarantorId: id }],
    isDeleted: false,
  });

  if (!guarantor) {
    res.status(404).json({ success: false, message: 'Guarantor not found' });
    return;
  }

  Object.assign(guarantor, updateData);
  await guarantor.save();

  res.json({
    success: true,
    message: 'Guarantor updated successfully',
    data: guarantor,
  });
};

export const uploadGuarantorDocument = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { docType } = req.body;

  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded' });
    return;
  }

  const guarantor = await Guarantor.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { guarantorId: id }],
    isDeleted: false,
  });

  if (!guarantor) {
    res.status(404).json({ success: false, message: 'Guarantor not found' });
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

  guarantor.documents.push(newDoc as any);
  await guarantor.save();

  res.json({
    success: true,
    message: 'Document uploaded successfully',
    data: newDoc,
  });
};

export const deleteGuarantor = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const guarantor = await Guarantor.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { guarantorId: id }],
  });

  if (!guarantor) {
    res.status(404).json({ success: false, message: 'Guarantor not found' });
    return;
  }

  const linkedLoans = await Loan.countDocuments({
    guarantors: guarantor._id,
    status: { $in: ['ACTIVE', 'APPROVED', 'OVERDUE'] },
  });

  if (linkedLoans > 0) {
    res.status(400).json({
      success: false,
      message: `Cannot delete guarantor. They are currently guaranteeing ${linkedLoans} active loan(s).`,
    });
    return;
  }

  await Guarantor.findByIdAndDelete(guarantor._id);
  res.json({ success: true, message: 'Guarantor deleted successfully' });
};
