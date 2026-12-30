import { useState } from 'react';
import { MessageCircle, Send, GraduationCap, User, Mail, Phone, Cake, Globe, BookOpen, BookMarked, ClipboardList, CalendarClock, UserCheck } from 'lucide-react';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { submitEnquiry } from '@/services/enquiries';
import { BRAND } from '@/constants/brand';
import styles from './RegistrationPage.module.css';

/**
 * RegistrationPage — Section 6: Enrolment / Get Started.
 *
 * Parents submit a single enquiry form — no account, no portal, no sign-in.
 * The form posts to the Django backend (registrations.Enquiry); the success
 * confirmation is shown ONLY after the backend confirms the save, followed by
 * an explicit parent-confirmed WhatsApp continuation option.
 */

const EMPTY_FORM = {
  parent_name: '',
  email: '',
  whatsapp_number: '',
  student_name: '',
  child_age: '',
  child_grade: '',
  country: '',
  subject: '',
  curriculum: '',
  support_goals: '',
  preferred_schedule: '',
};

const WHATSAPP_URL = `https://wa.me/234${BRAND.CONTACT.whatsapp}`;

/**
 * Builds the pre-filled Click-to-Chat message from the submitted enquiry.
 * The parent reviews and presses Send inside WhatsApp — opening the link
 * is never treated as a delivered message.
 */
function buildWhatsAppMessage(form, reference) {
  const lines = [
    'NEW ENROLMENT ENQUIRY – BLOOM BUDS ACADEMY',
    '',
    `Parent/Guardian Name: ${form.parent_name.trim()}`,
    `Parent's Phone: ${form.whatsapp_number.trim()}`,
    `Parent's Email: ${form.email.trim()}`,
    `Student's Name: ${form.student_name.trim()}`,
    `Student's Age: ${form.child_age}`,
    `Current Grade/Year Group: ${form.child_grade.trim()}`,
    `Country: ${form.country.trim()}`,
    `Programme Required: ${form.subject.trim()}`,
    `School Curriculum: ${form.curriculum.trim() || 'Not specified'}`,
    `Learning Support Required: ${form.support_goals.trim()}`,
    `Preferred Lesson Times: ${form.preferred_schedule.trim() || 'Not specified'}`,
    '',
    `Registration Reference: ${reference}`,
    '',
    'Hello Bloom Buds Academy, I have submitted an enrolment enquiry through your website. Please guide me through the next steps.',
  ];
  return `${WHATSAPP_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * resolveFieldError — maps a Supabase RPC RAISE EXCEPTION message to the
 * field it describes, so the form can highlight the specific input rather
 * than showing only a generic banner. Mirrors the validation messages in
 * migration 0003 (submit_enquiry).
 * Returns an errors object { fieldName: message } or null for unknown errors.
 * @param {string} msg error.message from the thrown Error
 * @returns {object|null}
 */
function resolveFieldError(msg) {
  if (!msg) return null;
  const m = msg.toLowerCase();
  if (m.includes('parent') || m.includes('guardian')) return { parent_name: msg };
  if (m.includes('email')) return { email: msg };
  if (m.includes('whatsapp')) return { whatsapp_number: msg };
  if (m.includes("student's full name") || m.includes('student')) return { student_name: msg };
  if (m.includes("child's age") || m.includes('age must be')) return { child_age: msg };
  if (m.includes('grade') || m.includes('year group')) return { child_grade: msg };
  if (m.includes('country')) return { country: msg };
  if (m.includes('subject') || m.includes('learning area')) return { subject: msg };
  if (m.includes('support') || m.includes('short sentence')) return { support_goals: msg };
  return null;
}

function RegistrationPage() {
  useScrollReveal();

  useSEO({
    title:       'Enrol Now — Bloom Buds Academy',
    description: 'Ready to start? Submit your enrolment enquiry to Bloom Buds Academy. Tell us about your child and we will guide you through the next steps.',
    canonical:   `${BASE_URL}/register`,
    og: {
      title:       'Enrol Now — Bloom Buds Academy',
      description: 'Submit your enrolment enquiry to Bloom Buds Academy. Personalised online tutoring for children.',
      url:         `${BASE_URL}/register`,
    },
  });

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.parent_name.trim()) next.parent_name = 'Please enter the parent or guardian full name.';
    if (!form.email.trim()) next.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.';
    if (!form.whatsapp_number.trim()) next.whatsapp_number = 'Please enter your WhatsApp number including the country code.';
    else if (!/^\+?[0-9][0-9 ()-]{6,28}$/.test(form.whatsapp_number.trim())) next.whatsapp_number = 'Enter a valid number with country code, e.g. +234 706 219 1221.';
    if (!form.student_name.trim()) next.student_name = "Please enter the student's full name.";
    if (!form.child_age) next.child_age = "Please enter your child's age.";
    else if (Number(form.child_age) < 2 || Number(form.child_age) > 20) next.child_age = 'Age must be between 2 and 20.';
    if (!form.child_grade.trim()) next.child_grade = "Please enter your child's current grade or year group.";
    if (!form.country.trim()) next.country = 'Please enter your country of residence.';
    if (!form.subject.trim()) next.subject = 'Please tell us the subject or learning area you need.';
    if (!form.support_goals.trim()) next.support_goals = 'Please describe the support you are looking for.';
    else if (form.support_goals.trim().length < 10) next.support_goals = 'Please add a little more detail (a short sentence is fine).';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      const firstError = document.querySelector('[aria-invalid="true"]');
      if (firstError) firstError.focus();
      return;
    }

    setSubmitting(true);
    try {
      // submitEnquiry calls the Supabase submit_enquiry RPC and returns
      // { reference } once the row is confirmed saved in the database.
      const saved = await submitEnquiry({
        parent_name: form.parent_name.trim(),
        email: form.email.trim(),
        whatsapp_number: form.whatsapp_number.trim(),
        student_name: form.student_name.trim(),
        child_age: Number(form.child_age),
        child_grade: form.child_grade.trim(),
        country: form.country.trim(),
        subject: form.subject.trim(),
        curriculum: form.curriculum.trim(),
        support_goals: form.support_goals.trim(),
        preferred_schedule: form.preferred_schedule.trim(),
      });
      setReference(saved?.reference || '');
      setSubmitted(true);
    } catch (error) {
      // Log the real error for diagnosis without exposing internals to the user.
      console.error('Enquiry submission failed:', error?.message || error);

      // The Supabase RPC surfaces server-side RAISE EXCEPTION messages in
      // error.message. Map known field-validation phrases back to the
      // relevant field so the form highlights the right input.
      const msg = error?.message || '';
      const fieldHint = resolveFieldError(msg);
      if (fieldHint) {
        setErrors(fieldHint);
      } else {
        setErrors({
          form: 'We could not submit your enquiry just now. Please check your connection and try again.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.page}>
        <section className={styles.header} data-reveal>
          <div className="container">
            <div className={styles.successCard}>
              <div className={styles.successIcon}>
                <GraduationCap size={36} aria-hidden="true" />
              </div>
              <h1 className={styles.pageTitle}>Enrolment / Get Started</h1>
              <p className={styles.successMessage}>
                Thank you for contacting Bloom Buds Academy! We have received your enquiry and saved your details. Our team will review your information and guide you through the next steps.
              </p>
              {reference && (
                <p className={styles.successHint}>
                  Your registration reference is <strong>{reference}</strong>. Please keep it for your records.
                </p>
              )}
              <p className={styles.successHint}>
                Send us a WhatsApp message to let our team know about your enquiry.
              </p>
              <a
                className={styles.whatsappContinue}
                href={buildWhatsAppMessage(form, reference)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={20} aria-hidden="true" />
                Continue to WhatsApp
              </a>
              <p className={styles.privacyNote}>
                Pressing the button opens WhatsApp with your details pre-filled — you review and press Send there. You can also simply close this page: your enquiry is already saved and our team will be in touch.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <h1 className={styles.pageTitle}>Enrolment / Get Started</h1>
            <p className={styles.pageIntro}>
              Ready to take the next step in your child&apos;s learning journey? Tell us a little about your child and the support you are looking for. Our team will review your enquiry and guide you through the next steps.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.formSection} data-reveal>
        <div className="container">
          <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
            {errors.form && (
              <p className={styles.formError} role="alert">{errors.form}</p>
            )}

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="parent_name"><span className={styles.labelRow}><User size={15} className={styles.labelIcon} aria-hidden="true" />Parent/guardian full name *</span></label>
                <input
                  id="parent_name"
                  name="parent_name"
                  type="text"
                  className={styles.input}
                  value={form.parent_name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.parent_name)}
                  autoComplete="name"
                />
                {errors.parent_name && <p className={styles.fieldError} role="alert">{errors.parent_name}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="email"><span className={styles.labelRow}><Mail size={15} className={styles.labelIcon} aria-hidden="true" />Email address *</span></label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={styles.input}
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                />
                {errors.email && <p className={styles.fieldError} role="alert">{errors.email}</p>}
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="whatsapp_number"><span className={styles.labelRow}><Phone size={15} className={styles.labelIcon} aria-hidden="true" />WhatsApp phone number (including country code) *</span></label>
                <input
                  id="whatsapp_number"
                  name="whatsapp_number"
                  type="tel"
                  className={styles.input}
                  placeholder="+234 706 219 1221"
                  value={form.whatsapp_number}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.whatsapp_number)}
                  autoComplete="tel"
                />
                {errors.whatsapp_number && <p className={styles.fieldError} role="alert">{errors.whatsapp_number}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="country"><span className={styles.labelRow}><Globe size={15} className={styles.labelIcon} aria-hidden="true" />Country of residence *</span></label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  className={styles.input}
                  value={form.country}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.country)}
                  autoComplete="country-name"
                />
                {errors.country && <p className={styles.fieldError} role="alert">{errors.country}</p>}
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="student_name"><span className={styles.labelRow}><UserCheck size={15} className={styles.labelIcon} aria-hidden="true" />Student&apos;s full name *</span></label>
                <input
                  id="student_name"
                  name="student_name"
                  type="text"
                  className={styles.input}
                  value={form.student_name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.student_name)}
                  autoComplete="off"
                />
                {errors.student_name && <p className={styles.fieldError} role="alert">{errors.student_name}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="child_age"><span className={styles.labelRow}><Cake size={15} className={styles.labelIcon} aria-hidden="true" />Child&apos;s age *</span></label>
                <input
                  id="child_age"
                  name="child_age"
                  type="number"
                  min="2"
                  max="20"
                  className={styles.input}
                  value={form.child_age}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.child_age)}
                />
                {errors.child_age && <p className={styles.fieldError} role="alert">{errors.child_age}</p>}
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="child_grade"><span className={styles.labelRow}><GraduationCap size={15} className={styles.labelIcon} aria-hidden="true" />Child&apos;s current grade/year group *</span></label>
                <input
                  id="child_grade"
                  name="child_grade"
                  type="text"
                  className={styles.input}
                  value={form.child_grade}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.child_grade)}
                />
                {errors.child_grade && <p className={styles.fieldError} role="alert">{errors.child_grade}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="subject"><span className={styles.labelRow}><BookOpen size={15} className={styles.labelIcon} aria-hidden="true" />Subject or learning area required *</span></label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  className={styles.input}
                  value={form.subject}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.subject)}
                />
                {errors.subject && <p className={styles.fieldError} role="alert">{errors.subject}</p>}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="curriculum"><span className={styles.labelRow}><BookMarked size={15} className={styles.labelIcon} aria-hidden="true" />School curriculum (if known)</span></label>
              <input
                id="curriculum"
                name="curriculum"
                type="text"
                className={styles.input}
                value={form.curriculum}
                onChange={handleChange}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="support_goals"><span className={styles.labelRow}><ClipboardList size={15} className={styles.labelIcon} aria-hidden="true" />What would you like your child to improve or receive support with? *</span></label>
              <textarea
                id="support_goals"
                name="support_goals"
                rows="6"
                className={`${styles.input} ${styles.textarea}`}
                value={form.support_goals}
                onChange={handleChange}
                aria-invalid={Boolean(errors.support_goals)}
              />
              {errors.support_goals && <p className={styles.fieldError} role="alert">{errors.support_goals}</p>}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="preferred_schedule"><span className={styles.labelRow}><CalendarClock size={15} className={styles.labelIcon} aria-hidden="true" />Preferred lesson days or times</span></label>
              <input
                id="preferred_schedule"
                name="preferred_schedule"
                type="text"
                className={styles.input}
                value={form.preferred_schedule}
                onChange={handleChange}
              />
            </div>

            <div className={styles.submitRow}>
              <Button type="submit" size="lg" className={styles.submitButton} disabled={submitting}>
                <Send size={18} aria-hidden="true" />
                {submitting ? 'Submitting…' : 'Submit Enquiry'}
              </Button>
              <p className={styles.privacyNote}>
                No account is needed — enquiries go straight to our admissions team.
              </p>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default RegistrationPage;
