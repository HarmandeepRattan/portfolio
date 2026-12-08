import { About } from '../models/About.js';
import { asyncHandler } from './crudFactory.js';

const ABOUT_ALLOWED_FIELDS = [
  'name',
  'roleTagline',
  'availabilityBadge',
  'heroSummary',
  'helloHeading',
  'bioPrimary',
  'bioSecondary',
  'heroImage',
  'profileImage',
  'studioLocation',
  'studioEmail',
  'instagramUrl',
  'instagramHandle',
  'youtubeUrl',
  'behanceUrl',
  'stats'
];

export const getAboutProfile = asyncHandler(async (_req, res) => {
  const about = await About.findOne({ singletonKey: 'primary' }).lean();
  res.status(200).json({ success: true, data: about });
});

export const updateAboutProfile = asyncHandler(async (req, res) => {
  const payload = {};
  for (const field of ABOUT_ALLOWED_FIELDS) {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  }

  const updated = await About.findOneAndUpdate(
    { singletonKey: 'primary' },
    { $set: payload, $setOnInsert: { singletonKey: 'primary' } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({ success: true, data: updated });
});
