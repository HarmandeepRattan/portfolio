import { Router } from 'express';
import { getAboutProfile, updateAboutProfile } from '../controllers/aboutController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getAboutProfile);
router.put('/', requireAuth, requireAdmin, updateAboutProfile);

export default router;
