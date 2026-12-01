const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const seedData = async () => {
  try {
    // 1. Ensure Admin exists
    const adminEmail = 'admin@bookadoctor.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Platform Administrator',
        email: adminEmail,
        phone: '+1 (555) 019-2834',
        password: 'AdminPassword123!',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'
      });
      console.log('✅ Default Admin seeded: admin@bookadoctor.com / AdminPassword123!');
    }

    // 2. Ensure Sample Patient exists
    const patientEmail = 'patient@example.com';
    let samplePatient = await User.findOne({ email: patientEmail });
    if (!samplePatient) {
      samplePatient = await User.create({
        name: 'Alex Morgan',
        email: patientEmail,
        phone: '+1 (555) 234-5678',
        password: 'Patient123!',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250'
      });
      console.log('✅ Sample Patient seeded: patient@example.com / Patient123!');
    }

    // 3. Ensure Sample Doctors exist
    const sampleDoctors = [
      {
        name: 'Dr. Robert Hayes',
        email: 'doctor@example.com',
        phone: '+1 (555) 876-5432',
        password: 'Doctor123!',
        specialization: 'Cardiology',
        qualifications: ['MBBS', 'MD (Cardiology)', 'FACC'],
        experienceYears: 15,
        consultationFee: 140,
        hospital: 'St. Jude Heart & Vascular Institute',
        bio: 'Senior Cardiologist specializing in preventive cardiology, coronary heart disease, and heart rhythm management with over 15 years of academic and clinical practice.',
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
        rating: 4.9,
        totalReviews: 28,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=350'
      },
      {
        name: 'Dr. Sarah Jenkins',
        email: 'sarah.jenkins@bookadoctor.com',
        phone: '+1 (555) 345-6789',
        password: 'Doctor123!',
        specialization: 'Dermatology',
        qualifications: ['MBBS', 'MD', 'FAAD'],
        experienceYears: 11,
        consultationFee: 120,
        hospital: 'Aura Dermatology & Laser Center',
        bio: 'Board-certified dermatologist providing advanced clinical diagnostics, eczema treatment, cosmetic dermatology, and pediatric skin care.',
        availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
        availableTimeSlots: ['09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM'],
        rating: 4.8,
        totalReviews: 34,
        avatar: 'https://images.unsplash.com/photo-1594824813571-638f02614d3f?auto=format&fit=crop&q=80&w=350'
      },
      {
        name: 'Dr. Marcus Vance',
        email: 'marcus.vance@bookadoctor.com',
        phone: '+1 (555) 456-7890',
        password: 'Doctor123!',
        specialization: 'Neurology',
        qualifications: ['MBBS', 'DM (Neurology)', 'PhD'],
        experienceYears: 18,
        consultationFee: 180,
        hospital: 'Metropolitan Neurosciences Center',
        bio: 'Leading Neurologist with profound expertise in migraines, epilepsy, neuromuscular disorders, and neuro-rehabilitation.',
        availableDays: ['Tuesday', 'Thursday', 'Friday'],
        availableTimeSlots: ['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '05:00 PM'],
        rating: 5.0,
        totalReviews: 42,
        avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=350'
      },
      {
        name: 'Dr. Elena Rostova',
        email: 'elena.rostova@bookadoctor.com',
        phone: '+1 (555) 567-8901',
        password: 'Doctor123!',
        specialization: 'Pediatrics',
        qualifications: ['MD (Pediatrics)', 'FAAP'],
        experienceYears: 9,
        consultationFee: 95,
        hospital: 'Little Stars Children’s Hospital',
        bio: 'Compassionate pediatrician focusing on newborn health, childhood nutrition, adolescent immunization, and developmental milestones.',
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
        availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '04:00 PM'],
        rating: 4.9,
        totalReviews: 29,
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=350'
      },
      {
        name: 'Dr. David Chen',
        email: 'david.chen@bookadoctor.com',
        phone: '+1 (555) 678-9012',
        password: 'Doctor123!',
        specialization: 'Orthopedics',
        qualifications: ['MBBS', 'MS (Ortho)', 'FRCS'],
        experienceYears: 16,
        consultationFee: 160,
        hospital: 'Apex Joint & Spine Institute',
        bio: 'Orthopedic specialist in joint replacement, sports injury recovery, arthroscopy, and spine rehabilitation.',
        availableDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
        availableTimeSlots: ['09:30 AM', '11:00 AM', '02:30 PM', '04:00 PM'],
        rating: 4.8,
        totalReviews: 31,
        avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=350'
      },
      {
        name: 'Dr. Emily Watson',
        email: 'emily.watson@bookadoctor.com',
        phone: '+1 (555) 789-0123',
        password: 'Doctor123!',
        specialization: 'General Medicine',
        qualifications: ['MBBS', 'MD (Internal Medicine)'],
        experienceYears: 8,
        consultationFee: 80,
        hospital: 'City Health Medical Center',
        bio: 'Primary care physician committed to holistic health evaluations, chronic lifestyle disease management, and wellness counseling.',
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        availableTimeSlots: ['08:30 AM', '09:30 AM', '10:30 AM', '01:30 PM', '02:30 PM', '03:30 PM'],
        rating: 4.7,
        totalReviews: 19,
        avatar: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&q=80&w=350'
      }
    ];

    for (const docInfo of sampleDoctors) {
      let user = await User.findOne({ email: docInfo.email });
      if (!user) {
        user = await User.create({
          name: docInfo.name,
          email: docInfo.email,
          phone: docInfo.phone,
          password: docInfo.password,
          role: 'doctor',
          avatar: docInfo.avatar
        });
      }

      let doctor = await Doctor.findOne({ userId: user._id });
      if (!doctor) {
        doctor = await Doctor.create({
          userId: user._id,
          specialization: docInfo.specialization,
          qualifications: docInfo.qualifications,
          experienceYears: docInfo.experienceYears,
          consultationFee: docInfo.consultationFee,
          hospital: docInfo.hospital,
          bio: docInfo.bio,
          availableDays: docInfo.availableDays,
          availableTimeSlots: docInfo.availableTimeSlots,
          isApproved: true,
          status: 'approved',
          rating: docInfo.rating,
          totalReviews: docInfo.totalReviews
        });
        console.log(`✅ Doctor seeded: ${docInfo.name} (${docInfo.specialization})`);
      }
    }

    // 4. Create a sample upcoming appointment for Alex Morgan if none exists
    const existingAppointment = await Appointment.findOne({ patientId: samplePatient._id });
    if (!existingAppointment) {
      const firstDoctor = await Doctor.findOne({ isApproved: true });
      if (firstDoctor) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2);

        await Appointment.create({
          patientId: samplePatient._id,
          doctorId: firstDoctor._id,
          appointmentDate: tomorrow,
          timeSlot: '10:00 AM',
          reason: 'Routine quarterly cardiovascular wellness checkup and blood pressure review.',
          status: 'accepted'
        });
        console.log('✅ Sample Appointment created for Alex Morgan');
      }
    }

    console.log('🎉 Database seeding completed successfully!');
  } catch (err) {
    console.error('Error during data seeding:', err.message);
  }
};

module.exports = seedData;

