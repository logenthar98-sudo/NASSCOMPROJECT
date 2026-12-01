import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const Navbar = () => {
  const { user, doctor, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'doctor') return '/doctor/dashboard';
    return '/patient/dashboard';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom sticky-top">
      <div className="container">
        {/* Brand Logo */}
        <Link className="navbar-brand" to="/">
          <div className="brand-icon">
            <i className="bi bi-heart-pulse-fill"></i>
          </div>
          <span>Book a Doctor</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links */}
        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                <i className="bi bi-house-door me-1"></i> Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/find-doctors">
                <i className="bi bi-search me-1"></i> Find Doctors
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/about">
                <i className="bi bi-info-circle me-1"></i> About Us
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/contact">
                <i className="bi bi-envelope me-1"></i> Contact
              </NavLink>
            </li>
          </ul>

          {/* Right Action Buttons */}
          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <>
                {/* Dashboard Shortcut */}
                <Link to={getDashboardPath()} className="btn btn-outline-custom btn-sm">
                  <i className="bi bi-speedometer2"></i> Dashboard
                </Link>

                {/* Patient-specific links */}
                {user.role === 'patient' && (
                  <>
                    <Link to="/my-appointments" className="btn btn-light-custom btn-sm">
                      <i className="bi bi-calendar2-check"></i> Appointments
                    </Link>
                    <Link to="/medical-documents" className="btn btn-light-custom btn-sm">
                      <i className="bi bi-file-earmark-medical"></i> Documents
                    </Link>
                  </>
                )}

                {/* User Dropdown */}
                <div className="dropdown">
                  <button
                    className="btn btn-light-custom btn-sm dropdown-toggle d-flex align-items-center gap-2"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0284c7&color=fff`}
                      alt={user.name}
                      style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <span className="fw-semibold text-truncate" style={{ maxWidth: '120px' }}>
                      {user.name.split(' ')[0]}
                    </span>
                    <span className={`badge ${user.role === 'admin' ? 'bg-danger' : user.role === 'doctor' ? 'bg-primary' : 'bg-success'}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-2" style={{ borderRadius: '12px' }}>
                    <li className="px-3 py-2 border-bottom mb-1">
                      <div className="fw-bold">{user.name}</div>
                      <small className="text-muted">{user.email}</small>
                    </li>
                    <li>
                      <Link className="dropdown-item py-2 rounded" to={getDashboardPath()}>
                        <i className="bi bi-grid me-2 text-primary"></i> Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item py-2 rounded" to="/profile">
                        <i className="bi bi-person me-2 text-primary"></i> My Profile
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider my-1" /></li>
                    <li>
                      <button className="dropdown-item py-2 rounded text-danger" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i> Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-outline-custom">
                  <i className="bi bi-box-arrow-in-right"></i> Login
                </Link>
                <div className="dropdown">
                  <button
                    className="btn btn-primary-custom dropdown-toggle"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <i className="bi bi-person-plus"></i> Register
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-2" style={{ borderRadius: '12px' }}>
                    <li>
                      <Link className="dropdown-item py-2 rounded" to="/register/patient">
                        <i className="bi bi-person-heart me-2 text-primary"></i> As Patient
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item py-2 rounded" to="/register/doctor">
                        <i className="bi bi-hospital me-2 text-info"></i> As Doctor
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

