import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Phone, User, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ErrorAlert } from '../components/ErrorAlert';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ fullName, email, phone, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '520px' }}>
        <div className="ff-card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div className="ff-card-icon" style={{ margin: '0 auto 0.75rem auto' }}>
              <UserPlus size={22} />
            </div>
            <h2 style={{ margin: '0 0 0.4rem 0', fontSize: '1.45rem', fontWeight: 700 }}>
              Create Customer Account
            </h2>
            <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.9rem' }}>
              Register to book shipments and track real-time delivery status
            </p>
          </div>

          {errorMsg && (
            <div style={{ marginBottom: '1.25rem' }}>
              <ErrorAlert title="Registration Error" message={errorMsg} />
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label
                htmlFor="reg-name"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jane Customer"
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
                htmlFor="reg-email"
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
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@domain.com"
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
                htmlFor="reg-phone"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Phone Number (Optional)
              </label>
              <div style={{ position: 'relative' }}>
                <Phone
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                />
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1-555-0199"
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label
                  htmlFor="reg-pass"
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
                    id="reg-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars"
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
                  htmlFor="reg-confirm"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
                >
                  Confirm Password
                </label>
                <div style={{ position: 'relative' }}>
                  <KeyRound
                    size={16}
                    style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                  />
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="ff-btn ff-btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              {isSubmitting ? <LoadingSpinner label="Creating Account..." /> : (
                <>
                  <UserPlus size={18} />
                  Create Customer Account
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
            <span>Already have an account? </span>
            <Link to="/login" style={{ color: 'var(--ff-blue-600)', fontWeight: 600 }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
