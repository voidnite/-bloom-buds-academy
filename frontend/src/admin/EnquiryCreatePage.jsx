import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, PlusCircle, List } from 'lucide-react';
import { adminCreateEnquiry } from '@/services/enquiriesService';
import styles from './admin.module.css';

/**
 * EnquiryCreatePage — manual enquiry entry for records received before the
 * website launched (or offline). Field set and client-side validation mirror
 * the public registration form exactly; persistence goes through the
 * administrator-only admin_create_enquiry database function (allowlist-gated
 * server-side), which validates again, marks the record created_via = 'admin'
 * and returns its unique REG-#### reference.
 */

const EMPTY = {
  parent_name: '', email: '', whatsapp_number: '',
  student_name: '', child_age: '', child_grade: '', country: '',
  subject: '', curriculum: '', support_goals: '', preferred_schedule: '',
};

function EnquiryCreatePage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [createdReference, setCreatedReference] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.parent_name.trim()) next.parent_name = 'Please enter the parent or guardian full name.';
    if (!form.email.trim()) next.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.';
    if (!form.whatsapp_number.trim()) next.whatsapp_number = 'Please enter your WhatsApp number including the country code.';
    else if (!/^\+?[0-9][0-9 ()-]{6,28}$/.test(form.whatsapp_number.trim())) next.whatsapp_number = 'Enter a valid number with country code, e.g. +234 706 219 1221.';
    if (!form.student_name.trim()) next.student_name = "Please enter the student's full name.";
    if (!form.child_age) next.child_age = "Please enter the child's age.";
    else if (Number(form.child_age) < 2 || Number(form.child_age) > 20) next.child_age = 'Age must be between 2 and 20.';
    if (!form.child_grade.trim()) next.child_grade = "Please enter the child's current grade or year group.";
    if (!form.country.trim()) next.country = 'Please enter your country of residence.';
    if (!form.subject.trim()) next.subject = 'Please tell us the subject or learning area you need.';
    if (!form.support_goals.trim()) next.support_goals = 'Please describe the support you are looking for.';
    else if (form.support_goals.trim().length < 10) next.support_goals = 'Please add a little more detail (a short sentence is fine).';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || createdReference) return;

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      const firstError = document.querySelector('[aria-invalid="true"]');
      if (firstError) firstError.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { reference } = await adminCreateEnquiry({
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
      setCreatedReference(reference);
    } catch (err) {
      setErrors({ form: err?.message || 'The enquiry could not be saved. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (createdReference) {
    return (
      <section className={styles.section} aria-label="Enquiry created">
        <div className={styles.successCard}>
          <CheckCircle2 size={40} aria-hidden="true" />
          <h1 className={styles.successTitle}>Enquiry saved</h1>
          <p className={styles.successText}>
            Registration reference <strong>{createdReference}</strong> was created and marked as an administrator entry.
            It now appears alongside website enquiries under All Enquiries.
          </p>
          <div className={styles.saveRow}>
            <button
              type="button" className={styles.primaryButton}
              onClick={() => { setForm(EMPTY); setCreatedReference(''); setErrors({}); }}
            >
              <PlusCircle size={16} aria-hidden="true" /> Add another enquiry
            </button>
            <Link className={styles.secondaryButton} to="/admin/enquiries">
              <List size={16} aria-hidden="true" /> View all enquiries
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const field = (name, labelText, type = 'text', required = true, extraProps = {}) => (
    <label className={styles.label} htmlFor={`enq-${name}`}>
      {labelText}{required ? ' *' : ''}
      <input
        id={`enq-${name}`}
        name={name}
        type={type}
        className={styles.input}
        value={form[name]}
        onChange={handleChange}
        aria-invalid={Boolean(errors[name])}
        {...extraProps}
      />
      {errors[name] && <span className={styles.fieldError} role="alert">{errors[name]}</span>}
    </label>
  );

  return (
    <section className={styles.section} aria-label="Add enquiry">
      <h1 className={styles.sectionTitle}>Add Enquiry</h1>
      <p className={styles.sectionIntro}>
        Record an enquiry received before the website launched, or one taken offline. A unique registration reference is generated automatically when you save.
      </p>

      <form className={styles.adminForm} onSubmit={handleSubmit} noValidate>
        {errors.form && <p className={styles.formError} role="alert">{errors.form}</p>}

        <div className={styles.editGrid}>
          {field('parent_name', 'Parent / guardian full name')}
          {field('email', 'Email address', 'email')}
          {field('whatsapp_number', 'WhatsApp number (with country code)', 'tel')}
          {field('country', 'Country of residence')}
          {field('student_name', "Student's full name")}
          {field('child_age', "Child's age", 'number', true, { min: 2, max: 20 })}
          {field('child_grade', "Child's current grade / year group")}
          {field('subject', 'Programme / subject required')}
          {field('curriculum', 'School curriculum (if known)', 'text', false)}
          {field('preferred_schedule', 'Preferred lesson days or times', 'text', false)}
        </div>

        <label className={styles.label} htmlFor="enq-support_goals">
          Support goals *
          <textarea
            id="enq-support_goals"
            name="support_goals"
            rows="5"
            className={`${styles.input} ${styles.textarea}`}
            value={form.support_goals}
            onChange={handleChange}
            aria-invalid={Boolean(errors.support_goals)}
          />
          {errors.support_goals && <span className={styles.fieldError} role="alert">{errors.support_goals}</span>}
        </label>

        <div className={styles.saveRow}>
          <button type="submit" className={styles.primaryButton} disabled={submitting}>
            <CheckCircle2 size={16} aria-hidden="true" />
            {submitting ? 'Saving…' : 'Save enquiry'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default EnquiryCreatePage;
