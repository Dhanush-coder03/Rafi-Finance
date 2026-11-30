import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Admin } from '../models/Admin';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/authMiddleware';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = loginSchema.parse(req.body);

  const admin = await Admin.findOne({ username: username.toLowerCase().trim() });
  if (!admin) {
    res.status(401).json({
      success: false,
      message: 'Invalid username or password',
    });
    return;
  }

  if (admin.status !== 'active') {
    res.status(403).json({
      success: false,
      message: 'Account is deactivated. Please contact the administrator.',
    });
    return;
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    res.status(401).json({
      success: false,
      message: 'Invalid username or password',
    });
    return;
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = jwt.sign(
    { id: admin._id, username: admin.username, role: admin.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as any }
  );

  res.json({
    success: true,
    message: 'Authentication successful',
    token,
    admin: {
      id: admin._id,
      username: admin.username,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLogin: admin.lastLogin,
    },
  });
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.admin) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      username: req.admin.username,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLogin: req.admin.lastLogin,
    },
  });
};

export const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.admin) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

  const admin = await Admin.findById(req.admin._id);
  if (!admin) {
    res.status(404).json({ success: false, message: 'Admin not found' });
    return;
  }

  const isMatch = await admin.comparePassword(currentPassword);
  if (!isMatch) {
    res.status(400).json({ success: false, message: 'Incorrect current password' });
    return;
  }

  admin.password = newPassword;
  await admin.save();

  res.json({
    success: true,
    message: 'Password changed successfully',
  });
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};
