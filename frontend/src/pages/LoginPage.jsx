import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Lock, LogIn, Mail, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ErrorAlert } from '../components/ErrorAlert';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
  };

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '480px' }}>
        <div className="ff-card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div className="ff-card-icon" style={{ margin: '0 auto 0.75rem auto' }}>
              <Lock size={22} />
            </div>
            <h2 style={{ margin: '0 0 0.4rem 0', fontSize: '1.45rem', fontWeight: 700 }}>
              FleetFlow Sign In
            </h2>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Access your logistics dashboard with role-based permissions
            </p>
          </div>

          {errorMsg && (
            <div style={{ marginBottom: '1.25rem' }}>
              <ErrorAlert title="Authentication Failed" message={errorMsg} />
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label
                htmlFor="login-email"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.75rem 0.65rem 2.35rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                    fontSize: '0.925rem',
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <KeyRound
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.75rem 0.65rem 2.35rem',
                    borderRadius: '8px',
                    border: '1px solid var(--ff-slate-200)',
                    fontSize: '0.925rem',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="ff-btn ff-btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              {isSubmitting ? <LoadingSpinner label="Signing in..." /> : (
                <>
                  <LogIn size={18} />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--ff-slate-200)',
              fontSize: '0.875rem',
              textAlign: 'center',
            }}
          >
            <span>Don&apos;t have an account? </span>
            <Link to="/register" style={{ color: 'var(--ff-blue-600)', fontWeight: 600 }}>
              Register as Customer
            </Link>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.85rem',
              backgroundColor: 'var(--ff-slate-50)',
              borderRadius: '8px',
              border: '1px dashed var(--ff-slate-200)',
              fontSize: '0.82rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              <ShieldAlert size={14} color="var(--ff-blue-600)" />
              <span>Development Seed Credential</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>ADMIN: <code>admin@fleetflow.local</code></span>
              <button
                type="button"
                className="ff-btn ff-btn-outline"
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                onClick={() => handleDemoFill('admin@fleetflow.local', 'Admin@FleetFlow2026')}
              >
                Auto Fill
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
