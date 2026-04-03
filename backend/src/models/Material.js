import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['video', 'pdf'], required: true },
  title: { type: String, required: true },
  description: { type: String },
  url: { type: String, required: true }, // S3 or Firebase URL
}, { timestamps: true });

const Material = mongoose.model('Material', materialSchema);
export default Material;
