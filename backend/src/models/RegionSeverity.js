import mongoose from 'mongoose';

const regionSeveritySchema = new mongoose.Schema({
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  averageSeverity: { type: Number, required: true },
  reportCount: { type: Number, default: 1 },
  riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
  updatedAt: { type: Number, default: () => Date.now() }
});

regionSeveritySchema.index({ location: '2dsphere' });

const RegionSeverity = mongoose.model('RegionSeverity', regionSeveritySchema, 'RegionSeverity');
export default RegionSeverity;
