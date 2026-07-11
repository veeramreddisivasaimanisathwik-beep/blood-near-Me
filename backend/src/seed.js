const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with Hospital Management System data...');

  // Clean existing data
  await prisma.notification.deleteMany({});
  await prisma.favouriteDoctor.deleteMany({});
  await prisma.medicalHistory.deleteMany({});
  await prisma.prescription.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.doctor.deleteMany({});
  await prisma.hospital.deleteMany({});
  await prisma.user.deleteMany({});

  const passwordHash = await bcrypt.hash('Password123', 10);

  // Create Patient User
  const patientUser = await prisma.user.create({
    data: {
      name: 'Ravi Kumar',
      email: 'patient@healthcare.com',
      phone: '9876543210',
      passwordHash,
      role: 'PATIENT',
      location: 'Hyderabad',
      profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop'
    }
  });

  // Create Reception User
  const receptionUser = await prisma.user.create({
    data: {
      name: 'Srinivas Rao',
      email: 'reception@hospital.com',
      phone: '8765432109',
      passwordHash,
      role: 'RECEPTION',
      location: 'Hyderabad'
    }
  });

  // Create Doctor User
  const doctorUser = await prisma.user.create({
    data: {
      name: 'Dr. Arvind Kumar',
      email: 'arvind@hospital.com',
      phone: '7654321098',
      passwordHash,
      role: 'DOCTOR',
      location: 'Hyderabad'
    }
  });

  console.log('Users created successfully.');

  // Create Hospitals
  const hospitals = [];
  
  const h1 = await prisma.hospital.create({
    data: {
      name: 'Care & Cure Super Speciality Hospital',
      logo: '🏥',
      image: 'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?w=800&auto=format&fit=crop',
      rating: 4.8,
      address: 'Plot 12-4/A, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
      phone: '+91 40 2345 6789',
      email: 'contact@careandcure.org',
      timings: '24/7',
      emergencyAvailability: true,
      ambulanceFacility: true,
      workingHours: 'Mon-Sun: 12:00 AM - 11:59 PM',
      emergencyContact: '+91 99999 11111',
      departments: JSON.stringify(['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Oncology']),
      facilities: JSON.stringify(['ICU', '24/7 Pharmacy', 'Advanced Lab Services', 'Emergency Trauma Center', 'Ventilators']),
      insuranceAccepted: JSON.stringify(['Star Health', 'HDFC ERGO', 'Max Bupa', 'Aditya Birla Health']),
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1586773860418-d3b3da96636b?w=800&auto=format&fit=crop'
      ])
    }
  });
  hospitals.push(h1);

  const h2 = await prisma.hospital.create({
    data: {
      name: 'Lifeline General Hospital & Research Center',
      logo: '❤️',
      image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop',
      rating: 4.6,
      address: 'Road No. 12, Opposite KBR Park, Banjara Hills, Hyderabad, Telangana 500034',
      phone: '+91 40 4567 8901',
      email: 'info@lifeline.in',
      timings: '24/7',
      emergencyAvailability: true,
      ambulanceFacility: true,
      workingHours: 'Mon-Sun: 12:00 AM - 11:59 PM',
      emergencyContact: '+91 88888 22222',
      departments: JSON.stringify(['Gynaecology', 'Dermatology', 'Pediatrics', 'General Surgery', 'General Medicine']),
      facilities: JSON.stringify(['ICU', 'Diagnostic Imaging', 'In-house Pharmacy', 'Blood Bank', '24/7 Lab']),
      insuranceAccepted: JSON.stringify(['Star Health', 'Niva Bupa', 'SBI General Health']),
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&auto=format&fit=crop'
      ])
    }
  });
  hospitals.push(h2);

  const h3 = await prisma.hospital.create({
    data: {
      name: 'Apex Family & Children Clinic',
      logo: '🩺',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&auto=format&fit=crop',
      rating: 4.9,
      address: 'Flat 101, Hitech City Main Rd, Madhapur, Hyderabad, Telangana 500081',
      phone: '+91 40 1234 5678',
      email: 'appointments@apexclinic.com',
      timings: '09:00 AM - 09:00 PM',
      emergencyAvailability: false,
      ambulanceFacility: false,
      workingHours: 'Mon-Sat: 09:00 AM - 09:00 PM, Sun: Closed',
      emergencyContact: '+91 77777 33333',
      departments: JSON.stringify(['Pediatrics', 'Dermatology', 'General Medicine']),
      facilities: JSON.stringify(['Vaccination Clinic', 'Child Play Area', 'Physiotherapy Center', 'Lab Collection']),
      insuranceAccepted: JSON.stringify(['Star Health', 'SBI General Health', 'Care Health']),
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&auto=format&fit=crop'
      ])
    }
  });
  hospitals.push(h3);

  console.log('Hospitals created successfully.');

  // Create Doctors
  const doctors = [];

  // Doctors for Care & Cure
  const d1 = await prisma.doctor.create({
    data: {
      name: 'Dr. Arvind Kumar',
      photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experience: '15 Years',
      specialization: 'Cardiologist',
      department: 'Cardiology',
      languages: 'English, Telugu, Hindi',
      consultationFee: 800,
      availableDays: JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
      availableSlots: JSON.stringify(['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '04:00 PM']),
      rating: 4.8,
      hospitalId: h1.id
    }
  });
  doctors.push(d1);

  const d2 = await prisma.doctor.create({
    data: {
      name: 'Dr. Sarah D\'Souza',
      photo: 'https://images.unsplash.com/photo-1594824813573-246434e33963?w=300&auto=format&fit=crop',
      qualification: 'MBBS, MCh (Neurosurgery)',
      experience: '12 Years',
      specialization: 'Neurologist',
      department: 'Neurology',
      languages: 'English, Hindi',
      consultationFee: 1000,
      availableDays: JSON.stringify(['Mon', 'Wed', 'Fri']),
      availableSlots: JSON.stringify(['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM']),
      rating: 4.9,
      hospitalId: h1.id
    }
  });
  doctors.push(d2);

  // Doctors for Lifeline
  const d3 = await prisma.doctor.create({
    data: {
      name: 'Dr. Rajender Prasad',
      photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop',
      qualification: 'MBBS, MD (Pediatrics)',
      experience: '18 Years',
      specialization: 'Pediatrician',
      department: 'Pediatrics',
      languages: 'English, Telugu',
      consultationFee: 600,
      availableDays: JSON.stringify(['Tue', 'Thu', 'Sat']),
      availableSlots: JSON.stringify(['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM']),
      rating: 4.7,
      hospitalId: h2.id
    }
  });
  doctors.push(d3);

  const d4 = await prisma.doctor.create({
    data: {
      name: 'Dr. Ananya Reddy',
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop',
      qualification: 'MBBS, MS (OBG)',
      experience: '10 Years',
      specialization: 'Gynaecologist',
      department: 'Gynaecology',
      languages: 'English, Telugu, Hindi',
      consultationFee: 700,
      availableDays: JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
      availableSlots: JSON.stringify(['09:00 AM', '10:30 AM', '12:00 PM', '03:00 PM']),
      rating: 4.8,
      hospitalId: h2.id
    }
  });
  doctors.push(d4);

  // Doctors for Apex Clinic
  const d5 = await prisma.doctor.create({
    data: {
      name: 'Dr. Rohit Sharma',
      photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop',
      qualification: 'MBBS, MD (General Medicine)',
      experience: '8 Years',
      specialization: 'General Physician',
      department: 'General Medicine',
      languages: 'English, Hindi',
      consultationFee: 400,
      availableDays: JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
      availableSlots: JSON.stringify(['09:00 AM', '10:00 AM', '11:00 AM', '05:00 PM', '06:00 PM', '07:00 PM']),
      rating: 4.6,
      hospitalId: h3.id
    }
  });
  doctors.push(d5);

  console.log('Doctors created successfully.');

  // Create Mock Appointments
  const appt1 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-83921',
      patientId: patientUser.id,
      hospitalId: h1.id,
      doctorId: d1.id,
      date: '2026-07-15',
      timeSlot: '10:00 AM',
      consultationType: 'OFFLINE',
      reason: 'Regular cardiac health checkup and consultation on blood pressure management.',
      status: 'UPCOMING',
      qrCode: 'APT-83921-VERIFIED'
    }
  });

  const appt2 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-74892',
      patientId: patientUser.id,
      hospitalId: h2.id,
      doctorId: d3.id,
      date: '2026-07-01',
      timeSlot: '02:00 PM',
      consultationType: 'OFFLINE',
      reason: 'General cough and fever checkup for the child.',
      status: 'COMPLETED',
      qrCode: 'APT-74892-COMPLETED'
    }
  });

  const appt3 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-91024',
      patientId: patientUser.id,
      hospitalId: h1.id,
      doctorId: d2.id,
      date: '2026-07-12',
      timeSlot: '11:30 AM',
      consultationType: 'ONLINE',
      reason: 'Frequent migraines and headaches consultation.',
      status: 'RESCHEDULED',
      qrCode: 'APT-91024-RESCHEDULED'
    }
  });

  const appt4 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-56291',
      patientId: patientUser.id,
      hospitalId: h3.id,
      doctorId: d5.id,
      date: '2026-06-25',
      timeSlot: '06:00 PM',
      consultationType: 'ONLINE',
      reason: 'Stomach pain consultation.',
      status: 'CANCELLED',
      qrCode: 'APT-56291-CANCELLED'
    }
  });

  console.log('Appointments created successfully.');

  // Create Mock Prescriptions
  await prisma.prescription.create({
    data: {
      patientId: patientUser.id,
      doctorId: d3.id,
      date: '2026-07-01',
      diagnosis: 'Mild seasonal influenza',
      medicines: JSON.stringify([
        { name: 'Paracetamol 650mg', dosage: '1-0-1', duration: '3 days' },
        { name: 'Cetirizine 10mg', dosage: '0-0-1', duration: '5 days' },
        { name: 'Cough Syrup', dosage: '1-1-1 (10ml)', duration: '5 days' }
      ]),
      notes: 'Take plenty of fluids and rest. Avoid cold food items.'
    }
  });

  console.log('Prescriptions created successfully.');

  // Create Mock Medical History
  await prisma.medicalHistory.create({
    data: {
      patientId: patientUser.id,
      condition: 'Hypertension',
      diagnosedDate: '2025-03-12',
      status: 'Managed',
      doctorName: 'Dr. Arvind Kumar',
      notes: 'Taking Telmisartan 40mg daily. Keep monitoring blood pressure.'
    }
  });

  await prisma.medicalHistory.create({
    data: {
      patientId: patientUser.id,
      condition: 'Seasonal Asthma',
      diagnosedDate: '2023-10-05',
      status: 'Active',
      doctorName: 'Dr. Rohit Sharma',
      notes: 'Uses inhaler as needed. Symptoms flare up during winters.'
    }
  });

  console.log('Medical history logs created.');

  // Create Mock Favourite Doctors
  await prisma.favouriteDoctor.create({
    data: {
      patientId: patientUser.id,
      doctorId: d1.id
    }
  });
  await prisma.favouriteDoctor.create({
    data: {
      patientId: patientUser.id,
      doctorId: d3.id
    }
  });

  console.log('Favorites seeded.');

  // Create Mock Notifications
  const notificationData = [
    {
      userId: patientUser.id,
      title: 'Appointment Confirmed',
      message: 'Your appointment with Dr. Arvind Kumar at Care & Cure has been scheduled for 2026-07-15 at 10:00 AM.',
      type: 'CONFIRMED'
    },
    {
      userId: patientUser.id,
      title: 'Prescription Added',
      message: 'Dr. Rajender Prasad added a prescription for your visit on 2026-07-01.',
      type: 'PRESCRIPTION'
    },
    {
      userId: patientUser.id,
      title: 'Follow-up Reminder',
      message: 'It is time for your follow-up checkup with Dr. Rajender Prasad.',
      type: 'FOLLOW_UP'
    }
  ];

  for (const n of notificationData) {
    await prisma.notification.create({
      data: n
    });
  }

  console.log('Notifications seeded.');
  console.log('Database Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
