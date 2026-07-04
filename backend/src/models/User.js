import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true }, // email used as username
  role: {
    type: String,
    enum: ['ADMIN', 'VICTIM', 'DONOR', 'NGO'],
    required: true
  },
  password: { type: String, required: true },
  verifyOTP: { type: String, default: null },
  isVerified: { type: Boolean, default: false },
  otpExpiredAt: { type: Number, default: 0 },
  resetOTP: { type: String, default: null },
  resetOTPExpireAt: { type: Number, default: 0 }
}, { timestamps: true });

const User = mongoose.model('User', userSchema, 'Users');
export default User;
