import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { AuditLog } from '../models/AuditLog';

export const logAudit = (action: string, entityType: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const originalJson = res.json;
    res.json = function (body: any) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const entityId = body?.data?._id || body?.data?.id || req.params.id || '';
        AuditLog.create({
          action,
          entityType,
          entityId: String(entityId),
          userId: req.admin?._id ? String(req.admin._id) : undefined,
          userName: req.admin?.name || req.admin?.username || 'Admin',
          ipAddress: req.ip || req.socket.remoteAddress,
          details: {
            method: req.method,
            path: req.originalUrl,
            params: req.params,
            query: req.query,
          },
          timestamp: new Date(),
        }).catch((err) => console.error('[AuditLog Error]', err));
      }
      return originalJson.call(this, body);
    };
    next();
  };
};
