import React, { useState } from 'react';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
            Get In Touch
          </span>
          <h1 className="fw-extrabold text-dark mb-2">Contact Our Support Team</h1>
          <p className="text-muted">Have a question regarding your appointments or physician listings? We are here to help.</p>
        </div>

        <div className="row g-5">
          {/* Contact Details */}
          <div className="col-lg-5">
            <div className="custom-card p-4 p-md-5 h-100">
              <h4 className="fw-bold text-dark mb-4">Contact Information</h4>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="stat-icon blue flex-shrink-0">
                  <i className="bi bi-geo-alt-fill"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Health Center Headquarters</h6>
                  <p className="text-muted small mb-0">742 Medical Plaza, Suite 400<br />Healthcare District, New York, NY 10001</p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="stat-icon green flex-shrink-0">
                  <i className="bi bi-telephone-fill"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Phone Numbers</h6>
                  <p className="text-muted small mb-0">General Inquiries: +1 (800) 234-5678<br />24/7 Patient Help: +1 (800) 999-DOCS</p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="stat-icon purple flex-shrink-0">
                  <i className="bi bi-envelope-fill"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Email Addresses</h6>
                  <p className="text-muted small mb-0">support@bookadoctor.com<br />appointments@bookadoctor.com</p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <div className="stat-icon amber flex-shrink-0">
                  <i className="bi bi-clock-fill"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Hours of Service</h6>
                  <p className="text-muted small mb-0">Online Booking: Available 24/7/365<br />Support Desk: Mon - Sat: 8:00 AM - 8:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="col-lg-7">
            <div className="custom-card p-4 p-md-5">
              <h4 className="fw-bold text-dark mb-2">Send us a Message</h4>
              <p className="text-muted small mb-4">Fill out the form below and our medical administration desk will reply within 2 hours.</p>

              {submitted && (
                <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
                  <i className="bi bi-check-circle-fill fs-5"></i>
                  <div>
                    <strong>Thank you!</strong> Your message has been dispatched. Our patient coordination desk will contact you shortly.
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Your Name <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email Address <span className="text-danger">*</span></label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Subject</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Appointment rescheduling or Doctor enquiry"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Message <span className="text-danger">*</span></label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Describe your inquiry or feedback..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-primary-custom px-4 py-2.5">
                      <i className="bi bi-send-fill"></i> Send Message
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;

