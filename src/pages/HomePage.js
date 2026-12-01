import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doctorService } from '../services/api';
import DoctorCard from '../components/DoctorCard';

const specialtiesList = [
  { name: 'Cardiology', icon: 'bi-heart-pulse', desc: 'Heart & vascular health care' },
  { name: 'Dermatology', icon: 'bi-droplet-half', desc: 'Skin, hair & nail disorders' },
  { name: 'Neurology', icon: 'bi-cpu', desc: 'Brain & nervous system diagnostics' },
  { name: 'Pediatrics', icon: 'bi-emoji-smile', desc: 'Infant & child comprehensive health' },
  { name: 'Orthopedics', icon: 'bi-activity', desc: 'Bone, joint & spine treatments' },
  { name: 'General Medicine', icon: 'bi-clipboard-pulse', desc: 'Primary wellness & health management' },
  { name: 'Psychiatry', icon: 'bi-lightbulb', desc: 'Mental health & behavioral therapies' },
  { name: 'Dentistry', icon: 'bi-shield-shaded', desc: 'Oral surgery & preventive dental' }
];

const HomePage = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await doctorService.getFeatured();
        if (res.success) {
          setFeaturedDoctors(res.doctors);
        }
      } catch (err) {
        console.error('Error fetching featured doctors:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    let queryParams = [];
    if (searchQuery.trim()) queryParams.push(`search=${encodeURIComponent(searchQuery.trim())}`);
    if (selectedSpecialty) queryParams.push(`specialty=${encodeURIComponent(selectedSpecialty)}`);
    navigate(`/find-doctors${queryParams.length ? '?' + queryParams.join('&') : ''}`);
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-2 rounded-pill mb-3">
                <i className="bi bi-shield-check me-1"></i> Certified & Trusted Healthcare Platform
              </span>
              <h1 className="hero-title mb-3">
                Your Health, <span>Our Priority.</span>
              </h1>
              <p className="hero-subtitle mb-4">
                Find trusted doctors and book your appointments easily. Connect with certified medical specialists, manage your health records, and schedule visits online effortlessly.
              </p>

              {/* Doctor Search Bar Form */}
              <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
                <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
                  <div className="col-md-5">
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-0 text-primary">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none ps-0"
                        placeholder="Doctor name or hospital..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-4 border-start-md">
                    <select
                      className="form-select border-0 shadow-none"
                      value={selectedSpecialty}
                      onChange={(e) => setSelectedSpecialty(e.target.value)}
                    >
                      <option value="">All Specialties</option>
                      {specialtiesList.map((s) => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <button type="submit" className="btn btn-primary-custom w-100 py-2.5">
                      <i className="bi bi-search"></i> Search
                    </button>
                  </div>
                </form>
              </div>

              {/* Trust Indicators */}
              <div className="d-flex flex-wrap gap-4 pt-2">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-check-circle-fill text-success fs-5"></i>
                  <span className="text-muted small fw-semibold">100% Verified Doctors</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-clock-history text-primary fs-5"></i>
                  <span className="text-muted small fw-semibold">Real-Time Slot Booking</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-file-lock2 text-info fs-5"></i>
                  <span className="text-muted small fw-semibold">Encrypted Health Documents</span>
                </div>
              </div>
            </div>

            {/* Hero Right Visual Banner */}
            <div className="col-lg-5 text-center">
              <div className="position-relative">
                <img
                  src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=700"
                  alt="Doctor consultation"
                  className="img-fluid rounded-4 shadow-lg"
                  style={{ maxHeight: '460px', width: '100%', objectFit: 'cover' }}
                />
                <div
                  className="position-absolute bottom-0 start-0 m-3 bg-white p-3 rounded-3 shadow text-start border"
                  style={{ maxWidth: '240px' }}
                >
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-success rounded-circle p-1"></span>
                    <span className="fw-bold small text-dark">Instant Confirmation</span>
                  </div>
                  <p className="text-muted mb-0" style={{ fontSize: '0.78rem' }}>
                    Zero double-booking guarantee with verified slot reservation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS BANNER */}
      <section className="py-4 bg-white border-bottom border-top">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-6 col-md-3">
              <h2 className="fw-extrabold text-primary mb-1">500+</h2>
              <p className="text-muted mb-0 small fw-semibold">Verified Doctors</p>
            </div>
            <div className="col-6 col-md-3">
              <h2 className="fw-extrabold text-primary mb-1">50,000+</h2>
              <p className="text-muted mb-0 small fw-semibold">Happy Patients</p>
            </div>
            <div className="col-6 col-md-3">
              <h2 className="fw-extrabold text-primary mb-1">24/7</h2>
              <p className="text-muted mb-0 small fw-semibold">Instant Online Booking</p>
            </div>
            <div className="col-6 col-md-3">
              <h2 className="fw-extrabold text-primary mb-1">99.8%</h2>
              <p className="text-muted mb-0 small fw-semibold">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEDICAL SPECIALTIES SECTION */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
              Top Specializations
            </span>
            <h2 className="fw-bold text-dark">Find Doctors by Specialty</h2>
            <p className="text-muted">Explore experienced specialists covering every field of medical care</p>
          </div>

          <div className="row g-4">
            {specialtiesList.map((spec) => (
              <div key={spec.name} className="col-lg-3 col-md-4 col-sm-6">
                <Link
                  to={`/find-doctors?specialty=${encodeURIComponent(spec.name)}`}
                  className="text-decoration-none"
                >
                  <div className="specialty-card">
                    <div className="specialty-icon">
                      <i className={`bi ${spec.icon}`}></i>
                    </div>
                    <h6 className="fw-bold text-dark mb-1">{spec.name}</h6>
                    <small className="text-muted">{spec.desc}</small>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED DOCTORS SECTION */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4">
            <div>
              <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
                Premier Care
              </span>
              <h2 className="fw-bold text-dark mb-1">Featured Doctors</h2>
              <p className="text-muted mb-0">Book appointments with top-rated and verified medical practitioners</p>
            </div>
            <Link to="/find-doctors" className="btn btn-outline-custom mt-3 mt-md-0">
              View All Doctors <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading doctors...</span>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {featuredDoctors.map((doc) => (
                <div key={doc._id} className="col-lg-4 col-md-6">
                  <DoctorCard doctor={doc} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. HOW IT WORKS SECTION */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
              Simple 4-Step Process
            </span>
            <h2 className="fw-bold text-dark">How It Works</h2>
            <p className="text-muted">Getting the healthcare you need has never been simpler</p>
          </div>

          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon blue mx-auto mb-3">
                  <i className="bi bi-search"></i>
                </div>
                <h5 className="fw-bold mb-2">1. Search Doctor</h5>
                <p className="text-muted small mb-0">
                  Search by specialty, location, or name to locate verified healthcare specialists.
                </p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon green mx-auto mb-3">
                  <i className="bi bi-calendar-week"></i>
                </div>
                <h5 className="fw-bold mb-2">2. Choose Slot</h5>
                <p className="text-muted small mb-0">
                  Select an available day and real-time open time slot that suits your schedule.
                </p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon amber mx-auto mb-3">
                  <i className="bi bi-check2-square"></i>
                </div>
                <h5 className="fw-bold mb-2">3. Confirm Booking</h5>
                <p className="text-muted small mb-0">
                  Enter your appointment reason and receive instant confirmed reservation without duplicates.
                </p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon purple mx-auto mb-3">
                  <i className="bi bi-hospital"></i>
                </div>
                <h5 className="fw-bold mb-2">4. Receive Care</h5>
                <p className="text-muted small mb-0">
                  Consult with your doctor, access digital prescriptions, and upload health records anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US SECTION */}
      <section className="py-5 bg-white border-top">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
                Why Choose Us
              </span>
              <h2 className="fw-bold text-dark mb-3">Dedicated to Better Healthcare Appointments</h2>
              <p className="text-muted mb-4">
                We bridge patients, medical doctors, and clinic administrators on a single seamless portal built with precision and care.
              </p>

              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-start gap-3">
                  <div className="bg-primary text-white p-2.5 rounded-3">
                    <i className="bi bi-patch-check-fill fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Admin-Verified Medical Practitioners</h6>
                    <small className="text-muted">Every doctor registration undergoes strict admin validation before profile activation.</small>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <div className="bg-success text-white p-2.5 rounded-3">
                    <i className="bi bi-calendar2-range-fill fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Double-Booking Prevention</h6>
                    <small className="text-muted">Our scheduling algorithm locks slots in real time to prevent duplicate doctor appointments.</small>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <div className="bg-info text-white p-2.5 rounded-3">
                    <i className="bi bi-file-earmark-medical-fill fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Secure Medical Documents</h6>
                    <small className="text-muted">Upload and store prescriptions, lab results, and diagnostic scans securely in your account.</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="p-4 p-md-5 rounded-4" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', color: '#ffffff' }}>
                <h3 className="fw-bold mb-3">Are You a Qualified Doctor?</h3>
                <p className="mb-4 text-light">
                  Expand your medical practice and manage patient consultations effortlessly. Join our verified network today.
                </p>
                <Link to="/register/doctor" className="btn btn-light fw-bold px-4 py-2.5 rounded-3 text-primary shadow">
                  <i className="bi bi-person-plus-fill me-1"></i> Register as a Doctor
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

