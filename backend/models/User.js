import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    profilePicUrl: { type: String, default: '' },
    role: { type: String, enum: ['customer', 'provider'], default: 'customer' },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' },
    rating: { type: Number, default: 5.0 },
    totalReviews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
