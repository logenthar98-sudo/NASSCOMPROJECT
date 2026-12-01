const User = require('../models/User');
const Doctor = require('../models/Doctor');
const jwt = require('jsonwebtoken');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'doctor_booking_secure_jwt_secret_key_2026_super_safe', {
    expiresIn: '30d'
  });
};

// @desc    Register new patient
// @route   POST /api/auth/register-patient
// @access  Public
exports.registerPatient = async (req, res, next) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'patient'
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Patient registered successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Register new doctor
// @route   POST /api/auth/register-doctor
// @access  Public
exports.registerDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      bio,
      hospital,
      availableDays,
      availableTimeSlots
    } = req.body;

    if (!name || !email || !phone || !password || !specialization || !experienceYears || !consultationFee) {
      return res.status(400).json({ success: false, message: 'Please provide all required doctor registration fields.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'doctor'
    });

    // Parse qualifications if string
    let parsedQualifications = qualifications;
    if (typeof qualifications === 'string') {
      parsedQualifications = qualifications.split(',').map(q => q.trim()).filter(Boolean);
    }

    // Create doctor profile (Admin must approve before it is live)
    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      qualifications: parsedQualifications || ['MBBS'],
      experienceYears: Number(experienceYears),
      consultationFee: Number(consultationFee),
      bio: bio || `Dr. ${name} is an experienced ${specialization} specialist dedicated to providing comprehensive patient care.`,
      hospital: hospital || 'City General Medical Center',
      availableDays: availableDays && availableDays.length ? availableDays : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      availableTimeSlots: availableTimeSlots && availableTimeSlots.length ? availableTimeSlots : [
        '09:00 AM', '10:00 AM', '11:00 AM',
        '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
      ],
      isApproved: false,
      status: 'pending'
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Doctor registered successfully! Your account is pending admin approval.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      },
      doctor: {
        id: doctor._id,
        specialization: doctor.specialization,
        status: doctor.status,
        isApproved: doctor.isApproved
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user (Patient, Doctor, Admin)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    // Find user by email including password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    let doctorProfile = null;
    if (user.role === 'doctor') {
      doctorProfile = await Doctor.findOne({ userId: user._id });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      },
      doctor: doctorProfile ? {
        id: doctorProfile._id,
        specialization: doctorProfile.specialization,
        qualifications: doctorProfile.qualifications,
        experienceYears: doctorProfile.experienceYears,
        consultationFee: doctorProfile.consultationFee,
        bio: doctorProfile.bio,
        hospital: doctorProfile.hospital,
        availableDays: doctorProfile.availableDays,
        availableTimeSlots: doctorProfile.availableTimeSlots,
        isApproved: doctorProfile.isApproved,
        status: doctorProfile.status
      } : null
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let doctorProfile = null;

    if (user.role === 'doctor') {
      doctorProfile = await Doctor.findOne({ userId: user._id });
    }

    res.json({
      success: true,
      user,
      doctor: doctorProfile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar, specialization, qualifications, experienceYears, consultationFee, bio, hospital, availableDays, availableTimeSlots } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    let doctorProfile = null;
    if (user.role === 'doctor') {
      doctorProfile = await Doctor.findOne({ userId: user._id });
      if (doctorProfile) {
        if (specialization) doctorProfile.specialization = specialization;
        if (qualifications) {
          doctorProfile.qualifications = Array.isArray(qualifications) ? qualifications : qualifications.split(',').map(q => q.trim()).filter(Boolean);
        }
        if (experienceYears !== undefined) doctorProfile.experienceYears = Number(experienceYears);
        if (consultationFee !== undefined) doctorProfile.consultationFee = Number(consultationFee);
        if (bio !== undefined) doctorProfile.bio = bio;
        if (hospital !== undefined) doctorProfile.hospital = hospital;
        if (availableDays) doctorProfile.availableDays = availableDays;
        if (availableTimeSlots) doctorProfile.availableTimeSlots = availableTimeSlots;

        await doctorProfile.save();
      }
    }

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user,
      doctor: doctorProfile
    });
  } catch (err) {
    next(err);
  }
};

