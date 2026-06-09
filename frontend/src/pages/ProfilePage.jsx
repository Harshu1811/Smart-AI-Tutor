import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { User, BookOpen, Target, Star, Save, CheckCircle, Mail, GraduationCap, Shield } from 'lucide-react';

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const INTEREST_OPTIONS = [
  'Mathematics', 'Physics', 'Chemistry', 'Programming',
  'Data Structures & Algorithms', 'Database Systems',
  'Computer Networks', 'Operating Systems', 'Software Engineering',
  'AI & Machine Learning', 'Cyber Security', 'Web Development',
  'Cloud Computing', 'Electronics & Communication',
  'Thermodynamics', 'Fluid Mechanics', 'Engineering Mechanics'
];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    grade: user?.grade || '',
    preferred_level: user?.preferred_level || 'beginner',
    interests: user?.interests || [],
  });
  const [saving, setSaving] = useState(false);

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const toggleInterest = (interest) => {
    setForm(p => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter(i => i !== interest)
        : [...p.interests, interest]
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/profile/', form);
      await refreshUser();
      toast.success('Profile updated! ✅');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>👤 My Profile</h1>
        <p>Manage your learning preferences and account details</p>
      </div>

      {/* Two-column layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '1.25rem',
        alignItems: 'start',
      }}>
        {/* LEFT COLUMN — Profile card (sticky) */}
        <div style={{ position: 'sticky', top: '1.75rem' }}>
          <div className="glass-card stagger-1" style={{
            textAlign: 'center', padding: '2rem 1.5rem',
          }}>
            <div className="profile-avatar" style={{ margin: '0 auto 1rem' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {user?.name}
            </h2>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.3rem'
            }}>
              <Mail size={13} />
              {user?.email}
            </div>
            <div style={{
              marginTop: '0.85rem', display: 'flex', gap: '0.4rem',
              flexWrap: 'wrap', justifyContent: 'center',
            }}>
              <span className="badge badge-primary">
                <Shield size={11} style={{ marginRight: '0.25rem' }} />
                {user?.preferred_level}
              </span>
              {user?.grade && (
                <span className="badge badge-success">
                  <GraduationCap size={11} style={{ marginRight: '0.25rem' }} />
                  {user.grade}
                </span>
              )}
            </div>

            {/* Quick stats */}
            <div style={{
              marginTop: '1.25rem', paddingTop: '1rem',
              borderTop: '1px solid var(--border)',
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem', textAlign: 'center',
            }}>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
                  {user?.interests?.length || 0}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Interests</div>
              </div>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
                  {user?.weak_topics?.length || 0}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Weak Areas</div>
              </div>
            </div>
          </div>

          {/* Weak Topics (below profile card) */}
          {user?.weak_topics?.length > 0 && (
            <div className="glass-card stagger-3" style={{ marginTop: '1.25rem' }}>
              <h3 style={{
                marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif',
              }}>
                <BookOpen size={16} color="var(--text-secondary)" /> Weak Areas
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.7rem', lineHeight: 1.5 }}>
                Detected from quiz performance
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {user.weak_topics.map((t, i) => (
                  <span key={i} className="badge badge-warning">{t.slice(0, 40)}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — Settings */}
        <div>
          {/* Personal Info */}
          <div className="glass-card stagger-2" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{
              marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.95rem', fontFamily: 'Outfit, sans-serif',
            }}>
              <User size={18} color="var(--text-secondary)" /> Personal Info
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input name="name" className="form-input" value={form.name} onChange={handle} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Grade / Year</label>
                <input name="grade" className="form-input" placeholder="e.g. 12th / B.Tech 3rd Year" value={form.grade} onChange={handle} />
              </div>
            </div>
          </div>

          {/* Learning Level */}
          <div className="glass-card stagger-3" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{
              marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.95rem', fontFamily: 'Outfit, sans-serif',
            }}>
              <Target size={18} color="var(--text-secondary)" /> Learning Level
            </h3>
            <div className="level-selector">
              {LEVELS.map(l => (
                <button
                  key={l}
                  className={`level-btn${form.preferred_level === l ? ' active' : ''}`}
                  onClick={() => setForm(p => ({ ...p, preferred_level: l }))}
                >
                  {l === 'beginner' ? '🌱' : l === 'intermediate' ? '🔥' : '⚡'} {l}
                </button>
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.75rem', lineHeight: 1.6 }}>
              This affects how AI explanations and quiz difficulty are tailored for you.
            </p>
          </div>

          {/* Interests */}
          <div className="glass-card stagger-4" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{
              marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.95rem', fontFamily: 'Outfit, sans-serif',
            }}>
              <Star size={18} color="var(--text-secondary)" /> Interests
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.85rem', lineHeight: 1.5 }}>
              Select topics you're interested in learning. This helps personalize your experience.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {INTEREST_OPTIONS.map(interest => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`level-btn${form.interests.includes(interest) ? ' active' : ''}`}
                  style={{ borderRadius: 'var(--radius-sm)', padding: '0.45rem 1rem' }}
                >
                  {form.interests.includes(interest) && <CheckCircle size={13} style={{ marginRight: '0.25rem' }} />}
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-primary btn-full stagger-5" onClick={save} disabled={saving}
            style={{ gap: '0.6rem' }}>
            {saving ? (
              <div className="typing-dots" style={{ padding: 0, justifyContent: 'center' }}>
                <span /><span /><span />
              </div>
            ) : (
              <><Save size={16} /> Save Profile</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
