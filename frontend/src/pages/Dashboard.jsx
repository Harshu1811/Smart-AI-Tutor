import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, FileQuestion, BarChart3, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const quickActions = [
    { icon: MessageSquare, label: 'Ask AI Tutor', sub: 'Get instant, personalized explanations', path: '/chat' },
    { icon: FileQuestion, label: 'Take a Quiz', sub: 'Test your knowledge with AI quizzes', path: '/quiz' },
    { icon: BarChart3, label: 'View Progress', sub: 'Track your learning analytics', path: '/progress' },
  ];

  const statCards = [
    { icon: '🎯', label: 'Your Level', value: user?.preferred_level?.toUpperCase() || 'BEGINNER' },
    { icon: '⚠️', label: 'Weak Topics', value: user?.weak_topics?.length || 0 },
    { icon: '💡', label: 'Interests', value: user?.interests?.length || 0 },
  ];

  return (
    <div className="fade-in">
      {/* Hero greeting */}
      <div className="dashboard-hero">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="stagger-1">
            Good {getGreeting()},{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}!</span> 👋
          </h1>
          <p className="stagger-2" style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: 440 }}>
            Ready to learn something amazing today? Your AI tutor is here to help you master any topic.
          </p>
        </div>
        <div className="hero-emoji stagger-3">🧠</div>
      </div>

      {/* Stats */}
      <div className="stats-grid stagger-2">
        {statCards.map((s, i) => (
          <div key={s.label} className={`stat-card stagger-${i + 2}`}>
            <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.06)', fontSize: '1.3rem' }}>
              {s.icon}
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-title stagger-3">⚡ Quick Actions</div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '1.1rem',
        marginBottom: '2rem'
      }}>
        {quickActions.map(({ icon: Icon, label, sub, path }, i) => (
          <button
            key={path}
            className={`quick-action-card stagger-${i + 3}`}
            onClick={() => navigate(path)}
          >
            <div className="quick-action-icon" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <Icon size={22} color="var(--text-primary)" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{label}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.5 }}>{sub}</div>
            </div>
            <ArrowRight
              size={16}
              style={{
                position: 'absolute',
                bottom: '1.25rem',
                right: '1.25rem',
                color: 'var(--text-muted)',
                opacity: 0,
                transform: 'translateX(-8px)',
                transition: 'all 0.3s ease',
              }}
              className="action-arrow"
            />
          </button>
        ))}
      </div>

      {/* Weak topics alert */}
      {user?.weak_topics?.length > 0 && (
        <div className="alert-banner stagger-5" style={{
          marginTop: '0.5rem',
          background: 'rgba(255, 240, 200, 0.04)',
          border: '1px solid rgba(255, 240, 200, 0.12)',
        }}>
          <span className="alert-icon">⚠️</span>
          <div>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem', fontSize: '0.95rem' }}>
              Areas Needing Revision
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '0.7rem', lineHeight: 1.7 }}>
              Our AI has detected the following weak areas based on your quiz performance:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {user.weak_topics.slice(0, 6).map((t) => (
                <span key={t} className="badge badge-warning">{t.slice(0, 40)}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}
