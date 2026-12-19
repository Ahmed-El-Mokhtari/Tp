import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  const out = async () => {
    await signOut();
    nav('/login', { replace: true });
  };
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Mon compte';
  const initials = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || user?.email?.[0]?.toUpperCase() || 'A';

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar" aria-label="Navigation principale">
        <div className="brand dash-brand"><i className="bi bi-basket"></i> Luminary <span>CMS</span></div>

        <p className="dash-sidebar-label">ESPACE CLIENT</p>
        <nav className="dash-nav">
          <NavLink to="/dashboard" end className="dash-nav-link" aria-current="page">
            <i className="bi bi-grid-1x2" />
            <span>Tableau de bord</span>
          </NavLink>
          <a className="dash-nav-link" href="#profile-card">
            <i className="bi bi-person" />
            <span>Mon profil</span>
          </a>
        </nav>

        <div className="dash-sidebar-footer">
          <button type="button" className="dash-logout" onClick={out}>
            <i className="bi bi-box-arrow-left" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <p className="dash-topbar-caption"></p>
            <p className="dash-topbar-title"></p>
          </div>
          <div className="dash-user-chip">
            <span className="dash-avatar" aria-hidden="true">{initials}</span>
            <span className="dash-user-name">{fullName}</span>
          </div>
        </header>

        <main className="dash-content">
          

          
        </main>
      </div>
    </div>
  );
}
