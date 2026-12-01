const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Document = require('../models/Document');

// @desc    Get dashboard statistics for admin
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await Doctor.countDocuments();
    const approvedDoctors = await Doctor.countDocuments({ status: 'approved' });
    const pendingDoctors = await Doctor.countDocuments({ status: 'pending' });
    const rejectedDoctors = await Doctor.countDocuments({ status: 'rejected' });

    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const acceptedAppointments = await Appointment.countDocuments({ status: 'accepted' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });

    const totalDocuments = await Document.countDocuments();

    // Recent 5 appointments
    const recentAppointments = await Appointment.find()
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name specialization' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent 5 registered users
    const recentUsers = await User.find().select('-password').sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        approvedDoctors,
        pendingDoctors,
        rejectedDoctors,
        totalAppointments,
        pendingAppointments,
        acceptedAppointments,
        completedAppointments,
        cancelledAppointments,
        totalDocuments
      },
      recentAppointments,
      recentUsers
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all doctors for admin review
// @route   GET /api/admin/doctors
// @access  Private (Admin)
exports.getAllDoctorsForAdmin = async (req, res, next) => {
  try {
    const doctors = await Doctor.find()
      .populate('userId', 'name email phone avatar createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve or reject doctor registration
// @route   PUT /api/admin/doctors/:id/status
// @access  Private (Admin)
exports.updateDoctorStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Must be approved or rejected.' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    doctor.status = status;
    doctor.isApproved = status === 'approved';
    await doctor.save();

    const populatedDoctor = await Doctor.findById(doctor._id).populate('userId', 'name email phone');

    res.json({
      success: true,
      message: `Doctor ${status === 'approved' ? 'approved successfully' : 'registration rejected'}.`,
      doctor: populatedDoctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all patients for admin
// @route   GET /api/admin/patients
// @access  Private (Admin)
exports.getAllPatientsForAdmin = async (req, res, next) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('-password').sort({ createdAt: -1 });

    // Attach appointment count to each patient
    const patientsWithCounts = await Promise.all(
      patients.map(async (patient) => {
        const appointmentCount = await Appointment.countDocuments({ patientId: patient._id });
        return {
          ...patient.toObject(),
          appointmentCount
        };
      })
    );

    res.json({
      success: true,
      count: patientsWithCounts.length,
      patients: patientsWithCounts
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user account (Patient or Doctor)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Administrator accounts cannot be deleted.' });
    }

    // If doctor, remove doctor entry and their appointments
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (doctor) {
        await Appointment.deleteMany({ doctorId: doctor._id });
        await Doctor.deleteOne({ _id: doctor._id });
      }
    } else {
      // Patient: remove documents and appointments
      await Document.deleteMany({ patientId: user._id });
      await Appointment.deleteMany({ patientId: user._id });
    }

    await User.deleteOne({ _id: user._id });

    res.json({
      success: true,
      message: 'User and associated data removed successfully.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all platform appointments for admin
// @route   GET /api/admin/appointments
// @access  Private (Admin)
exports.getAllAppointmentsForAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (err) {
    next(err);
  }
};

