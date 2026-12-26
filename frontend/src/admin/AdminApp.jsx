import { useCallback, useEffect, useState } from 'react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import styles from './admin.module.css';

/**
 * AdminApp — top-level shell for the private /admin area.
 *
 * Owns the Supabase session lifecycle:
 *   - restores any persisted admin session on mount,
 *   - reacts to sign-in / sign-out events,
 *   - gates every render behind a resolved session state.
 *
 * Data confidentiality is enforced server-side by Row Level Security
 * (supabase/migrations/0002): only emails present in the admin allowlist can
 * read or update enquiries. A logged-in non-admin user sees an explicit
 * "not authorised" screen here — never any enquiry data.
 */
function AdminApp() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    import('@/services/supabaseClient').then(({ client }) => {
      if (!client) {
        if (mounted) setReady(true);
        return;
      }

      client.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        setSession(data?.session ?? null);
        setReady(true);
      });

      const { data: subscription } = client.auth.onAuthStateChange(
        (_event, nextSession) => {
          if (!mounted) return;
          setSession(nextSession ?? null);
        }
      );

      return () => subscription?.unsubscribe?.();
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    const { client } = await import('@/services/supabaseClient');
    if (client) await client.auth.signOut();
    setSession(null);
  }, []);

  if (!ready) {
    return (
      <div className={styles.adminRoot}>
        <div className={styles.centeredNote}>Loading administration area…</div>
      </div>
    );
  }

  return (
    <div className={styles.adminRoot}>
      {session ? (
        <AdminDashboard session={session} onSignOut={handleSignOut} />
      ) : (
        <AdminLogin />
      )}
    </div>
  );
}

export default AdminApp;
