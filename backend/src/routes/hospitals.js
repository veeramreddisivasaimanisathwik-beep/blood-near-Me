const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateJWT } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all hospitals with filters
router.get('/', async (req, res) => {
  try {
    const { search, location, emergency, rating } = req.query;

    const where = {};

    if (search) {
      where.name = { contains: search };
    }

    if (location) {
      where.address = { contains: location };
    }

    if (emergency === 'true') {
      where.emergencyAvailability = true;
    }

    if (rating) {
      where.rating = { gte: parseFloat(rating) };
    }

    const hospitals = await prisma.hospital.findMany({
      where,
      include: {
        doctors: {
          select: {
            id: true
          }
        }
      }
    });

    // Format output with doctorsCount
    const formatted = hospitals.map(h => ({
      ...h,
      departments: JSON.parse(h.departments),
      facilities: JSON.parse(h.facilities),
      insuranceAccepted: JSON.parse(h.insuranceAccepted),
      gallery: JSON.parse(h.gallery),
      doctorsCount: h.doctors.length
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Fetch hospitals error:', error);
    res.status(500).json({ error: 'Failed to retrieve hospitals' });
  }
});

// Get doctors list (cross-hospital) with filters
router.get('/doctors', async (req, res) => {
  try {
    const { search, specialization, rating } = req.query;
    
    const where = {};
    
    if (search) {
      where.name = { contains: search };
    }
    
    if (specialization) {
      where.specialization = { contains: specialization };
    }
    
    if (rating) {
      where.rating = { gte: parseFloat(rating) };
    }
    
    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        hospital: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });
    
    const formatted = doctors.map(d => ({
      ...d,
      availableDays: JSON.parse(d.availableDays),
      availableSlots: JSON.parse(d.availableSlots)
    }));
    
    res.json(formatted);
  } catch (error) {
    console.error('Fetch doctors error:', error);
    res.status(500).json({ error: 'Failed to retrieve doctors' });
  }
});

// Get single hospital details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const hospital = await prisma.hospital.findUnique({
      where: { id },
      include: {
        doctors: true
      }
    });

    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    const formatted = {
      ...hospital,
      departments: JSON.parse(hospital.departments),
      facilities: JSON.parse(hospital.facilities),
      insuranceAccepted: JSON.parse(hospital.insuranceAccepted),
      gallery: JSON.parse(hospital.gallery),
      doctors: hospital.doctors.map(d => ({
        ...d,
        availableDays: JSON.parse(d.availableDays),
        availableSlots: JSON.parse(d.availableSlots)
      }))
    };

    res.json(formatted);
  } catch (error) {
    console.error('Fetch hospital details error:', error);
    res.status(500).json({ error: 'Failed to retrieve hospital details' });
  }
});

// Toggle Favorite Doctor
router.post('/doctors/:id/favorite', authenticateJWT, async (req, res) => {
  try {
    const doctorId = req.params.id;
    const patientId = req.user.id;

    // Check if favorite already exists
    const existing = await prisma.favouriteDoctor.findUnique({
      where: {
        patientId_doctorId: {
          patientId,
          doctorId
        }
      }
    });

    if (existing) {
      // Remove favorite
      await prisma.favouriteDoctor.delete({
        where: {
          patientId_doctorId: {
            patientId,
            doctorId
          }
        }
      });
      return res.json({ favorited: false, message: 'Doctor removed from favorites' });
    } else {
      // Add favorite
      await prisma.favouriteDoctor.create({
        data: {
          patientId,
          doctorId
        }
      });
      return res.json({ favorited: true, message: 'Doctor added to favorites' });
    }
  } catch (error) {
    console.error('Favorite toggle error:', error);
    res.status(500).json({ error: 'Failed to update favorite status' });
  }
});

// Get patient's favorite doctors
router.get('/favorites/me', authenticateJWT, async (req, res) => {
  try {
    const patientId = req.user.id;
    const favorites = await prisma.favouriteDoctor.findMany({
      where: { patientId },
      include: {
        doctor: {
          include: {
            hospital: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    const formatted = favorites.map(f => ({
      ...f.doctor,
      hospitalName: f.doctor.hospital.name,
      availableDays: JSON.parse(f.doctor.availableDays),
      availableSlots: JSON.parse(f.doctor.availableSlots)
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Fetch favorites error:', error);
    res.status(500).json({ error: 'Failed to retrieve favorite doctors' });
  }
});

module.exports = router;
