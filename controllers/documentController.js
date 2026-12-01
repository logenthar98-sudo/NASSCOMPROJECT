const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');

// @desc    Upload a new medical document
// @route   POST /api/documents/upload
// @access  Private (Patient)
exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a file to upload.' });
    }

    const { title, docType, notes } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Document title is required.' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const document = await Document.create({
      patientId: req.user._id,
      title,
      docType: docType || 'report',
      fileUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      notes: notes || ''
    });

    res.status(201).json({
      success: true,
      message: 'Medical document uploaded securely.',
      document
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get patient's uploaded documents
// @route   GET /api/documents
// @access  Private (Patient)
exports.getMyDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ patientId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Doctor views documents of a specific patient
// @route   GET /api/documents/patient/:patientId
// @access  Private (Doctor, Admin)
exports.getPatientDocuments = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const documents = await Document.find({ patientId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a medical document
// @route   DELETE /api/documents/:id
// @access  Private (Patient)
exports.deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      patientId: req.user._id
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    // Try deleting file from disk
    const filePath = path.join(__dirname, '..', document.fileUrl);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.warn('Could not delete file from disk:', e.message);
      }
    }

    await Document.deleteOne({ _id: document._id });

    res.json({
      success: true,
      message: 'Document deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};

