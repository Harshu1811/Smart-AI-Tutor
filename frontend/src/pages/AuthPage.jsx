import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', grade: '' });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.grade);
      }
      toast.success(mode === 'login' ? 'Welcome back! 🎉' : 'Account created! 🚀');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card fade-in-scale">
        <div className="auth-header">
          <div className="logo-big">🧠</div>
          <h1>{mode === 'login' ? 'Welcome Back' : 'Get Started'}</h1>
          <p>{mode === 'login' ? 'Sign in to continue your learning journey' : 'Create your personalized learning account'}</p>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <div className="form-group stagger-1">
                <label className="form-label">Full Name</label>
                <input
                  name="name" type="text" className="form-input"
                  placeholder="John Doe"
                  value={form.name} onChange={handle} required
                />
              </div>
              <div className="form-group stagger-2">
                <label className="form-label">Grade / Year</label>
                <input
                  name="grade" type="text" className="form-input"
                  placeholder="e.g. 12th / B.Tech 3rd Year"
                  value={form.grade} onChange={handle}
                />
              </div>
            </>
          )}
          <div className="form-group stagger-1">
            <label className="form-label">Email Address</label>
            <input
              name="email" type="email" className="form-input"
              placeholder="you@example.com"
              value={form.email} onChange={handle} required
            />
          </div>
          <div className="form-group stagger-2">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                name="password" type={showPw ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••"
                value={form.password} onChange={handle} required
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: 'absolute', right: '0.85rem', top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: 0, display: 'grid', placeItems: 'center',
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit" className="btn btn-primary btn-full btn-lg stagger-3"
            disabled={loading}
            style={{ marginTop: '0.75rem', gap: '0.6rem' }}
          >
            {loading ? (
              <div className="typing-dots" style={{ padding: 0, justifyContent: 'center' }}>
                <span /><span /><span />
              </div>
            ) : (
              <>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="auth-switch stagger-4">
          {mode === 'login' ? (
            <>Don't have an account?<button onClick={() => setMode('register')}>Sign Up</button></>
          ) : (
            <>Already have an account?<button onClick={() => setMode('login')}>Sign In</button></>
          )}
        </div>
      </div>
    </div>
  );
}
