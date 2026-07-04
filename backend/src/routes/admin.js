import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import FloodReport from '../models/FloodReport.js';
import NgoRequest from '../models/NgoRequest.js';
import Donation from '../models/Donation.js';
import RegionSeverity from '../models/RegionSeverity.js';

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate, authorize('ADMIN'));

// GET /api/admin/reports
router.get('/reports', async (req, res) => {
  try {
    const reports = await FloodReport.find();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/heatmap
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

// GET /api/admin/ngo-requests
router.get('/ngo-requests', async (req, res) => {
  try {
    const requests = await NgoRequest.find();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/donations
router.get('/donations', async (req, res) => {
  try {
    const donations = await Donation.find();
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
