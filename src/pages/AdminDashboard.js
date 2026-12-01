import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals' | 'doctors' | 'patients' | 'appointments' | 'activities'
  const [actionLoading, setActionLoading] = useState('');
  const [alert, setAlert] = useState(null);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, docRes, patRes, appRes] = await Promise.all([
        adminService.getStats(),
        adminService.getDoctors(),
        adminService.getPatients(),
        adminService.getAllAppointments()
      ]);

      if (statsRes.success) {
        setStats(statsRes.stats);
        setRecentActivities(statsRes.recentAppointments || []);
      }
      if (docRes.success) setDoctors(docRes.doctors);
      if (patRes.success) setPatients(patRes.patients);
      if (appRes.success) setAppointments(appRes.appointments);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setAlert({ type: 'danger', message: err.message || 'Error loading administration data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleUpdateDoctorStatus = async (doctorId, status) => {
    setActionLoading(doctorId);
    try {
      const res = await adminService.updateDoctorStatus(doctorId, status);
      if (res.success) {
        setAlert({
          type: 'success',
          message: `Doctor status updated to ${status}. Profile is now ${status === 'approved' ? 'visible to patients' : 'hidden'}.`
        });
        loadAllAdminData();
      }
    } catch (err) {
      setAlert({ type: 'danger', message: err.message || 'Failed to update doctor status.' });
    } finally {
      setActionLoading('');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}'s account and records?`)) {
      return;
    }

    try {
      const res = await adminService.deleteUser(userId);
      if (res.success) {
        setAlert({ type: 'success', message: `${userName} removed from system.` });
        loadAllAdminData();
      }
    } catch (err) {
      setAlert({ type: 'danger', message: err.message || 'Failed to delete user.' });
    }
  };

  const pendingDoctors = doctors.filter(d => d.status === 'pending');

  return (
    <div className="py-5">
      <div className="container">
        {/* Admin Header */}
        <div className="custom-card p-4 p-md-5 mb-5" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#ffffff' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge bg-danger text-white fw-bold px-3 py-1.5 rounded-pill mb-2">
                System Administration
              </span>
              <h2 className="fw-extrabold mb-1">Book a Doctor — Admin Console</h2>
              <p className="text-secondary mb-0">
                Monitor system metrics, review physician registrations, and supervise patient consultations.
              </p>
            </div>
            <button onClick={loadAllAdminData} className="btn btn-primary-custom">
              <i className="bi bi-arrow-clockwise"></i> Refresh Dashboard
            </button>
          </div>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show mb-4`} role="alert">
            {alert.message}
            <button type="button" className="btn-close" onClick={() => setAlert(null)}></button>
          </div>
        )}

        {/* 1. Statistics Cards */}
        <div className="row g-4 mb-5">
          {/* Total Patients */}
          <div className="col-lg-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon green">
                <i className="bi bi-people-fill"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-dark">{stats?.totalPatients ?? patients.length}</h3>
                <small className="text-muted">Total Patients</small>
              </div>
            </div>
          </div>

          {/* Total Doctors */}
          <div className="col-lg-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon blue">
                <i className="bi bi-hospital-fill"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-dark">{stats?.totalDoctors ?? doctors.length}</h3>
                <small className="text-muted">
                  Total Doctors ({stats?.approvedDoctors || 0} active)
                </small>
              </div>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="col-lg-3 col-sm-6">
            <div className="stat-card" style={pendingDoctors.length > 0 ? { borderColor: '#f59e0b', background: '#fffbeb' } : {}}>
              <div className="stat-icon amber">
                <i className="bi bi-person-fill-exclamation"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-warning">{pendingDoctors.length}</h3>
                <small className="text-muted fw-semibold">Pending Approvals</small>
              </div>
            </div>
          </div>

          {/* Total Appointments */}
          <div className="col-lg-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon purple">
                <i className="bi bi-calendar-check-fill"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-dark">{stats?.totalAppointments ?? appointments.length}</h3>
                <small className="text-muted">
                  Total Appointments ({stats?.completedAppointments || 0} done)
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="d-flex flex-wrap gap-2 mb-4 pb-2 border-bottom">
          <button
            className={`btn btn-sm ${activeTab === 'approvals' ? 'btn-warning text-dark fw-bold' : 'btn-light-custom'}`}
            onClick={() => setActiveTab('approvals')}
          >
            <i className="bi bi-person-check me-1"></i>
            Doctor Approvals ({pendingDoctors.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'doctors' ? 'btn-primary' : 'btn-light-custom'}`}
            onClick={() => setActiveTab('doctors')}
          >
            <i className="bi bi-hospital me-1"></i>
            Manage Doctors ({doctors.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'patients' ? 'btn-primary' : 'btn-light-custom'}`}
            onClick={() => setActiveTab('patients')}
          >
            <i className="bi bi-people me-1"></i>
            Manage Patients ({patients.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary' : 'btn-light-custom'}`}
            onClick={() => setActiveTab('appointments')}
          >
            <i className="bi bi-calendar2-week me-1"></i>
            All Appointments ({appointments.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'activities' ? 'btn-primary' : 'btn-light-custom'}`}
            onClick={() => setActiveTab('activities')}
          >
            <i className="bi bi-activity me-1"></i>
            Activity Monitoring
          </button>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        )}

        {/* TAB 1: PENDING DOCTOR APPROVALS */}
        {!loading && activeTab === 'approvals' && (
          <div className="custom-card p-4">
            <h5 className="fw-bold text-dark mb-3">
              <i className="bi bi-shield-check text-warning me-2"></i>
              Pending Doctor Applications ({pendingDoctors.length})
            </h5>
            <p className="text-muted small mb-4">
              Review credential submissions. Approving a doctor instantly lists them in patient search and enables appointment bookings.
            </p>

            {pendingDoctors.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-custom align-middle">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialty & Degrees</th>
                      <th>Experience</th>
                      <th>Fee</th>
                      <th>Hospital</th>
                      <th className="text-end">Approve / Reject</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingDoctors.map((doc) => {
                      const user = doc.userId || {};
                      return (
                        <tr key={doc._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'Doc')}&background=f59e0b&color=fff`}
                                alt={user.name}
                                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                              <div>
                                <div className="fw-bold text-dark">{user.name}</div>
                                <small className="text-muted">{user.email}</small>
                                <div className="small text-muted">{user.phone}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-specialty">{doc.specialization}</span>
                            <small className="d-block text-muted mt-1">{doc.qualifications?.join(', ')}</small>
                          </td>
                          <td className="fw-semibold text-dark">{doc.experienceYears} Years</td>
                          <td className="fw-bold text-primary">${doc.consultationFee}</td>
                          <td className="small text-muted">{doc.hospital || 'N/A'}</td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => handleUpdateDoctorStatus(doc._id, 'approved')}
                                disabled={actionLoading === doc._id}
                              >
                                <i className="bi bi-check-circle"></i> Approve
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleUpdateDoctorStatus(doc._id, 'rejected')}
                                disabled={actionLoading === doc._id}
                              >
                                <i className="bi bi-x-circle"></i> Reject
                              </button>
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
                <i className="bi bi-check2-all text-success fs-1 d-block mb-2"></i>
                <h6 className="fw-bold text-dark">No Pending Registrations</h6>
                <p className="text-muted small mb-0">All doctor registration applications have been reviewed.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MANAGE ALL DOCTORS */}
        {!loading && activeTab === 'doctors' && (
          <div className="custom-card p-4">
            <h5 className="fw-bold text-dark mb-4">
              <i className="bi bi-hospital text-primary me-2"></i>
              Registered Physicians Directory ({doctors.length})
            </h5>

            <div className="table-responsive">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Doctor Name</th>
                    <th>Specialty</th>
                    <th>Experience & Fee</th>
                    <th>Approval Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => {
                    const user = doc.userId || {};
                    const isApproved = doc.status === 'approved';

                    return (
                      <tr key={doc._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'Doc')}&background=0284c7&color=fff`}
                              alt={user.name}
                              style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-bold text-dark">{user.name}</div>
                              <small className="text-muted">{user.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge-specialty">{doc.specialization}</span>
                        </td>
                        <td>
                          <div className="small fw-semibold">{doc.experienceYears} Years</div>
                          <small className="text-primary fw-bold">${doc.consultationFee}</small>
                        </td>
                        <td>
                          {isApproved ? (
                            <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                              Approved
                            </span>
                          ) : doc.status === 'rejected' ? (
                            <span className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25">
                              Rejected
                            </span>
                          ) : (
                            <span className="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-1">
                            {isApproved ? (
                              <button
                                className="btn btn-outline-warning btn-sm"
                                onClick={() => handleUpdateDoctorStatus(doc._id, 'pending')}
                                title="Revoke approval"
                              >
                                Revoke
                              </button>
                            ) : (
                              <button
                                className="btn btn-outline-success btn-sm"
                                onClick={() => handleUpdateDoctorStatus(doc._id, 'approved')}
                                title="Approve doctor"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleDeleteUser(user._id, user.name)}
                              title="Delete account"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE PATIENTS */}
        {!loading && activeTab === 'patients' && (
          <div className="custom-card p-4">
            <h5 className="fw-bold text-dark mb-4">
              <i className="bi bi-people text-primary me-2"></i>
              Registered Patients ({patients.length})
            </h5>

            <div className="table-responsive">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Total Bookings</th>
                    <th>Joined</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((pat) => (
                    <tr key={pat._id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={pat.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(pat.name)}&background=10b981&color=fff`}
                            alt={pat.name}
                            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <span className="fw-bold text-dark">{pat.name}</span>
                        </div>
                      </td>
                      <td className="small text-muted">{pat.email}</td>
                      <td className="small text-muted">{pat.phone}</td>
                      <td>
                        <span className="badge bg-light text-primary border fw-bold">
                          {pat.appointmentCount || 0} Visits
                        </span>
                      </td>
                      <td className="small text-muted">{new Date(pat.createdAt).toLocaleDateString()}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteUser(pat._id, pat.name)}
                          title="Remove patient account"
                        >
                          <i className="bi bi-trash"></i> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ALL APPOINTMENTS */}
        {!loading && activeTab === 'appointments' && (
          <div className="custom-card p-4">
            <h5 className="fw-bold text-dark mb-4">
              <i className="bi bi-calendar2-check text-primary me-2"></i>
              All Appointments Across Platform ({appointments.length})
            </h5>

            <div className="table-responsive">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date & Slot</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <div className="fw-semibold text-dark">{app.patientId?.name || 'Patient'}</div>
                        <small className="text-muted">{app.patientId?.phone}</small>
                      </td>
                      <td>
                        <div className="fw-semibold text-dark">{app.doctorId?.userId?.name || 'Doctor'}</div>
                        <small className="text-primary">{app.doctorId?.specialization}</small>
                      </td>
                      <td>
                        <div className="small fw-bold">{new Date(app.appointmentDate).toLocaleDateString()}</div>
                        <small className="text-muted">{app.timeSlot}</small>
                      </td>
                      <td style={{ maxWidth: '200px' }}>
                        <div className="small text-truncate" title={app.reason}>{app.reason}</div>
                      </td>
                      <td>
                        <span className={`badge-status-${app.status}`}>
                          {app.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SYSTEM MONITORING */}
        {!loading && activeTab === 'activities' && (
          <div className="custom-card p-4">
            <h5 className="fw-bold text-dark mb-4">
              <i className="bi bi-cpu text-primary me-2"></i>
              System Health & Activity Monitoring
            </h5>

            <div className="row g-4 mb-4">
              <div className="col-md-4">
                <div className="p-3 bg-light rounded-3 border">
                  <small className="text-muted d-block">Database Engine</small>
                  <strong className="text-success"><i className="bi bi-check-circle-fill me-1"></i> MongoDB Community 8.3</strong>
                  <div className="small text-muted mt-1">Host: 127.0.0.1:27017</div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="p-3 bg-light rounded-3 border">
                  <small className="text-muted d-block">API Server</small>
                  <strong className="text-primary"><i className="bi bi-hdd-network-fill me-1"></i> Express.js REST API</strong>
                  <div className="small text-muted mt-1">Port: 5000 (Active)</div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="p-3 bg-light rounded-3 border">
                  <small className="text-muted d-block">Authentication Guard</small>
                  <strong className="text-dark"><i className="bi bi-shield-lock-fill me-1"></i> JWT + bcryptjs</strong>
                  <div className="small text-muted mt-1">Role-Based Access Control</div>
                </div>
              </div>
            </div>

            <h6 className="fw-bold text-dark mb-3">Recent Booking Activities:</h6>
            <div className="list-group">
              {recentActivities.map((app) => (
                <div key={app._id} className="list-group-item d-flex justify-content-between align-items-center py-3">
                  <div>
                    <span className="fw-bold text-dark">{app.patientId?.name || 'Patient'}</span> booked with{' '}
                    <span className="text-primary fw-semibold">{app.doctorId?.userId?.name || 'Doctor'}</span>
                    <div className="small text-muted">{app.reason}</div>
                  </div>
                  <div className="text-end">
                    <span className={`badge-status-${app.status} me-2`}>{app.status}</span>
                    <small className="text-muted d-block">{new Date(app.createdAt).toLocaleDateString()}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

