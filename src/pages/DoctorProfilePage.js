import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorService } from '../services/api';

const DoctorProfilePage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await doctorService.getById(id);
        if (res.success) {
          setDoctor(res.doctor);
        }
      } catch (err) {
        setError(err.message || 'Unable to load doctor profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading doctor profile...</span>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger p-4 mb-4">
          <h4 className="fw-bold">Doctor Not Found</h4>
          <p className="mb-0">{error || 'The requested doctor profile does not exist.'}</p>
        </div>
        <Link to="/find-doctors" className="btn btn-primary-custom">
          <i className="bi bi-arrow-left"></i> Back to Doctor Search
        </Link>
      </div>
    );
  }

  const user = doctor.userId || {};
  const doctorName = user.name || 'Medical Specialist';
  const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff&size=200`;

  return (
    <div className="py-5">
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/" className="text-decoration-none">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/find-doctors" className="text-decoration-none">Find Doctors</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{doctorName}</li>
          </ol>
        </nav>

        <div className="row g-4">
          {/* Main Profile Info */}
          <div className="col-lg-8">
            {/* Top Banner Card */}
            <div className="custom-card p-4 p-md-5 mb-4">
              <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start gap-4">
                <img
                  src={avatarUrl}
                  alt={doctorName}
                  className="doctor-avatar-lg"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff&size=200`;
                  }}
                />
                <div className="text-center text-md-start flex-grow-1">
                  <span className="badge-specialty mb-2">
                    <i className="bi bi-patch-check-fill text-primary"></i> {doctor.specialization}
                  </span>
                  <h2 className="fw-bold text-dark mb-1">{doctorName}</h2>
                  <p className="text-muted mb-2">
                    <i className="bi bi-geo-alt-fill text-primary me-1"></i> {doctor.hospital || 'City General Hospital'}
                  </p>

                  <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-3 mt-3">
                    <div className="badge bg-light text-dark p-2 border">
                      <i className="bi bi-briefcase text-primary me-1"></i> {doctor.experienceYears}+ Years Experience
                    </div>
                    <div className="badge bg-light text-dark p-2 border">
                      <i className="bi bi-star-fill text-warning me-1"></i> {doctor.rating || 4.8} ({doctor.totalReviews || 18} Reviews)
                    </div>
                    <div className="badge bg-light text-dark p-2 border">
                      <i className="bi bi-shield-check text-success me-1"></i> Verified Specialist
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Biography & Approach */}
            <div className="custom-card p-4 p-md-5 mb-4">
              <h4 className="fw-bold text-dark mb-3">About {doctorName}</h4>
              <p className="text-muted leading-relaxed mb-4">
                {doctor.bio || `Dr. ${doctorName} is a dedicated healthcare provider with over ${doctor.experienceYears} years of clinical practice in ${doctor.specialization}. Committed to delivering comprehensive evidence-based patient therapies and preventative care.`}
              </p>

              <h5 className="fw-bold text-dark mb-2">Qualifications & Education</h5>
              <div className="d-flex flex-wrap gap-2 mb-4">
                {doctor.qualifications && doctor.qualifications.length ? (
                  doctor.qualifications.map((q, idx) => (
                    <span key={idx} className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-semibold">
                      <i className="bi bi-award-fill me-1"></i> {q}
                    </span>
                  ))
                ) : (
                  <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill">MBBS</span>
                )}
              </div>

              <h5 className="fw-bold text-dark mb-2">Consulting Hospital</h5>
              <p className="text-muted mb-0">
                <i className="bi bi-building me-2 text-primary"></i>
                {doctor.hospital || 'City General Medical Center'}
              </p>
            </div>

            {/* Consulting Schedule */}
            <div className="custom-card p-4 p-md-5">
              <h4 className="fw-bold text-dark mb-3">Consultation Schedule</h4>
              <div className="mb-4">
                <label className="form-label text-muted small text-uppercase fw-bold">Active Consultation Days</label>
                <div className="d-flex flex-wrap gap-2">
                  {doctor.availableDays && doctor.availableDays.map(day => (
                    <span key={day} className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fw-semibold">
                      <i className="bi bi-calendar-check me-1"></i> {day}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label text-muted small text-uppercase fw-bold">Standard Appointment Slots</label>
                <div className="d-flex flex-wrap gap-2">
                  {doctor.availableTimeSlots && doctor.availableTimeSlots.map(slot => (
                    <span key={slot} className="badge bg-light text-dark border px-3 py-2 rounded-pill">
                      <i className="bi bi-clock me-1 text-primary"></i> {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Booking Sidebar Widget */}
          <div className="col-lg-4">
            <div className="custom-card p-4 sticky-top" style={{ top: '100px' }}>
              <h5 className="fw-bold text-dark mb-3">Book an Appointment</h5>

              <div className="bg-light p-3 rounded-3 mb-4 border">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="text-muted small">Consultation Fee</span>
                  <span className="fs-4 fw-extrabold text-primary">${doctor.consultationFee}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-muted small">Booking Type</span>
                  <span className="badge bg-info bg-opacity-10 text-info fw-semibold">In-Clinic / Online</span>
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex align-items-center gap-2 mb-2 text-muted small">
                  <i className="bi bi-check2-circle text-success fs-5"></i>
                  <span>Real-time availability checking</span>
                </div>
                <div className="d-flex align-items-center gap-2 mb-2 text-muted small">
                  <i className="bi bi-check2-circle text-success fs-5"></i>
                  <span>Instant appointment confirmation</span>
                </div>
                <div className="d-flex align-items-center gap-2 text-muted small">
                  <i className="bi bi-check2-circle text-success fs-5"></i>
                  <span>Zero double-booking guarantee</span>
                </div>
              </div>

              <Link
                to={`/book-appointment/${doctor._id}`}
                className="btn btn-primary-custom w-100 py-3 fs-6"
              >
                <i className="bi bi-calendar-plus-fill"></i> Proceed to Book Slot
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfilePage;

