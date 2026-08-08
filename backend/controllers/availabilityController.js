import AvailabilitySlot from '../models/AvailabilitySlot.js';
import Service from '../models/Service.js';

export const createAvailabilitySlot = async (req, res) => {
  try {
    const { serviceId, startTime, endTime } = req.body;

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid start or end date format' });
    }

    if (start >= end) {
      return res.status(400).json({ message: 'Start time must be before end time' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized for this service' });
    }

    // SERVER-SIDE CHECK FOR OVERLAPPING TIME SLOTS (PREVENT DOUBLE-BOOKING / DUPLICATES)
    const overlappingSlot = await AvailabilitySlot.findOne({
      serviceId,
      $or: [
        { startTime: { $lt: end }, endTime: { $gt: start } }
      ]
    });

    if (overlappingSlot) {
      return res.status(400).json({
        message: 'An availability slot already overlaps with this time range for this service'
      });
    }

    const slot = await AvailabilitySlot.create({
      serviceId,
      providerId: req.user._id,
      startTime: start,
      endTime: end,
      isBooked: false
    });

    res.status(201).json(slot);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAvailabilityByService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const slots = await AvailabilitySlot.find({ serviceId }).sort({ startTime: 1 });
    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAvailabilitySlot = async (req, res) => {
  try {
    const slot = await AvailabilitySlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    if (slot.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this slot' });
    }

    if (slot.isBooked) {
      return res.status(400).json({ message: 'Cannot delete a booked availability slot' });
    }

    await AvailabilitySlot.deleteOne({ _id: slot._id });
    res.json({ message: 'Availability slot deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
