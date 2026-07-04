import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import FloodReport from '../models/FloodReport.js';
import RegionSeverity from '../models/RegionSeverity.js';

const router = express.Router();

router.use(authenticate, authorize('VICTIM'));

const calculateRiskLevel = (avg) => {
  if (avg < 3) return 'LOW';
  if (avg < 6) return 'MEDIUM';
  if (avg < 8) return 'HIGH';
  return 'CRITICAL';
};

// GET /api/victim/heatmap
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

// POST /api/victim/create?victimId=...
router.post('/create', async (req, res) => {
  try {
    const { victimId } = req.query;
    const { title, description, latitude, longitude, severityScore } = req.body;

    // Save flood report
    const floodReport = new FloodReport({
      victimId,
      title,
      description,
      location: { type: 'Point', coordinates: [longitude, latitude] },
      severityScore
    });
    const savedReport = await floodReport.save();

    // Update region severity (rounded to 2 decimal places for grouping)
    const roundedLat = Math.round(latitude * 100) / 100;
    const roundedLng = Math.round(longitude * 100) / 100;

    const existingRegion = await RegionSeverity.findOne({
      'location.coordinates': [roundedLng, roundedLat]
    });

    if (existingRegion) {
      const oldCount = existingRegion.reportCount;
      const oldAvg = existingRegion.averageSeverity;
      const newAvg = ((oldAvg * oldCount) + severityScore) / (oldCount + 1);

      existingRegion.averageSeverity = newAvg;
      existingRegion.reportCount = oldCount + 1;
      existingRegion.riskLevel = calculateRiskLevel(newAvg);
      existingRegion.updatedAt = Date.now();
      await existingRegion.save();
    } else {
      const newRegion = new RegionSeverity({
        location: { type: 'Point', coordinates: [roundedLng, roundedLat] },
        averageSeverity: severityScore,
        reportCount: 1,
        riskLevel: calculateRiskLevel(severityScore),
        updatedAt: Date.now()
      });
      await newRegion.save();
    }

    res.status(201).json(savedReport);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/victim/my-reports?victimId=...
router.get('/my-reports', async (req, res) => {
  try {
    const { victimId } = req.query;
    const reports = await FloodReport.find({ victimId });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
