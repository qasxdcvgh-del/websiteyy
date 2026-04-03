import mongoose from 'mongoose';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/education-platform');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('12345678', salt);
      await User.create({
        fullName: 'Ultimate Admin',
        username: 'admin',
        phoneNumber: '01000000000',
        password: hashedPassword,
        role: 'Admin',
        isApproved: true
      });
      console.log('Admin account seeded successfully.');
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
