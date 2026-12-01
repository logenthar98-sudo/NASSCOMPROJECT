import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { doctorService } from '../services/api';
import DoctorCard from '../components/DoctorCard';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
  'Psychiatry',
  'Dentistry'
];

const DAYS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const FindDoctorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialSearch = searchParams.get('search') || '';
  const initialSpecialty = searchParams.get('specialty') || 'All';

  const [search, setSearch] = useState(initialSearch);
  const [specialization, setSpecialization] = useState(initialSpecialty);
  const [day, setDay] = useState('All');
  const [maxFee, setMaxFee] = useState(300);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (specialization && specialization !== 'All') params.specialization = specialization;
      if (day && day !== 'All') params.day = day;
      if (maxFee) params.maxFee = maxFee;

      const res = await doctorService.getAll(params);
      if (res.success) {
        setDoctors(res.doctors);
      }
    } catch (err) {
      console.error('Failed to load doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization, day, maxFee]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSpecialization('All');
    setDay('All');
    setMaxFee(300);
    setSearchParams({});
  };

  return (
    <div className="py-5">
      <div className="container">
        {/* Page Header */}
        <div className="mb-4">
          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
            Verified Healthcare Specialists
          </span>
          <h2 className="fw-extrabold text-dark mb-1">Find & Book Top Doctors</h2>
          <p className="text-muted">
            Search verified physicians, check consultation rates, and review available appointment slots.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="custom-card p-4 mb-5">
          <form onSubmit={handleSearchSubmit}>
            <div className="row g-3 align-items-center">
              {/* Doctor Name / Keyword */}
              <div className="col-lg-4 col-md-6">
                <label className="form-label">Search Doctor or Hospital</label>
                <div className="input-group">
                  <span className="input-group-text bg-light text-muted">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Dr. Sarah or Heart Institute"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Specialization Filter */}
              <div className="col-lg-3 col-md-6">
                <label className="form-label">Specialization</label>
                <select
                  className="form-select"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                >
                  {SPECIALTIES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Day Filter */}
              <div className="col-lg-2 col-md-6">
                <label className="form-label">Day of Week</label>
                <select
                  className="form-select"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                >
                  {DAYS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Max Fee Filter */}
              <div className="col-lg-3 col-md-6">
                <div className="d-flex justify-content-between">
                  <label className="form-label">Max Fee: ${maxFee}</label>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min="50"
                  max="300"
                  step="10"
                  value={maxFee}
                  onChange={(e) => setMaxFee(Number(e.target.value))}
                />
              </div>

              <div className="col-12 d-flex justify-content-between align-items-center pt-2 border-top">
                <span className="text-muted small">
                  Showing <strong className="text-dark">{doctors.length}</strong> available verified doctors
                </span>
                <div className="d-flex gap-2">
                  <button type="button" onClick={handleResetFilters} className="btn btn-light-custom btn-sm">
                    <i className="bi bi-arrow-counterclockwise"></i> Reset Filters
                  </button>
                  <button type="submit" className="btn btn-primary-custom btn-sm">
                    <i className="bi bi-funnel"></i> Apply Filter
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading doctors...</span>
            </div>
          </div>
        ) : doctors.length > 0 ? (
          <div className="row g-4">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="col-lg-4 col-md-6">
                <DoctorCard doctor={doctor} />
              </div>
            ))}
          </div>
        ) : (
          <div className="custom-card text-center p-5">
            <div className="stat-icon amber mx-auto mb-3" style={{ width: '64px', height: '64px' }}>
              <i className="bi bi-search"></i>
            </div>
            <h4 className="fw-bold text-dark mb-2">No Doctors Found</h4>
            <p className="text-muted mb-4">
              We couldn't find any doctor matching your current search criteria. Try adjusting the specialization or fee filters.
            </p>
            <button onClick={handleResetFilters} className="btn btn-outline-custom">
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindDoctorsPage;

