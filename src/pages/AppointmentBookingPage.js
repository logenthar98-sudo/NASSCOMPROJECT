import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doctorService, appointmentService } from '../services/api';
import { useAuth } from '../services/AuthContext';

const AppointmentBookingPage = () => {
  const { doctorId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [allDoctors, setAllDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctorId || '');
  const [doctor, setDoctor] = useState(null);

  // Date selection (defaults to tomorrow)
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(tomorrowStr);

  // Slot states
  const [slotsData, setSlotsData] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');

  // UI status
  const [loadingDoctor, setLoadingDoctor] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successBooking, setSuccessBooking] = useState(null);

  // 1. Fetch doctor list if doctorId not in URL
  useEffect(() => {
    const loadDoctorsList = async () => {
      try {
        const res = await doctorService.getAll();
        if (res.success) {
          setAllDoctors(res.doctors);
          if (!selectedDoctorId && res.doctors.length > 0) {
            setSelectedDoctorId(res.doctors[0]._id);
          }
        }
      } catch (e) {
        console.error('Failed to load doctors list:', e);
      }
    };
    loadDoctorsList();
  }, []);

  // 2. Fetch specific doctor details whenever selectedDoctorId changes
  useEffect(() => {
    if (!selectedDoctorId) return;

    const fetchDoctor = async () => {
      setLoadingDoctor(true);
      setError('');
      try {
        const res = await doctorService.getById(selectedDoctorId);
        if (res.success) {
          setDoctor(res.doctor);
        }
      } catch (err) {
        setError(err.message || 'Error loading doctor details.');
      } finally {
        setLoadingDoctor(false);
      }
    };

    fetchDoctor();
  }, [selectedDoctorId]);

  // 3. Fetch real-time available slots for selectedDoctorId and selectedDate
  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) return;

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot('');
      try {
        const res = await doctorService.getAvailableSlots(selectedDoctorId, selectedDate);
        if (res.success) {
          setSlotsData(res);
        }
      } catch (err) {
        console.error('Failed to fetch slots:', err);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDoctorId, selectedDate]);

  // 4. Handle Submit Booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (user.role !== 'patient') {
      setError('Only registered patients can book appointments. Please log in with a patient account.');
      return;
    }

    if (!selectedSlot) {
      setError('Please select an available consultation time slot.');
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a reason or symptom description for the appointment.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await appointmentService.book({
        doctorId: selectedDoctorId,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        reason: reason.trim()
      });

      if (res.success) {
        setSuccessBooking(res.appointment);
      }
    } catch (err) {
      setError(err.message || 'Failed to book appointment. Please choose another slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const doctorUser = doctor?.userId || {};
  const doctorName = doctorUser.name || 'Doctor';

  return (
    <div className="py-5">
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/" className="text-decoration-none">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/find-doctors" className="text-decoration-none">Find Doctors</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Book Appointment</li>
          </ol>
        </nav>

        {/* If booking was successful, show detailed confirmation card */}
        {successBooking ? (
          <div className="custom-card p-4 p-md-5 text-center max-w-700 mx-auto">
            <div className="stat-icon green mx-auto mb-3" style={{ width: '70px', height: '70px', fontSize: '2rem' }}>
              <i className="bi bi-check-circle-fill"></i>
            </div>
            <h2 className="fw-extrabold text-dark mb-2">Appointment Confirmed!</h2>
            <p className="text-muted mb-4">
              Your appointment request has been successfully recorded in the system.
            </p>

            <div className="bg-light p-4 rounded-3 text-start mb-4 border">
              <div className="row g-3">
                <div className="col-sm-6">
                  <small className="text-muted d-block">Doctor</small>
                  <strong className="text-dark fs-6">{doctorName}</strong>
                  <div className="small text-primary">{doctor?.specialization}</div>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Hospital / Clinic</small>
                  <strong className="text-dark fs-6">{doctor?.hospital || 'City General Hospital'}</strong>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Appointment Date</small>
                  <strong className="text-dark fs-6">
                    {new Date(successBooking.appointmentDate).toLocaleDateString('en-US', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </strong>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Scheduled Time Slot</small>
                  <strong className="text-primary fs-6">{successBooking.timeSlot}</strong>
                </div>
                <div className="col-12 pt-2 border-top">
                  <small className="text-muted d-block">Reason for Visit</small>
                  <span className="text-dark">{successBooking.reason}</span>
                </div>
                <div className="col-12">
                  <small className="text-muted d-block">Status</small>
                  <span className="badge-status-pending text-uppercase">{successBooking.status}</span>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-center gap-3">
              <Link to="/my-appointments" className="btn btn-primary-custom px-4 py-2.5">
                <i className="bi bi-calendar2-check"></i> View My Appointments
              </Link>
              <Link to="/find-doctors" className="btn btn-outline-custom px-4 py-2.5">
                <i className="bi bi-search"></i> Book Another
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {/* Left: Booking Form */}
            <div className="col-lg-8">
              <div className="custom-card p-4 p-md-5">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div className="stat-icon blue" style={{ width: '42px', height: '42px', fontSize: '1.2rem' }}>
                    <i className="bi bi-calendar-plus"></i>
                  </div>
                  <div>
                    <h3 className="fw-bold text-dark mb-0">Schedule an Appointment</h3>
                    <small className="text-muted">Select date, available slot, and submit booking</small>
                  </div>
                </div>

                {!isAuthenticated && (
                  <div className="alert alert-warning py-2.5 small d-flex align-items-center gap-2 mb-4">
                    <i className="bi bi-exclamation-circle-fill fs-5"></i>
                    <div>
                      You must be logged in as a <strong>Patient</strong> to book. If you proceed, you will be redirected to sign in.
                    </div>
                  </div>
                )}

                {error && (
                  <div className="alert alert-danger py-2.5 small d-flex align-items-center gap-2 mb-4">
                    <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                    <div>{error}</div>
                  </div>
                )}

                <form onSubmit={handleBookingSubmit}>
                  {/* Doctor Selector */}
                  <div className="mb-4">
                    <label className="form-label">Select Doctor <span className="text-danger">*</span></label>
                    <select
                      className="form-select"
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                      required
                    >
                      {allDoctors.map((doc) => (
                        <option key={doc._id} value={doc._id}>
                          {doc.userId?.name || 'Doctor'} — {doc.specialization} (${doc.consultationFee})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Appointment Date Picker */}
                  <div className="mb-4">
                    <label className="form-label">Appointment Date <span className="text-danger">*</span></label>
                    <input
                      type="date"
                      className="form-control"
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      required
                    />
                    <small className="text-muted mt-1 d-block">
                      {slotsData && (
                        <span>
                          Selected day: <strong>{slotsData.dayName}</strong>.{' '}
                          {slotsData.isWorkingDay ? (
                            <span className="text-success"><i className="bi bi-check-circle"></i> Doctor is available on {slotsData.dayName}s.</span>
                          ) : (
                            <span className="text-danger"><i className="bi bi-x-circle"></i> Doctor does not consult on {slotsData.dayName}s.</span>
                          )}
                        </span>
                      )}
                    </small>
                  </div>

                  {/* Time Slot Selection */}
                  <div className="mb-4">
                    <label className="form-label d-flex justify-content-between">
                      <span>Available Time Slots <span className="text-danger">*</span></span>
                      {selectedSlot && <span className="text-primary fw-bold">Selected: {selectedSlot}</span>}
                    </label>

                    {loadingSlots ? (
                      <div className="p-3 text-center bg-light rounded-3">
                        <span className="spinner-border spinner-border-sm text-primary me-2"></span>
                        <small className="text-muted">Checking real-time slot availability...</small>
                      </div>
                    ) : slotsData && slotsData.allDoctorSlots ? (
                      <div>
                        {!slotsData.isWorkingDay ? (
                          <div className="alert alert-warning py-2 small mb-0">
                            Dr. {doctorName} is not available on {slotsData.dayName}s. Please pick another date.
                          </div>
                        ) : slotsData.allDoctorSlots.length === 0 ? (
                          <div className="alert alert-info py-2 small mb-0">No slots configured for this doctor.</div>
                        ) : (
                          <div className="d-flex flex-wrap gap-2">
                            {slotsData.allDoctorSlots.map((slot) => {
                              const isBooked = slotsData.bookedSlots.includes(slot);
                              const isSelected = selectedSlot === slot;

                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={isBooked}
                                  className={`slot-chip ${isSelected ? 'selected' : ''} ${isBooked ? 'disabled' : ''}`}
                                  onClick={() => setSelectedSlot(slot)}
                                  title={isBooked ? 'Already booked by another patient' : 'Click to select slot'}
                                >
                                  <i className={`bi ${isSelected ? 'bi-check-circle-fill' : isBooked ? 'bi-lock-fill' : 'bi-clock'}`}></i>
                                  {slot}
                                  {isBooked && <span style={{ fontSize: '0.65rem' }}>(Booked)</span>}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-muted small">Select a date above to display available slots.</div>
                    )}
                  </div>

                  {/* Reason for Consultation */}
                  <div className="mb-4">
                    <label className="form-label">Reason for Appointment / Symptoms <span className="text-danger">*</span></label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="e.g. Regular heart checkup, sudden severe migraine, allergic rash..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary-custom w-100 py-3 fs-6"
                    disabled={submitting || (slotsData && !slotsData.isWorkingDay)}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Confirming booking in MongoDB...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-calendar2-check-fill"></i> Confirm & Book Appointment
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Selected Doctor Summary Card */}
            <div className="col-lg-4">
              <div className="custom-card p-4 sticky-top" style={{ top: '100px' }}>
                <h5 className="fw-bold text-dark mb-3">Appointment Summary</h5>

                {doctor ? (
                  <div>
                    <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                      <img
                        src={doctorUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=0284c7&color=fff`}
                        alt={doctorName}
                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h6 className="fw-bold text-dark mb-0">{doctorName}</h6>
                        <span className="badge-specialty mt-1">{doctor.specialization}</span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted d-block">Hospital / Clinic</small>
                      <strong className="text-dark small">{doctor.hospital || 'City General Medical Center'}</strong>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted d-block">Consultation Fee</small>
                      <span className="fs-4 fw-extrabold text-primary">${doctor.consultationFee}</span>
                    </div>

                    <div className="bg-light p-3 rounded-3 mb-3 border">
                      <div className="d-flex justify-content-between mb-1 small">
                        <span className="text-muted">Date:</span>
                        <strong className="text-dark">{selectedDate || 'Not selected'}</strong>
                      </div>
                      <div className="d-flex justify-content-between small">
                        <span className="text-muted">Time Slot:</span>
                        <strong className="text-primary">{selectedSlot || 'Not selected'}</strong>
                      </div>
                    </div>

                    <div className="small text-muted">
                      <i className="bi bi-shield-check text-success me-1"></i>
                      Verified appointment with automatic calendar synchronization.
                    </div>
                  </div>
                ) : (
                  <p className="text-muted small">Loading doctor details...</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentBookingPage;

