import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentService } from '../services/api';

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState('');
  const [alertMessage, setAlertMessage] = useState(null);

  // Prescription modal state
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const fetchAppointments = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const res = await appointmentService.getMyPatientAppointments({ status: filter });
      if (res.success) {
        setAppointments(res.appointments);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments(statusFilter);
  }, [statusFilter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled appointment?')) {
      return;
    }

    setActionLoading(id);
    try {
      const res = await appointmentService.cancel(id);
      if (res.success) {
        setAlertMessage({ type: 'success', text: 'Appointment cancelled successfully.' });
        fetchAppointments(statusFilter);
      }
    } catch (err) {
      setAlertMessage({ type: 'danger', text: err.message || 'Failed to cancel appointment.' });
    } finally {
      setActionLoading('');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return <span className="badge-status-accepted"><i className="bi bi-check-circle me-1"></i> Accepted</span>;
      case 'completed':
        return <span className="badge-status-completed"><i className="bi bi-check2-all me-1"></i> Completed</span>;
      case 'cancelled':
        return <span className="badge-status-cancelled"><i className="bi bi-x-circle me-1"></i> Cancelled</span>;
      case 'rejected':
        return <span className="badge-status-rejected"><i className="bi bi-slash-circle me-1"></i> Rejected</span>;
      default:
        return <span className="badge-status-pending"><i className="bi bi-hourglass-split me-1"></i> Pending Approval</span>;
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        {/* Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
              Patient Portal
            </span>
            <h2 className="fw-extrabold text-dark mb-1">My Appointments</h2>
            <p className="text-muted mb-0">Manage your past, upcoming, and pending healthcare visits</p>
          </div>
          <Link to="/book-appointment" className="btn btn-primary-custom mt-3 mt-md-0">
            <i className="bi bi-calendar2-plus"></i> Book New Appointment
          </Link>
        </div>

        {alertMessage && (
          <div className={`alert alert-${alertMessage.type} alert-dismissible fade show mb-4`} role="alert">
            {alertMessage.text}
            <button type="button" className="btn-close" onClick={() => setAlertMessage(null)}></button>
          </div>
        )}

        {/* Filter Pills */}
        <div className="d-flex flex-wrap gap-2 mb-4 pb-2 border-bottom">
          {[
            { key: 'all', label: 'All Visits' },
            { key: 'upcoming', label: 'Upcoming / Active' },
            { key: 'completed', label: 'Completed' },
            { key: 'cancelled', label: 'Cancelled' }
          ].map((tab) => (
            <button
              key={tab.key}
              className={`btn btn-sm ${statusFilter === tab.key ? 'btn-primary' : 'btn-light-custom'}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading appointments...</span>
            </div>
          </div>
        ) : appointments.length > 0 ? (
          <div className="row g-4">
            {appointments.map((app) => {
              const doctorObj = app.doctorId || {};
              const doctorUser = doctorObj.userId || {};
              const doctorName = doctorUser.name || 'Medical Specialist';
              const isCanCancel = app.status !== 'cancelled' && app.status !== 'completed';

              return (
                <div key={app._id} className="col-lg-6">
                  <div className="custom-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      {/* Doctor header */}
                      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={doctorUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff`}
                            alt={doctorName}
                            style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <h5 className="fw-bold text-dark mb-0">{doctorName}</h5>
                            <span className="badge-specialty mt-1">{doctorObj.specialization || 'Healthcare'}</span>
                          </div>
                        </div>
                        <div>{getStatusBadge(app.status)}</div>
                      </div>

                      {/* Details Grid */}
                      <div className="bg-light p-3 rounded-3 mb-3 border">
                        <div className="row g-2">
                          <div className="col-sm-6">
                            <small className="text-muted d-block"><i className="bi bi-calendar3 me-1"></i> Date</small>
                            <span className="fw-semibold text-dark">
                              {new Date(app.appointmentDate).toLocaleDateString('en-US', {
                                weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                              })}
                            </span>
                          </div>
                          <div className="col-sm-6">
                            <small className="text-muted d-block"><i className="bi bi-clock me-1"></i> Time Slot</small>
                            <span className="fw-semibold text-primary">{app.timeSlot}</span>
                          </div>
                          <div className="col-sm-6">
                            <small className="text-muted d-block"><i className="bi bi-geo-alt me-1"></i> Hospital</small>
                            <span className="text-dark small text-truncate d-block" title={doctorObj.hospital}>
                              {doctorObj.hospital || 'Medical Center'}
                            </span>
                          </div>
                          <div className="col-sm-6">
                            <small className="text-muted d-block"><i className="bi bi-cash me-1"></i> Consultation Fee</small>
                            <span className="fw-bold text-dark">${doctorObj.consultationFee || 100}</span>
                          </div>
                        </div>
                      </div>

                      {/* Reason */}
                      <div className="mb-3">
                        <small className="text-muted d-block fw-semibold mb-1">Reason for Visit:</small>
                        <p className="text-dark small mb-0 p-2 rounded bg-white border">
                          {app.reason}
                        </p>
                      </div>

                      {/* Doctor Prescription / Notes if available */}
                      {app.prescription && (
                        <div className="alert alert-success py-2 px-3 small mb-3">
                          <strong className="d-block mb-1">
                            <i className="bi bi-file-earmark-medical me-1"></i> Doctor's Prescription:
                          </strong>
                          <span className="text-dark">{app.prescription}</span>
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-2">
                      <small className="text-muted">
                        Booked: {new Date(app.createdAt).toLocaleDateString()}
                      </small>
                      <div className="d-flex gap-2">
                        {app.prescription && (
                          <button
                            className="btn btn-outline-custom btn-sm"
                            onClick={() => setSelectedPrescription(app)}
                          >
                            <i className="bi bi-eye"></i> View Prescription
                          </button>
                        )}
                        {isCanCancel && (
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleCancel(app._id)}
                            disabled={actionLoading === app._id}
                          >
                            {actionLoading === app._id ? (
                              <span className="spinner-border spinner-border-sm"></span>
                            ) : (
                              <>
                                <i className="bi bi-x-circle"></i> Cancel Appointment
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="custom-card text-center p-5">
            <div className="stat-icon blue mx-auto mb-3" style={{ width: '64px', height: '64px' }}>
              <i className="bi bi-calendar-x"></i>
            </div>
            <h4 className="fw-bold text-dark mb-2">No Appointments Found</h4>
            <p className="text-muted mb-4">You have no scheduled appointments matching the selected filter.</p>
            <Link to="/book-appointment" className="btn btn-primary-custom">
              <i className="bi bi-calendar-plus"></i> Book an Appointment
            </Link>
          </div>
        )}

        {/* Prescription Modal */}
        {selectedPrescription && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content custom-card p-3">
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-bold text-dark">
                    <i className="bi bi-prescription2 text-primary me-2"></i>
                    Official Prescription & Advice
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setSelectedPrescription(null)}></button>
                </div>
                <div className="modal-body">
                  <div className="bg-light p-3 rounded-3 mb-3 border">
                    <div className="fw-bold">{selectedPrescription.doctorId?.userId?.name || 'Doctor'}</div>
                    <small className="text-muted">{selectedPrescription.doctorId?.specialization}</small>
                    <div className="small text-muted mt-1">
                      Date: {new Date(selectedPrescription.appointmentDate).toLocaleDateString()} ({selectedPrescription.timeSlot})
                    </div>
                  </div>
                  <h6 className="fw-bold text-dark">Clinical Prescription:</h6>
                  <div className="p-3 bg-white rounded border mb-3" style={{ whiteSpace: 'pre-line' }}>
                    {selectedPrescription.prescription}
                  </div>
                  {selectedPrescription.notes && (
                    <>
                      <h6 className="fw-bold text-dark">Doctor's Clinical Notes:</h6>
                      <p className="text-muted small mb-0">{selectedPrescription.notes}</p>
                    </>
                  )}
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light-custom" onClick={() => setSelectedPrescription(null)}>
                    Close
                  </button>
                  <button type="button" className="btn btn-primary-custom" onClick={() => window.print()}>
                    <i className="bi bi-printer"></i> Print Prescription
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointmentsPage;

