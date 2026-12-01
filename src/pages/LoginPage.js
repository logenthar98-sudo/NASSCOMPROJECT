import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res && res.user) {
        if (res.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (res.user.role === 'doctor') {
          navigate('/doctor/dashboard');
        } else {
          navigate('/patient/dashboard');
        }
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Brand Icon Header */}
        <div className="text-center mb-4">
          <div className="brand-icon mx-auto mb-2" style={{ width: '48px', height: '48px', fontSize: '1.5rem' }}>
            <i className="bi bi-shield-lock-fill"></i>
          </div>
          <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
          <p className="text-muted small">Sign in to your Book a Doctor account</p>
        </div>

        {/* Demo Fast Login Pills */}
        <div className="bg-light p-3 rounded-3 mb-4 border">
          <small className="text-muted fw-bold d-block mb-2 text-uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.5px' }}>
            <i className="bi bi-lightning-charge-fill text-warning me-1"></i> Quick Test Logins:
          </small>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="demo-pill"
              onClick={() => handleDemoFill('patient@example.com', 'Patient123!')}
            >
              <i className="bi bi-person text-success"></i> Patient
            </button>
            <button
              type="button"
              className="demo-pill"
              onClick={() => handleDemoFill('doctor@example.com', 'Doctor123!')}
            >
              <i className="bi bi-hospital text-primary"></i> Doctor
            </button>
            <button
              type="button"
              className="demo-pill"
              onClick={() => handleDemoFill('admin@bookadoctor.com', 'AdminPassword123!')}
            >
              <i className="bi bi-gear-fill text-danger"></i> Admin
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted border-end-0">
                <i className="bi bi-envelope"></i>
              </span>
              <input
                type="email"
                className="form-control border-start-0 ps-0"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label mb-0">Password</label>
            </div>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted border-end-0">
                <i className="bi bi-lock"></i>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control border-start-0 border-end-0 ps-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-group-text bg-light text-muted border-start-0"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-custom w-100 py-2.5 mb-3"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Signing in...
              </>
            ) : (
              <>
                <i className="bi bi-box-arrow-in-right"></i> Sign In
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-3 border-top">
          <p className="text-muted small mb-2">Don't have an account yet?</p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/register/patient" className="small fw-bold text-primary text-decoration-none">
              Register as Patient
            </Link>
            <span className="text-muted">•</span>
            <Link to="/register/doctor" className="small fw-bold text-info text-decoration-none">
              Register as Doctor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

