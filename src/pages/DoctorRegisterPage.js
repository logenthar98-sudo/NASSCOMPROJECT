import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ALL_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
];

const SPECIALTIES = [
  'Cardiology', 'Dermatology', 'Neurology', 'Pediatrics',
  'Orthopedics', 'General Medicine', 'Psychiatry', 'Dentistry',
  'Gynecology', 'Ophthalmology', 'ENT', 'Urology'
];

const DoctorRegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialization: 'General Medicine',
    qualifications: 'MBBS, MD',
    experienceYears: 5,
    consultationFee: 100,
    hospital: 'City Medical Center',
    bio: ''
  });

  const [availableDays, setAvailableDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([
    '09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'
  ]);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerDoctor } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDayToggle = (day) => {
    if (availableDays.includes(day)) {
      setAvailableDays(availableDays.filter(d => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const handleSlotToggle = (slot) => {
    if (availableTimeSlots.includes(slot)) {
      setAvailableTimeSlots(availableTimeSlots.filter(s => s !== slot));
    } else {
      setAvailableTimeSlots([...availableTimeSlots, slot]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (availableDays.length === 0) {
      setError('Please select at least one available consulting day.');
      return;
    }

    if (availableTimeSlots.length === 0) {
      setError('Please select at least one available time slot.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        availableDays,
        availableTimeSlots
      };
      const res = await registerDoctor(payload);
      if (res && res.success) {
        navigate('/doctor/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Doctor registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card auth-card-wide my-4">
        <div className="text-center mb-4">
          <div className="brand-icon mx-auto mb-2" style={{ width: '48px', height: '48px', fontSize: '1.5rem', background: 'linear-gradient(135deg, #0284c7, #0891b2)' }}>
            <i className="bi bi-hospital"></i>
          </div>
          <h3 className="fw-bold text-dark mb-1">Doctor Portal Registration</h3>
          <p className="text-muted small">Join our verified network to schedule patient appointments and build your practice</p>
        </div>

        {/* Verification notice alert */}
        <div className="alert alert-info py-2.5 small d-flex align-items-center gap-2 mb-4" role="alert">
          <i className="bi bi-info-circle-fill fs-5 flex-shrink-0 text-info"></i>
          <div>
            <strong>Admin Verification Process:</strong> Doctor profiles undergo administrator approval to verify credentials before appearing in patient searches.
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Section 1: Account credentials */}
          <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
            <i className="bi bi-person-badge me-1"></i> 1. Personal & Login Details
          </h6>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label">Full Name with Title <span className="text-danger">*</span></label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g. Dr. Jane Smith"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email Address <span className="text-danger">*</span></label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="doctor@hospital.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Phone Number <span className="text-danger">*</span></label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                placeholder="+1 (555) 012-3456"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Password <span className="text-danger">*</span></label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Confirm Password <span className="text-danger">*</span></label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control"
                placeholder="Repeat password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Section 2: Clinical Practice */}
          <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
            <i className="bi bi-clipboard-pulse me-1"></i> 2. Clinical Credentials & Practice
          </h6>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label">Specialization <span className="text-danger">*</span></label>
              <select
                name="specialization"
                className="form-select"
                value={formData.specialization}
                onChange={handleChange}
                required
              >
                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Degrees & Qualifications <span className="text-danger">*</span></label>
              <input
                type="text"
                name="qualifications"
                className="form-control"
                placeholder="e.g. MBBS, MD, FACC (comma-separated)"
                value={formData.qualifications}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Years of Experience <span className="text-danger">*</span></label>
              <input
                type="number"
                name="experienceYears"
                min="0"
                max="60"
                className="form-control"
                value={formData.experienceYears}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Consultation Fee ($ USD) <span className="text-danger">*</span></label>
              <input
                type="number"
                name="consultationFee"
                min="10"
                max="5000"
                className="form-control"
                value={formData.consultationFee}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Hospital / Clinic Affiliation</label>
              <input
                type="text"
                name="hospital"
                className="form-control"
                placeholder="e.g. City General Hospital"
                value={formData.hospital}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Doctor Biography & Introduction</label>
              <textarea
                name="bio"
                rows="3"
                className="form-control"
                placeholder="Briefly describe your medical background, treatment philosophies, and patient care focus..."
                value={formData.bio}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          {/* Section 3: Availability Schedule */}
          <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
            <i className="bi bi-clock-history me-1"></i> 3. Available Consulting Days & Time Slots
          </h6>
          <div className="mb-3">
            <label className="form-label d-block">Available Days of the Week</label>
            <div className="d-flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const isSelected = availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => handleDayToggle(day)}
                  >
                    <i className={`bi ${isSelected ? 'bi-check2' : 'bi-plus'} me-1`}></i>
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label d-block">Standard Time Slots</label>
            <div className="d-flex flex-wrap gap-2">
              {ALL_SLOTS.map((slot) => {
                const isSelected = availableTimeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    className={`btn btn-sm ${isSelected ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => handleSlotToggle(slot)}
                  >
                    <i className={`bi ${isSelected ? 'bi-check-circle-fill' : 'bi-circle'} me-1`}></i>
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-custom w-100 py-3 mb-3 fs-6"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Submitting application...
              </>
            ) : (
              <>
                <i className="bi bi-person-check-fill"></i> Complete Doctor Registration
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-3 border-top">
          <p className="text-muted small mb-0">
            Already have a doctor account?{' '}
            <Link to="/login" className="fw-bold text-primary text-decoration-none">
              Sign In to Doctor Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorRegisterPage;

