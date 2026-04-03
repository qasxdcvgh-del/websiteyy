import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'active', 'rejected'], default: 'active' },
  hasPaid: { type: Boolean, default: false } // For locked content workflow
}, { timestamps: true });

connectionSchema.index({ studentId: 1, teacherId: 1 }, { unique: true });

const Connection = mongoose.model('Connection', connectionSchema);
export default Connection;
