import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import AdminLogin from './AdminLogin';
import AdminShell from './AdminShell';
import AdminOverview from './AdminOverview';
import EnquiriesPage from './EnquiriesPage';
import EnquiryCreatePage from './EnquiryCreatePage';
import EnquiryTrashPage from './EnquiryTrashPage';
import BlogListPage from './BlogListPage';
import BlogEditorPage from './BlogEditorPage';
import styles from './admin.module.css';

/**
 * AdminApp — session gate and router for the private /admin area.
 *
 * Sections live as nested routes under /admin/* and render inside AdminShell
 * (permanent sidebar layout). Data confidentiality is enforced server-side by
 * Row Level Security: only emails present in public.admin_users can read or
 * mutate enquiries or blog posts. A logged-in non-admin sees an explicit
 * "not authorised" screen — never any private data.
 */
function AdminApp() {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(null); // null = still checking
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    import('@/services/supabaseClient').then(({ client }) => {
      if (!client) {
        if (mounted) { setIsAdmin(false); setReady(true); }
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
          setIsAdmin(null);
        }
      );

      return () => subscription?.unsubscribe?.();
    });

    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!session || isAdmin !== null) return;
    let mounted = true;
    import('@/services/supabaseClient').then(({ client }) => {
      if (!client) { if (mounted) setIsAdmin(false); return; }
      client.rpc('is_admin').then(({ data, error }) => {
        if (!mounted) return;
        setIsAdmin(!error && Boolean(data));
      });
    });
    return () => { mounted = false; };
  }, [session, isAdmin]);

  const handleSignOut = async () => {
    const { client } = await import('@/services/supabaseClient');
    if (client) await client.auth.signOut();
    setSession(null);
    setIsAdmin(null);
  };

  if (!ready) {
    return (
      <div className={styles.adminRoot}>
        <div className={styles.centeredNote}>Loading administration area…</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className={styles.adminRoot}>
        <AdminLogin />
      </div>
    );
  }

  if (isAdmin === false) {
    const email = session?.user?.email || 'administrator';
    return (
      <div className={styles.adminRoot}>
        <div className={styles.unauthorisedCard}>
          <ShieldAlert size={40} aria-hidden="true" />
          <h1 className={styles.unauthorisedTitle}>Not authorised</h1>
          <p className={styles.unauthorisedText}>
            You are signed in as <strong>{email}</strong>, but this account is
            not an administrator of Bloom Buds Academy. No enquiry or blog
            information is available to it.
          </p>
          <button type="button" className={styles.secondaryButton} onClick={handleSignOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminShell session={session} onSignOut={handleSignOut}>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="enquiries" element={<EnquiriesPage />} />
        <Route path="enquiries/new" element={<EnquiryCreatePage />} />
        <Route path="enquiries/trash" element={<EnquiryTrashPage />} />
        <Route path="enquiries/status/:status" element={<EnquiriesPage />} />
        <Route path="blog" element={<BlogListPage />} />
        <Route path="blog/new" element={<BlogEditorPage />} />
        <Route path="blog/:id/edit" element={<BlogEditorPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminShell>
  );
}

export default AdminApp;
