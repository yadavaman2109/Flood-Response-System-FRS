import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import NgoRequest from '../models/NgoRequest.js';
import Donation from '../models/Donation.js';
import RegionSeverity from '../models/RegionSeverity.js';
import User from '../models/User.js';
import { sendAcceptance, sendDelivered } from '../utils/emailService.js';

const router = express.Router();

router.use(authenticate, authorize('NGO'));

// GET /api/ngo/heatmap
router.get('/heatmap', async (req, res) => {
  try {
    const regions = await RegionSeverity.find();
    const heatmap = regions.map(r => ({
      latitude: r.location.coordinates[1],
      longitude: r.location.coordinates[0],
      averageSeverity: r.averageSeverity,
      reportCount: r.reportCount,
      riskLevel: r.riskLevel
    }));
    res.json(heatmap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/ngo/request?ngoId=...
router.post('/request', async (req, res) => {
  try {
    const { ngoId } = req.query;
    const { title, description, resourceNeeded, quantityNeeded, latitude, longitude } = req.body;

    const ngoRequest = new NgoRequest({
      ngoId,
      title,
      description,
      resourceNeeded,
      quantityNeeded,
      quantityReceived: 0,
      status: 'OPEN',
      location: { type: 'Point', coordinates: [longitude, latitude] }
    });

    const saved = await ngoRequest.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ngo/my-requests?ngoId=...
router.get('/my-requests', async (req, res) => {
  try {
    const { ngoId } = req.query;
    const requests = await NgoRequest.find({ ngoId });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ngo/available-donations?ngoId=...
router.get('/available-donations', async (req, res) => {
  try {
    const { ngoId } = req.query;
    const requests = await NgoRequest.find({ ngoId });
    const requestIds = requests.map(r => r._id.toString());

    const donations = await Donation.find({
      ngoRequestId: { $in: requestIds },
      status: 'PENDING'
    });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/ngo/accept/:id?ngoId=...
router.post('/accept/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ngoId } = req.query;

    const donation = await Donation.findById(id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    const ngoRequest = await NgoRequest.findById(donation.ngoRequestId);
    if (!ngoRequest) return res.status(404).json({ message: 'NGO Request not found' });

    if (ngoRequest.ngoId !== ngoId) {
      return res.status(403).json({ message: 'Invalid Access' });
    }

    if (donation.status !== 'PENDING') {
      return res.status(400).json({ message: 'Donation must be in pending queue first' });
    }

    const remaining = ngoRequest.quantityNeeded - ngoRequest.quantityReceived;
    if (donation.quantity > remaining) {
      return res.status(400).json({ message: 'Donation exceeds required quantity' });
    }

    donation.status = 'ACCEPTED';
    const updatedQty = ngoRequest.quantityReceived + donation.quantity;
    ngoRequest.quantityReceived = updatedQty;

    if (updatedQty >= ngoRequest.quantityNeeded) {
      ngoRequest.status = 'COMPLETED';
    }

    await ngoRequest.save();
    await donation.save();

    // Send email to donor
    const donor = await User.findById(donation.donorId);
    if (donor) {
      sendAcceptance(donor.username);
    }

    res.json({ message: 'Donation accepted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/ngo/delivered/:id?ngoId=...
router.post('/delivered/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ngoId } = req.query;

    const donation = await Donation.findById(id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    const ngoRequest = await NgoRequest.findById(donation.ngoRequestId);
    if (!ngoRequest) return res.status(404).json({ message: 'NGO Request not found' });

    if (ngoRequest.ngoId !== ngoId) {
      return res.status(403).json({ message: 'Invalid Access' });
    }

    if (donation.status !== 'ACCEPTED') {
      return res.status(400).json({ message: 'Donation must be accepted first' });
    }

    donation.status = 'DELIVERED';
    await donation.save();

    // Lookup donor email and send notification
    const donor = await User.findById(donation.donorId);
    if (donor) {
      sendDelivered(donor.username);
    }

    res.json({ message: 'Donation marked as delivered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
