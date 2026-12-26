import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Search, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { listPosts, deletePost } from '@/services/blogService';
import styles from './admin.module.css';

/**
 * BlogListPage — All Blog Posts management table: title, category,
 * publication status, created/updated timestamps, and per-row actions
 * (Edit opens the editor; Delete asks for confirmation first). Drafts are
 * visible here for the allowlisted administrator only — the RLS policies
 * from migration 0006 keep them invisible to every public path.
 */

const STATUS_OPTIONS = [
  { value: '',          label: 'All statuses' },
  { value: 'draft',     label: 'Draft' },
  { value: 'published', label: 'Published' },
];

const CATEGORY_LABELS = {
  'reading-literacy': 'Reading and Literacy',
  'learning-at-home': 'Supporting Learning at Home',
  'mathematics': 'Mathematics',
  'development': 'Learning and Child Development',
  'academy-news': 'Academy News',
};

function sanitiseSearchTerm(raw) {
  return String(raw || '')
    .replace(/[^\p{L}\p{N}\s.'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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

function BlogListPage() {
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // row pending confirmation
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setListError('');
    try {
      const result = await listPosts({
        status: statusFilter,
        search: searchTerm,
      });
      setRows(result.rows);
    } catch (err) {
      setRows([]);
      setListError(err?.message || 'Blog posts could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => { load(); }, [load]);

  const applySearch = (event) => {
    event.preventDefault();
    setSearchTerm(sanitiseSearchTerm(searchInput));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    deletePost(deleteTarget.id)
      .then(() => {
        setNotice(`“${deleteTarget.title}” was deleted.`);
        setDeleteTarget(null);
        return load();
      })
      .catch((err) => setNotice(err?.message || 'The article could not be deleted.'))
      .finally(() => setDeleting(false));
  };

  return (
    <section className={styles.section} aria-label="Blog management">
      <div className={styles.sectionHeadRow}>
        <div>
          <h1 className={styles.sectionTitle}>All Blog Posts</h1>
          <p className={styles.sectionIntro}>
            Manage every article — drafts stay private until you publish them.
          </p>
        </div>
        <button type="button" className={styles.secondaryButton} onClick={load}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </div>

      <section className={styles.toolbar} aria-label="Search and filters">
        <form className={styles.searchForm} onSubmit={applySearch}>
          <div className={styles.searchWrap}>
            <Search size={16} aria-hidden="true" />
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search title or slug"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search blog posts"
            />
          </div>
          <button type="submit" className={styles.primaryButton}>Search</button>
        </form>

        <label className={styles.filterLabel}>
          Filter by status
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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
              <th scope="col">Title</th>
              <th scope="col">Category</th>
              <th scope="col">Status</th>
              <th scope="col">Created</th>
              <th scope="col">Last updated</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="6" className={styles.tableState}>Loading blog posts…</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan="6" className={styles.tableState}>No blog posts match your search.</td></tr>
            )}
            {!loading && rows.map((row) => (
              <tr key={row.id}>
                <td className={styles.titleCell}>{row.title}</td>
                <td>{CATEGORY_LABELS[row.category] || row.category}</td>
                <td>
                  <span className={`${styles.badge} ${styles[`status_${row.status}`] || ''}`}>
                    {row.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className={styles.dateCell}>{formatDateTime(row.created_at)}</td>
                <td className={styles.dateCell}>{formatDateTime(row.updated_at)}</td>
                <td>
                  <div className={styles.rowActions}>
                    <Link className={styles.iconButton} to={`/admin/blog/${row.id}/edit`}>
                      <Pencil size={16} aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className={styles.dangerButton}
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
          <div className={styles.modalCard}>
            <div className={styles.modalIcon}><AlertTriangle size={28} aria-hidden="true" /></div>
            <h2 id="delete-dialog-title" className={styles.modalTitle}>Delete this article?</h2>
            <p className={styles.modalText}>
              “{deleteTarget.title}” will be removed permanently. This cannot be undone.
            </p>
            <div className={styles.saveRow}>
              <button type="button" className={styles.dangerButton} onClick={confirmDelete} disabled={deleting}>
                <Trash2 size={16} aria-hidden="true" />
                {deleting ? 'Deleting…' : 'Yes, delete it'}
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

export default BlogListPage;
