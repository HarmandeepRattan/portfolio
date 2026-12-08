import { Router } from 'express';
import { Service } from '../models/Service.js';
import { createCrudController } from '../controllers/crudFactory.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Service, {
  label: 'Service',
  allowedFields: [
    'title',
    'tagline',
    'description',
    'deliverables',
    'turnaround',
    'featured',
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
