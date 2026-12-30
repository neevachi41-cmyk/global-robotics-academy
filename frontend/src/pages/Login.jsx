import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import { studentAPI } from '../services/api';
import { isStudentLoggedIn, setStudentSession } from '../utils/studentAuth';
import { useToast } from '../components/ToastProvider.jsx';

const Login = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isStudentLoggedIn()) {
      navigate('/profile', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setError('');
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await studentAPI.login({
        email: formData.email.trim(),
        password: formData.password,
      });
      setStudentSession({
        token: res.data?.token,
        user: res.data?.user,
      });
      toast.success(`Welcome back, ${res.data?.user?.name || 'Student'}!`);
      navigate('/profile');
    } catch (err) {
      const isNetworkDown =
        err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED' || err.response?.status >= 502;
      const msg = isNetworkDown
        ? 'Unable to reach the server right now. Please try again in a few seconds.'
        : err.response?.data?.message || 'Invalid email or password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="wrap">
        <div className="login-container">
          <div className="login-header">
            <h1>Student <span className="orange">Sign In</span></h1>
            <p className="lede">
              Sign in to view your profile, purchased robotics courses, and completion percentage.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {error && (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  marginBottom: '16px',
                }}
              >
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                required
              />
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
                required
              />
            </div>

            <div className="form-options">
              <label className="checkbox-label" htmlFor="rememberMe">
                <input type="checkbox" id="rememberMe" name="rememberMe" />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
            </div>

            <button type="submit" className="btn login-btn" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In ↗'}
            </button>

            <div className="signup-link">
              <p>Don&apos;t have an account? <Link to="/signup">Create one</Link></p>
            </div>
          </form>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Login;
