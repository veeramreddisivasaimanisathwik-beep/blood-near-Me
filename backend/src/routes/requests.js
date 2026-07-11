const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateJWT } = require('../middleware/auth');
const { getDistance } = require('../utils/distance');
const { getCompatibleDonorGroups } = require('../utils/compatibility');
const { notifications } = require('../utils/notification');

const router = express.Router();
const prisma = new PrismaClient();

// Create emergency blood request & run matching logic
router.post('/', authenticateJWT, async (req, res) => {
  try {
    const { patientName, bloodGroup, unitsNeeded, urgency, hospitalName, lat, lng } = req.body;

    if (!patientName || !bloodGroup || !unitsNeeded || !urgency || !hospitalName || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const units = parseInt(unitsNeeded);
    const reqLat = parseFloat(lat);
    const reqLng = parseFloat(lng);

    if (isNaN(units) || units <= 0) {
      return res.status(400).json({ error: 'Units needed must be a positive number' });
    }

    // 1. Create the request in DB
    const request = await prisma.bloodRequest.create({
      data: {
        requesterId: req.user.id,
        patientName,
        bloodGroup,
        unitsNeeded: units,
        urgency,
        hospitalName,
        lat: reqLat,
        lng: reqLng,
        status: 'OPEN'
      },
      include: {
        requester: {
          select: { name: true, phone: true }
        }
      }
    });

    // 2. Fetch compatible available eligible donors
    const compatibleGroups = getCompatibleDonorGroups(bloodGroup);
    const allEligibleDonors = await prisma.donorProfile.findMany({
      where: {
        isAvailable: true,
        isEligible: true,
        bloodGroup: { in: compatibleGroups }
      },
      include: {
        user: {
          select: { id: true, name: true, phone: true, email: true }
        }
      }
    });

    // 3. Compute distance for all candidates
    const donorsWithDistance = allEligibleDonors.map(donor => {
      const distance = getDistance(reqLat, reqLng, donor.lat, donor.lng);
      return { ...donor, distance };
    });

    // 4. Radius expansion logic (10km -> 25km -> 50km)
    let matchedDonors = donorsWithDistance.filter(d => d.distance <= 10);
    let matchedRadius = 10;

    if (matchedDonors.length === 0) {
      matchedDonors = donorsWithDistance.filter(d => d.distance <= 25);
      matchedRadius = 25;
    }

    if (matchedDonors.length === 0) {
      matchedDonors = donorsWithDistance.filter(d => d.distance <= 50);
      matchedRadius = 50;
    }

    // Sort matched donors by distance (closest first)
    matchedDonors.sort((a, b) => a.distance - b.distance);

    // 5. Create pending responses in database & send alerts
    const io = req.app.get('io');

    for (const donor of matchedDonors) {
      // Create DB Response row
      await prisma.donationResponse.create({
        data: {
          requestId: request.id,
          donorId: donor.id,
          status: 'PENDING'
        }
      }).catch(err => console.log('Response already exists or error:', err.message));

      // Real-time Push alert to specific donor's socket room
      if (io) {
        io.to(`user:${donor.userId}`).emit('emergency_request', {
          requestId: request.id,
          patientName,
          bloodGroup,
          unitsNeeded: units,
          urgency,
          hospitalName,
          distance: donor.distance,
          createdAt: request.createdAt
        });
      }

      // Stub SMS sending
      await notifications.notifyDonorNewRequest(
        donor.user.phone,
        donor.user.name,
        patientName,
        bloodGroup,
        hospitalName,
        donor.distance
      ).catch(e => console.error('SMS Send failure:', e));
    }

    res.status(201).json({
      message: `Emergency request created. Matched ${matchedDonors.length} donors within ${matchedRadius}km radius.`,
      request,
      matchedRadius,
      matchesCount: matchedDonors.length
    });

  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get active requests (or filter by requester / user role)
router.get('/', authenticateJWT, async (req, res) => {
  try {
    let requests;
    if (req.user.role === 'HOSPITAL') {
      // Hospital gets all requests
      requests = await prisma.bloodRequest.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          requester: { select: { name: true, phone: true } }
        }
      });
    } else if (req.user.role === 'REQUESTER') {
      // Requester gets only their requests
      requests = await prisma.bloodRequest.findMany({
        where: { requesterId: req.user.id },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      // Donors see open requests they are associated with (via pending responses)
      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id }
      });

      if (!donorProfile) {
        return res.json([]);
      }

      const pendingResponses = await prisma.donationResponse.findMany({
        where: {
          donorId: donorProfile.id,
          status: 'PENDING',
          request: { status: 'OPEN' }
        },
        include: {
          request: {
            include: {
              requester: { select: { name: true } }
            }
          }
        }
      });

      requests = pendingResponses.map(r => {
        // Calculate distance dynamically
        const distance = getDistance(r.request.lat, r.request.lng, donorProfile.lat, donorProfile.lng);
        return {
          ...r.request,
          distance,
          responseId: r.id
        };
      });
    }

    res.json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get detailed request info with match list and map pins
router.get('/:id/matches', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;

    const request = await prisma.bloodRequest.findUnique({
      where: { id },
      include: {
        requester: { select: { name: true, phone: true } }
      }
    });

    if (!request) {
      return res.status(404).json({ error: 'Blood request not found' });
    }

    // Get all responses for this request
    const responses = await prisma.donationResponse.findMany({
      where: { requestId: id },
      include: {
        donor: {
          include: {
            user: { select: { name: true, phone: true, email: true } }
          }
        }
      }
    });

    // Formulate matches list with distance, privacy filters applied
    const matches = responses.map(r => {
      const distance = getDistance(request.lat, request.lng, r.donor.lat, r.donor.lng);
      
      const donorDetails = {
        id: r.donor.id,
        name: r.donor.user.name,
        bloodGroup: r.donor.bloodGroup,
        lat: r.donor.lat,
        lng: r.donor.lng,
        distance,
        status: r.status,
        respondedAt: r.respondedAt
      };

      // Reveal phone number ONLY if the donor has accepted
      if (r.status === 'ACCEPTED') {
        donorDetails.phone = r.donor.user.phone;
      }

      return donorDetails;
    });

    // Sort matches: accepted first, then by distance
    matches.sort((a, b) => {
      if (a.status === 'ACCEPTED' && b.status !== 'ACCEPTED') return -1;
      if (a.status !== 'ACCEPTED' && b.status === 'ACCEPTED') return 1;
      return a.distance - b.distance;
    });

    res.json({
      request,
      matches
    });
  } catch (error) {
    console.error('Error fetching matches:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Donor responds to emergency request (I Can Donate / Decline)
router.post('/:id/respond', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params; // Request ID
    const { status } = req.body; // 'ACCEPTED' or 'DECLINED'

    if (!['ACCEPTED', 'DECLINED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status response' });
    }

    if (req.user.role !== 'DONOR') {
      return res.status(403).json({ error: 'Only donors can respond to emergency alerts' });
    }

    const donorProfile = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
      include: { user: true }
    });

    if (!donorProfile) {
      return res.status(404).json({ error: 'Donor profile not found' });
    }

    // Find and update the response
    const response = await prisma.donationResponse.update({
      where: {
        requestId_donorId: {
          requestId: id,
          donorId: donorProfile.id
        }
      },
      data: {
        status,
        respondedAt: new Date()
      },
      include: {
        request: {
          include: {
            requester: { select: { name: true, phone: true } }
          }
        }
      }
    });

    const io = req.app.get('io');
    const distance = getDistance(response.request.lat, response.request.lng, donorProfile.lat, donorProfile.lng);

    // Notify requester room
    if (io) {
      io.to(`request_room:${id}`).emit('donor_responded', {
        responseId: response.id,
        donorId: donorProfile.id,
        name: donorProfile.user.name,
        bloodGroup: donorProfile.bloodGroup,
        lat: donorProfile.lat,
        lng: donorProfile.lng,
        distance,
        status,
        phone: status === 'ACCEPTED' ? donorProfile.user.phone : undefined
      });
    }

    // If accepted, send SMS to requester & donor
    if (status === 'ACCEPTED') {
      await notifications.notifyRequesterDonorAccepted(
        response.request.requester.phone,
        response.request.requester.name,
        donorProfile.user.name,
        donorProfile.user.phone,
        response.request.bloodGroup
      ).catch(e => console.error('SMS Send failure:', e));
    }

    res.json({ message: `Response updated to ${status}`, response });
  } catch (error) {
    console.error('Error responding to request:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark request as FULFILLED or EXPIRED
router.post('/:id/status', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'FULFILLED' or 'EXPIRED' or 'OPEN'

    if (!['OPEN', 'FULFILLED', 'EXPIRED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status type' });
    }

    const request = await prisma.bloodRequest.findUnique({ where: { id } });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check permissions (requester or hospital admin only)
    if (request.requesterId !== req.user.id && req.user.role !== 'HOSPITAL') {
      return res.status(403).json({ error: 'Permission denied to alter request status' });
    }

    const updatedRequest = await prisma.bloodRequest.update({
      where: { id },
      data: { status }
    });

    // Notify matched room
    const io = req.app.get('io');
    if (io) {
      io.to(`request_room:${id}`).emit('request_status_changed', { requestId: id, status });
    }

    res.json({ message: `Request status updated to ${status}`, request: updatedRequest });
  } catch (error) {
    console.error('Error updating request status:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Passive Donor Search
// GET /api/requests/search/passive?bloodGroup=A+&lat=40.7580&lng=-73.9855
router.get('/search/passive', authenticateJWT, async (req, res) => {
  try {
    const { bloodGroup, lat, lng } = req.query;

    if (!bloodGroup || !lat || !lng) {
      return res.status(400).json({ error: 'bloodGroup, lat, and lng query params are required' });
    }

    const searchLat = parseFloat(lat);
    const searchLng = parseFloat(lng);

    if (isNaN(searchLat) || isNaN(searchLng)) {
      return res.status(400).json({ error: 'Latitude and Longitude must be valid numbers' });
    }

    // 1. Get compatible groups for the requested blood group
    const compatibleGroups = getCompatibleDonorGroups(bloodGroup);

    // 2. Query DB for available eligible matching donors
    const matchedDonors = await prisma.donorProfile.findMany({
      where: {
        isAvailable: true,
        isEligible: true,
        bloodGroup: { in: compatibleGroups }
      },
      include: {
        user: {
          select: { name: true, phone: true, email: true }
        }
      }
    });

    // 3. Map distance and privacy filters
    const results = matchedDonors.map(d => {
      const distance = getDistance(searchLat, searchLng, d.lat, d.lng);
      return {
        id: d.id,
        name: d.user.name,
        bloodGroup: d.bloodGroup,
        lat: d.lat,
        lng: d.lng,
        distance,
        // Since this is a passive search, hide contact details by default for donor privacy.
        // In a real application, they would need to coordinate via request flows.
        phone: 'Contact via request' 
      };
    });

    // Sort by distance
    results.sort((a, b) => a.distance - b.distance);

    res.json(results);
  } catch (error) {
    console.error('Error running passive search:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
