import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshCw, LogOut, Search, ChevronLeft, ChevronRight,
  Eye, MessageCircle, ShieldAlert, ClipboardList,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import styles from './admin.module.css';

/**
 * AdminDashboard — private enquiries management view.
 *
 * All data flows through the Supabase client with the signed-in admin's JWT;
 * Row Level Security on the public.enquiries table permits these reads and
 * status updates ONLY for emails in the admin allowlist. A logged-in
 * non-admin receives empty/error responses — rendered here as an explicit
 * "not authorised" screen with sign-out, never as silent data exposure.
 *
 * Nothing in this component logs enquiry payloads to the console.
 */

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: '',        label: 'All statuses' },
  { value: 'new',     label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'enrolled', label: 'Enrolled' },
  { value: 'closed',  label: 'Closed' },
];

const STATUS_LABELS = {
  new: 'New', reviewed: 'Reviewed', contacted: 'Contacted',
  enrolled: 'Enrolled', closed: 'Closed',
};

/** Keep only characters that are safe inside PostgREST ilike patterns. */
function sanitiseSearchTerm(raw) {
  return String(raw || '')
    .replace(/[^\p{L}\p{N}\s.'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalise a stored WhatsApp number to wa.me digits (Nigeria-aware). */
function normaliseWhatsApp(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('234')) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return `234${digits.slice(1)}`;
  return digits;
}

function adminWhatsAppHref(enquiry) {
  const number = normaliseWhatsApp(enquiry?.whatsapp_number);
  const studentFirst = String(enquiry?.student_name || '').trim().split(/\s+/)[0] || 'your child';
  const lines = [
    'BLOOM BUDS ACADEMY — ENROLMENT FOLLOW-UP',
    '',
    `Registration Reference: ${enquiry?.reference || ''}`,
    `Student: ${enquiry?.student_name || ''}`,
    `Programme: ${enquiry?.subject || ''}`,
    '',
    `Hello, this is Bloom Buds Academy regarding ${studentFirst}'s enrolment enquiry. We would love to discuss the next steps with you.`,
  ];
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function formatDateTime(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return String(value);
  }
}

function AdminDashboard({ session, onSignOut }) {
  const [isAdmin, setIsAdmin] = useState(null); // null = checking
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [listError, setListError] = useState('');

  const adminEmail = session?.user?.email || 'administrator';
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const supabase = useMemo(async () => (await import('@/services/supabaseClient')).client, []);

  /** Confirm allowlist membership — drives the "not authorised" screen. */
  useEffect(() => {
    let mounted = true;
    supabase.then((client) => {
      if (!client) {
        if (mounted) setIsAdmin(false);
        return;
      }
      client.rpc('is_admin').then(({ data, error }) => {
        if (!mounted) return;
        setIsAdmin(!error && Boolean(data));
      });
    });
    return () => { mounted = false; };
  }, [supabase]);

  /** Stats: exact head counts per status, under the same admin-only RLS. */
  const loadStats = useCallback(async () => {
    const client = await supabase;
    if (!client) return;
    const statuses = ['new', 'reviewed', 'contacted', 'enrolled', 'closed'];
    const results = await Promise.all([
      client.from('enquiries').select('id', { head: true, count: 'exact' }),
      ...statuses.map((s) => client.from('enquiries').select('id', { head: true, count: 'exact' }).eq('status', s)),
    ]);
    const total = results[0].count ?? 0;
    const byStatus = {};
    statuses.forEach((s, i) => { byStatus[s] = results[i + 1].count ?? 0; });
    setStats({ total, ...byStatus });
  }, [supabase]);

  /** Paged enquiries list with server-side search + status filter. */
  const loadRows = useCallback(async () => {
    setLoading(true);
    setListError('');
    try {
      const client = await supabase;
      if (!client) throw new Error('Supabase is not configured for this deployment.');

      let query = client
        .from('enquiries')
        .select('*', { count: 'exact' })
        .order('submitted_at', { ascending: false });

      if (statusFilter) query = query.eq('status', statusFilter);

      const term = sanitiseSearchTerm(searchTerm);
      if (term) {
        const escaped = term.replace(/[%_,()]/g, ' ');
        const pattern = `%${escaped}%`;
        query = query.or(
          `parent_name.ilike.${pattern},student_name.ilike.${pattern},reference.ilike.${pattern}`
        );
      }

      const { data, error, count } = await query.range(
        page * PAGE_SIZE,
        page * PAGE_SIZE + PAGE_SIZE - 1
      );

      if (error) throw error;

      setRows(Array.isArray(data) ? data : []);
      setTotalCount(typeof count === 'number' ? count : (data?.length ?? 0));
    } catch (err) {
      setRows([]);
      setTotalCount(0);
      setListError(err?.message || 'Enquiries could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [supabase, page, statusFilter, searchTerm]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadRows(); }, [loadRows]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    setSearchTerm(sanitiseSearchTerm(searchInput));
  };

  const changeStatus = async (row, nextStatus) => {
    if (!row || row.status === nextStatus) return;
    setNotice('');
    try {
      const client = await supabase;
      const { error } = await client
        .from('enquiries')
        .update({ status: nextStatus })
        .eq('id', row.id);

      if (error) throw error;

      setRows((current) => current.map((r) => (
        r.id === row.id ? { ...r, status: nextStatus } : r
      )));
      setNotice(`Registration ${row.reference} updated to “${STATUS_LABELS[nextStatus] || nextStatus}”.`);
      loadStats();
    } catch (err) {
      setNotice(err?.message || 'The status could not be updated.');
    }
  };

  if (isAdmin === false) {
    return (
      <div className={styles.dashboardShell}>
        <div className={styles.unauthorisedCard}>
          <ShieldAlert size={40} aria-hidden="true" />
          <h1 className={styles.unauthorisedTitle}>Not authorised</h1>
          <p className={styles.unauthorisedText}>
            You are signed in as <strong>{adminEmail}</strong>, but this account is
            not an administrator of Bloom Buds Academy. No enquiry information is
            available to it.
          </p>
          <button type="button" className={styles.secondaryButton} onClick={onSignOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: 'Total enquiries', value: stats.total },
        { label: 'New enquiries', value: stats.new },
        { label: 'Contacted enquiries', value: stats.contacted },
        { label: 'Enrolled learners', value: stats.enrolled },
      ]
    : Array.from({ length: 4 }, () => ({ label: 'Loading…', value: '—' }));

  return (
    <div className={styles.dashboardShell}>
      <header className={styles.dashboardHeader}>
        <div className={styles.dashboardBrand}>
          <img className={styles.dashboardLogo} src={BRAND.LOGO} alt={BRAND.LOGO_ALT} />
          <div>
            <p className={styles.dashboardKicker}>Bloom Buds Academy</p>
            <h1 className={styles.dashboardTitle}>Enrolment Enquiries</h1>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => { loadStats(); loadRows(); }}
          >
            <RefreshCw size={16} aria-hidden="true" /> Refresh
          </button>
          <button type="button" className={styles.secondaryButton} onClick={onSignOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </header>

      <section className={styles.statsGrid} aria-label="Enquiry statistics">
        {statCards.map((card) => (
          <div key={card.label} className={styles.statCard}>
            <ClipboardList size={18} aria-hidden="true" />
            <span className={styles.statValue}>{card.value}</span>
            <span className={styles.statLabel}>{card.label}</span>
          </div>
        ))}
      </section>

      <section className={styles.toolbar} aria-label="Search and filters">
        <form className={styles.searchForm} onSubmit={applySearch}>
          <div className={styles.searchWrap}>
            <Search size={16} aria-hidden="true" />
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search parent, student or REG- reference"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search enquiries"
            />
          </div>
          <button type="submit" className={styles.primaryButton}>Search</button>
        </form>

        <label className={styles.filterLabel}>
          Filter by status
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => { setPage(0); setStatusFilter(e.target.value); }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </section>

      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {listError && <p className={styles.formError} role="alert">{listError}</p>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Parent</th>
              <th scope="col">Student</th>
              <th scope="col">Programme</th>
              <th scope="col">Status</th>
              <th scope="col">Submitted</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="7" className={styles.tableState}>Loading enquiries…</td></tr>
            )}

            {!loading && rows.length === 0 && (
              <tr><td colSpan="7" className={styles.tableState}>No enquiries match your search.</td></tr>
            )}

            {!loading && rows.map((row) => {
              const expanded = expandedId === row.id;
              return (
                <Fragment key={row.id}>
                  <tr className={expanded ? styles.rowActive : undefined}>
                    <td className={styles.referenceCell}>{row.reference || '—'}</td>
                    <td>{row.parent_name}</td>
                    <td>{row.student_name}</td>
                    <td className={styles.subjectCell}>{row.subject}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[`status_${row.status}`] || ''}`}>
                        {STATUS_LABELS[row.status] || row.status}
                      </span>
                    </td>
                    <td className={styles.dateCell}>{formatDateTime(row.submitted_at)}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.iconButton}
                          onClick={() => setExpandedId(expanded ? null : row.id)}
                          aria-expanded={expanded}
                        >
                          <Eye size={16} aria-hidden="true" />
                          {expanded ? 'Hide' : 'View'}
                        </button>
                        <a
                          className={styles.iconButtonWhatsApp}
                          href={adminWhatsAppHref(row)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle size={16} aria-hidden="true" />
                          WhatsApp
                        </a>
                      </div>
                    </td>
                  </tr>

                  {expanded && (
                    <tr className={styles.detailRow}>
                      <td colSpan="7">
                        <dl className={styles.detailGrid}>
                          <div><dt>Reference</dt><dd>{row.reference}</dd></div>
                          <div><dt>Status</dt>
                            <dd>
                              <select
                                className={styles.select}
                                value={row.status}
                                onChange={(e) => changeStatus(row, e.target.value)}
                                aria-label={`Status for ${row.reference}`}
                              >
                                {STATUS_OPTIONS.filter((o) => o.value).map((option) => (
                                  <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                              </select>
                            </dd>
                          </div>
                          <div><dt>Parent / guardian</dt><dd>{row.parent_name}</dd></div>
                          <div><dt>Email</dt><dd><a href={`mailto:${row.email}`}>{row.email}</a></dd></div>
                          <div><dt>WhatsApp number</dt><dd>{row.whatsapp_number}</dd></div>
                          <div><dt>Student</dt><dd>{row.student_name}</dd></div>
                          <div><dt>Age</dt><dd>{row.child_age}</dd></div>
                          <div><dt>Grade / year group</dt><dd>{row.child_grade}</dd></div>
                          <div><dt>Country</dt><dd>{row.country}</dd></div>
                          <div><dt>Programme required</dt><dd>{row.subject}</dd></div>
                          <div><dt>Curriculum</dt><dd>{row.curriculum || 'Not specified'}</dd></div>
                          <div><dt>Preferred schedule</dt><dd>{row.preferred_schedule || 'Not specified'}</dd></div>
                          <div className={styles.detailWide}><dt>Support goals</dt><dd>{row.support_goals}</dd></div>
                          <div><dt>Submitted</dt><dd>{formatDateTime(row.submitted_at)}</dd></div>
                          <div><dt>Last updated</dt><dd>{formatDateTime(row.updated_at)}</dd></div>
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className={styles.pagination}>
        <button
          type="button"
          className={styles.secondaryButton}
          disabled={page === 0 || loading}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
        >
          <ChevronLeft size={16} aria-hidden="true" /> Previous
        </button>
        <span className={styles.pageInfo}>
          Page {page + 1} of {pageCount} · {totalCount} enquiry{totalCount === 1 ? '' : 'ies'}
        </span>
        <button
          type="button"
          className={styles.secondaryButton}
          disabled={page + 1 >= pageCount || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next <ChevronRight size={16} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}

export default AdminDashboard;
