import mongoose from 'mongoose';

const availabilitySlotSchema = new mongoose.Schema(
  {
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    isBooked: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const AvailabilitySlot = mongoose.model('AvailabilitySlot', availabilitySlotSchema);
export default AvailabilitySlot;
