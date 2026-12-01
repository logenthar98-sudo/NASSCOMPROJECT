const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

const request = (path, method = 'GET', body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('🧪 Starting End-to-End System Tests for Book a Doctor...\n');

  try {
    // Test 1: Admin Login
    console.log('1. Testing Admin Login...');
    const adminLoginRes = await request('/auth/login', 'POST', {
      email: 'admin@bookadoctor.com',
      password: 'AdminPassword123!'
    });
    if (adminLoginRes.status !== 200 || !adminLoginRes.data.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLoginRes.data)}`);
    }
    const adminToken = adminLoginRes.data.token;
    console.log('   ✅ Admin logged in successfully! Role:', adminLoginRes.data.user.role);

    // Test 2: Admin Stats
    console.log('2. Testing Admin Stats API...');
    const statsRes = await request('/admin/stats', 'GET', null, adminToken);
    if (statsRes.status !== 200) {
      throw new Error(`Admin stats failed: ${JSON.stringify(statsRes.data)}`);
    }
    console.log('   ✅ Admin stats verified. Total Doctors:', statsRes.data.stats.totalDoctors, 'Patients:', statsRes.data.stats.totalPatients);

    // Test 3: Patient Registration
    const uniqueNum = Date.now();
    const testPatientEmail = `patient_${uniqueNum}@test.com`;
    console.log(`3. Testing Patient Registration (${testPatientEmail})...`);
    const regPatientRes = await request('/auth/register-patient', 'POST', {
      name: 'John Test Patient',
      email: testPatientEmail,
      phone: '+1 555-010-9999',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });
    if (regPatientRes.status !== 201 || !regPatientRes.data.token) {
      throw new Error(`Patient registration failed: ${JSON.stringify(regPatientRes.data)}`);
    }
    const patientToken = regPatientRes.data.token;
    console.log('   ✅ Patient registered successfully! ID:', regPatientRes.data.user.id);

    // Test 4: Doctor Registration (Pending Approval)
    const testDocEmail = `doc_${uniqueNum}@test.com`;
    console.log(`4. Testing Doctor Registration (${testDocEmail})...`);
    const regDocRes = await request('/auth/register-doctor', 'POST', {
      name: 'Dr. Gregory House',
      email: testDocEmail,
      phone: '+1 555-010-8888',
      password: 'DoctorPassword123!',
      confirmPassword: 'DoctorPassword123!',
      specialization: 'Neurology',
      qualifications: 'MBBS, MD',
      experienceYears: 12,
      consultationFee: 150,
      hospital: 'Princeton Plainsboro',
      bio: 'Diagnostic medicine and neurology specialist.',
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM']
    });
    if (regDocRes.status !== 201) {
      throw new Error(`Doctor registration failed: ${JSON.stringify(regDocRes.data)}`);
    }
    const docToken = regDocRes.data.token;
    const pendingDocId = regDocRes.data.doctor.id;
    console.log('   ✅ Doctor registered successfully! Pending status:', regDocRes.data.doctor.status);

    // Test 5: Admin Approves Doctor
    console.log('5. Testing Admin Doctor Approval...');
    const approveRes = await request(`/admin/doctors/${pendingDocId}/status`, 'PUT', { status: 'approved' }, adminToken);
    if (approveRes.status !== 200 || !approveRes.data.doctor.isApproved) {
      throw new Error(`Admin doctor approval failed: ${JSON.stringify(approveRes.data)}`);
    }
    console.log('   ✅ Doctor approved by Admin! Status:', approveRes.data.doctor.status);

    // Test 6: Patient Searches Approved Doctors
    console.log('6. Testing Doctor Search API...');
    const searchRes = await request('/doctors?specialization=Neurology', 'GET');
    if (searchRes.status !== 200 || searchRes.data.doctors.length === 0) {
      throw new Error(`Search doctors failed: ${JSON.stringify(searchRes.data)}`);
    }
    console.log(`   ✅ Doctors found for Neurology: ${searchRes.data.doctors.length}`);

    // Test 7: Check Available Slots for Date
    const testDate = new Date();
    // Move to next Wednesday (guaranteed working day)
    testDate.setDate(testDate.getDate() + ((3 + 7 - testDate.getDay()) % 7 || 7));
    const testDateStr = testDate.toISOString().split('T')[0];

    console.log(`7. Checking available slots for Dr. Gregory House on ${testDateStr}...`);
    const slotsRes = await request(`/doctors/${pendingDocId}/available-slots?date=${testDateStr}`, 'GET');
    if (slotsRes.status !== 200 || !slotsRes.data.availableSlots) {
      throw new Error(`Available slots check failed: ${JSON.stringify(slotsRes.data)}`);
    }
    console.log('   ✅ Available slots count:', slotsRes.data.availableSlots.length, 'Slots:', slotsRes.data.availableSlots);

    const slotToBook = slotsRes.data.availableSlots[0];

    // Test 8: Patient Books Appointment
    console.log(`8. Testing Appointment Booking for slot '${slotToBook}' on ${testDateStr}...`);
    const bookRes = await request('/appointments', 'POST', {
      doctorId: pendingDocId,
      appointmentDate: testDateStr,
      timeSlot: slotToBook,
      reason: 'Recurrent severe morning migraines and visual auras.'
    }, patientToken);

    if (bookRes.status !== 201 || !bookRes.data.appointment) {
      throw new Error(`Booking failed: ${JSON.stringify(bookRes.data)}`);
    }
    const appointmentId = bookRes.data.appointment._id;
    console.log('   ✅ Appointment booked! ID:', appointmentId, 'Status:', bookRes.data.appointment.status);

    // Test 9: PREVENT DUPLICATE BOOKING TEST
    console.log('9. Testing Duplicate Booking Prevention (Same slot & date)...');
    const duplicateRes = await request('/appointments', 'POST', {
      doctorId: pendingDocId,
      appointmentDate: testDateStr,
      timeSlot: slotToBook,
      reason: 'Trying to book duplicate slot'
    }, patientToken);

    if (duplicateRes.status === 409 || duplicateRes.status === 400) {
      console.log('   ✅ Duplicate booking properly rejected! Message:', duplicateRes.data.message);
    } else {
      throw new Error(`Duplicate booking was NOT rejected! Status: ${duplicateRes.status}`);
    }

    // Test 10: Doctor Views Appointments
    console.log('10. Testing Doctor viewing their patient appointments...');
    const docAppRes = await request('/appointments/doctor-appointments', 'GET', null, docToken);
    if (docAppRes.status !== 200 || docAppRes.data.appointments.length === 0) {
      throw new Error(`Doctor appointments fetch failed: ${JSON.stringify(docAppRes.data)}`);
    }
    console.log(`   ✅ Doctor received ${docAppRes.data.appointments.length} appointments.`);

    // Test 11: Doctor Accepts Appointment
    console.log('11. Testing Doctor accepting appointment...');
    const acceptRes = await request(`/appointments/${appointmentId}/status`, 'PUT', { status: 'accepted' }, docToken);
    if (acceptRes.status !== 200 || acceptRes.data.appointment.status !== 'accepted') {
      throw new Error(`Accept appointment failed: ${JSON.stringify(acceptRes.data)}`);
    }
    console.log('   ✅ Appointment accepted by doctor!');

    // Test 12: Doctor Completes Appointment and Adds Prescription
    console.log('12. Testing Doctor completing appointment & adding prescription...');
    const completeRes = await request(`/appointments/${appointmentId}/status`, 'PUT', {
      status: 'completed',
      prescription: '1. Sumatriptan 50mg as needed at onset of migraine.\n2. Maintain headache diary.\n3. Adequate hydration.',
      notes: 'Patient showed characteristic migraine aura symptoms without focal motor deficit.'
    }, docToken);

    if (completeRes.status !== 200 || completeRes.data.appointment.status !== 'completed') {
      throw new Error(`Complete appointment failed: ${JSON.stringify(completeRes.data)}`);
    }
    console.log('   ✅ Appointment marked completed with prescription attached!');

    // Test 13: Patient Views Updated Appointments
    console.log('13. Testing Patient retrieving completed appointment and prescription...');
    const myAppRes = await request('/appointments/my-appointments', 'GET', null, patientToken);
    if (myAppRes.status !== 200 || myAppRes.data.appointments.length === 0) {
      throw new Error(`My appointments failed: ${JSON.stringify(myAppRes.data)}`);
    }
    const retrievedApp = myAppRes.data.appointments.find(a => a._id === appointmentId);
    if (!retrievedApp || retrievedApp.status !== 'completed' || !retrievedApp.prescription) {
      throw new Error('Retrieved appointment did not have expected completed status or prescription!');
    }
    console.log('   ✅ Patient successfully verified completed visit and prescription:');
    console.log('      Prescription:', retrievedApp.prescription.split('\n')[0]);

    console.log('\n======================================================');
    console.log('🎉 ALL 13 END-TO-END TESTS PASSED WITH 100% SUCCESS!');
    console.log('======================================================');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failure:', error.message);
    process.exit(1);
  }
};

runTests();

