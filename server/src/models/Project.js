import mongoose from 'mongoose';

export const PROJECT_CATEGORIES = [
  'Tattoo Art',
  'Art & Illustration',
  'Graphic Design',
  'Thumbnail Design',
  'Video Editing',
  'Digital Marketing'
];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Project title cannot exceed 120 characters']
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      enum: {
        values: PROJECT_CATEGORIES,
        message: 'Category must be one of the supported creative disciplines'
      }
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    imageUrl: {
      type: String,
      required: [true, 'Project thumbnail image is required'],
      trim: true
    },
    videoUrl: {
      type: String,
      trim: true,
      default: ''
    },
    galleryImages: {
      type: [String],
      default: []
    },
    clientName: {
      type: String,
      trim: true,
      default: 'Personal Studio'
    },
    year: {
      type: String,
      trim: true,
      default: () => String(new Date().getFullYear())
    },
    tools: {
      type: [String],
      default: []
    },
    tags: {
      type: [String],
      default: []
    },
    externalLink: {
      type: String,
      trim: true,
      default: ''
    },
    published: {
      type: Boolean,
      default: true
    },
    featured: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
