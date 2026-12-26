import { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw, Search, Trash2, RotateCcw, AlertTriangle,
  ChevronLeft, ChevronRight, MessageCircle,
} from 'lucide-react';
import {
  fetchEnquiries, restoreEnquiry, permanentlyDeleteEnquiry,
} from '@/services/enquiriesService';
import styles from './admin.module.css';

/**
 * EnquiryTrashPage — displays soft-deleted enquiries.
 *
 * Actions available per row:
 *   • Restore — clears deleted_at via the restore_enquiry RPC; row
 *     immediately disappears from this view and returns to All Enquiries.
 *   • Permanently Delete — requires a second confirmation modal; performs a
 *     hard DELETE via the existing admin-only RLS policy from migration 0002.
 *
 * All reference numbers, submission dates, provenance and other details are
 * kept intact. The public website and anonymous visitors are unaffected.
 */

const PAGE_SIZE = 10;

function sanitiseSearchTerm(raw) {
  return String(raw || '')
    .replace(/[^\p{L}\p{N}\s.'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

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
    `Hello, this is Bloom Buds Academy regarding ${studentFirst}'s enrolment enquiry.`,
  ];
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function formatDateTime(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch { return String(value); }
}

function EnquiryTrashPage() {
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [notice, setNotice] = useState('');
  const [restoring, setRestoring] = useState(null); // id being restored
  const [deleteTarget, setDeleteTarget] = useState(null); // row pending permanent deletion
  const [deleting, setDeleting] = useState(false);

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const load = useCallback(async () => {
    setLoading(true);
    setListError('');
    try {
      const result = await fetchEnquiries({
        page, pageSize: PAGE_SIZE,
        search: searchTerm,
        trashView: true,
      });
      setRows(result.rows);
      setTotalCount(result.count);
    } catch (err) {
      setRows([]);
      setTotalCount(0);
      setListError(err?.message || 'Trash could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm]);

  useEffect(() => { load(); }, [load]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    setSearchTerm(sanitiseSearchTerm(searchInput));
  };

  const handleRestore = async (row) => {
    setNotice('');
    setRestoring(row.id);
    try {
      await restoreEnquiry(row.id);
      setRows((current) => current.filter((r) => r.id !== row.id));
      setTotalCount((c) => Math.max(0, c - 1));
      setNotice(`Registration ${row.reference} has been restored and is now back in All Enquiries.`);
    } catch (err) {
      setNotice(err?.message || 'The enquiry could not be restored.');
    } finally {
      setRestoring(null);
    }
  };

  const confirmPermanentDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice('');
    try {
      await permanentlyDeleteEnquiry(deleteTarget.id);
      setRows((current) => current.filter((r) => r.id !== deleteTarget.id));
      setTotalCount((c) => Math.max(0, c - 1));
      setNotice(`Registration ${deleteTarget.reference} has been permanently deleted.`);
    } catch (err) {
      setNotice(err?.message || 'The enquiry could not be permanently deleted.');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <section className={styles.section} aria-label="Enquiry trash">
      <div className={styles.sectionHeadRow}>
        <div>
          <h1 className={styles.sectionTitle}>Trash</h1>
          <p className={styles.sectionIntro}>
            Enquiries moved to Trash. Restore to return them to the active list, or permanently delete to remove them from the database.
          </p>
        </div>
        <button type="button" className={styles.secondaryButton} onClick={load}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </div>

      <section className={styles.toolbar} aria-label="Search trash">
        <form className={styles.searchForm} onSubmit={applySearch}>
          <div className={styles.searchWrap}>
            <Search size={16} aria-hidden="true" />
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search parent, student or REG- reference"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search trash"
            />
          </div>
          <button type="submit" className={styles.primaryButton}>Search</button>
        </form>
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
              <th scope="col">Deleted</th>
              <th scope="col">Submitted</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="7" className={styles.tableState}>Loading Trash…</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan="7" className={styles.tableState}>
                  <div style={{ display: 'grid', justifyItems: 'center', gap: '0.5rem', padding: '1rem 0' }}>
                    <Trash2 size={36} aria-hidden="true" style={{ color: '#d9c9ee' }} />
                    <strong style={{ color: '#68409a' }}>Trash is empty</strong>
                    <span style={{ color: '#7a6b90', fontSize: '0.88rem' }}>Enquiries you delete will appear here.</span>
                  </div>
                </td>
              </tr>
            )}
            {!loading && rows.map((row) => (
              <tr key={row.id}>
                <td className={styles.referenceCell}>{row.reference || '—'}</td>
                <td>{row.parent_name}</td>
                <td>{row.student_name}</td>
                <td className={styles.subjectCell}>{row.subject}</td>
                <td className={styles.dateCell}>{formatDateTime(row.deleted_at)}</td>
                <td className={styles.dateCell}>{formatDateTime(row.submitted_at)}</td>
                <td>
                  <div className={styles.rowActions}>
                    <a
                      className={styles.iconButtonWhatsApp}
                      href={adminWhatsAppHref(row)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      className={styles.iconButton}
                      disabled={restoring === row.id}
                      onClick={() => handleRestore(row)}
                    >
                      <RotateCcw size={16} aria-hidden="true" />
                      {restoring === row.id ? 'Restoring…' : 'Restore'}
                    </button>
                    <button
                      type="button"
                      className={styles.dangerButton}
                      onClick={() => setDeleteTarget(row)}
                      disabled={restoring === row.id}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Delete forever
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className={styles.pagination}>
        <button
          type="button" className={styles.secondaryButton}
          disabled={page === 0 || loading}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
        >
          <ChevronLeft size={16} aria-hidden="true" /> Previous
        </button>
        <span className={styles.pageInfo}>
          Page {page + 1} of {pageCount} · {totalCount} trashed
        </span>
        <button
          type="button" className={styles.secondaryButton}
          disabled={page + 1 >= pageCount || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next <ChevronRight size={16} aria-hidden="true" />
        </button>
      </footer>

      {deleteTarget && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="del-dialog-title">
          <div className={styles.modalCard}>
            <div className={styles.modalIcon}><AlertTriangle size={28} aria-hidden="true" /></div>
            <h2 id="del-dialog-title" className={styles.modalTitle}>Permanently delete?</h2>
            <p className={styles.modalText}>
              <strong>{deleteTarget.reference}</strong> ({deleteTarget.parent_name}) will be removed from the database permanently. This cannot be undone.
            </p>
            <div className={styles.saveRow}>
              <button type="button" className={styles.dangerButton} onClick={confirmPermanentDelete} disabled={deleting}>
                <Trash2 size={16} aria-hidden="true" />
                {deleting ? 'Deleting…' : 'Yes, delete permanently'}
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default EnquiryTrashPage;
