import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, PlusCircle, FileText } from 'lucide-react';
import { fetchEnquiryStats } from '@/services/enquiriesService';
import styles from './admin.module.css';

/**
 * AdminOverview — landing section of the admin area: enquiry summary
 * statistics plus shortcuts to the two creation workflows. All counts come
 * from RLS-gated head-count queries, so this view is empty for anyone who is
 * not an allowlisted administrator.
 */
function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchEnquiryStats()
      .then((next) => { if (mounted) setStats(next); })
      .catch((err) => { if (mounted) setError(err?.message || 'Statistics could not be loaded.'); });
    return () => { mounted = false; };
  }, []);

  const cards = stats
    ? [
        { label: 'Total enquiries', value: stats.total },
        { label: 'New enquiries', value: stats.new },
        { label: 'Contacted enquiries', value: stats.contacted },
        { label: 'Enrolled learners', value: stats.enrolled },
      ]
    : [
        { label: 'Total enquiries', value: '—' },
        { label: 'New enquiries', value: '—' },
        { label: 'Contacted enquiries', value: '—' },
        { label: 'Enrolled learners', value: '—' },
      ];

  return (
    <section className={styles.section} aria-label="Dashboard overview">
      <h1 className={styles.sectionTitle}>Dashboard</h1>
      <p className={styles.sectionIntro}>
        Summary of parent enrolment enquiries across the academy.
      </p>

      {error && <p className={styles.formError} role="alert">{error}</p>}

      <div className={styles.statsGrid}>
        {cards.map((card) => (
          <div key={card.label} className={styles.statCard}>
            <ClipboardList size={18} aria-hidden="true" />
            <span className={styles.statValue}>{card.value}</span>
            <span className={styles.statLabel}>{card.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.quickActions}>
        <Link className={styles.quickLink} to="/admin/enquiries/new">
          <PlusCircle size={18} aria-hidden="true" />
          Add an enquiry received before the website launched
        </Link>
        <Link className={styles.quickLink} to="/admin/blog/new">
          <FileText size={18} aria-hidden="true" />
          Write a new blog article
        </Link>
      </div>
    </section>
  );
}

export default AdminOverview;
