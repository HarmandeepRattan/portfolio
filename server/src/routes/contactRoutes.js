import { Router } from 'express';
import {
  createContactMessage,
  getContactMessages,
  updateContactStatus,
  deleteContactMessage
} from '../controllers/contactController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router
  .route('/')
  .get(requireAuth, requireAdmin, getContactMessages)
  .post(createContactMessage);

router
  .route('/:id')
  .put(requireAuth, requireAdmin, updateContactStatus)
  .delete(requireAuth, requireAdmin, deleteContactMessage);

export default router;
