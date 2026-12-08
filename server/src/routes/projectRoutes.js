import { Router } from 'express';
import mongoose from 'mongoose';
import { Project } from '../models/Project.js';
import { createCrudController, asyncHandler } from '../controllers/crudFactory.js';
import { attachAdminIfPresent, requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Project, {
  label: 'Project',
  allowedFields: [
    'title',
    'category',
    'description',
    'imageUrl',
    'videoUrl',
    'galleryImages',
    'clientName',
    'year',
    'tools',
    'tags',
    'externalLink',
    'published',
    'featured',
    'order'
  ]
});

// Public visitors only receive published projects; verified admins with ?scope=admin see all.
router.get(
  '/',
  attachAdminIfPresent,
  asyncHandler(async (req, res) => {
    const filter = {};
    const isAdminScope = req.query.scope === 'admin' && req.admin?.role === 'admin';
    if (!isAdminScope) {
      filter.published = true;
    }
    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category);
    }
    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    const items = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    res.status(200).json({ success: true, count: items.length, data: items });
  })
);

router.post('/', requireAuth, requireAdmin, controller.createOne);

router.get(
  '/:id',
  attachAdminIfPresent,
  asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid Project ID' });
    }
    const project = await Project.findById(req.params.id).lean();
    if (!project || (!project.published && req.admin?.role !== 'admin')) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    return res.status(200).json({ success: true, data: project });
  })
);

router.put('/:id', requireAuth, requireAdmin, controller.updateOne);
router.delete('/:id', requireAuth, requireAdmin, controller.deleteOne);

router.patch(
  '/:id/publish',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid Project ID' });
    }
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    const nextState =
      typeof req.body?.published === 'boolean' ? req.body.published : !existing.published;
    existing.published = nextState;
    await existing.save();

    return res.status(200).json({ success: true, data: existing });
  })
);

export default router;
