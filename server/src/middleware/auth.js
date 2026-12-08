import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';

export const ADMIN_COOKIE_NAME = 'admin_token';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET must be configured in environment variables.');
  }
  return secret;
}

async function resolveAdminFromRequest(req) {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.sub || decoded.role !== 'admin') return null;

    const admin = await Admin.findById(decoded.sub).select('-passwordHash').lean();
    if (!admin || admin.role !== 'admin') return null;

    return admin;
  } catch {
    return null;
  }
}

export async function attachAdminIfPresent(req, _res, next) {
  try {
    req.admin = await resolveAdminFromRequest(req);
  } catch {
    req.admin = null;
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const admin = await resolveAdminFromRequest(req);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in as admin.'
      });
    }
    req.admin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Admin privileges are required.'
    });
  }
  return next();
}
