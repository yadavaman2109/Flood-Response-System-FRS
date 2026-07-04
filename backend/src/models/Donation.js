import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donorId: { type: String, required: true },
  ngoRequestId: { type: String, required: true },
  itemName: { type: String, required: true },
  quantity: { type: Number, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'DELIVERED'],
    default: 'PENDING'
  },
  donatedAt: { type: Number, default: () => Date.now() }
}, { timestamps: true });

const Donation = mongoose.model('Donation', donationSchema, 'Donations');
export default Donation;
