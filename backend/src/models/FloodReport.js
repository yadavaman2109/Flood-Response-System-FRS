import mongoose from 'mongoose';

const floodReportSchema = new mongoose.Schema({
  victimId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  severityScore: { type: Number, required: true }
}, { timestamps: true });

floodReportSchema.index({ location: '2dsphere' });

const FloodReport = mongoose.model('FloodReport', floodReportSchema, 'FloodReports');
export default FloodReport;
