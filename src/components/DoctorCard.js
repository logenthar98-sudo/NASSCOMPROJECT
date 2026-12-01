import React from 'react';
import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor }) => {
  if (!doctor) return null;

  const user = doctor.userId || {};
  const doctorName = user.name || 'Medical Specialist';
  const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff&size=150`;

  return (
    <div className="custom-card custom-card-hover h-100 p-4 d-flex flex-column justify-content-between">
      <div>
        {/* Top Header with Avatar & Badge */}
        <div className="d-flex align-items-start gap-3 mb-3">
          <img
            src={avatarUrl}
            alt={doctorName}
            className="doctor-avatar-card"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff`;
            }}
          />
          <div className="flex-grow-1">
            <span className="badge-specialty mb-1">
              <i className="bi bi-patch-check-fill text-primary"></i> {doctor.specialization}
            </span>
            <h5 className="fw-bold mb-1 text-dark text-truncate" title={doctorName}>
              {doctorName}
            </h5>
            <small className="text-muted d-block text-truncate" title={doctor.hospital}>
              <i className="bi bi-geo-alt me-1 text-primary"></i> {doctor.hospital || 'Medical Center'}
            </small>
          </div>
        </div>

        {/* Qualifications & Experience */}
        <div className="bg-light p-2.5 rounded-3 mb-3" style={{ fontSize: '0.875rem' }}>
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted"><i className="bi bi-briefcase me-1"></i> Experience:</span>
            <span className="fw-semibold text-dark">{doctor.experienceYears}+ Years</span>
          </div>
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted"><i className="bi bi-award me-1"></i> Degrees:</span>
            <span className="fw-semibold text-dark text-truncate" style={{ maxWidth: '140px' }} title={doctor.qualifications?.join(', ')}>
              {doctor.qualifications && doctor.qualifications.length ? doctor.qualifications.join(', ') : 'MBBS'}
            </span>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted"><i className="bi bi-star-fill text-warning me-1"></i> Rating:</span>
            <span className="fw-bold text-dark">{doctor.rating || 4.8} <small className="text-muted">({doctor.totalReviews || 15})</small></span>
          </div>
        </div>

        {/* Available Days */}
        <div className="mb-3">
          <small className="text-muted d-block mb-1">
            <i className="bi bi-calendar3 me-1"></i> Available Days:
          </small>
          <div className="d-flex flex-wrap gap-1">
            {doctor.availableDays && doctor.availableDays.map((day) => (
              <span key={day} className="badge bg-light text-secondary border" style={{ fontSize: '0.72rem' }}>
                {day.substring(0, 3)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Fee & Actions */}
      <div className="pt-3 border-top mt-2">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <small className="text-muted d-block">Consultation Fee</small>
            <span className="fs-5 fw-bold text-primary">${doctor.consultationFee}</span>
          </div>
          <Link to={`/doctor/${doctor._id}`} className="btn btn-light-custom btn-sm">
            View Details
          </Link>
        </div>
        <Link to={`/book-appointment/${doctor._id}`} className="btn btn-primary-custom w-100">
          <i className="bi bi-calendar2-plus"></i> Book Appointment
        </Link>
      </div>
    </div>
  );
};

export default DoctorCard;

