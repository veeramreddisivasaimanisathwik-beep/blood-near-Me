const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateJWT } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Book an appointment
router.post('/', authenticateJWT, async (req, res) => {
  try {
    const patientId = req.user.id;
    const { hospitalId, doctorId, date, timeSlot, consultationType, reason, reportName } = req.body;

    if (!hospitalId || !doctorId || !date || !timeSlot || !consultationType || !reason) {
      return res.status(400).json({ error: 'All booking fields are required' });
    }

    // Generate random 5-digit number for Appointment Number
    const randNum = Math.floor(10000 + Math.random() * 90000);
    const appointmentNumber = `APT-${randNum}`;

    // Simple QR code payload simulation
    const qrCode = `${appointmentNumber}-VERIFIED-${patientId}`;

    const appointment = await prisma.appointment.create({
      data: {
        appointmentNumber,
        patientId,
        hospitalId,
        doctorId,
        date,
        timeSlot,
        consultationType,
        reason,
        reportPath: reportName || null,
        status: 'UPCOMING',
        qrCode
      },
      include: {
        doctor: {
          select: {
            name: true
          }
        },
        hospital: {
          select: {
            name: true
          }
        }
      }
    });

    // Create Notification
    await prisma.notification.create({
      data: {
        userId: patientId,
        title: 'Appointment Confirmed',
        message: `Your appointment ${appointmentNumber} with ${appointment.doctor.name} at ${appointment.hospital.name} is confirmed for ${date} at ${timeSlot}.`,
        type: 'CONFIRMED'
      }
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

// Get patient's appointments
router.get('/me', authenticateJWT, async (req, res) => {
  try {
    const patientId = req.user.id;

    const appointments = await prisma.appointment.findMany({
      where: { patientId },
      include: {
        hospital: {
          select: {
            name: true,
            address: true,
            phone: true
          }
        },
        doctor: {
          select: {
            name: true,
            photo: true,
            specialization: true,
            consultationFee: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(appointments);
  } catch (error) {
    console.error('Fetch user appointments error:', error);
    res.status(500).json({ error: 'Failed to retrieve appointments' });
  }
});

// Cancel appointment
router.post('/:id/cancel', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user.id;

    const appt = await prisma.appointment.findFirst({
      where: { id, patientId },
      include: {
        doctor: { select: { name: true } }
      }
    });

    if (!appt) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });

    // Create Notification
    await prisma.notification.create({
      data: {
        userId: patientId,
        title: 'Appointment Cancelled',
        message: `Your appointment ${appt.appointmentNumber} with ${appt.doctor.name} has been successfully cancelled.`,
        type: 'CANCELLED'
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
});

// Reschedule appointment
router.post('/:id/reschedule', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user.id;
    const { date, timeSlot } = req.body;

    if (!date || !timeSlot) {
      return res.status(400).json({ error: 'New date and timeslot are required' });
    }

    const appt = await prisma.appointment.findFirst({
      where: { id, patientId },
      include: {
        doctor: { select: { name: true } }
      }
    });

    if (!appt) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        date,
        timeSlot,
        status: 'RESCHEDULED'
      }
    });

    // Create Notification
    await prisma.notification.create({
      data: {
        userId: patientId,
        title: 'Appointment Rescheduled',
        message: `Your appointment ${appt.appointmentNumber} with ${appt.doctor.name} has been rescheduled to ${date} at ${timeSlot}.`,
        type: 'CONFIRMED'
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    res.status(500).json({ error: 'Failed to reschedule appointment' });
  }
});

// Download receipt details
router.get('/:id/receipt', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user.id;

    const appt = await prisma.appointment.findFirst({
      where: { id, patientId },
      include: {
        hospital: true,
        doctor: true,
        patient: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!appt) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Return detailed invoice-ready structured object
    res.json({
      receiptNumber: `REC-${appt.appointmentNumber.split('-')[1]}`,
      appointmentNumber: appt.appointmentNumber,
      date: appt.date,
      time: appt.timeSlot,
      consultationType: appt.consultationType,
      patientName: appt.patient.name,
      patientPhone: appt.patient.phone,
      patientEmail: appt.patient.email,
      doctorName: appt.doctor.name,
      specialization: appt.doctor.specialization,
      hospitalName: appt.hospital.name,
      hospitalAddress: appt.hospital.address,
      fee: appt.doctor.consultationFee,
      tax: parseFloat((appt.doctor.consultationFee * 0.18).toFixed(2)), // 18% GST mock
      totalAmount: parseFloat((appt.doctor.consultationFee * 1.18).toFixed(2)),
      paymentStatus: 'PAID',
      paymentMethod: 'ONLINE GATEWAY',
      issuedAt: appt.createdAt
    });
  } catch (error) {
    console.error('Receipt generation error:', error);
    res.status(500).json({ error: 'Failed to generate receipt' });
  }
});

module.exports = router;
