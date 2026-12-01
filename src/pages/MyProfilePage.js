import React, { useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { authService } from '../services/api';

const MyProfilePage = () => {
  const { user, doctor, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
    // Doctor specific fields
    specialization: doctor?.specialization || '',
    qualifications: doctor?.qualifications?.join(', ') || '',
    experienceYears: doctor?.experienceYears || 0,
    consultationFee: doctor?.consultationFee || 0,
    hospital: doctor?.hospital || '',
    bio: doctor?.bio || ''
  });

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    try {
      const res = await authService.updateProfile(formData);
      if (res.success) {
        setAlert({ type: 'success', message: 'Profile details saved successfully!' });
        updateUser(res.user, res.doctor);
      }
    } catch (err) {
      setAlert({ type: 'danger', message: err.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5">
      <div className="container max-w-700">
        <div className="mb-4 text-center">
          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
            Account Center
          </span>
          <h2 className="fw-extrabold text-dark mb-1">My Profile Settings</h2>
          <p className="text-muted">Manage your personal credentials, contact info, and preferences</p>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show mb-4`} role="alert">
            {alert.message}
            <button type="button" className="btn-close" onClick={() => setAlert(null)}></button>
          </div>
        )}

        <div className="custom-card p-4 p-md-5">
          {/* Avatar Header */}
          <div className="d-flex align-items-center gap-4 mb-4 pb-4 border-bottom">
            <img
              src={formData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'User')}&background=0284c7&color=fff&size=150`}
              alt={formData.name}
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }}
            />
            <div>
              <h4 className="fw-bold text-dark mb-1">{formData.name}</h4>
              <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : user?.role === 'doctor' ? 'bg-primary' : 'bg-success'}`}>
                {user?.role?.toUpperCase()} ACCOUNT
              </span>
              <div className="small text-muted mt-1">Email: {user?.email}</div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <h6 className="fw-bold text-primary mb-3">General Information</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Full Name <span className="text-danger">*</span></label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Phone Number <span className="text-danger">*</span></label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">Profile Image URL</label>
                <input
                  type="url"
                  name="avatar"
                  className="form-control"
                  placeholder="https://example.com/avatar.jpg"
                  value={formData.avatar}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Doctor-Specific Fields */}
            {user?.role === 'doctor' && (
              <>
                <h6 className="fw-bold text-primary border-top pt-4 mb-3">Clinical Credentials</h6>
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label">Specialization</label>
                    <input
                      type="text"
                      name="specialization"
                      className="form-control"
                      value={formData.specialization}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Qualifications</label>
                    <input
                      type="text"
                      name="qualifications"
                      className="form-control"
                      value={formData.qualifications}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Years of Experience</label>
                    <input
                      type="number"
                      name="experienceYears"
                      className="form-control"
                      value={formData.experienceYears}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Consultation Fee ($ USD)</label>
                    <input
                      type="number"
                      name="consultationFee"
                      className="form-control"
                      value={formData.consultationFee}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Hospital / Clinic Affiliation</label>
                    <input
                      type="text"
                      name="hospital"
                      className="form-control"
                      value={formData.hospital}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Doctor Biography</label>
                    <textarea
                      name="bio"
                      rows="3"
                      className="form-control"
                      value={formData.bio}
                      onChange={handleChange}
                    ></textarea>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary-custom w-100 py-2.5 fs-6"
              disabled={loading}
            >
              {loading ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyProfilePage;

