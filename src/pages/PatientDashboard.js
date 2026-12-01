import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { appointmentService, doctorService, documentService } from '../services/api';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [docCount, setDocCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [appRes, docRes, documentsRes] = await Promise.all([
          appointmentService.getMyPatientAppointments(),
          doctorService.getFeatured(),
          documentService.getMyDocuments()
        ]);

        if (appRes.success) setAppointments(appRes.appointments);
        if (docRes.success) setDoctors(docRes.doctors);
        if (documentsRes.success) setDocCount(documentsRes.documents.length);
      } catch (err) {
        console.error('Failed to load patient dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const upcomingAppointments = appointments.filter(
    a => (a.status === 'pending' || a.status === 'accepted') && new Date(a.appointmentDate) >= new Date().setHours(0,0,0,0)
  );

  const previousAppointments = appointments.filter(
    a => a.status === 'completed' || new Date(a.appointmentDate) < new Date().setHours(0,0,0,0)
  );

  return (
    <div className="py-5">
      <div className="container">
        {/* Welcome Banner */}
        <div className="custom-card p-4 p-md-5 mb-5" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', borderColor: '#bae6fd' }}>
          <div className="row align-items-center">
            <div className="col-md-8">
              <span className="badge bg-primary bg-opacity-20 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
                Patient Health Portal
              </span>
              <h2 className="fw-extrabold text-dark mb-2">
                Welcome back, {user?.name || 'Valued Patient'}! 👋
              </h2>
              <p className="text-muted mb-4 mb-md-0">
                Manage your scheduled appointments, view doctor recommendations, and review your personal health documentation all in one place.
              </p>
            </div>
            <div className="col-md-4 text-md-end">
              <Link to="/book-appointment" className="btn btn-primary-custom px-4 py-2.5">
                <i className="bi bi-calendar2-plus"></i> Book an Appointment
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="row g-4 mb-5">
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon blue">
                <i className="bi bi-calendar-check-fill"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{appointments.length}</h4>
                <small className="text-muted">Total Visits</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon green">
                <i className="bi bi-clock-history"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{upcomingAppointments.length}</h4>
                <small className="text-muted">Upcoming Visits</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon purple">
                <i className="bi bi-check2-circle"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{previousAppointments.length}</h4>
                <small className="text-muted">Completed Visits</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon amber">
                <i className="bi bi-file-earmark-medical-fill"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{docCount}</h4>
                <small className="text-muted">Health Documents</small>
              </div>
            </div>
          </div>
        </div>

        {/* Next Upcoming Appointment Highlight */}
        {upcomingAppointments.length > 0 && (
          <div className="custom-card p-4 mb-5 border-primary border-opacity-25" style={{ background: '#f8fafc' }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <div className="badge bg-primary p-2 rounded-circle">
                  <i className="bi bi-bell-fill text-white"></i>
                </div>
                <h5 className="fw-bold text-dark mb-0">Upcoming Appointment Alert</h5>
              </div>
              <span className="badge-status-accepted">Confirmed</span>
            </div>

            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={upcomingAppointments[0].doctorId?.userId?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(upcomingAppointments[0].doctorId?.userId?.name || 'Doctor')}&background=0284c7&color=fff`}
                    alt="Doctor"
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">{upcomingAppointments[0].doctorId?.userId?.name}</h6>
                    <small className="text-primary">{upcomingAppointments[0].doctorId?.specialization}</small>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <small className="text-muted d-block">Scheduled Time</small>
                <strong>
                  {new Date(upcomingAppointments[0].appointmentDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {upcomingAppointments[0].timeSlot}
                </strong>
              </div>
              <div className="col-md-4 text-md-end">
                <Link to="/my-appointments" className="btn btn-outline-custom btn-sm">
                  View Appointment Details
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="row g-4 mb-5">
          {/* Upcoming Appointments Table */}
          <div className="col-lg-7">
            <div className="custom-card p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">
                  <i className="bi bi-calendar3 text-primary me-2"></i>
                  Upcoming Appointments
                </h5>
                <Link to="/my-appointments" className="text-decoration-none small fw-bold text-primary">
                  View All ({appointments.length})
                </Link>
              </div>

              {loading ? (
                <div className="text-center py-4"><span className="spinner-border spinner-border-sm text-primary"></span></div>
              ) : upcomingAppointments.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-custom align-middle">
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>Date & Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingAppointments.slice(0, 4).map((app) => (
                        <tr key={app._id}>
                          <td>
                            <div className="fw-semibold text-dark">{app.doctorId?.userId?.name || 'Doctor'}</div>
                            <small className="text-muted">{app.doctorId?.specialization}</small>
                          </td>
                          <td>
                            <div className="small fw-semibold">{new Date(app.appointmentDate).toLocaleDateString()}</div>
                            <small className="text-primary">{app.timeSlot}</small>
                          </td>
                          <td>
                            <span className={app.status === 'accepted' ? 'badge-status-accepted' : 'badge-status-pending'}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4 text-muted small bg-light rounded-3">
                  No upcoming appointments scheduled.{' '}
                  <Link to="/book-appointment" className="fw-bold text-primary">Book one now</Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & Documents shortcut */}
          <div className="col-lg-5">
            <div className="custom-card p-4 h-100">
              <h5 className="fw-bold text-dark mb-3">
                <i className="bi bi-grid-fill text-primary me-2"></i>
                Quick Actions
              </h5>

              <div className="d-flex flex-column gap-2 mb-4">
                <Link to="/find-doctors" className="btn btn-light-custom text-start p-3 d-flex align-items-center gap-3">
                  <div className="stat-icon blue" style={{ width: '40px', height: '40px', fontSize: '1.2rem' }}>
                    <i className="bi bi-search"></i>
                  </div>
                  <div>
                    <strong className="d-block text-dark">Find Doctors</strong>
                    <small className="text-muted">Search specialists by medical area and fees</small>
                  </div>
                </Link>

                <Link to="/medical-documents" className="btn btn-light-custom text-start p-3 d-flex align-items-center gap-3">
                  <div className="stat-icon green" style={{ width: '40px', height: '40px', fontSize: '1.2rem' }}>
                    <i className="bi bi-cloud-arrow-up"></i>
                  </div>
                  <div>
                    <strong className="d-block text-dark">Upload Medical Documents</strong>
                    <small className="text-muted">Add prescriptions, lab results, and reports</small>
                  </div>
                </Link>

                <Link to="/profile" className="btn btn-light-custom text-start p-3 d-flex align-items-center gap-3">
                  <div className="stat-icon purple" style={{ width: '40px', height: '40px', fontSize: '1.2rem' }}>
                    <i className="bi bi-person-gear"></i>
                  </div>
                  <div>
                    <strong className="d-block text-dark">Manage Profile</strong>
                    <small className="text-muted">Update your phone, email, or details</small>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Doctors Carousel/Row */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold text-dark mb-0">
              <i className="bi bi-star-fill text-warning me-2"></i>
              Available Top Specialists
            </h5>
            <Link to="/find-doctors" className="small text-primary fw-bold text-decoration-none">
              Explore All Doctors <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="row g-3">
            {doctors.slice(0, 3).map((doc) => (
              <div key={doc._id} className="col-md-4">
                <div className="custom-card p-3 h-100 d-flex flex-column justify-content-between">
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <img
                      src={doc.userId?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.userId?.name || 'Doctor')}&background=0284c7&color=fff`}
                      alt={doc.userId?.name}
                      style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">{doc.userId?.name}</h6>
                      <small className="badge-specialty">{doc.specialization}</small>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="fw-bold text-primary">${doc.consultationFee}</span>
                    <Link to={`/book-appointment/${doc._id}`} className="btn btn-primary-custom btn-sm py-1 px-3">
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;

