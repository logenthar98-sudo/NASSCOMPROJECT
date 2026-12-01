const express = require('express');
const router = express.Router();
const {
  getAllDoctors,
  getFeaturedDoctors,
  getDoctorById,
  getAvailableSlots,
  updateDoctorProfile
} = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getAllDoctors);
router.get('/featured', getFeaturedDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/available-slots', getAvailableSlots);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);

module.exports = router;

