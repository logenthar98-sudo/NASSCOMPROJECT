const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private (Patient)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide doctor, date, time slot, and reason for appointment.'
      });
    }

    // Verify doctor exists and is approved
    const doctor = await Doctor.findById(doctorId).populate('userId', 'name');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    if (!doctor.isApproved || doctor.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'This doctor is not currently available for appointments.'
      });
    }

    // Parse date
    const targetDate = new Date(appointmentDate);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid appointment date.' });
    }

    // Start & end of day UTC
    const startOfDay = new Date(appointmentDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(appointmentDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Verify day of week
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = daysOfWeek[targetDate.getUTCDay()];

    if (!doctor.availableDays.includes(dayName)) {
      return res.status(400).json({
        success: false,
        message: `Dr. ${doctor.userId ? doctor.userId.name : ''} is not available on ${dayName}s.`
      });
    }

    // Verify time slot is offered by doctor
    if (!doctor.availableTimeSlots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: `The selected time slot '${timeSlot}' is not in the doctor's schedule.`
      });
    }

    // PREVENT DUPLICATE BOOKINGS:
    // Check if slot is already booked for this doctor on this date
    const existingSlotBooking = await Appointment.findOne({
      doctorId,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      timeSlot,
      status: { $nin: ['cancelled', 'rejected'] }
    });

    if (existingSlotBooking) {
      return res.status(409).json({
        success: false,
        message: `This time slot (${timeSlot}) is already booked by another patient. Please select another slot.`
      });
    }

    // Check if same patient already has an active appointment with this doctor on this day
    const patientDuplicate = await Appointment.findOne({
      patientId: req.user._id,
      doctorId,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled', 'rejected'] }
    });

    if (patientDuplicate) {
      return res.status(400).json({
        success: false,
        message: 'You already have an appointment with this doctor on the selected date.'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      appointmentDate: targetDate,
      timeSlot,
      reason,
      status: 'pending'
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' }
      });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      appointment: populatedAppointment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get appointments for logged-in patient
// @route   GET /api/appointments/my-appointments
// @access  Private (Patient)
exports.getMyAppointments = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = { patientId: req.user._id };

    if (status && status !== 'all') {
      if (status === 'upcoming') {
        filter.status = { $in: ['pending', 'accepted'] };
        filter.appointmentDate = { $gte: new Date(new Date().setHours(0, 0, 0, 0)) };
      } else if (status === 'past') {
        filter.$or = [
          { status: 'completed' },
          { appointmentDate: { $lt: new Date(new Date().setHours(0, 0, 0, 0)) } }
        ];
      } else {
        filter.status = status;
      }
    }

    const appointments = await Appointment.find(filter)
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone avatar' }
      })
      .sort({ appointmentDate: -1, createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get appointments for logged-in doctor
// @route   GET /api/appointments/doctor-appointments
// @access  Private (Doctor)
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const { status } = req.query;
    let filter = { doctorId: doctor._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone avatar')
      .sort({ appointmentDate: -1, timeSlot: 1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Doctor/Admin updates appointment status (accept, reject, complete)
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor, Admin)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, prescription, notes } = req.body;
    const validStatuses = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // If role is doctor, verify this appointment belongs to them
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to manage this appointment.' });
      }
    }

    appointment.status = status;
    if (prescription !== undefined) appointment.prescription = prescription;
    if (notes !== undefined) appointment.notes = notes;

    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' }
      });

    res.json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      appointment: updated
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Patient cancels appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Patient)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Completed appointments cannot be cancelled.' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment
    });
  } catch (err) {
    next(err);
  }
};

