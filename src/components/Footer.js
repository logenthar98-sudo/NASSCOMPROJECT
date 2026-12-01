import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer-custom mt-auto">
      <div className="container">
        <div className="row g-4 mb-5">
          {/* Brand & Mission */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="brand-icon">
                <i className="bi bi-heart-pulse-fill"></i>
              </div>
              <span className="fs-4 fw-bold text-white">Book a Doctor</span>
            </div>
            <p className="text-secondary small mb-4">
              Your trusted online healthcare appointment booking platform. Connecting patients with premier certified medical specialists for personalized, accessible healthcare.
            </p>
            <div className="d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-25 text-info p-2 rounded-3">
                <i className="bi bi-telephone-inbound-fill fs-4"></i>
              </div>
              <div>
                <small className="text-secondary d-block">24/7 Medical Hotline</small>
                <span className="text-white fw-bold">+1 (800) 234-5678</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Quick Links</h6>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/find-doctors" className="footer-link">Find Doctors</Link>
            <Link to="/about" className="footer-link">About Us</Link>
            <Link to="/contact" className="footer-link">Contact Us</Link>
            <Link to="/login" className="footer-link">Patient Portal</Link>
          </div>

          {/* Specialties */}
          <div className="col-lg-3 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Specialties</h6>
            <Link to="/find-doctors?specialty=Cardiology" className="footer-link">Cardiology</Link>
            <Link to="/find-doctors?specialty=Dermatology" className="footer-link">Dermatology</Link>
            <Link to="/find-doctors?specialty=Neurology" className="footer-link">Neurology</Link>
            <Link to="/find-doctors?specialty=Pediatrics" className="footer-link">Pediatrics</Link>
            <Link to="/find-doctors?specialty=Orthopedics" className="footer-link">Orthopedics</Link>
          </div>

          {/* Support & Security */}
          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold mb-3">Health & Security</h6>
            <p className="text-secondary small mb-3">
              All consultations and medical document records are securely encrypted in compliance with healthcare privacy regulations.
            </p>
            <div className="p-3 rounded-3" style={{ background: '#1e293b' }}>
              <div className="d-flex align-items-center gap-2 text-success mb-1">
                <i className="bi bi-shield-check"></i>
                <small className="fw-bold">HIPAA Compliant Data</small>
              </div>
              <small className="text-secondary d-block">Verified Doctor Credentials & Safe Cloud Storage</small>
            </div>
          </div>
        </div>

        <div className="border-top border-secondary border-opacity-25 pt-4 text-center">
          <p className="text-secondary small mb-0">
            &copy; {new Date().getFullYear()} Book a Doctor. All rights reserved. Online Doctor Appointment Booking System.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

