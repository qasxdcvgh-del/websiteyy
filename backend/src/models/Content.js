import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema({
  chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['video', 'pdf'], required: true },
  url: { type: String, required: true }
}, { timestamps: true });

const Content = mongoose.model('Content', contentSchema);
export default Content;
