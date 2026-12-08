import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { ADMIN_COOKIE_NAME } from '../middleware/auth.js';
import { asyncHandler } from '../controllers/crudFactory.js';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  };
}

export const loginAdmin = asyncHandler(async (req, res) => {
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Admin email/ID and password are required.'
    });
  }

  const admin = await Admin.findOne({
    $or: [{ email: identifier }, { adminId: identifier }]
  }).select('+passwordHash');

  if (!admin || admin.role !== 'admin') {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin credentials.'
    });
  }

  const passwordValid = await admin.verifyPassword(password);
  if (!passwordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin credentials.'
    });
  }

  const token = jwt.sign(
    { sub: String(admin._id), role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions());

  return res.status(200).json({
    success: true,
    admin: {
      id: admin._id,
      email: admin.email,
      adminId: admin.adminId,
      name: admin.name,
      role: admin.role
    }
  });
});

export const logoutAdmin = asyncHandler(async (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });
  return res.status(200).json({ success: true, message: 'Signed out cleanly.' });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      email: req.admin.email,
      adminId: req.admin.adminId,
      name: req.admin.name,
      role: req.admin.role
    }
  });
});
