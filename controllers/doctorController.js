const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all approved doctors with search & filter
// @route   GET /api/doctors
// @access  Public
exports.getAllDoctors = async (req, res, next) => {
  try {
    const { search, specialization, maxFee, day } = req.query;

    let query = { isApproved: true, status: 'approved' };

    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: new RegExp(`^${specialization}$`, 'i') };
    }

    if (maxFee) {
      query.consultationFee = { $lte: Number(maxFee) };
    }

    if (day) {
      query.availableDays = day;
    }

    let doctors = await Doctor.find(query).populate('userId', 'name email phone avatar');

    // Filter by doctor name if search query provided
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      doctors = doctors.filter(doc => {
        const docName = doc.userId ? doc.userId.name : '';
        const docSpecialty = doc.specialization || '';
        const docHospital = doc.hospital || '';
        return searchRegex.test(docName) || searchRegex.test(docSpecialty) || searchRegex.test(docHospital);
      });
    }

    res.json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get featured doctors for home page
// @route   GET /api/doctors/featured
// @access  Public
exports.getFeaturedDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find({ isApproved: true, status: 'approved' })
      .populate('userId', 'name email phone avatar')
      .sort({ rating: -1, totalReviews: -1 })
      .limit(6);

    res.json({
      success: true,
      doctors
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone avatar');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.json({
      success: true,
      doctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get available time slots for a doctor on a specific date
// @route   GET /api/doctors/:id/available-slots
// @access  Public
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: 'Date parameter (YYYY-MM-DD) is required.' });
    }

    const doctor = await Doctor.findById(id).populate('userId', 'name');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Parse requested date
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format.' });
    }

    // Get Day of week
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = daysOfWeek[targetDate.getUTCDay()];

    // Check if doctor works on this day
    const isWorkingDay = doctor.availableDays.includes(dayName);

    // Start of day and end of day in UTC
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Find all active appointments for this doctor on this date
    const bookedAppointments = await Appointment.find({
      doctorId: id,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled', 'rejected'] }
    });

    const bookedSlots = bookedAppointments.map(app => app.timeSlot);

    // Available slots are doctor's slots minus already booked ones
    const availableSlots = isWorkingDay
      ? doctor.availableTimeSlots.filter(slot => !bookedSlots.includes(slot))
      : [];

    res.json({
      success: true,
      date,
      dayName,
      isWorkingDay,
      allDoctorSlots: doctor.availableTimeSlots,
      bookedSlots,
      availableSlots
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Doctor updates own profile & slots
// @route   PUT /api/doctors/profile
// @access  Private (Doctor)
exports.updateDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const fieldsToUpdate = [
      'specialization',
      'qualifications',
      'experienceYears',
      'consultationFee',
      'bio',
      'hospital',
      'availableDays',
      'availableTimeSlots'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    await doctor.save();

    res.json({
      success: true,
      message: 'Doctor profile updated successfully.',
      doctor
    });
  } catch (err) {
    next(err);
  }
};

