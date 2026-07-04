import mongoose from 'mongoose';

const ngoRequestSchema = new mongoose.Schema({
  ngoId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  resourceNeeded: { type: String, required: true },
  quantityNeeded: { type: Number, required: true },
  quantityReceived: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'COMPLETED'],
    default: 'OPEN'
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  }
}, { timestamps: true });

ngoRequestSchema.index({ location: '2dsphere' });

const NgoRequest = mongoose.model('NgoRequest', ngoRequestSchema, 'ResourceRequest');
export default NgoRequest;
