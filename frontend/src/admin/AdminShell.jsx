import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Inbox, PlusCircle, Sparkles, PhoneCall,
  GraduationCap, FileText, LogOut, Menu, X, Trash2,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import styles from './admin.module.css';

/**
 * AdminShell — permanent left sidebar layout for every /admin section,
 * in the spirit of the Django admin: grouped navigation, clear active-item
 * highlight, brand purple with white/yellow accents, and a collapsible
 * drawer on small screens. Children render into the main content pane.
 */

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { to: '/admin', icon: LayoutDashboard, text: 'Dashboard',
        active: (p) => p === '/admin' },
    ],
  },
  {
    label: 'Enquiry Management',
    items: [
      { to: '/admin/enquiries', icon: Inbox, text: 'All Enquiries',
        active: (p) => p.startsWith('/admin/enquiries')
          && p !== '/admin/enquiries/new'
          && p !== '/admin/enquiries/trash'
          && !p.startsWith('/admin/enquiries/status/') },
      { to: '/admin/enquiries/new', icon: PlusCircle, text: 'Add Enquiry',
        active: (p) => p === '/admin/enquiries/new' },
      { to: '/admin/enquiries/status/new', icon: Sparkles, text: 'New Enquiries',
        active: (p) => p === '/admin/enquiries/status/new' },
      { to: '/admin/enquiries/status/contacted', icon: PhoneCall, text: 'Contacted',
        active: (p) => p === '/admin/enquiries/status/contacted' },
      { to: '/admin/enquiries/status/enrolled', icon: GraduationCap, text: 'Enrolled',
        active: (p) => p === '/admin/enquiries/status/enrolled' },
      { to: '/admin/enquiries/trash', icon: Trash2, text: 'Trash',
        active: (p) => p === '/admin/enquiries/trash' },
    ],
  },
  {
    label: 'Blog Management',
    items: [
      { to: '/admin/blog', icon: FileText, text: 'All Blog Posts',
        active: (p) => p.startsWith('/admin/blog') && p !== '/admin/blog/new' },
      { to: '/admin/blog/new', icon: PlusCircle, text: 'Add Blog Post',
        active: (p) => p === '/admin/blog/new' },
    ],
  },
];

function AdminShell({ session, onSignOut, children }) {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const email = session?.user?.email || 'administrator';

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className={styles.shell}>
      {drawerOpen && (
        <button
          type="button"
          className={styles.drawerOverlay}
          aria-label="Close navigation"
          onClick={closeDrawer}
        />
      )}

      <aside className={`${styles.sidebar} ${drawerOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarBrand}>
          <img className={styles.sidebarLogo} src={BRAND.LOGO} alt={BRAND.LOGO_ALT} />
          <div>
            <p className={styles.sidebarKicker}>Bloom Buds Academy</p>
            <p className={styles.sidebarTitle}>Administration</p>
          </div>
          <button
            type="button"
            className={styles.drawerClose}
            aria-label="Close navigation"
            onClick={closeDrawer}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.sidebarNav} aria-label="Administration">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className={styles.navGroup}>
              <p className={styles.navGroupLabel}>{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.active(pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={isActive ? styles.navItemActive : styles.navItem}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={closeDrawer}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{item.text}</span>
                  </Link>
                );
              })}
            </div>
          ))}

          <div className={styles.navGroup}>
            <p className={styles.navGroupLabel}>Account</p>
            <button type="button" className={styles.navItem} onClick={onSignOut}>
              <LogOut size={17} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <p className={styles.sidebarFooter}>{email}</p>
      </aside>

      <div className={styles.shellMain}>
        <header className={styles.shellTopbar}>
          <button
            type="button"
            className={styles.hamburger}
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <p className={styles.topbarTitle}>Bloom Buds Academy — Administration</p>
        </header>
        <main className={styles.shellContent}>{children}</main>
      </div>
    </div>
  );
}

export default AdminShell;
