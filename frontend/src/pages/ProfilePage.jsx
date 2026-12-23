import { useState } from 'react';
import { CheckCircle2, KeyRound, Phone, Save, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ErrorAlert } from '../components/ErrorAlert';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatTimestamp } from '../utils/formatters';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    setIsSaving(true);
    try {
      const payload = {
        fullName,
        phone,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      };
      await updateProfile(payload);
      setStatusMsg('Profile successfully updated.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="ff-section">
      <div className="ff-container" style={{ maxWidth: '640px' }}>
        <div className="ff-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="ff-card-icon" style={{ margin: 0 }}>
              <User size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>User Profile</h2>
              <p style={{ margin: 0, color: 'var(--ff-slate-500)', fontSize: '0.88rem' }}>
                Manage account settings and security credentials
              </p>
            </div>
          </div>

          {statusMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--ff-success-bg)',
                color: 'var(--ff-success-text)',
                borderRadius: '8px',
                marginBottom: '1.25rem',
                fontSize: '0.9rem',
              }}
            >
              <CheckCircle2 size={18} />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div style={{ marginBottom: '1.25rem' }}>
              <ErrorAlert title="Update Failed" message={errorMsg} />
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label
                htmlFor="prof-email"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Email Address (Immutable)
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user?.email || ''}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ff-slate-200)',
                  backgroundColor: 'var(--ff-slate-100)',
                  color: 'var(--ff-slate-700)',
                  fontSize: '0.925rem',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="prof-role"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Assigned Role
              </label>
              <span className="ff-pill ff-pill-success" style={{ fontSize: '0.85rem' }}>
                {user?.role}
              </span>
            </div>

            <div>
              <label
                htmlFor="prof-name"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--ff-slate-200)',
                  fontSize: '0.925rem',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="prof-phone"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Phone Number
              </label>
              <div style={{ position: 'relative' }}>
                <Phone
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--ff-slate-500)' }}
                />
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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

            <div style={{ borderTop: '1px solid var(--ff-slate-200)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem', fontWeight: 600 }}>Change Password</h3>
              <p style={{ margin: '0 0 1rem 0', color: 'var(--ff-slate-500)', fontSize: '0.85rem' }}>
                Leave blank if you do not wish to update your password
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    htmlFor="prof-curr-pass"
                    style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
                  >
                    Current Password
                  </label>
                  <input
                    id="prof-curr-pass"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Required if changing"
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid var(--ff-slate-200)',
                      fontSize: '0.925rem',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-new-pass"
                    style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
                  >
                    New Password
                  </label>
                  <input
                    id="prof-new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid var(--ff-slate-200)',
                      fontSize: '0.925rem',
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)' }}>
                Member since {formatTimestamp(user?.createdAt)}
              </span>
              <button
                type="submit"
                disabled={isSaving}
                className="ff-btn ff-btn-primary"
              >
                {isSaving ? <LoadingSpinner label="Saving..." /> : (
                  <>
                    <Save size={16} />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
