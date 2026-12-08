import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Skill title is required'],
      trim: true,
      maxlength: [80, 'Skill title cannot exceed 80 characters']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters']
    },
    description: {
      type: String,
      required: [true, 'Skill description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    icon: {
      type: String,
      default: 'Sparkles',
      trim: true
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true
    },
    proficiency: {
      type: Number,
      min: [1, 'Proficiency must be at least 1'],
      max: [100, 'Proficiency cannot exceed 100'],
      default: 90
    },
    highlights: {
      type: [String],
      default: []
    },
    order: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export const Skill = mongoose.model('Skill', skillSchema);
