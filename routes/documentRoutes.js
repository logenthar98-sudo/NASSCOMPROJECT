const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getMyDocuments,
  getPatientDocuments,
  deleteDocument
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', protect, authorize('patient'), upload.single('file'), uploadDocument);
router.get('/', protect, authorize('patient'), getMyDocuments);
router.get('/patient/:patientId', protect, authorize('doctor', 'admin'), getPatientDocuments);
router.delete('/:id', protect, authorize('patient'), deleteDocument);

module.exports = router;

