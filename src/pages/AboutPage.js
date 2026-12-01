import React from 'react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  return (
    <div className="py-5">
      <div className="container">
        {/* Header */}
        <div className="text-center max-w-700 mx-auto mb-5">
          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
            About Book a Doctor
          </span>
          <h1 className="fw-extrabold text-dark mb-3">Pioneering Modern Healthcare Access</h1>
          <p className="text-muted fs-5">
            We are dedicated to transforming healthcare scheduling by removing long waits and connecting patients directly with certified medical experts.
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <div className="custom-card p-4 p-md-5 h-100">
              <div className="stat-icon blue mb-3">
                <i className="bi bi-bullseye"></i>
              </div>
              <h3 className="fw-bold text-dark mb-3">Our Mission</h3>
              <p className="text-muted leading-relaxed">
                To empower individuals to take control of their well-being by providing transparent, frictionless access to top healthcare professionals. We believe everyone deserves timely and respectful medical care without administrative delays.
              </p>
            </div>
          </div>

          <div className="col-md-6">
            <div className="custom-card p-4 p-md-5 h-100">
              <div className="stat-icon green mb-3">
                <i className="bi bi-eye"></i>
              </div>
              <h3 className="fw-bold text-dark mb-3">Our Vision</h3>
              <p className="text-muted leading-relaxed">
                To build the world’s most trusted digital healthcare ecosystem where patients, physicians, and administrative specialists collaborate smoothly to ensure healthier communities worldwide.
              </p>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="mb-5">
          <div className="text-center mb-4">
            <h3 className="fw-bold text-dark">Our Guiding Values</h3>
            <p className="text-muted">The core principles behind everything we engineer</p>
          </div>

          <div className="row g-4">
            <div className="col-md-3 col-sm-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon purple mx-auto mb-3">
                  <i className="bi bi-shield-check"></i>
                </div>
                <h5 className="fw-bold mb-2">Clinical Quality</h5>
                <p className="text-muted small mb-0">Every physician on our platform is verified through license credential checks.</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon amber mx-auto mb-3">
                  <i className="bi bi-lock"></i>
                </div>
                <h5 className="fw-bold mb-2">Privacy & Security</h5>
                <p className="text-muted small mb-0">Patient health documents and personal records are encrypted with highest standards.</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon blue mx-auto mb-3">
                  <i className="bi bi-clock-history"></i>
                </div>
                <h5 className="fw-bold mb-2">Punctuality</h5>
                <p className="text-muted small mb-0">Structured slot reservation ensures no overlapping bookings and minimum waiting room times.</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="custom-card p-4 text-center h-100">
                <div className="stat-icon green mx-auto mb-3">
                  <i className="bi bi-heart-pulse"></i>
                </div>
                <h5 className="fw-bold mb-2">Patient-Centric</h5>
                <p className="text-muted small mb-0">Designed to be intuitive, accessible, and supportive for people of all ages.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-white rounded-4 p-5 text-center border shadow-sm">
          <h3 className="fw-bold mb-2">Need to see a doctor today?</h3>
          <p className="text-muted mb-4">Browse verified doctors across cardiology, neurology, pediatrics, and more.</p>
          <Link to="/find-doctors" className="btn btn-primary-custom px-4 py-2.5">
            <i className="bi bi-search"></i> Find a Doctor Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;

