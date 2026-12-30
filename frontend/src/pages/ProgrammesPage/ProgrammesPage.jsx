import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { ROUTES } from '@/constants/routes';
import styles from './ProgrammesPage.module.css';

/* ─── Soft 3D-style illustrations ──────────────────────────────────────────────
   One consistent visual language across all four learning areas:
   soft lavender stage, rounded shapes, layered depth, purple/gold accents.
   Pure inline SVG — no stock photos, no external assets, no dependencies. */

function IllustrationStage({ children, label }) {
  return (
    <div className={styles.illustration} role="img" aria-label={label}>
      <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ppPurple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3C0B66" />
            <stop offset="100%" stopColor="#68409A" />
          </linearGradient>
          <linearGradient id="ppGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#F8C054" />
          </linearGradient>
          <linearGradient id="ppLav" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F6F1FB" />
          </linearGradient>
        </defs>
        {/* Soft rounded stage */}
        <rect x="10" y="14" width="180" height="112" rx="24" fill="url(#ppLav)" stroke="#E5E7EB" strokeWidth="2" />
        <ellipse cx="100" cy="118" rx="70" ry="8" fill="#3C0B66" opacity="0.08" />
        {children}
      </svg>
    </div>
  );
}

function LiteracyIllustration() {
  return (
    <IllustrationStage label="Open book with alphabet letters representing Literacy">
      {/* Open book */}
      <path d="M46 96 C60 86 82 86 96 94 L96 52 C82 44 60 44 46 54 Z" fill="url(#ppPurple)" />
      <path d="M104 96 C118 86 140 86 154 54 154 54 154 96 140 86 118 86 104 94 Z" fill="url(#ppPurple)" opacity="0.92" />
      <path d="M104 96 C118 86 140 86 154 54 154 54 154 96 140 86 118 86 104 94 Z" fill="url(#ppPurple)" />
      <path d="M100 95 C93 90 84 87 74 86 L74 48 C84 49 93 52 100 57 Z" fill="#FFFFFF" opacity="0.14" />
      <rect x="97" y="52" width="6" height="44" rx="3" fill="url(#ppGold)" />
      {/* Alphabet letters floating above the book */}
      <circle cx="62" cy="42" r="12" fill="url(#ppGold)" />
      <text x="62" y="47" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3C0B66" fontFamily="Nunito, Inter, sans-serif">Aa</text>
      <circle cx="92" cy="30" r="11" fill="url(#ppPurple)" />
      <text x="92" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Nunito, Inter, sans-serif">Bb</text>
      <circle cx="126" cy="40" r="12" fill="url(#ppGold)" />
      <text x="126" y="45" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3C0B66" fontFamily="Nunito, Inter, sans-serif">Cc</text>
      <circle cx="148" cy="60" r="9" fill="url(#ppPurple)" />
      <text x="148" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF" fontFamily="Nunito, Inter, sans-serif">D</text>
    </IllustrationStage>
  );
}

function MathematicsIllustration() {
  return (
    <IllustrationStage label="Numbers and mathematical symbols representing Mathematics">
      {/* Calculator body */}
      <rect x="58" y="44" width="84" height="62" rx="12" fill="url(#ppPurple)" />
      <rect x="66" y="52" width="68" height="18" rx="6" fill="#FFFFFF" opacity="0.92" />
      <text x="128" y="65" textAnchor="end" fontSize="11" fontWeight="700" fill="#3C0B66" fontFamily="Nunito, Inter, sans-serif">12+4</text>
      {/* Buttons */}
      <circle cx="76" cy="84" r="7" fill="url(#ppGold)" />
      <circle cx="100" cy="84" r="7" fill="url(#ppGold)" />
      <circle cx="124" cy="84" r="7" fill="url(#ppGold)" />
      <circle cx="76" cy="98" r="7" fill="#FFFFFF" opacity="0.85" />
      <circle cx="100" cy="98" r="7" fill="#FFFFFF" opacity="0.85" />
      <rect x="115" y="92" width="18" height="12" rx="6" fill="url(#ppGold)" />
      {/* Floating symbols */}
      <circle cx="44" cy="52" r="11" fill="url(#ppGold)" />
      <text x="44" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3C0B66" fontFamily="Nunito, Inter, sans-serif">+</text>
      <circle cx="160" cy="48" r="11" fill="url(#ppPurple)" />
      <text x="160" y="53" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily="Nunito, Inter, sans-serif">7</text>
      <circle cx="46" cy="34" r="8" fill="url(#ppPurple)" />
      <text x="46" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF" fontFamily="Nunito, Inter, sans-serif">=</text>
    </IllustrationStage>
  );
}

function ScienceIllustration() {
  return (
    <IllustrationStage label="Laboratory flask and microscope representing Science">
      {/* Microscope silhouette */}
      <rect x="126" y="78" width="10" height="26" rx="4" fill="url(#ppPurple)" transform="rotate(18 131 91)" />
      <rect x="118" y="102" width="30" height="8" rx="4" fill="url(#ppPurple)" />
      <circle cx="134" cy="72" r="9" fill="url(#ppGold)" />
      <rect x="128" y="60" width="10" height="16" rx="4" fill="url(#ppPurple)" />
      {/* Flask */}
      <path d="M74 46 L74 66 C74 70 60 84 60 94 C60 102 66 106 74 106 L94 106 C102 106 108 102 108 94 C108 84 94 70 94 66 L94 46 Z" fill="#FFFFFF" stroke="#3C0B66" strokeWidth="3" />
      <path d="M64 92 C70 96 98 96 104 92 C102 100 98 104 94 104 L74 104 C70 104 66 100 64 92 Z" fill="url(#ppPurple)" />
      <circle cx="82" cy="88" r="4" fill="url(#ppGold)" />
      <circle cx="92" cy="94" r="3" fill="url(#ppGold)" opacity="0.8" />
      <rect x="70" y="42" width="28" height="8" rx="4" fill="url(#ppGold)" />
      {/* Sparkles */}
      <circle cx="52" cy="52" r="5" fill="url(#ppGold)" />
      <circle cx="112" cy="40" r="6" fill="url(#ppPurple)" opacity="0.85" />
    </IllustrationStage>
  );
}

function CurriculumIllustration() {
  return (
    <IllustrationStage label="Stack of books with graduation cap representing Curriculum Support">
      {/* Book stack */}
      <rect x="56" y="92" width="88" height="14" rx="7" fill="url(#ppPurple)" />
      <rect x="64" y="76" width="72" height="14" rx="7" fill="url(#ppGold)" />
      <rect x="72" y="60" width="56" height="14" rx="7" fill="url(#ppPurple)" opacity="0.9" />
      {/* Graduation cap */}
      <path d="M100 30 L132 44 L100 58 L68 44 Z" fill="url(#ppPurple)" />
      <path d="M84 52 L84 66 C84 72 116 72 116 66 L116 52 L100 58 Z" fill="url(#ppGold)" />
      <rect x="128" y="42" width="4" height="18" rx="2" fill="url(#ppGold)" />
      <circle cx="130" cy="62" r="4" fill="url(#ppGold)" />
      {/* Checklist */}
      <rect x="138" y="82" width="34" height="26" rx="6" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
      <path d="M144 88 l3 3 5 -6" stroke="#3C0B66" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="145" y="97" width="20" height="3" rx="1.5" fill="#68409A" opacity="0.5" />
    </IllustrationStage>
  );
}

/**
 * ProgrammesPage — Bloom Buds Academy "Our Programmes" page.
 *
 * Content follows the official approved document exactly:
 *   - Literacy (description + six documented learning areas)
 *   - Mathematics (description only)
 *   - Science (description only)
 *   - Curriculum Support (description only)
 *
 * No topics, statistics or wording beyond the approved document appear here.
 * Renders inside MainLayout (existing Navbar/Footer/floating WhatsApp) and
 * uses the same subtle scroll-reveal animation as the rest of the site.
 */
function ProgrammesPage() {
  // Progressive section reveal on scroll (sections marked with data-reveal)
  useScrollReveal();

  useSEO({
    title:       'Our Programmes — Literacy, Maths, Science & Curriculum Support | Bloom Buds Academy',
    description: 'Explore Bloom Buds Academy\'s personalised online learning programmes: Literacy, Mathematics, Science and Curriculum Support for primary and secondary learners.',
    canonical:   `${BASE_URL}/programmes`,
    og: {
      title:       'Our Programmes — Bloom Buds Academy',
      description: 'Personalised online learning programmes in Literacy, Mathematics, Science and Curriculum Support for children of all levels.',
      url:         `${BASE_URL}/programmes`,
    },
  });

  const programmes = [
    {
      key: 'literacy',
      title: 'Literacy',
      illustration: <LiteracyIllustration />,
      description:
        'We help children build the essential skills they need to become confident readers, writers and communicators. Lessons are planned according to each learner\u2019s current level and may include:',
      areas: [
        'Phonics and letter-sound knowledge.',
        'Blending, segmenting and word reading.',
        'Reading fluency and comprehension.',
        'Vocabulary development and spelling.',
        'Grammar, sentence construction and punctuation.',
        'Creative writing and written expression.',
      ],
    },
    {
      key: 'mathematics',
      title: 'Mathematics',
      illustration: <MathematicsIllustration />,
      description:
        'Our Mathematics lessons help children develop number sense, strengthen their understanding of mathematical concepts and become more confident problem-solvers. Tutors use explanations, guided practice and age-appropriate activities to help learners understand concepts and apply their skills.',
    },
    {
      key: 'science',
      title: 'Science',
      illustration: <ScienceIllustration />,
      description:
        'We support children\u2019s understanding of scientific concepts through clear explanations, guided discussion and engaging learning activities. Lessons are adapted to the learner\u2019s grade level, curriculum and learning objectives.',
    },
    {
      key: 'curriculum-support',
      title: 'Curriculum Support',
      illustration: <CurriculumIllustration />,
      description:
        'We work with learners following different school curricula, including British and other international programmes. Support is planned with consideration for the learner\u2019s school topics, curriculum expectations and individual learning needs. Availability of specific curriculum support is confirmed during the enquiry process.',
    },
  ];

  return (
    <div className={styles.page}>
      {/* ─── Page header ─────────────────────────────────────────────────── */}
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <h1 className={styles.pageTitle}>Our Programmes</h1>
            <p className={styles.pageSubtitle}>
              Personalised learning support across key subject areas
            </p>
          </div>
        </div>
      </section>

      {/* ─── Programme cards ─────────────────────────────────────────────── */}
      <section className={styles.programmes} data-reveal>
        <div className="container">
          <div className={styles.grid}>
            {programmes.map((programme) => (
              <Card key={programme.key} shadow="lg" padding="lg" className={styles.programmeCard}>
                {programme.illustration}
                <h2 className={styles.cardTitle}>{programme.title}</h2>
                <p className={styles.cardDescription}>{programme.description}</p>
                {programme.areas && (
                  <ul className={styles.areasList}>
                    {programme.areas.map((area) => (
                      <li key={area} className={styles.areaItem}>
                        {area}
                      </li>
                    ))}
                  </ul>
                )}
                <div className={styles.enquiryAction}>
                  <Button
                    as={Link}
                    to={ROUTES.REGISTER}
                    size="md"
                    variant="secondary"
                    className={styles.enquiryButton}
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    Enquire About This Programme
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProgrammesPage;
