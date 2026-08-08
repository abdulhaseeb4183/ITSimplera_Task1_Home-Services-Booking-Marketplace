import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['plumbing', 'electrical', 'cleaning', 'appliance repair', 'painting', 'carpentry', 'ac repair', 'general repair']
    },
    rateType: { type: String, required: true, enum: ['hourly', 'fixed'], default: 'hourly' },
    rateAmount: { type: Number, required: true, min: 0 },
    serviceArea: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Service = mongoose.model('Service', serviceSchema);
export default Service;
