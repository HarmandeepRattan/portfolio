import mongoose from 'mongoose';

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function pickAllowedFields(source, allowedFields) {
  const result = {};
  for (const field of allowedFields) {
    if (source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

function assertValidObjectId(id, label) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} ID`, 400);
  }
}

/**
 * Creates standard CRUD handlers for a Mongoose model with field whitelisting.
 */
export function createCrudController(Model, { label, allowedFields, defaultSort = { order: 1, createdAt: -1 } }) {
  return {
    getAll: asyncHandler(async (req, res) => {
      const filter = {};
      if (req.query.category && req.query.category !== 'All') {
        filter.category = String(req.query.category);
      }
      if (req.query.featured === 'true') {
        filter.featured = true;
      }

      const items = await Model.find(filter).sort(defaultSort).lean();
      res.status(200).json({ success: true, count: items.length, data: items });
    }),

    getOne: asyncHandler(async (req, res) => {
      assertValidObjectId(req.params.id, label);
      const item = await Model.findById(req.params.id).lean();
      if (!item) {
        throw new AppError(`${label} not found`, 404);
      }
      res.status(200).json({ success: true, data: item });
    }),

    createOne: asyncHandler(async (req, res) => {
      const payload = pickAllowedFields(req.body, allowedFields);
      const created = await Model.create(payload);
      res.status(201).json({ success: true, data: created });
    }),

    updateOne: asyncHandler(async (req, res) => {
      assertValidObjectId(req.params.id, label);
      const payload = pickAllowedFields(req.body, allowedFields);
      const updated = await Model.findByIdAndUpdate(req.params.id, payload, {
        new: true,
        runValidators: true
      });
      if (!updated) {
        throw new AppError(`${label} not found`, 404);
      }
      res.status(200).json({ success: true, data: updated });
    }),

    deleteOne: asyncHandler(async (req, res) => {
      assertValidObjectId(req.params.id, label);
      const deleted = await Model.findByIdAndDelete(req.params.id);
      if (!deleted) {
        throw new AppError(`${label} not found`, 404);
      }
      res.status(200).json({ success: true, message: `${label} deleted`, data: { id: req.params.id } });
    })
  };
}
