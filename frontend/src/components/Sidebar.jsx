import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, MessageSquare, FileQuestion,
  BarChart3, User, LogOut, Sparkles
} from 'lucide-react';

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat', icon: MessageSquare, label: 'AI Tutor Chat' },
  { to: '/quiz', icon: FileQuestion, label: 'Quiz Arena' },
  { to: '/progress', icon: BarChart3, label: 'Analytics' },
  { to: '/profile', icon: User, label: 'My Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🧠</div>
        <div>
          <span>AI Tutor</span>
          <div style={{
            fontSize: '0.62rem',
            fontWeight: 500,
            color: 'var(--text-muted)',
            marginTop: '0rem',
            letterSpacing: '0.05em',
            fontFamily: 'Inter, sans-serif',
          }}>
            Personalized Learning
          </div>
        </div>
      </div>

      <div className="nav-section-label">Navigation</div>

      {links.map(({ to, icon: Icon, label }, index) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          <Icon size={18} />
          {label}
          {to === '/chat' && (
            <Sparkles size={12} style={{ 
              marginLeft: 'auto', 
              opacity: 0.4,
              color: 'var(--text-muted)' 
            }} />
          )}
        </NavLink>
      ))}

      <div className="sidebar-footer">
        <div className="sidebar-user-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <div style={{
              width: 38, height: 38, borderRadius: '50%',
              background: 'var(--gradient-hero)',
              display: 'grid', placeItems: 'center',
              fontSize: '0.85rem', fontWeight: 800, color: '#000',
              flexShrink: 0,
              boxShadow: '0 0 15px rgba(255,255,255,0.08)',
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{
                fontSize: '0.85rem', fontWeight: 600,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                color: 'var(--text-primary)',
              }}>
                {user?.name}
              </div>
              <div style={{
                fontSize: '0.7rem', color: 'var(--text-muted)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {user?.email}
              </div>
            </div>
          </div>
        </div>
        <button
          className="nav-item"
          style={{ width: '100%', color: 'var(--accent-danger)' }}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
