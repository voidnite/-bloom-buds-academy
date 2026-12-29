/**
 * tutors.js — single source of truth for Bloom Buds Academy tutor profiles.
 *
 * Content is the client-supplied, approved copy — nothing invented.
 * Each entry carries:
 *   slug             — unique URL segment used by /tutors/:slug
 *   name             — full display name
 *   role             — 'Founder and Lead Tutor' or 'Tutor'
 *   specializations   — array of subject/phase specialisations
 *   bio              — approved biography paragraph
 *   image            — '/images/<file>' once the client supplies photographs;
 *                       '' (empty) renders the branded placeholder card.
 *
 * Photographs: none were present in frontend/public/images at build time —
 * only brand logo and hero assets exist. Per instruction, no stock or
 * AI-generated portraits are used; every tutor renders a branded
 * placeholder until real photographs are added and matched here.
 */

export const TUTORS = [
  {
    slug: 'ms-thonia',
    name: 'Ms Thonia',
    role: 'Founder and Lead Tutor',
    founder: true,
    specializations: [
      'English Language',
      'Literacy',
      'Reading',
      'Lower Primary Mathematics',
    ],
    bio: 'Founder and lead tutor, passionate about helping children become confident readers, clear communicators and independent learners. Focuses on English Language, phonics, reading and comprehension, alongside foundational Mathematics for lower primary pupils.',
    image: '/images/ms-thonia.jpeg',
  },
  {
    slug: 'mrs-elizabeth-adeoye',
    name: 'Mrs Elizabeth Adeoye',
    role: 'Tutor',
    founder: false,
    specializations: [
      'Mathematics',
      'English Language',
      'Science',
    ],
    bio: 'Dedicated and versatile educator who makes learning meaningful and enjoyable. Helps pupils build strong foundations in Mathematics, English and Science while growing confidence and problem-solving skills.',
    image: '/images/elizabeth-adeoye.jpeg',
  },
  {
    slug: 'ms-emilia-obot',
    name: 'Ms Emilia Obot',
    role: 'Tutor',
    founder: false,
    specializations: [
      'Early Years',
    ],
    bio: 'Nurturing Early Years educator who creates a warm, supportive and stimulating learning environment. Classes are fun and encouraging, giving young children room to explore, discover and build essential foundational skills.',
    image: '/images/emilia-obot.jpeg',
  },
  {
    slug: 'ms-unwanaobong-udofia',
    name: 'Ms Unwanaobong Udofia',
    role: 'Tutor',
    founder: false,
    specializations: [
      'Early Years',
      'Lower Primary',
    ],
    bio: 'Learner-focused educator supporting young children through their early academic journey. Helps build foundations in literacy, numeracy and essential learning skills.',
    image: '/images/unwanaobong-udofia.jpeg',
  },
  {
    slug: 'mrs-ogunremi',
    name: 'Mrs Ogunremi',
    role: 'Tutor',
    founder: false,
    specializations: [
      'Mathematics',
      'Science',
      'Reasoning',
      'Non-verbal Reasoning',
      '11 Plus',
    ],
    bio: 'Committed upper primary educator dedicated to academic excellence and helping pupils reach their full potential. Strengthens subject knowledge, builds examination skills and prepares learners confidently for assessments.',
    image: '/images/mrs-ogunremi.jpeg',
  },
  {
    slug: 'mrs-bassey',
    name: 'Mrs Bassey',
    role: 'Tutor',
    founder: false,
    specializations: [
      'Early Years',
      'Lower Primary',
    ],
    bio: 'Caring and enthusiastic educator who loves nurturing young minds and making learning enjoyable. Focuses on confidence, foundational literacy and numeracy, and independence.',
    image: '/images/mrs-bassey.jpeg',
  },
  {
    slug: 'mr-akinwale',
    name: 'Mr Akinwale',
    role: 'Tutor',
    founder: false,
    specializations: [
      'English',
      'Mathematics',
      'Science',
      'GCSE',
      'Exam Preparation',
    ],
    bio: 'Knowledgeable, results-focused educator helping learners excel in English, Mathematics and Science. Committed to subject mastery, critical thinking and exam confidence, particularly for upper school and GCSE students.',
    image: '/images/Mr%20Akinwale.jpeg',
  },
];

/** Look up one tutor by URL slug (case-insensitive). Returns undefined when absent. */
export function getTutorBySlug(slug) {
  const needle = String(slug || '').toLowerCase();
  return TUTORS.find((tutor) => tutor.slug === needle);
}

/** Initials used on the branded placeholder when no photograph is supplied. */
export function tutorInitials(name) {
  return String(name || '')
    .replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
