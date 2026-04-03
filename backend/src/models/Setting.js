import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  primaryColor: { type: String, default: '#4f46e5' },
  platformName: { type: String, default: 'Education Platform' },
  logoUrl: { type: String, default: '' },
}, { timestamps: true });

const Setting = mongoose.model('Setting', settingSchema);
export default Setting;
