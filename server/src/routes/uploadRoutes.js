import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  imageUploadMiddleware,
  videoUploadMiddleware,
  saveValidatedImage,
  saveValidatedVideo
} from '../middleware/upload.js';
import { asyncHandler } from '../controllers/crudFactory.js';

const router = Router();

router.post(
  '/single',
  requireAuth,
  requireAdmin,
  imageUploadMiddleware.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    const url = await saveValidatedImage(req.file);
    return res.status(201).json({ success: true, url });
  })
);

router.post(
  '/multiple',
  requireAuth,
  requireAdmin,
  imageUploadMiddleware.array('images', 8),
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files provided.' });
    }
    const urls = await Promise.all(req.files.map((file) => saveValidatedImage(file)));
    return res.status(201).json({ success: true, urls });
  })
);

router.post(
  '/video',
  requireAuth,
  requireAdmin,
  videoUploadMiddleware.single('video'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video file provided.' });
    }
    const url = await saveValidatedVideo(req.file);
    return res.status(201).json({ success: true, url });
  })
);

export default router;
