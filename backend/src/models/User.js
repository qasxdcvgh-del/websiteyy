import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Teacher', 'Student', 'Admin'], required: true },
  educationalStage: { 
    type: String, 
    required: function() { return this.role === 'Student'; } 
  },
  // Subscriptions (for students to teachers)
  teachers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Profile picture
  avatar: { type: String, default: '' },
  isApproved: { type: Boolean, default: function() { return this.role === 'Admin' || this.role === 'Student'; } },
  refreshToken: { type: String },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
