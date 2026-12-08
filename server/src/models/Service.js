import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: [100, 'Service title cannot exceed 100 characters']
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [140, 'Tagline cannot exceed 140 characters'],
      default: ''
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters']
    },
    deliverables: {
      type: [String],
      default: []
    },
    turnaround: {
      type: String,
      trim: true,
      default: '3–7 Days'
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

export const Service = mongoose.model('Service', serviceSchema);
