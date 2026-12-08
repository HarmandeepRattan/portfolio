import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { connectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { About } from '../models/About.js';
import { Skill } from '../models/Skill.js';
import { Service } from '../models/Service.js';
import { Project } from '../models/Project.js';

export const DEFAULT_ABOUT = {
  singletonKey: 'primary',
  name: 'Rakeshh',
  roleTagline: 'Video Editor · Tattoo Artist · Illustrator · Graphic & Thumbnail Designer',
  availabilityBadge: 'Video Editing, Tattoos & Creative Commissions',
  heroSummary:
    'Crafting rhythm-driven video edits, cinematic reels, custom tattoos, fine-art illustrations, minimalist brand identities, and high-CTR YouTube thumbnails.',
  helloHeading: "I'm Rakeshh — Video Editor, Tattoo Artist, Illustrator & Visual Designer.",
  bioPrimary:
    'My core craft is rhythm-driven video editing—shaping pacing, sound design, VFX transitions, and color grading for documentaries, studio reels, and high-retention creator films.',
  bioSecondary:
    'Alongside post-production, my tactile background on paper and skin bridges custom tattoo artistry, fine-art illustration, minimalist brand identities, high-CTR YouTube thumbnails, and digital growth campaigns.',
  heroImage: '/assets/hero-studio.jpg',
  profileImage: '/assets/avatar.png',
  studioLocation: 'Private Tattoo Studio · Worldwide Digital Commissions',
  studioEmail: 'hello@rakeshh.studio',
  instagramUrl: 'https://www.instagram.com/rtistt_25/',
  instagramHandle: '@rtistt_25',
  youtubeUrl: 'https://youtube.com',
  behanceUrl: 'https://behance.net',
  stats: [
    { target: 180, suffix: '+', label: 'Tattoos & Artworks' },
    { target: 320, suffix: '+', label: 'Thumbnails & Designs' },
    { target: 6, suffix: '', label: 'Creative Crafts' }
  ]
};

export const SEED_SKILLS = [
  {
    title: 'Video Editing',
    category: 'Primary Craft · Post-Production',
    description:
      'Rhythm-driven video editing, VFX motion transitions, color grading, and crisp sound design for YouTube documentaries, studio reels, and high-retention creator films.',
    icon: 'Film',
    imageUrl: '/assets/projects/video-editing.jpg',
    proficiency: 97,
    highlights: ['Pacing & Storytelling', 'Color Grading & VFX', 'Sound & Reels'],
    order: 1
  },
  {
    title: 'Tattoo Artist',
    category: 'Fine Line & Blackwork',
    description:
      'Bespoke custom tattoo compositions crafted from original hand-drawn concepts, balancing anatomical flow, crisp lineweight, and timeless blackwork shading.',
    icon: 'PenTool',
    imageUrl: '/assets/projects/tattoo-feather-floral.jpg',
    proficiency: 95,
    highlights: ['Custom Flash & Sleeves', 'Fine Line & Micro-Realism', 'Ornamental Blackwork'],
    order: 2
  },
  {
    title: 'Thumbnail Designer',
    category: 'High-CTR Creator Visuals',
    description:
      'Scroll-stopping YouTube thumbnails engineered around visual hierarchy, expressive lighting, and split-second clarity to lift click-through rates.',
    icon: 'Sparkles',
    imageUrl: '/assets/projects/thumbnail-design.jpg',
    proficiency: 94,
    highlights: ['CTR Psychology', 'Lighting & Compositing', 'A/B Variant Concepts'],
    order: 3
  },
  {
    title: 'Graphic Designer',
    category: 'Brand Identity & Print',
    description:
      'Cohesive brand identities, typography systems, posters, and packaging designed with modern restraint and unmistakable shelf presence.',
    icon: 'Layers',
    imageUrl: '/assets/projects/graphic-design.jpg',
    proficiency: 92,
    highlights: ['Logo & Visual Systems', 'Merch & Packaging', 'Poster & Editorial Layout'],
    order: 4
  },
  {
    title: 'Art & Illustration',
    category: 'Editorial & Concept Art',
    description:
      'Expressive ink, charcoal, and digital illustrations created for murals, apparel, album covers, and editorial storytelling with distinctive visual rhythm.',
    icon: 'Palette',
    imageUrl: '/assets/projects/mural-sunburst-botanical.jpg',
    proficiency: 91,
    highlights: ['Procreate & Ink Studies', 'Wall Murals & Botanical Art', 'Limited Print Editions'],
    order: 5
  },
  {
    title: 'Digital Marketing',
    category: 'Creative Growth Strategy',
    description:
      'Visual-first campaign strategy, audience positioning, and content funnels that turn creative assets into measurable reach and studio bookings.',
    icon: 'TrendingUp',
    imageUrl: '/assets/projects/digital-marketing.jpg',
    proficiency: 88,
    highlights: ['Creator Growth Funnels', 'Paid Social Creatives', 'Content Launch Strategy'],
    order: 6
  }
];

export const SEED_SERVICES = [
  {
    title: 'Editorial Video Editing',
    tagline: 'Crisp storytelling, VFX pacing, sound design, and cinema-grade color',
    description:
      'End-to-end post-production for YouTube essays, brand films, and vertical reels with custom motion graphics, VFX transitions, and tonal color grading.',
    deliverables: ['4K Master Export', 'Custom Motion & VFX Titles', 'Sound Design & Color Grade'],
    turnaround: '3–5 Days',
    featured: true,
    order: 1
  },
  {
    title: 'High-CTR YouTube Thumbnails',
    tagline: 'Thumbnails designed to win the click in under 0.3 seconds',
    description:
      'Custom photo manipulation, dramatic rim lighting, and bold focal storytelling tailored to your channel niche and audience curiosity gap.',
    deliverables: ['24–48h Express Delivery', '2 Distinct Concept Variations', 'Layered PSD Source Included'],
    turnaround: '24–48 Hours',
    featured: true,
    order: 2
  },
  {
    title: 'Custom Tattoo Design & Session',
    tagline: 'One-of-one skin art shaped around your story and anatomy',
    description:
      'Collaborative concept sketching, stencil refinement, and dedicated studio execution for fine-line, neo-traditional, or blackwork pieces.',
    deliverables: ['1-on-1 Concept Consultation', 'Custom Hand-Drawn Stencil', 'Aftercare Kit & Touch-Up'],
    turnaround: 'By Appointment',
    featured: true,
    order: 3
  },
  {
    title: 'Brand Identity & Graphic Design',
    tagline: 'Minimal, memorable visual systems built to outlast trends',
    description:
      'Complete identity suite including bespoke wordmarks, color architecture, typography guidelines, and launch collateral for independent studios.',
    deliverables: ['Primary & Secondary Marks', 'Brand Style Guide PDF', 'Social & Print Templates'],
    turnaround: '10–14 Days',
    featured: false,
    order: 4
  },
  {
    title: 'Bespoke Illustration & Artwork',
    tagline: 'Original hand-crafted illustrations and murals for brands and spaces',
    description:
      'Detailed monochrome ink, full-color digital artwork, or hand-painted murals delivered for creators, apparel, and collectors.',
    deliverables: ['2 Initial Sketch Directions', '300 DPI Print & Vector Files', 'Commercial Usage License'],
    turnaround: '5–7 Days',
    featured: false,
    order: 5
  },
  {
    title: 'Creative Digital Marketing',
    tagline: 'Visual campaigns engineered for engagement and conversion',
    description:
      'Ad creative suites, launch calendars, and social funnel optimization pairing sharp visual design with performance analytics.',
    deliverables: ['Campaign Creative Kit', 'Content Calendar & Hooks', 'Performance Audit Report'],
    turnaround: 'Monthly / Sprint',
    featured: false,
    order: 6
  }
];

export const SEED_PROJECTS = [
  {
    title: 'Dragon & Hannya Sleeve — Tattoo & VFX Reel',
    category: 'Video Editing',
    description:
      'Full studio session and VFX showcase edit for a custom Japanese dragon and Hannya mask upper-arm sleeve, combining stencil-to-skin storytelling with flame and glow motion transitions.',
    imageUrl: '/assets/hero-studio.jpg',
    videoUrl: '/assets/videos/dragon-hannya-reel.mp4',
    galleryImages: [],
    clientName: 'Rakeshh Inkz Studio',
    year: '2026',
    tools: ['Rotary Machine', 'Premiere Pro', 'After Effects', 'VFX Transitions'],
    tags: ['Tattoo Reel', 'Japanese Dragon', 'VFX Edit'],
    published: true,
    featured: true,
    order: 1
  },
  {
    title: 'Botanical Feather & Blossom Forearm Tattoo',
    category: 'Tattoo Art',
    description:
      'Custom forearm blackwork and deep sapphire-ink feather intertwined with shaded floral leaves, tailored to follow the natural contour of the wrist.',
    imageUrl: '/assets/projects/tattoo-feather-floral.jpg',
    videoUrl: '',
    galleryImages: [],
    clientName: 'Private Studio Client',
    year: '2026',
    tools: ['Rotary Machine', '3RL & 7RM Needles', 'Dynamic Ink', 'Procreate'],
    tags: ['Fine Line', 'Feather & Floral', 'Custom Shading'],
    published: true,
    featured: true,
    order: 2
  },
  {
    title: 'Script & Watercolor Heart Wrist Tattoo',
    category: 'Tattoo Art',
    description:
      'Delicate custom calligraphy script paired with a vibrant crimson heart accent, executed with crisp single-needle precision.',
    imageUrl: '/assets/projects/tattoo-script-heart.jpg',
    galleryImages: [],
    clientName: 'Private Studio Client',
    year: '2026',
    tools: ['Single Needle', 'Custom Stencil', 'Eternal Red Ink'],
    tags: ['Script Lettering', 'Minimalist', 'Color Accent'],
    published: true,
    featured: true,
    order: 2
  },
  {
    title: 'Blackwork Wing & Gurmukhi Script Tattoo',
    category: 'Tattoo Art',
    description:
      'Layered blackwork feather-wing piece combined with authentic Gurmukhi script lettering, balanced for anatomical flow and bold contrast.',
    imageUrl: '/assets/projects/tattoo-wing-gurmukhi.jpg',
    galleryImages: [],
    clientName: 'Private Studio Client',
    year: '2026',
    tools: ['Magnum Shader', 'Blackwork Ink', 'Procreate'],
    tags: ['Blackwork', 'Gurmukhi Script', 'Custom Shading'],
    published: true,
    featured: true,
    order: 3
  },
  {
    title: 'Sunburst & Botanical Brick Wall Mural',
    category: 'Art & Illustration',
    description:
      'Large-scale hand-painted interior brick wall mural combining bold golden sunburst rays with vibrant multi-colored botanical blossoms.',
    imageUrl: '/assets/projects/mural-sunburst-botanical.jpg',
    galleryImages: [],
    clientName: 'Studio Commission',
    year: '2026',
    tools: ['Acrylic Wall Paint', 'Brushwork', 'Chalk Grid'],
    tags: ['Wall Mural', 'Hand-Painted', 'Botanical Art'],
    published: true,
    featured: true,
    order: 4
  },
  {
    title: 'Expressive Character Color Mural Study',
    category: 'Art & Illustration',
    description:
      'Dynamic large-format acrylic wall painting featuring high-energy brushwork in cobalt blue, ochre gold, and vermilion.',
    imageUrl: '/assets/projects/mural-expressive-color.jpg',
    galleryImages: [],
    clientName: 'Custom Mural Commission',
    year: '2026',
    tools: ['Acrylic Paint', 'Flat & Round Brushes'],
    tags: ['Mural Painting', 'Acrylic', 'Color Study'],
    published: true,
    featured: true,
    order: 5
  },
  {
    title: 'Kala Botanicals — Brand & Packaging',
    category: 'Graphic Design',
    description:
      'Minimalist visual identity, embossed apothecary packaging, and custom serif wordmark for an artisanal incense house.',
    imageUrl: '/assets/projects/graphic-design.jpg',
    galleryImages: [],
    clientName: 'Kala Botanicals',
    year: '2026',
    tools: ['Adobe Illustrator', 'Photoshop', 'InDesign'],
    tags: ['Brand Identity', 'Packaging', 'Typography'],
    published: true,
    featured: true,
    order: 6
  },
  {
    title: 'Creator Documentary Thumbnail Pack',
    category: 'Thumbnail Design',
    description:
      'High-contrast storytelling thumbnails designed for a 400K+ tech and design channel, lifting average CTR from 4.8% to 9.6%.',
    imageUrl: '/assets/projects/thumbnail-design.jpg',
    galleryImages: [],
    clientName: 'FrameShift Media',
    year: '2026',
    tools: ['Adobe Photoshop', 'Camera Raw', 'Lightroom'],
    tags: ['YouTube CTR', 'Compositing', 'Color Contrast'],
    published: true,
    featured: true,
    order: 7
  },
  {
    title: 'Obsidian Craft — Studio Film Edit',
    category: 'Video Editing',
    description:
      'A 4-minute rhythm-driven brand documentary featuring analog foley design, crisp match-cuts, and warm film emulation.',
    imageUrl: '/assets/projects/video-editing.jpg',
    galleryImages: [],
    clientName: 'Obsidian Ink Studio',
    year: '2025',
    tools: ['Premiere Pro', 'DaVinci Resolve', 'After Effects'],
    tags: ['Color Grading', 'Sound Design', 'Storytelling'],
    published: true,
    featured: false,
    order: 8
  },
  {
    title: 'Northline Drop — Launch Campaign',
    category: 'Digital Marketing',
    description:
      'Multi-channel launch creative suite across Instagram, YouTube Shorts, and paid social that sold out a 500-piece apparel drop.',
    imageUrl: '/assets/projects/digital-marketing.jpg',
    galleryImages: [],
    clientName: 'Northline Goods',
    year: '2025',
    tools: ['Meta Ads Manager', 'Figma', 'Premiere Pro'],
    tags: ['Paid Creative', 'Launch Funnel', 'Social Strategy'],
    published: true,
    featured: false,
    order: 9
  }
];

export async function ensureInitialAdmin({ forceUpdate = false } = {}) {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminId = (process.env.ADMIN_ID || 'rakeshh-admin').trim().toLowerCase();
  const name = (process.env.ADMIN_NAME || 'Rakeshh').trim();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.warn('ADMIN_EMAIL or ADMIN_PASSWORD missing in env; skipping initial admin setup.');
    return;
  }

  const existing = await Admin.findOne({ $or: [{ email }, { adminId }] });
  if (existing && !forceUpdate) {
    return;
  }

  const passwordHash = await Admin.hashPassword(password);
  if (existing) {
    existing.email = email;
    existing.adminId = adminId;
    existing.name = name;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated initial admin account: ${email}`);
  } else {
    await Admin.create({ email, adminId, name, passwordHash, role: 'admin' });
    console.log(`Created initial admin account: ${email}`);
  }
}

export async function seedIfEmpty() {
  await ensureInitialAdmin({ forceUpdate: false });

  const [aboutCount, skillCount, serviceCount, projectCount] = await Promise.all([
    About.countDocuments(),
    Skill.countDocuments(),
    Service.countDocuments(),
    Project.countDocuments()
  ]);

  if (aboutCount === 0) {
    await About.create(DEFAULT_ABOUT);
    console.log('Seeded default about profile.');
  }
  if (skillCount === 0) {
    await Skill.insertMany(SEED_SKILLS);
    console.log('Seeded default creative skills.');
  }
  if (serviceCount === 0) {
    await Service.insertMany(SEED_SERVICES);
    console.log('Seeded default creative services.');
  }
  if (projectCount === 0) {
    await Project.insertMany(SEED_PROJECTS);
    console.log('Seeded default portfolio projects.');
  }
}

async function runSeedCli() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/creative_portfolio';
  await connectDB(mongoUri);
  await ensureInitialAdmin({ forceUpdate: true });
  await Promise.all([
    About.deleteMany({}),
    Skill.deleteMany({}),
    Service.deleteMany({}),
    Project.deleteMany({})
  ]);
  await About.create(DEFAULT_ABOUT);
  await Skill.insertMany(SEED_SKILLS);
  await Service.insertMany(SEED_SERVICES);
  await Project.insertMany(SEED_PROJECTS);
  console.log('Database freshly seeded with admin, about profile, skills, services, and projects.');
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runSeedCli().catch((err) => {
    console.error('Seeding error:', err);
    process.exit(1);
  });
}
