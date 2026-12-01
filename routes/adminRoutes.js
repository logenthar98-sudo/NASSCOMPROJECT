const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllDoctorsForAdmin,
  updateDoctorStatus,
  getAllPatientsForAdmin,
  deleteUser,
  getAllAppointmentsForAdmin
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes here require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/doctors', getAllDoctorsForAdmin);
router.put('/doctors/:id/status', updateDoctorStatus);
router.get('/patients', getAllPatientsForAdmin);
router.delete('/users/:id', deleteUser);
router.get('/appointments', getAllAppointmentsForAdmin);

module.exports = router;

