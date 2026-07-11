const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateJWT } = require('../middleware/auth');
const { isEligibleToDonate } = require('../utils/compatibility');

const router = express.Router();
const prisma = new PrismaClient();

// Get donor profile of logged-in user
router.get('/me', authenticateJWT, async (req, res) => {
  try {
    if (req.user.role !== 'DONOR') {
      return res.status(403).json({ error: 'Only donors have a donor profile' });
    }

    const donorProfile = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!donorProfile) {
      return res.status(404).json({ error: 'Donor profile not found' });
    }

    res.json(donorProfile);
  } catch (error) {
    console.error('Error fetching donor profile:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update donor profile details
router.put('/me', authenticateJWT, async (req, res) => {
  try {
    if (req.user.role !== 'DONOR') {
      return res.status(403).json({ error: 'Only donors can update donor profiles' });
    }

    const { bloodGroup, gender, age, lat, lng, lastDonationDate } = req.body;

    if (!bloodGroup || !gender || age === undefined || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'All donor fields are required' });
    }

    const parsedAge = parseInt(age);
    if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65) {
      return res.status(400).json({ error: 'Age must be between 18 and 65' });
    }

    const eligibility = isEligibleToDonate(lastDonationDate, gender);

    const updatedProfile = await prisma.donorProfile.update({
      where: { userId: req.user.id },
      data: {
        bloodGroup,
        gender,
        age: parsedAge,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        lastDonationDate: lastDonationDate ? new Date(lastDonationDate) : null,
        isEligible: eligibility
      }
    });

    res.json({ message: 'Profile updated successfully', profile: updatedProfile });
  } catch (error) {
    console.error('Error updating donor profile:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle donor availability
router.patch('/me/availability', authenticateJWT, async (req, res) => {
  try {
    if (req.user.role !== 'DONOR') {
      return res.status(403).json({ error: 'Only donors can toggle availability' });
    }

    const { isAvailable } = req.body;
    if (isAvailable === undefined) {
      return res.status(400).json({ error: 'isAvailable field is required' });
    }

    const updatedProfile = await prisma.donorProfile.update({
      where: { userId: req.user.id },
      data: { isAvailable }
    });

    res.json({ message: `Availability status set to ${isAvailable}`, profile: updatedProfile });
  } catch (error) {
    console.error('Error toggling availability:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get Donor pool stats (for Hospital Dashboard)
router.get('/stats', authenticateJWT, async (req, res) => {
  try {
    // Total registered donors
    const totalDonors = await prisma.donorProfile.count();

    // Available donors
    const availableDonors = await prisma.donorProfile.count({
      where: { isAvailable: true, isEligible: true }
    });

    // Donors grouped by blood group
    const bloodGroupStats = await prisma.donorProfile.groupBy({
      by: ['bloodGroup'],
      _count: {
        id: true
      }
    });

    // Formatting blood group stats to a simple object
    const bloodGroups = {};
    const ALL_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
    ALL_GROUPS.forEach(g => {
      bloodGroups[g] = 0;
    });

    bloodGroupStats.forEach(stat => {
      if (stat.bloodGroup in bloodGroups) {
        bloodGroups[stat.bloodGroup] = stat._count.id;
      }
    });

    // Total requests statistics
    const totalRequests = await prisma.bloodRequest.count();
    const openRequests = await prisma.bloodRequest.count({ where: { status: 'OPEN' } });
    const fulfilledRequests = await prisma.bloodRequest.count({ where: { status: 'FULFILLED' } });

    res.json({
      totalDonors,
      availableDonors,
      bloodGroups,
      requests: {
        total: totalRequests,
        open: openRequests,
        fulfilled: fulfilledRequests
      }
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
