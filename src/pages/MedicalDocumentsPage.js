import React, { useState, useEffect } from 'react';
import { documentService } from '../services/api';

const MedicalDocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('report');
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await documentService.getMyDocuments();
      if (res.success) {
        setDocuments(res.documents);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file) {
      setError('Please choose a file to upload.');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a document title.');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('docType', docType);
      formData.append('notes', notes.trim());

      const res = await documentService.upload(formData);
      if (res.success) {
        setSuccess('Document uploaded securely!');
        setTitle('');
        setDocType('report');
        setNotes('');
        setFile(null);
        // Reset file input in DOM
        const fileInput = document.getElementById('medicalFileInput');
        if (fileInput) fileInput.value = '';
        fetchDocuments();
      }
    } catch (err) {
      setError(err.message || 'File upload failed. Ensure the format is PDF or Image.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this medical document?')) {
      return;
    }

    try {
      const res = await documentService.delete(id);
      if (res.success) {
        setSuccess('Document deleted.');
        setDocuments(documents.filter(d => d._id !== id));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete document.');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getDocTypeBadge = (type) => {
    switch (type) {
      case 'prescription':
        return <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">Prescription</span>;
      case 'lab_result':
        return <span className="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25">Lab Result</span>;
      default:
        return <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25">Medical Report</span>;
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        {/* Header */}
        <div className="mb-4">
          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
            Health Records & Vault
          </span>
          <h2 className="fw-extrabold text-dark mb-1">Medical Documents</h2>
          <p className="text-muted">
            Upload, manage, and share your clinical reports, lab analyses, and doctor prescriptions securely.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
            <div>{error}</div>
          </div>
        )}

        {success && (
          <div className="alert alert-success py-2 small d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-check-circle-fill flex-shrink-0"></i>
            <div>{success}</div>
          </div>
        )}

        <div className="row g-4">
          {/* Left: Upload Document Form */}
          <div className="col-lg-5">
            <div className="custom-card p-4">
              <h5 className="fw-bold text-dark mb-3">
                <i className="bi bi-cloud-arrow-up-fill text-primary me-2"></i>
                Upload New Document
              </h5>

              <form onSubmit={handleUploadSubmit}>
                <div className="mb-3">
                  <label className="form-label">Document Title <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Annual Blood Panel Report 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                  >
                    <option value="report">Clinical / Medical Report</option>
                    <option value="prescription">Doctor Prescription</option>
                    <option value="lab_result">Lab / Blood Test Result</option>
                    <option value="other">Other Diagnostic File</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Select File <span className="text-danger">*</span></label>
                  <input
                    id="medicalFileInput"
                    type="file"
                    className="form-control"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                    onChange={handleFileChange}
                    required
                  />
                  <small className="text-muted">Supported formats: PDF, PNG, JPG, DOCX (Max 10MB)</small>
                </div>

                <div className="mb-4">
                  <label className="form-label">Doctor or Clinical Notes (Optional)</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="e.g. Conducted by Dr. Jenkins at Aura Dermatology"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary-custom w-100 py-2.5"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Encrypting & Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-upload"></i> Upload to Secure Vault
                    </>
                  )}
                </button>
              </form>

              <div className="p-3 bg-light rounded-3 mt-4 border small text-muted">
                <i className="bi bi-shield-lock-fill text-success me-1"></i>
                Documents are stored with restricted patient access. Only your consulting doctors can view these records during appointments.
              </div>
            </div>
          </div>

          {/* Right: Document Repository List */}
          <div className="col-lg-7">
            <div className="custom-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">
                  <i className="bi bi-folder2-open text-primary me-2"></i>
                  Document Vault ({documents.length})
                </h5>
                <button onClick={fetchDocuments} className="btn btn-light-custom btn-sm">
                  <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : documents.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-custom align-middle">
                    <thead>
                      <tr>
                        <th>Document</th>
                        <th>Category</th>
                        <th>Size</th>
                        <th>Date</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.map((doc) => {
                        const fileExt = doc.fileName?.split('.').pop()?.toUpperCase() || 'FILE';
                        const isPdf = fileExt === 'PDF';
                        const fileDownloadUrl = `http://localhost:5000${doc.fileUrl}`;

                        return (
                          <tr key={doc._id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div className={`stat-icon ${isPdf ? 'red' : 'blue'} p-2 rounded`} style={{ width: '36px', height: '36px', fontSize: '1.1rem' }}>
                                  <i className={`bi ${isPdf ? 'bi-filetype-pdf' : 'bi-file-earmark-medical'}`}></i>
                                </div>
                                <div>
                                  <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: '180px' }} title={doc.title}>
                                    {doc.title}
                                  </div>
                                  <small className="text-muted text-truncate d-block" style={{ maxWidth: '180px' }} title={doc.fileName}>
                                    {doc.fileName}
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>{getDocTypeBadge(doc.docType)}</td>
                            <td className="small text-muted">{formatFileSize(doc.fileSize)}</td>
                            <td className="small text-muted">
                              {new Date(doc.createdAt).toLocaleDateString()}
                            </td>
                            <td className="text-end">
                              <div className="d-flex justify-content-end gap-1">
                                <a
                                  href={fileDownloadUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline-custom btn-sm"
                                  title="View / Download"
                                >
                                  <i className="bi bi-box-arrow-up-right"></i>
                                </a>
                                <button
                                  onClick={() => handleDelete(doc._id)}
                                  className="btn btn-outline-danger btn-sm"
                                  title="Delete Document"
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
              ) : (
                <div className="text-center py-5 bg-light rounded-3">
                  <div className="stat-icon blue mx-auto mb-2" style={{ width: '50px', height: '50px' }}>
                    <i className="bi bi-file-earmark-plus"></i>
                  </div>
                  <h6 className="fw-bold text-dark">No Documents Uploaded</h6>
                  <p className="text-muted small mb-0">Use the form on the left to upload your first medical document or prescription.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalDocumentsPage;

