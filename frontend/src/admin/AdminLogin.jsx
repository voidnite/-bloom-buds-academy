import { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import styles from './admin.module.css';

/**
 * AdminLogin — Supabase Auth email + password sign-in for the /admin area.
 *
 * There is deliberately no sign-up link: account creation happens only in
 * the Supabase dashboard by the project owner, and public sign-ups are
 * disabled there. Authorisation to view enquiries is additionally granted
 * solely through the database admin allowlist.
 */
function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setError('');
    setSubmitting(true);
    try {
      const { client } = await import('@/services/supabaseClient');
      if (!client) {
        throw new Error('Supabase is not configured for this deployment.');
      }

      const { error: authError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(
          authError.message === 'Invalid login credentials'
            ? 'Incorrect email or password. Please try again.'
            : authError.message
        );
        return; // stays on the login screen — no partial success state
      }
      // Successful sign-in is picked up by AdminApp's auth listener.
    } catch (err) {
      setError(err?.message || 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.loginShell}>
      <section className={styles.loginCard} aria-labelledby="admin-login-title">
        <div className={styles.loginBrand}>
          <img
            className={styles.loginLogo}
            src={BRAND.LOGO}
            alt={BRAND.LOGO_ALT}
          />
          <div>
            <p className={styles.loginKicker}>Bloom Buds Academy</p>
            <h1 id="admin-login-title" className={styles.loginTitle}>
              Administration Area
            </h1>
          </div>
        </div>

        <p className={styles.loginIntro}>
          Sign in with your administrator account to review and manage parent
          enrolment enquiries.
        </p>

        <form className={styles.loginForm} onSubmit={handleSubmit} noValidate>
          {error && (
            <p className={styles.formError} role="alert">{error}</p>
          )}

          <label className={styles.label} htmlFor="admin-email">
            <span className={styles.labelRow}><Lock size={15} aria-hidden="true" />Email address</span>
            <input
              id="admin-email"
              type="email"
              className={styles.input}
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className={styles.label} htmlFor="admin-password">
            <span className={styles.labelRow}><Lock size={15} aria-hidden="true" />Password</span>
            <input
              id="admin-password"
              type="password"
              className={styles.input}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" className={styles.loginButton} disabled={submitting}>
            <LogIn size={18} aria-hidden="true" />
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p className={styles.loginNote}>
            <ShieldCheck size={14} aria-hidden="true" />
            Access is restricted to authorised administrators.
          </p>
        </form>
      </section>
    </div>
  );
}

export default AdminLogin;
