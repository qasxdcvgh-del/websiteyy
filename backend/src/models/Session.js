import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  startTime: { type: Date, required: true },
  jitsiRoomName: { type: String, required: true }, // E.g. 'EduPlatform_Session_1234'
}, { timestamps: true });

const Session = mongoose.model('Session', sessionSchema);
export default Session;
