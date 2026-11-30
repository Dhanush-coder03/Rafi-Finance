import { Request, Response } from 'express';
import { Notification } from '../models/Notification';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  const limit = parseInt(req.query.limit as string, 10) || 20;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find().sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ isRead: false }),
  ]);

  res.json({
    success: true,
    data: notifications,
    unreadCount,
  });
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  await Notification.findByIdAndUpdate(id, { isRead: true });

  res.json({
    success: true,
    message: 'Notification marked as read',
  });
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  await Notification.updateMany({ isRead: false }, { isRead: true });

  res.json({
    success: true,
    message: 'All notifications marked as read',
  });
};
