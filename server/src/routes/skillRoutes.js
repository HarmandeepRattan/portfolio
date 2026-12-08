import { Router } from 'express';
import { Skill } from '../models/Skill.js';
import { createCrudController } from '../controllers/crudFactory.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Skill, {
  label: 'Skill',
  allowedFields: [
    'title',
    'category',
    'description',
    'icon',
    'imageUrl',
    'proficiency',
    'highlights',
    'order'
  ]
});

router
  .route('/')
  .get(controller.getAll)
  .post(requireAuth, requireAdmin, controller.createOne);

router
  .route('/:id')
  .get(controller.getOne)
  .put(requireAuth, requireAdmin, controller.updateOne)
  .delete(requireAuth, requireAdmin, controller.deleteOne);

export default router;
