const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateJWT } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get patient's prescriptions
router.get('/prescriptions', authenticateJWT, async (req, res) => {
  try {
    const patientId = req.user.id;
    const prescriptions = await prisma.prescription.findMany({
      where: { patientId },
      include: {
        doctor: {
          select: {
            name: true,
            specialization: true,
            photo: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = prescriptions.map(p => ({
      ...p,
      medicines: JSON.parse(p.medicines)
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Fetch prescriptions error:', error);
    res.status(500).json({ error: 'Failed to retrieve prescriptions' });
  }
});

// Get patient's medical history
router.get('/medical-history', authenticateJWT, async (req, res) => {
  try {
    const patientId = req.user.id;
    const history = await prisma.medicalHistory.findMany({
      where: { patientId },
      orderBy: { diagnosedDate: 'desc' }
    });
    res.json(history);
  } catch (error) {
    console.error('Fetch medical history error:', error);
    res.status(500).json({ error: 'Failed to retrieve medical history' });
  }
});

module.exports = router;
