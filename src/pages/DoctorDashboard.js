import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/AuthContext';
import { appointmentService, doctorService, documentService } from '../services/api';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ALL_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
];

const DoctorDashboard = () => {
  const { user, doctor, updateUser } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'profile'
  const [alert, setAlert] = useState(null);

  // Prescription modal state
  const [prescriptionModalApp, setPrescriptionModalApp] = useState(null);
  const [prescriptionText, setPrescriptionText] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');

  // Patient Documents modal
  const [patientDocsModal, setPatientDocsModal] = useState({ open: false, patient: null, docs: [], loading: false });

  // Doctor Profile Form state
  const [profileForm, setProfileForm] = useState({
    specialization: doctor?.specialization || 'Cardiology',
    qualifications: doctor?.qualifications?.join(', ') || 'MBBS, MD',
    experienceYears: doctor?.experienceYears || 5,
    consultationFee: doctor?.consultationFee || 100,
    hospital: doctor?.hospital || '',
    bio: doctor?.bio || '',
    availableDays: doctor?.availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    availableTimeSlots: doctor?.availableTimeSlots || ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM']
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Sync profileForm if doctor context updates
  useEffect(() => {
    if (doctor) {
      setProfileForm({
        specialization: doctor.specialization || '',
        qualifications: doctor.qualifications?.join(', ') || '',
        experienceYears: doctor.experienceYears || 0,
        consultationFee: doctor.consultationFee || 0,
        hospital: doctor.hospital || '',
        bio: doctor.bio || '',
        availableDays: doctor.availableDays || [],
        availableTimeSlots: doctor.availableTimeSlots || []
      });
    }
  }, [doctor]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await appointmentService.getDoctorAppointments();
      if (res.success) {
        setAppointments(res.appointments);
      }
    } catch (err) {
      console.error('Failed to load doctor appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (appointmentId, newStatus, prescription = '', notes = '') => {
    setActionLoading(appointmentId);
    try {
      const res = await appointmentService.updateStatus(appointmentId, {
        status: newStatus,
        prescription,
        notes
      });
      if (res.success) {
        setAlert({ type: 'success', message: `Appointment marked as ${newStatus} successfully.` });
        fetchAppointments();
        setPrescriptionModalApp(null);
      }
    } catch (err) {
      setAlert({ type: 'danger', message: err.message || 'Failed to update appointment status.' });
    } finally {
      setActionLoading('');
    }
  };

  const handleOpenCompleteModal = (app) => {
    setPrescriptionModalApp(app);
    setPrescriptionText(app.prescription || '');
    setClinicalNotes(app.notes || '');
  };

  const handleViewPatientDocs = async (patient) => {
    if (!patient) return;
    setPatientDocsModal({ open: true, patient, docs: [], loading: true });
    try {
      const res = await documentService.getPatientDocuments(patient._id);
      if (res.success) {
        setPatientDocsModal({ open: true, patient, docs: res.documents, loading: false });
      }
    } catch (err) {
      console.error('Failed to fetch patient docs:', err);
      setPatientDocsModal({ open: true, patient, docs: [], loading: false });
    }
  };

  const handleDayToggle = (day) => {
    const days = profileForm.availableDays.includes(day)
      ? profileForm.availableDays.filter(d => d !== day)
      : [...profileForm.availableDays, day];
    setProfileForm({ ...profileForm, availableDays: days });
  };

  const handleSlotToggle = (slot) => {
    const slots = profileForm.availableTimeSlots.includes(slot)
      ? profileForm.availableTimeSlots.filter(s => s !== slot)
      : [...profileForm.availableTimeSlots, slot];
    setProfileForm({ ...profileForm, availableTimeSlots: slots });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setAlert(null);

    try {
      const payload = {
        ...profileForm,
        qualifications: profileForm.qualifications.split(',').map(q => q.trim()).filter(Boolean)
      };

      const res = await doctorService.updateProfile(payload);
      if (res.success) {
        setAlert({ type: 'success', message: 'Doctor clinical profile and schedule saved successfully!' });
        updateUser(user, res.doctor);
      }
    } catch (err) {
      setAlert({ type: 'danger', message: err.message || 'Failed to update doctor profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  // Stats calculation
  const pendingCount = appointments.filter(a => a.status === 'pending').length;
  const acceptedCount = appointments.filter(a => a.status === 'accepted').length;
  const completedCount = appointments.filter(a => a.status === 'completed').length;

  return (
    <div className="py-5">
      <div className="container">
        {/* Welcome & Approval Status Header */}
        <div className="custom-card p-4 p-md-5 mb-5" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderColor: '#bbf7d0' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-success text-white fw-bold px-3 py-1.5 rounded-pill">
                  Doctor Clinical Portal
                </span>
                {doctor?.isApproved ? (
                  <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 px-3 py-1.5 rounded-pill fw-semibold">
                    <i className="bi bi-patch-check-fill me-1"></i> Account Approved & Active
                  </span>
                ) : (
                  <span className="badge bg-warning bg-opacity-25 text-dark border border-warning border-opacity-50 px-3 py-1.5 rounded-pill fw-semibold">
                    <i className="bi bi-hourglass-split me-1"></i> Verification Pending Admin Approval
                  </span>
                )}
              </div>
              <h2 className="fw-extrabold text-dark mb-1">
                Welcome, {user?.name || 'Doctor'}! 🩺
              </h2>
              <p className="text-muted mb-0">
                Specialization: <strong className="text-dark">{doctor?.specialization || 'Medicine'}</strong> • Hospital: <strong className="text-dark">{doctor?.hospital || 'Clinical Practice'}</strong>
              </p>
            </div>

            <div className="d-flex gap-2">
              <button
                className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary-custom' : 'btn-light-custom'}`}
                onClick={() => setActiveTab('appointments')}
              >
                <i className="bi bi-calendar2-check"></i> Patient Appointments
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'profile' ? 'btn-primary-custom' : 'btn-light-custom'}`}
                onClick={() => setActiveTab('profile')}
              >
                <i className="bi bi-gear-fill"></i> Manage Clinical Profile
              </button>
            </div>
          </div>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show mb-4`} role="alert">
            {alert.message}
            <button type="button" className="btn-close" onClick={() => setAlert(null)}></button>
          </div>
        )}

        {/* Stats Row */}
        <div className="row g-4 mb-5">
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon blue">
                <i className="bi bi-calendar-range-fill"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{appointments.length}</h4>
                <small className="text-muted">Total Consultations</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon amber">
                <i className="bi bi-hourglass-split"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{pendingCount}</h4>
                <small className="text-muted">Pending Requests</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon green">
                <i className="bi bi-check2-circle"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{acceptedCount}</h4>
                <small className="text-muted">Accepted / Active</small>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon purple">
                <i className="bi bi-clipboard2-check-fill"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0 text-dark">{completedCount}</h4>
                <small className="text-muted">Completed Visits</small>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: APPOINTMENTS TABLE */}
        {activeTab === 'appointments' && (
          <div className="custom-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold text-dark mb-0">
                <i className="bi bi-list-task text-primary me-2"></i>
                Patient Appointment Requests
              </h5>
              <button onClick={fetchAppointments} className="btn btn-light-custom btn-sm">
                <i className="bi bi-arrow-clockwise"></i> Refresh List
              </button>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : appointments.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-custom align-middle">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date & Slot</th>
                      <th>Reason / Condition</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((app) => {
                      const patient = app.patientId || {};
                      const isPending = app.status === 'pending';
                      const isAccepted = app.status === 'accepted';

                      return (
                        <tr key={app._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={patient.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name || 'Patient')}&background=0d9488&color=fff`}
                                alt={patient.name}
                                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                              <div>
                                <div className="fw-bold text-dark">{patient.name || 'Anonymous Patient'}</div>
                                <small className="text-muted d-block">{patient.phone}</small>
                                <small className="text-muted">{patient.email}</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="fw-semibold text-dark">
                              {new Date(app.appointmentDate).toLocaleDateString()}
                            </div>
                            <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold" style={{ fontSize: '0.78rem' }}>
                              {app.timeSlot}
                            </span>
                          </td>

                          <td style={{ maxWidth: '240px' }}>
                            <div className="small text-dark text-truncate" title={app.reason}>
                              {app.reason}
                            </div>
                            {app.prescription && (
                              <small className="text-success d-block fw-semibold mt-1">
                                <i className="bi bi-file-medical"></i> Prescription Added
                              </small>
                            )}
                          </td>

                          <td>
                            <span className={`badge-status-${app.status}`}>
                              {app.status.toUpperCase()}
                            </span>
                          </td>

                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-1 flex-wrap">
                              {/* Patient records button */}
                              <button
                                className="btn btn-light-custom btn-sm"
                                onClick={() => handleViewPatientDocs(patient)}
                                title="View Patient Medical Records"
                              >
                                <i className="bi bi-folder2-open text-primary"></i> Records
                              </button>

                              {/* Accept / Reject if pending */}
                              {isPending && (
                                <>
                                  <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={() => handleUpdateStatus(app._id, 'accepted')}
                                    disabled={actionLoading === app._id}
                                  >
                                    <i className="bi bi-check-lg"></i> Accept
                                  </button>
                                  <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => handleUpdateStatus(app._id, 'rejected')}
                                    disabled={actionLoading === app._id}
                                  >
                                    <i className="bi bi-x-lg"></i> Reject
                                  </button>
                                </>
                              )}

                              {/* Complete & Prescribe if accepted */}
                              {isAccepted && (
                                <button
                                  className="btn btn-primary-custom btn-sm"
                                  onClick={() => handleOpenCompleteModal(app)}
                                >
                                  <i className="bi bi-prescription2"></i> Complete & Prescribe
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-5 bg-light rounded-3">
                <div className="stat-icon blue mx-auto mb-2" style={{ width: '48px', height: '48px' }}>
                  <i className="bi bi-inbox"></i>
                </div>
                <h6 className="fw-bold text-dark mb-1">No Appointment Bookings Yet</h6>
                <p className="text-muted small mb-0">When patients book your slots, they will appear here for review and confirmation.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MANAGE DOCTOR PROFILE & SLOTS */}
        {activeTab === 'profile' && (
          <div className="custom-card p-4 p-md-5">
            <h4 className="fw-bold text-dark mb-3">
              <i className="bi bi-person-gear text-primary me-2"></i>
              Manage Doctor Profile & Availability
            </h4>
            <p className="text-muted mb-4">
              Keep your specialization, consultation fees, and weekly schedule up to date.
            </p>

            <form onSubmit={handleSaveProfile}>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label">Specialization</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.specialization}
                    onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Qualifications (Comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.qualifications}
                    onChange={(e) => setProfileForm({ ...profileForm, qualifications: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Years of Experience</label>
                  <input
                    type="number"
                    className="form-control"
                    min="0"
                    value={profileForm.experienceYears}
                    onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Consultation Fee ($ USD)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="10"
                    value={profileForm.consultationFee}
                    onChange={(e) => setProfileForm({ ...profileForm, consultationFee: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Hospital / Clinic Affiliation</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.hospital}
                    onChange={(e) => setProfileForm({ ...profileForm, hospital: e.target.value })}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Doctor Biography</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  ></textarea>
                </div>
              </div>

              {/* Set Available Days */}
              <div className="mb-4">
                <label className="form-label d-block fw-bold">Available Consulting Days</label>
                <div className="d-flex flex-wrap gap-2">
                  {ALL_DAYS.map((day) => {
                    const isSelected = profileForm.availableDays.includes(day);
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

              {/* Set Available Slots */}
              <div className="mb-4">
                <label className="form-label d-block fw-bold">Available Time Slots</label>
                <div className="d-flex flex-wrap gap-2">
                  {ALL_SLOTS.map((slot) => {
                    const isSelected = profileForm.availableTimeSlots.includes(slot);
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
                className="btn btn-primary-custom px-5 py-2.5"
                disabled={savingProfile}
              >
                {savingProfile ? 'Saving...' : 'Save Profile & Schedule'}
              </button>
            </form>
          </div>
        )}

        {/* Prescription & Complete Modal */}
        {prescriptionModalApp && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content custom-card p-3">
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-bold text-dark">
                    <i className="bi bi-prescription2 text-primary me-2"></i>
                    Complete Appointment & Add Prescription
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setPrescriptionModalApp(null)}></button>
                </div>
                <div className="modal-body">
                  <div className="bg-light p-3 rounded-3 mb-3 border">
                    <div className="fw-bold">Patient: {prescriptionModalApp.patientId?.name}</div>
                    <small className="text-muted">Reason: {prescriptionModalApp.reason}</small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Prescription & Medication Advice <span className="text-danger">*</span></label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="e.g. 1. Amoxicillin 500mg 3x daily for 7 days&#10;2. Rest & hydrate&#10;3. Follow-up in two weeks."
                      value={prescriptionText}
                      onChange={(e) => setPrescriptionText(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Clinical Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Private notes on patient response or treatment plan"
                      value={clinicalNotes}
                      onChange={(e) => setClinicalNotes(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light-custom" onClick={() => setPrescriptionModalApp(null)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary-custom"
                    onClick={() => handleUpdateStatus(prescriptionModalApp._id, 'completed', prescriptionText, clinicalNotes)}
                    disabled={!prescriptionText.trim()}
                  >
                    <i className="bi bi-check2-all"></i> Finalize & Mark Completed
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Patient Documents Modal */}
        {patientDocsModal.open && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content custom-card p-3">
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-bold text-dark">
                    <i className="bi bi-file-earmark-medical text-primary me-2"></i>
                    Medical Documents of {patientDocsModal.patient?.name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setPatientDocsModal({ open: false, patient: null, docs: [], loading: false })}
                  ></button>
                </div>
                <div className="modal-body">
                  {patientDocsModal.loading ? (
                    <div className="text-center py-4"><span className="spinner-border text-primary"></span></div>
                  ) : patientDocsModal.docs.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-custom align-middle">
                        <thead>
                          <tr>
                            <th>Document Title</th>
                            <th>Type</th>
                            <th>Date</th>
                            <th className="text-end">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {patientDocsModal.docs.map(doc => (
                            <tr key={doc._id}>
                              <td className="fw-semibold">{doc.title}</td>
                              <td><span className="badge bg-light text-primary border">{doc.docType}</span></td>
                              <td className="small text-muted">{new Date(doc.createdAt).toLocaleDateString()}</td>
                              <td className="text-end">
                                <a
                                  href={`http://localhost:5000${doc.fileUrl}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline-custom btn-sm"
                                >
                                  <i className="bi bi-box-arrow-up-right"></i> View File
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted bg-light rounded">
                      This patient has not uploaded any medical records yet.
                    </div>
                  )}
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-light-custom"
                    onClick={() => setPatientDocsModal({ open: false, patient: null, docs: [], loading: false })}
                  >
                    Close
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

export default DoctorDashboard;

