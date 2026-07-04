import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import NgoRequest from '../models/NgoRequest.js';
import Donation from '../models/Donation.js';
import RegionSeverity from '../models/RegionSeverity.js';

const router = express.Router();

router.use(authenticate, authorize('DONOR'));

// GET /api/donor/heatmap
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

// GET /api/donor/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = await NgoRequest.find({ status: { $ne: 'COMPLETED' } });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/donor/donate/:ngoRequestId?donorId=...
router.post('/donate/:ngoRequestId', async (req, res) => {
  try {
    const { ngoRequestId } = req.params;
    const { donorId } = req.query;
    const { itemName, quantity } = req.body;

    const ngoRequest = await NgoRequest.findById(ngoRequestId);
    if (!ngoRequest) {
      return res.status(404).json({ message: 'NGO Request Not Found' });
    }

    if (ngoRequest.status === 'COMPLETED') {
      return res.status(400).json({ message: 'Request already completed' });
    }

    const remaining = ngoRequest.quantityNeeded - ngoRequest.quantityReceived;
    if (quantity > remaining) {
      return res.status(400).json({ message: 'Donation exceeds required quantity' });
    }

    const donation = new Donation({
      donorId,
      ngoRequestId,
      itemName,
      quantity,
      status: 'PENDING',
      donatedAt: Date.now()
    });

    const saved = await donation.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/donor/my-donations?donorId=...
router.get('/my-donations', async (req, res) => {
  try {
    const { donorId } = req.query;
    const donations = await Donation.find({ donorId });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
