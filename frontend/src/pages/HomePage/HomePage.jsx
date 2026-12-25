import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Users, UserCheck, TrendingUp, Globe, GraduationCap, Calculator, Microscope, BookText, Mail, MessageCircle, Phone, ArrowRight, Quote } from 'lucide-react';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import useScrollReveal from '../../hooks/useScrollReveal';
import { BRAND } from '../../constants/brand';
import styles from './HomePage.module.css';

/**
 * HomePage — landing page for Bloom Buds Academy.
 * 
 * Content follows the official approved document:
 * Bloom_Buds_Academy_Actual_Website_Content.docx
 *
 * Sections:
 * - Hero with main headline and introduction
 * - Welcome message
 * - Why families choose Bloom Buds Academy (5 features)
 * - Our Programmes (4 programmes only)
 * - How It Works (5 steps)
 * - Our Tutors introduction
 * - Final CTA
 */
function HomePage() {
  // Progressive section reveal on scroll (sections marked with data-reveal)
  useScrollReveal();

  // Navbar section anchors (e.g. /#how-it-works, /#faq) navigate from any
  // page to Home, then smooth-scroll to the matching section. The delay runs
  // after the router's scroll-to-top so cross-page navigation lands correctly.
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) return undefined;
    const sectionId = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      const section = document.getElementById(sectionId);
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  // Tutor imagery renders only when the supplied asset is registered in
  // brand.js (BRAND.TUTORS_IMAGE) — never a broken or invented image path.
  const showTutorsImage = Boolean(BRAND.TUTORS_IMAGE);

  // Approved content: Why families choose Bloom Buds Academy
  const features = [
    {
      icon: BookOpen,
      title: 'Personalised Learning',
      description: 'Lessons are planned around each child\'s current ability, learning needs and goals.',
    },
    {
      icon: Users,
      title: 'One-to-One Online Lessons',
      description: 'Learners receive focused attention and opportunities to participate actively.',
    },
    {
      icon: UserCheck,
      title: 'Thoughtful Tutor Matching',
      description: 'We consider the learner\'s needs and the subject when matching a child with a tutor.',
    },
    {
      icon: TrendingUp,
      title: 'Progress-Focused Teaching',
      description: 'We monitor learning and communicate with parents about areas of progress and continued support.',
    },
    {
      icon: Globe,
      title: 'Flexible Curriculum Support',
      description: 'We support learners studying different curricula, depending on the subject and tutor availability.',
    },
  ];

  // Approved content: Our Programmes (only these 4)
  const programmes = [
    {
      icon: BookText,
      title: 'Literacy',
      description: 'We help children build the essential skills they need to become confident readers, writers and communicators. Lessons are planned according to each learner\'s current level.',
      topics: ['Phonics and letter-sound knowledge', 'Reading fluency and comprehension', 'Grammar and creative writing'],
    },
    {
      icon: Calculator,
      title: 'Mathematics',
      description: 'Our Mathematics lessons help children develop number sense, strengthen their understanding of mathematical concepts and become more confident problem-solvers.',
      topics: ['Number sense', 'Mathematical concepts', 'Problem-solving skills'],
    },
    {
      icon: Microscope,
      title: 'Science',
      description: 'We support children\'s understanding of scientific concepts through clear explanations, guided discussion and engaging learning activities. Lessons are adapted to the learner\'s grade level, curriculum and learning objectives.',
      topics: ['Scientific concepts', 'Guided discussion', 'Engaging activities'],
    },
    {
      icon: GraduationCap,
      title: 'Curriculum Support',
      description: 'We work with learners following different school curricula, including British and other international programmes. Support is planned with consideration for the learner\'s school topics and individual learning needs.',
      topics: ['British curriculum', 'International programmes', 'School topics support'],
    },
  ];

  // Approved content: How It Works (5 steps)
  const howItWorksSteps = [
    {
      number: 1,
      title: 'Tell us about your child',
      description: 'Complete our enquiry form and tell us about your child\'s age, grade, learning needs and the support you are looking for.',
    },
    {
      number: 2,
      title: 'We understand the learning needs',
      description: 'We review the information you provide and discuss your child\'s learning goals and areas where support may be needed.',
    },
    {
      number: 3,
      title: 'Initial assessment',
      description: 'Where appropriate, we begin with a baseline assessment to understand your child\'s current skills, strengths and learning gaps. This helps us plan lessons that are suitable for the learner.',
    },
    {
      number: 4,
      title: 'Tutor matching and learning plan',
      description: 'We identify a suitable tutor and plan learning around your child\'s needs, current ability and goals.',
    },
    {
      number: 5,
      title: 'Begin learning and monitor progress',
      description: 'Your child attends one-to-one online lessons. We monitor progress and share feedback with parents so they can understand what their child is working on and the next steps in learning.',
    },
  ];

  // FAQ — accordion interaction state (one answer open at a time)
  const [openFaq, setOpenFaq] = useState(null);

  // Parent Testimonials — genuine client-supplied reviews will be appended
  // here ({ quote, parentName, childDetail }). Until then, clearly-labelled
  // placeholders render; no fictional reviews, names, photos or ratings exist.
  const testimonials = [];

  const testimonialPlaceholders = testimonials.length > 0
    ? []
    : [
        { key: 'placeholder-1', line: 'A parent experience will be shared here soon.' },
        { key: 'placeholder-2', line: 'Genuine family feedback will appear in this card.' },
        { key: 'placeholder-3', line: 'Approved parent voices are coming soon.' },
      ];

  // Approved content: Frequently Asked Questions (8 questions)
  const faqs = [
    {
      question: 'What age groups do you cater to?',
      answer:
        'We provide personalised learning support for learners from Early Years and Primary School to Secondary School.',
    },
    {
      question: 'What subjects do you offer?',
      answer:
        'We offer lessons in English Language, Literacy, Phonics, Reading, Writing, Mathematics and other subjects depending on the learner\u2019s academic level.',
    },
    {
      question: 'Are your lessons conducted online?',
      answer:
        'Yes! All our lessons take place via Zoom, allowing learners to enjoy quality educational support from anywhere in the world.',
    },
    {
      question: 'Do you offer one-to-one and group lessons?',
      answer:
        'Yes. We offer both personalised one-to-one lessons and small-group sessions to suit different learning needs and preferences.',
    },
    {
      question: 'Which curriculum do you follow?',
      answer:
        'We support learners following British, American and Canadian curricula, tailoring lessons to their school requirements and academic needs.',
    },
    {
      question: 'How do you track my child\u2019s progress?',
      answer:
        'We monitor each learner\u2019s development through regular assessments, feedback and periodic progress reports shared with parents.',
    },
    {
      question: 'Do you accommodate learners outside Nigeria?',
      answer:
        'Absolutely! We work with families in the UK, USA, Canada, Australia and other locations, with flexible scheduling to accommodate different time zones.',
    },
    {
      question: 'How can I enrol my child?',
      answer:
        'Simply contact us through WhatsApp or our website enquiry form. Our team will guide you through the enrolment process and help you find a suitable programme.',
    },
  ];

  return (
    <div className={styles.page}>
      {/* Hero Section - Approved Content */}
      <section className={styles.hero}>
        <span className={`${styles.heroShape} ${styles.heroShapeA}`} aria-hidden="true" />
        <span className={`${styles.heroShape} ${styles.heroShapeB}`} aria-hidden="true" />
        <div className="container">
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              Helping Every Child Grow into a Confident Learner
            </h1>
            <p className={styles.heroDescription}>
              At Bloom Buds Academy, we provide personalised online learning experiences that help children
              build strong foundations, develop essential skills and become confident, independent learners.
              Through engaging one-to-one lessons and carefully matched tutors, we support each child's
              individual learning journey.
            </p>
            <div className={styles.heroCta}>
              <Button as={Link} to="/register" size="lg" className={styles.heroCtaPrimary}>
                <MessageCircle size={18} aria-hidden="true" />
                Enquire About Lessons
              </Button>
              <Button as={Link} to="/programmes" variant="outline" size="lg" onDark={true}>
                <ArrowRight size={18} aria-hidden="true" />
                Discover Our Programmes
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Welcome Message - Approved Content */}
      <section className={styles.welcome} data-reveal>
        <div className="container">
          <div className={styles.welcomeContent}>
            <p className={styles.welcomeText}>
              Every child learns differently, and we believe learning should reflect that. At Bloom Buds Academy, 
              we take time to understand each learner, identify areas that need support and create a learning 
              experience that meets their needs. Our goal is not simply to help children complete schoolwork, 
              but to help them understand, make progress and enjoy learning.
            </p>
          </div>
        </div>
      </section>

      {/* Why Families Choose Bloom Buds Academy - Approved Content (5 features) */}
      <section className={styles.features} data-reveal>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Why Families Choose Bloom Buds Academy</h2>
          </div>
          <div className={styles.featuresGrid}>
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className={styles.featureCard}>
                  <div className={styles.featureIcon}>
                    <Icon size={32} />
                  </div>
                  <h3 className={styles.featureTitle}>{feature.title}</h3>
                  <p className={styles.featureDescription}>{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Programmes - Approved Content (4 programmes only) */}
      <section className={styles.programmes} data-reveal>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Our Programmes</h2>
            <p className={styles.sectionSubtitle}>
              Personalised learning support across key subject areas
            </p>
          </div>
          <div className={styles.programmesGrid}>
            {programmes.map((programme) => {
              const Icon = programme.icon;
              return (
                <Card key={programme.title} className={styles.programmeCard}>
                  <div className={styles.programmeIcon}>
                    <Icon size={36} />
                  </div>
                  <h3 className={styles.programmeTitle}>{programme.title}</h3>
                  <p className={styles.programmeDescription}>{programme.description}</p>
                </Card>
              );
            })}
          </div>
          <div className={styles.programmesAction}>
            <Button as={Link} to="/programmes" variant="secondary" size="lg">
              <ArrowRight size={18} aria-hidden="true" />
              Learn More About Our Programmes
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works - Approved Content (5 steps) */}
      <section id="how-it-works" className={styles.howItWorks} data-reveal>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>How It Works</h2>
            <p className={styles.sectionSubtitle}>
              Your child's learning journey in five simple steps
            </p>
          </div>
          <div className={styles.stepsContainer}>
            {howItWorksSteps.map((step, index) => (
              <div key={step.number} className={styles.step}>
                <div className={styles.stepNumber}>{step.number}</div>
                <div className={styles.stepContent}>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDescription}>{step.description}</p>
                </div>
                {index < howItWorksSteps.length - 1 && (
                  <div className={styles.stepConnector}></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Tutors - Approved Content (introduction only, no invented profiles) */}
      <section id="our-tutors" className={styles.tutors} data-reveal>
        <div className="container">
          <div className={showTutorsImage ? styles.tutorsSplit : styles.tutorsCenter}>
            {showTutorsImage && (
              <div className={styles.tutorsMediaWrap}>
                <span className={styles.tutorsBlob} aria-hidden="true" />
                <span className={styles.tutorsDots} aria-hidden="true" />
                <figure className={styles.tutorsFrame}>
                  <img
                    src={BRAND.TUTORS_IMAGE}
                    alt="A friendly Bloom Buds Academy tutor working with a laptop in an online learning environment"
                    className={styles.tutorsImage}
                    loading="lazy"
                  />
                </figure>
              </div>
            )}
            <div className={styles.tutorsTextBlock}>
              <p className={styles.tutorsKicker}>OUR TUTORS</p>
              <h2 className={styles.tutorsHeading}>Meet Our Dedicated Tutors</h2>
              <p className={styles.tutorsIntro}>
                Our tutors are an important part of every learner's experience. We aim to work with educators
                who have relevant subject knowledge, teaching ability and a genuine commitment to supporting
                children's learning.
              </p>
              <p className={styles.tutorsIntro}>
                Tutor matching takes into account the learner's subject requirements, age or grade level,
                learning goals and the tutor's experience. We value patient instruction, clear communication,
                active learner participation and purposeful lesson planning.
              </p>
              <div className={styles.tutorsAction}>
                <Button as={Link} to="/tutors" size="lg" className={styles.tutorsCta}>
                  <ArrowRight size={18} aria-hidden="true" />
                  Meet Our Tutors
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA - Two Column Layout with Contact Card */}
      <section className={styles.cta} data-reveal>
        <div className="container">
          <div className={styles.ctaGrid}>
            {/* Left Column - Enquiry CTA */}
            <div className={styles.ctaEnquiry}>
              <h2 className={styles.ctaTitle}>Ready to Take the Next Step in Your Child's Learning Journey?</h2>
              <p className={styles.ctaDescription}>
                Tell us a little about your child and the support you are looking for. Our team will review 
                your enquiry and guide you through the next steps.
              </p>
              <div className={styles.ctaButtons}>
                <Button as={Link} to="/register" size="lg" variant="primary">
                  <MessageCircle size={18} aria-hidden="true" />
                  Enquire About Lessons
                </Button>
                <Button as={Link} to="/contact" variant="secondary" size="lg" className={styles.ctaContact}>
                  <Phone size={18} aria-hidden="true" />
                  Contact Us
                </Button>
              </div>
            </div>

            {/* Right Column - Contact Card */}
            <div className={styles.contactCard}>
              <h3 className={styles.contactCardTitle}>Need Assistance?</h3>
              <p className={styles.contactCardText}>
                Contact Bloom Buds Academy. We will be happy to guide you through the next steps.
              </p>
              
              <div className={styles.contactDetails}>
                <a href={`mailto:${BRAND.CONTACT.email}`} className={styles.contactItem}>
                  <Mail size={24} className={styles.contactIcon} />
                  <span>{BRAND.CONTACT.email}</span>
                </a>
                
                <a 
                  href={`https://wa.me/234${BRAND.CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactItem}
                >
                  <MessageCircle size={24} className={styles.contactIcon} />
                  <span>{BRAND.CONTACT.whatsapp}</span>
                </a>
              </div>

              <a 
                href={`https://wa.me/234${BRAND.CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappButton}
              >
                <MessageCircle size={20} />
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Testimonials — placeholder cards until genuine reviews arrive */}
      <section className={styles.testimonials} data-reveal>
        <div className="container">
          <div className={styles.testimonialsHeader}>
            <h2 className={styles.sectionTitle}>Parent Testimonials</h2>
            <p className={styles.sectionSubtitle}>
              We value the trust families place in Bloom Buds Academy. This section will feature genuine
              feedback from parents about their experience with our tutors, communication and their
              child&apos;s learning journey.
            </p>
          </div>
        </div>

        {/* Continuous gentle horizontal movement; pauses on hover */}
        <div className={styles.testimonialsViewport} aria-label="Parent testimonials">
          <div className={styles.testimonialsTrack}>
            {[...testimonialPlaceholders, ...testimonialPlaceholders].map((card, index) => (
              <article
                key={`${card.key}-${index}`}
                className={styles.testimonialCard}
              >
                <span className={styles.testimonialQuoteIcon} aria-hidden="true">
                  <Quote size={26} />
                </span>
                <p className={styles.testimonialText}>{card.line}</p>
                <p className={styles.testimonialMeta}>
                  Parent experiences coming soon — genuine reviews will be shared here.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ - Approved Content (8 questions) */}
      <section id="faq" className={styles.faq} data-reveal>
        <div className="container">
          <div className={styles.faqGrid}>
          <div className={styles.faqColumn}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
              <p className={styles.sectionSubtitle}>
                Everything you need to know about learning with Bloom Buds Academy.
              </p>
            </div>

            <div className={styles.faqList}>
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={faq.question}
                    className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
                  >
                    <button
                      type="button"
                      className={styles.faqQuestion}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${index}`}
                      id={`faq-question-${index}`}
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span className={styles.faqQuestionText}>{faq.question}</span>
                      <span className={styles.faqIcon} aria-hidden="true">
                        <span className={`${styles.iconBar} ${styles.iconBarHorizontal}`} />
                        <span className={`${styles.iconBar} ${styles.iconBarVertical}`} />
                      </span>
                    </button>
                    <div
                      id={`faq-answer-${index}`}
                      role="region"
                      aria-labelledby={`faq-question-${index}`}
                      className={styles.faqAnswer}
                    >
                      <div className={styles.faqAnswerInner}>
                        <p className={styles.faqAnswerText}>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            </div>

            <div className={styles.faqCta}>
              <h3 className={styles.faqCtaTitle}>Ready to get started?</h3>
              <p className={styles.faqCtaText}>
                Give your child the learning support they deserve. Contact Bloom Buds Academy today!
              </p>
              <Button as={Link} to="/register" size="lg" className={styles.faqCtaButton}>
                <MessageCircle size={18} aria-hidden="true" />
                Enquire Now
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
