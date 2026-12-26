import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  RefreshCw, Search, ChevronLeft, ChevronRight, Eye,
  MessageCircle, Pencil, Check, X, Trash2,
} from 'lucide-react';
import { fetchEnquiries, updateEnquiry, trashEnquiry } from '@/services/enquiriesService';
import styles from './admin.module.css';

/**
 * EnquiriesPage — full enquiry management table (search, status filter,
 * pagination, expandable details, inline editing of enquiry information and
 * status updates, WhatsApp follow-up links).
 *
 * Reads and writes run with the signed-in admin's JWT and succeed only for
 * allowlisted administrators under the RLS policies from migration 0002.
 * The reference number and original submission timestamp are never editable:
 * edits send only the enquiry information fields, so the server keeps both
 * untouched (the reference is additionally trigger-enforced as immutable).
 */

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: '',          label: 'All statuses' },
  { value: 'new',       label: 'New' },
  { value: 'reviewed',   label: 'Reviewed' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'enrolled',   label: 'Enrolled' },
  { value: 'closed',    label: 'Closed' },
];

const STATUS_LABELS = {
  new: 'New', reviewed: 'Reviewed', contacted: 'Contacted',
  enrolled: 'Enrolled', closed: 'Closed',
};

const EDITABLE_FIELDS = [
  'parent_name', 'email', 'whatsapp_number',
  'student_name', 'child_age', 'child_grade', 'country',
  'subject', 'curriculum', 'support_goals', 'preferred_schedule',
];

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

function EnquiriesPage() {
  const { status: routeStatus } = useParams();
  const presetStatus = ['new', 'contacted', 'enrolled'].includes(routeStatus) ? routeStatus : '';

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState(presetStatus);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [trashTarget, setTrashTarget] = useState(null);
  const [trashing, setTrashing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [listError, setListError] = useState('');

  useEffect(() => {
    setPage(0);
    setStatusFilter(presetStatus);
  }, [presetStatus]);

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const load = useCallback(async () => {
    setLoading(true);
    setListError('');
    try {
      const result = await fetchEnquiries({
        page, pageSize: PAGE_SIZE,
        status: statusFilter, search: searchTerm,
        trashView: false,
      });
      setRows(result.rows);
      setTotalCount(result.count);
    } catch (err) {
      setRows([]);
      setTotalCount(0);
      setListError(err?.message || 'Enquiries could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchTerm]);

  useEffect(() => { load(); }, [load]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    setSearchTerm(sanitiseSearchTerm(searchInput));
  };

  const confirmTrash = async () => {
    if (!trashTarget) return;
    setTrashing(true);
    setNotice('');
    try {
      await trashEnquiry(trashTarget.id);
      setRows((current) => current.filter((r) => r.id !== trashTarget.id));
      setTotalCount((c) => Math.max(0, c - 1));
      setNotice(`Registration ${trashTarget.reference} moved to Trash.`);
    } catch (err) {
      setNotice(err?.message || 'The enquiry could not be moved to Trash.');
    } finally {
      setTrashing(false);
      setTrashTarget(null);
    }
  };

  const changeStatus = async (row, nextStatus) => {
    if (!row || row.status === nextStatus) return;
    setNotice('');
    try {
      await updateEnquiry(row.id, { status: nextStatus });
      setRows((current) => current.map((r) => (
        r.id === row.id ? { ...r, status: nextStatus } : r
      )));
      setNotice(`Registration ${row.reference} updated to “${STATUS_LABELS[nextStatus] || nextStatus}”.`);
    } catch (err) {
      setNotice(err?.message || 'The status could not be updated.');
    }
  };

  const beginEdit = (row) => {
    setNotice('');
    setDraft(EDITABLE_FIELDS.reduce((acc, key) => ({ ...acc, [key]: String(row[key] ?? '') }), {}));
    setEditingId(row.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const saveEdit = async (row) => {
    if (!draft) return;
    setNotice('');
    try {
      const patch = {};
      EDITABLE_FIELDS.forEach((key) => {
        const value = String(draft[key] ?? '').trim();
        if (key === 'child_age') patch[key] = Number(value);
        else patch[key] = value;
      });
      // Only information fields are sent — reference, submitted_at and
      // provenance stay server-controlled and untouched.
      await updateEnquiry(row.id, patch);
      setRows((current) => current.map((r) => (
        r.id === row.id ? { ...r, ...patch } : r
      )));
      setEditingId(null);
      setDraft(null);
      setNotice(`Registration ${row.reference} was updated. Its reference number and submission date are unchanged.`);
    } catch (err) {
      setNotice(err?.message || 'The enquiry could not be updated.');
    }
  };

  const updateDraft = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <section className={styles.section} aria-label="Enquiry management">
      <div className={styles.sectionHeadRow}>
        <div>
          <h1 className={styles.sectionTitle}>All Enquiries</h1>
          <p className={styles.sectionIntro}>
            Search, open and manage every parent enrolment enquiry.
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
              <th scope="col">Source</th>
              <th scope="col">Status</th>
              <th scope="col">Submitted</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="8" className={styles.tableState}>Loading enquiries…</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan="8" className={styles.tableState}>No enquiries match your search.</td></tr>
            )}
            {!loading && rows.map((row) => {
              const expanded = expandedId === row.id;
              const editing = editingId === row.id && Boolean(draft);
              const sourceLabel = row.created_via === 'admin' ? 'Admin entry' : 'Website';
              return (
                <TableRows
                  key={row.id}
                  row={row}
                  expanded={expanded}
                  editing={editing}
                  draft={draft}
                  sourceLabel={sourceLabel}
                  onToggleExpand={() => (editing ? null : setExpandedId(expanded ? null : row.id))}
                  onBeginEdit={() => beginEdit(row)}
                  onCancelEdit={cancelEdit}
                  onSaveEdit={() => saveEdit(row)}
                  onDraftChange={updateDraft}
                  onStatusChange={(next) => changeStatus(row, next)}
                  onTrash={() => setTrashTarget(row)}
                />
              );
            })}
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
          Page {page + 1} of {pageCount} · {totalCount} enquiry{totalCount === 1 ? '' : 'ies'}
        </span>
        <button
          type="button" className={styles.secondaryButton}
          disabled={page + 1 >= pageCount || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next <ChevronRight size={16} aria-hidden="true" />
        </button>
      </footer>

      {trashTarget && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="trash-dialog-title">
          <div className={styles.modalCard}>
            <div className={styles.modalIcon} style={{ background: '#fff4d6', color: '#8a6a00' }}>
              <Trash2 size={28} aria-hidden="true" />
            </div>
            <h2 id="trash-dialog-title" className={styles.modalTitle}>Move to Trash?</h2>
            <p className={styles.modalText}>
              Registration <strong>{trashTarget.reference}</strong> ({trashTarget.parent_name}) will be moved to Trash. You can restore it later.
            </p>
            <div className={styles.saveRow}>
              <button type="button" className={styles.dangerButton} onClick={confirmTrash} disabled={trashing}>
                <Trash2 size={16} aria-hidden="true" />
                {trashing ? 'Moving…' : 'Move to Trash'}
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setTrashTarget(null)} disabled={trashing}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function TableRows({
  row, expanded, editing, draft, sourceLabel,
  onToggleExpand, onBeginEdit, onCancelEdit, onSaveEdit, onDraftChange, onStatusChange, onTrash,
}) {
  return (
    <>
      <tr className={expanded ? styles.rowActive : undefined}>
        <td className={styles.referenceCell}>{row.reference || '—'}</td>
        <td>{row.parent_name}</td>
        <td>{row.student_name}</td>
        <td className={styles.subjectCell}>{row.subject}</td>
        <td>
          <span className={`${styles.badge} ${row.created_via === 'admin' ? styles.status_reviewed : styles.status_new}`}>
            {sourceLabel}
          </span>
        </td>
        <td>
          <span className={`${styles.badge} ${styles[`status_${row.status}`] || ''}`}>
            {STATUS_LABELS[row.status] || row.status}
          </span>
        </td>
        <td className={styles.dateCell}>{formatDateTime(row.submitted_at)}</td>
        <td>
          <div className={styles.rowActions}>
            <button type="button" className={styles.iconButton} onClick={onToggleExpand} aria-expanded={expanded}>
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
            <button type="button" className={styles.dangerButton} onClick={onTrash}>
              <Trash2 size={16} aria-hidden="true" />
              Trash
            </button>
          </div>
        </td>
      </tr>

      {expanded && (
        <tr className={styles.detailRow}>
          <td colSpan="8">
            {editing ? (
              <div className={styles.editForm}>
                <h2 className={styles.editFormTitle}>Edit enquiry {row.reference}</h2>
                <p className={styles.editFormNote}>
                  The reference number, submission date and source stay unchanged — only the enquiry details are editable.
                </p>
                <div className={styles.editGrid}>
                  <label className={styles.label}>Parent / guardian
                    <input className={styles.input} value={draft?.parent_name || ''}
                      onChange={(e) => onDraftChange('parent_name', e.target.value)} />
                  </label>
                  <label className={styles.label}>Email
                    <input className={styles.input} value={draft?.email || ''}
                      onChange={(e) => onDraftChange('email', e.target.value)} />
                  </label>
                  <label className={styles.label}>WhatsApp number
                    <input className={styles.input} value={draft?.whatsapp_number || ''}
                      onChange={(e) => onDraftChange('whatsapp_number', e.target.value)} />
                  </label>
                  <label className={styles.label}>Student&apos;s full name
                    <input className={styles.input} value={draft?.student_name || ''}
                      onChange={(e) => onDraftChange('student_name', e.target.value)} />
                  </label>
                  <label className={styles.label}>Child&apos;s age
                    <input className={styles.input} type="number" min="2" max="20" value={draft?.child_age || ''}
                      onChange={(e) => onDraftChange('child_age', e.target.value)} />
                  </label>
                  <label className={styles.label}>Grade / year group
                    <input className={styles.input} value={draft?.child_grade || ''}
                      onChange={(e) => onDraftChange('child_grade', e.target.value)} />
                  </label>
                  <label className={styles.label}>Country
                    <input className={styles.input} value={draft?.country || ''}
                      onChange={(e) => onDraftChange('country', e.target.value)} />
                  </label>
                  <label className={styles.label}>Programme / subject
                    <input className={styles.input} value={draft?.subject || ''}
                      onChange={(e) => onDraftChange('subject', e.target.value)} />
                  </label>
                  <label className={styles.label}>Curriculum
                    <input className={styles.input} value={draft?.curriculum || ''}
                      onChange={(e) => onDraftChange('curriculum', e.target.value)} />
                  </label>
                  <label className={styles.label}>Preferred schedule
                    <input className={styles.input} value={draft?.preferred_schedule || ''}
                      onChange={(e) => onDraftChange('preferred_schedule', e.target.value)} />
                  </label>
                </div>
                <label className={styles.label}>Support goals
                  <textarea className={`${styles.input} ${styles.textarea}`}
                    rows="4" value={draft?.support_goals || ''}
                    onChange={(e) => onDraftChange('support_goals', e.target.value)} />
                </label>
                <div className={styles.saveRow}>
                  <button type="button" className={styles.primaryButton} onClick={onSaveEdit}>
                    <Check size={16} aria-hidden="true" /> Save changes
                  </button>
                  <button type="button" className={styles.secondaryButton} onClick={onCancelEdit}>
                    <X size={16} aria-hidden="true" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <dl className={styles.detailGrid}>
                  <div><dt>Reference</dt><dd>{row.reference}</dd></div>
                  <div><dt>Source</dt><dd>{sourceLabel}</dd></div>
                  <div><dt>Status</dt>
                    <dd>
                      <select className={styles.select} value={row.status} onChange={(e) => onStatusChange(e.target.value)}
                        aria-label={`Status for ${row.reference}`}>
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
                <div className={styles.saveRow}>
                  <button type="button" className={styles.secondaryButton} onClick={onBeginEdit}>
                    <Pencil size={16} aria-hidden="true" /> Edit enquiry details
                  </button>
                </div>
              </>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export default EnquiriesPage;
