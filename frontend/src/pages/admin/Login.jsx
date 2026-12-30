import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { adminAPI } from '../../services/api';
import { useToast } from '../../components/ToastProvider.jsx';
import './Login.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2FA state
  const [twoFactorStep, setTwoFactorStep] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Wake up sleeping cloud backend (Render/Railway) as soon as login page opens
  useEffect(() => {
    api.get('/health/live', { timeout: 25000 }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.username.trim()) errs.username = 'Username or email is required.';
    if (!formData.password) errs.password = 'Password is required.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      toast.error('Please enter your username and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await adminAPI.login(formData);
      if (response.data?.requires2FA) {
        setTempToken(response.data.tempToken);
        setTwoFactorStep(true);
        toast.info('Password verified! Enter your 6-digit 2FA authenticator code.');
        return;
      }

      localStorage.setItem('adminToken', response.data.token);
      localStorage.setItem('adminUser', response.data.username || response.data.admin?.username);
      toast.success(`Welcome back, ${response.data.username || 'Admin'}!`);
      navigate('/admin');
    } catch (err) {
      console.error('Login error:', err);
      const isTimeout = err.code === 'ECONNABORTED' || /timeout/i.test(err.message || '');
      const msg = isTimeout
        ? 'Server took too long to respond (it may be waking up or database is unreachable). Please wait a few seconds and try again.'
        : err.response?.data?.message || 'Invalid credentials. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setError('Please enter your 6-digit authenticator code or backup code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await adminAPI.verify2FA({ tempToken, code: otpCode.trim() });
      localStorage.setItem('adminToken', response.data.token);
      localStorage.setItem('adminUser', response.data.username || response.data.admin?.username);
      toast.success('2FA verified! Signed in securely.');
      navigate('/admin');
    } catch (err) {
      console.error('2FA verify error:', err);
      const msg = err.response?.data?.message || 'Invalid verification code.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-header">
          <h1>Admin <span className="highlight">Panel</span></h1>
          <p className="subtitle">
            {twoFactorStep
              ? 'Two-Factor Authentication (2FA) Verification'
              : 'Sign in to manage the website'}
          </p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {!twoFactorStep ? (
          <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="username">Username or Email</label>
              <input
                type="text"
                id="username"
                name="username"
                autoComplete="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                className={fieldErrors.username ? 'gra-input-invalid' : ''}
                required
                disabled={loading}
              />
              {fieldErrors.username && <span className="gra-field-error">{fieldErrors.username}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={fieldErrors.password ? 'gra-input-invalid' : ''}
                required
                disabled={loading}
              />
              {fieldErrors.password && <span className="gra-field-error">{fieldErrors.password}</span>}
            </div>

            <button type="submit" className="btn admin-login-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>
        ) : (
          <form className="admin-login-form" onSubmit={handleVerify2FA} noValidate>
            <div className="form-group">
              <label htmlFor="otpCode">Authenticator 6-Digit Code (or Backup Code)</label>
              <input
                type="text"
                id="otpCode"
                name="otpCode"
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value);
                  setError('');
                }}
                placeholder="e.g. 123456"
                autoComplete="one-time-code"
                autoFocus
                required
                disabled={loading}
                style={{ letterSpacing: '0.18em', fontSize: '1.1rem', textAlign: 'center' }}
              />
            </div>

            <button type="submit" className="btn admin-login-btn" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Sign In →'}
            </button>

            <button
              type="button"
              onClick={() => {
                setTwoFactorStep(false);
                setTempToken('');
                setOtpCode('');
                setError('');
              }}
              style={{
                marginTop: '10px',
                background: 'transparent',
                border: 'none',
                color: '#38bdf8',
                cursor: 'pointer',
                fontSize: '0.88rem',
              }}
            >
              ← Back to Username &amp; Password
            </button>
          </form>
        )}

        <div className="admin-login-footer">
          <a href="/">← Back to Website</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
