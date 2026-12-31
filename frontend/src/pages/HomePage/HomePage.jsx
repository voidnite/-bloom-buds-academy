import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Users, UserCheck, TrendingUp, Globe, GraduationCap, Calculator, Microscope, BookText, Mail, MessageCircle, Phone, ArrowRight, Quote } from 'lucide-react';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import useScrollReveal from '../../hooks/useScrollReveal';
import useSEO, { BASE_URL } from '../../hooks/useSEO';
import { BRAND } from '../../constants/brand';
import { TUTORS } from '../../constants/tutors';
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

  useSEO({
    title:       'Bloom Buds Academy — Personalised Online Tutoring for Children',
    description: 'Personalised one-to-one online tutoring for children. Helping learners build confidence in Literacy, Mathematics and Science. Enrol with Bloom Buds Academy today.',
    canonical:   `${BASE_URL}/`,
    og: {
      title:       'Bloom Buds Academy — Personalised Online Tutoring for Children',
      description: 'Personalised one-to-one online tutoring for children. Helping learners build confidence in Literacy, Mathematics and Science.',
      url:         `${BASE_URL}/`,
      image:       `${BASE_URL}/images/bloom-buds-hero.jpg`,
      type:        'website',
    },
  });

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

  // Founder spotlight — Ms Thonia's real photograph drives the tutors section
  // image. The asset path lives on her profile in constants/tutors.js, so the
  // homepage and her tutor profile always share the same source photograph.
  // If the photograph is ever absent, the section falls back to the centred
  // text-only layout — never a stock or invented image.
  const founder = TUTORS.find((tutor) => tutor.founder);
  const founderImage = founder?.image || '';
  const showTutorsImage = Boolean(founderImage);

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

  // Approved parent testimonials — genuine client-supplied reviews.
  const testimonials = [
    {
      key: 'testimonial-1',
      title: 'A Wonderful Learning Experience',
      quote: 'Bloom Buds Academy has been wonderful! We have seen positive changes in our child\u2019s learning, and we truly appreciate the patience, dedication and support from the team.',
      attribution: 'Mrs O. | United Kingdom',
    },
    {
      key: 'testimonial-2',
      title: 'Phonics Success',
      quote: 'We are so happy with the progress our child has made in phonics. Seeing our child confidently demonstrate what they have learnt and successfully pass their phonics assessment has been such a joy!',
      attribution: 'Mrs E. | Canada',
    },
    {
      key: 'testimonial-3',
      title: 'Visible Academic Progress',
      quote: 'We have noticed a remarkable improvement in our child\u2019s academic performance. The lessons have made a positive difference, and we are grateful for the support.',
      attribution: 'Mrs A. | United Kingdom',
    },
    {
      key: 'testimonial-4',
      title: 'Patient and Dedicated Tutors',
      quote: 'We appreciate the patience and commitment of the tutors. They take their time to ensure that our child understands what is being taught. Thank you for the wonderful work you do!',
      attribution: 'Mr Ben | United Kingdom',
    },
    {
      key: 'testimonial-5',
      title: 'Growing Confidence',
      quote: 'It is lovely to see our child becoming more confident and enthusiastic about learning. We appreciate the encouragement and personalised attention given throughout the learning journey.',
      attribution: 'Mr M. | Indianapolis, USA',
    },
    {
      key: 'testimonial-6',
      title: 'A Service Worth Recommending',
      quote: 'We are pleased with the learning experience at Bloom Buds Academy. The communication, commitment and quality of teaching have been encouraging. We are happy to be part of this learning community.',
      attribution: 'Mrs B. | Canada',
    },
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
        'We support learners across different countries and educational systems, including British, American, Canadian and other international curricula. Our lessons are tailored to the curriculum followed in your child\u2019s country, school requirements and individual academic needs.',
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
      {/* Hero Section - Client-approved redesign */}
      <section className={styles.hero}>
        {/* Decorative brand accent shapes */}
        <span className={`${styles.heroAccentA}`} aria-hidden="true" />
        <span className={`${styles.heroAccentB}`} aria-hidden="true" />

        <div className="container">
          <div className={styles.heroInner}>

            {/* Left column — headline, description, CTAs */}
            <div className={styles.heroContent}>
              <h1 className={styles.heroTitle}>
                Personalised Online Tutoring That Helps Every Child Thrive.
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
                <Button as={Link} to="/programmes" variant="outline" size="lg">
                  <ArrowRight size={18} aria-hidden="true" />
                  Discover Our Programmes
                </Button>
              </div>
            </div>

            {/* Right column — image area ready for client's chosen photograph */}
            <div className={styles.heroImageColumn} aria-hidden="true">
              <div className={styles.heroImageFrame}>
                {/*
                  IMAGE PLACEHOLDER — client will supply the hero photograph.
                  Preferred direction: tutor teaching a child online, child
                  engaging in a virtual lesson, or children learning with a
                  laptop / tablet.

                  To add the image:
                    1. Place the file in frontend/public/images/
                    2. Replace this <div> with:
                         <img
                           src="/images/your-chosen-filename.jpg"
                           alt="A child engaged in a personalised online lesson with a Bloom Buds Academy tutor"
                           className={styles.heroImage}
                           loading="eager"
                           width="560"
                           height="460"
                         />
                    3. Remove the heroImagePlaceholder <div> below.
                */}
                <div className={styles.heroImagePlaceholder}>
                  <GraduationCap size={56} aria-hidden="true" />
                  <p>Hero image coming soon</p>
                </div>
              </div>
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

      {/* Our Tutors — founder spotlight: text beside Ms Thonia's photograph.
          DOM order (text → image → button) is preserved at every width; the
          grid areas below place the image right and the button bottom-left on
          desktop, and stack text → image → button on mobile.               */}
      <section id="our-tutors" className={styles.tutors} data-reveal>
        <div className="container">
          {showTutorsImage ? (
            <div className={styles.tutorsSplit}>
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
              </div>
              <div className={styles.tutorsMediaWrap}>
                <span className={styles.tutorsBlob} aria-hidden="true" />
                <span className={styles.tutorsDots} aria-hidden="true" />
                <figure className={styles.tutorsFrame}>
                  <img
                    src={founderImage}
                    alt="Ms Thonia, Founder and Lead Tutor of Bloom Buds Academy"
                    className={styles.tutorsImage}
                    loading="lazy"
                    width="480"
                    height="560"
                  />
                </figure>
              </div>
              <div className={styles.tutorsAction}>
                <Button as={Link} to="/tutors" size="lg" className={styles.tutorsCta}>
                  <ArrowRight size={18} aria-hidden="true" />
                  Meet Our Tutors
                </Button>
              </div>
            </div>
          ) : (
            <div className={styles.tutorsCenter}>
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
              </div>
              <div className={styles.tutorsAction}>
                <Button as={Link} to="/tutors" size="lg" className={styles.tutorsCta}>
                  <ArrowRight size={18} aria-hidden="true" />
                  Meet Our Tutors
                </Button>
              </div>
            </div>
          )}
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

      {/* Parent Testimonials — six genuine client-supplied reviews */}
      <section className={styles.testimonials} data-reveal>
        <div className="container">
          <div className={styles.testimonialsHeader}>
            <h2 className={styles.sectionTitle}>What Parents Are Saying About Us ❤️</h2>
            <p className={styles.sectionSubtitle}>
              Real experiences. Growing confidence. Meaningful progress.
            </p>
          </div>
        </div>

        {/* Continuous gentle horizontal movement; pauses on hover */}
        <div className={styles.testimonialsViewport} aria-label="Parent testimonials">
          <div className={styles.testimonialsTrack}>
            {[...testimonials, ...testimonials].map((card, index) => (
              <article
                key={`${card.key}-${index}`}
                className={styles.testimonialCard}
              >
                <span className={styles.testimonialQuoteIcon} aria-hidden="true">
                  <Quote size={26} />
                </span>
                <p className={styles.testimonialTitle}>{card.title}</p>
                <p className={styles.testimonialText}>&ldquo;{card.quote}&rdquo;</p>
                <p className={styles.testimonialMeta}>— {card.attribution}</p>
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
