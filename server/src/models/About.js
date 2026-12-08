import mongoose from 'mongoose';

const statSchema = new mongoose.Schema(
  {
    target: { type: Number, required: true, min: 0 },
    suffix: { type: String, trim: true, default: '' },
    label: { type: String, required: true, trim: true, maxlength: 60 }
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80
    },
    roleTagline: {
      type: String,
      required: [true, 'Role tagline is required'],
      trim: true,
      maxlength: 160
    },
    availabilityBadge: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Available for Tattoos & Creative Commissions'
    },
    heroSummary: {
      type: String,
      required: [true, 'Hero summary is required'],
      trim: true,
      maxlength: 400
    },
    helloHeading: {
      type: String,
      required: [true, 'About heading is required'],
      trim: true,
      maxlength: 200
    },
    bioPrimary: {
      type: String,
      required: [true, 'Primary bio is required'],
      trim: true,
      maxlength: 1000
    },
    bioSecondary: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    heroImage: {
      type: String,
      trim: true,
      default: '/assets/hero-studio.jpg'
    },
    profileImage: {
      type: String,
      trim: true,
      default: '/assets/avatar.png'
    },
    studioLocation: {
      type: String,
      trim: true,
      default: 'Private Tattoo Studio · Worldwide Digital Commissions'
    },
    studioEmail: {
      type: String,
      trim: true,
      default: 'hello@rakeshh.studio'
    },
    instagramUrl: {
      type: String,
      trim: true,
      default: 'https://www.instagram.com/rtistt_25/'
    },
    instagramHandle: {
      type: String,
      trim: true,
      default: '@rtistt_25'
    },
    youtubeUrl: {
      type: String,
      trim: true,
      default: 'https://youtube.com'
    },
    behanceUrl: {
      type: String,
      trim: true,
      default: 'https://behance.net'
    },
    stats: {
      type: [statSchema],
      default: []
    }
  },
  { timestamps: true }
);

export const About = mongoose.model('About', aboutSchema);
