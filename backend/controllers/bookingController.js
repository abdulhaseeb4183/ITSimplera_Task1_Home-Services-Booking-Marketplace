import Booking from '../models/Booking.js';
import AvailabilitySlot from '../models/AvailabilitySlot.js';
import Service from '../models/Service.js';
import Notification from '../models/Notification.js';

export const createBooking = async (req, res) => {
  try {
    const { serviceId, slotId, notes, address } = req.body;
    const customerId = req.user._id;

    if (!serviceId || !slotId || !address) {
      return res.status(400).json({ message: 'Service, slot, and address are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    // SERVER-SIDE DOUBLE BOOKING PREVENTION & SLOT INTEGRITY CHECK
    const slot = await AvailabilitySlot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Availability slot not found' });

    if (slot.isBooked) {
      return res.status(400).json({ message: 'This slot has already been booked by another user' });
    }

    if (slot.serviceId.toString() !== serviceId.toString()) {
      return res.status(400).json({ message: 'Slot does not match the selected service' });
    }

    // Mark slot as booked
    slot.isBooked = true;
    await slot.save();

    const booking = await Booking.create({
      customerId,
      providerId: service.providerId,
      serviceId,
      slotId,
      address,
      notes: notes || '',
      status: 'pending'
    });

    // Notify Provider
    await Notification.create({
      userId: service.providerId,
      title: 'New Booking Request',
      message: `You have received a new booking request for "${service.title}".`,
      type: 'info'
    });

    // Notify Customer
    await Notification.create({
      userId: customerId,
      title: 'Booking Request Submitted',
      message: `Your booking request for "${service.title}" has been submitted successfully.`,
      type: 'success'
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('serviceId')
      .populate('providerId', 'name email profilePicUrl phone')
      .populate('customerId', 'name email profilePicUrl phone')
      .populate('slotId');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    let query = {};
    if (role === 'provider') {
      query.providerId = userId;
    } else {
      query.customerId = userId;
    }

    const bookings = await Booking.find(query)
      .populate('serviceId')
      .populate('providerId', 'name email profilePicUrl phone rating')
      .populate('customerId', 'name email profilePicUrl phone')
      .populate('slotId')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, cancellationReason } = req.body;
    const userId = req.user._id;
    const role = req.user.role;

    const allowedStatuses = ['pending', 'confirmed', 'in-progress', 'completed', 'declined', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const booking = await Booking.findById(id).populate('slotId').populate('serviceId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isCustomer = booking.customerId.toString() === userId.toString();
    const isProvider = booking.providerId.toString() === userId.toString();

    if (!isCustomer && !isProvider) {
      return res.status(403).json({ message: 'Not authorized to change this booking' });
    }

    // Cancellation policy enforcement (e.g. customer cancelling within 2 hours of slot start time)
    if (status === 'cancelled') {
      if (booking.slotId && booking.slotId.startTime) {
        const slotTime = new Date(booking.slotId.startTime).getTime();
        const now = Date.now();
        const diffHours = (slotTime - now) / (1000 * 60 * 60);

        if (diffHours < 2 && diffHours > 0) {
          // Late cancellation notice flag
          booking.cancellationReason = (cancellationReason || '') + ' (Late Cancellation: under 2 hours notice)';
        } else if (cancellationReason) {
          booking.cancellationReason = cancellationReason;
        }
      }
      // Free slot if booking cancelled or declined
      if (booking.slotId) {
        await AvailabilitySlot.findByIdAndUpdate(booking.slotId._id, { isBooked: false });
      }
    } else if (status === 'declined' && booking.slotId) {
      await AvailabilitySlot.findByIdAndUpdate(booking.slotId._id, { isBooked: false });
    }

    booking.status = status;
    await booking.save();

    // Create Notification for the other party
    const recipientId = isCustomer ? booking.providerId : booking.customerId;
    const serviceTitle = booking.serviceId ? booking.serviceId.title : 'service';

    await Notification.create({
      userId: recipientId,
      title: `Booking Status: ${status.toUpperCase()}`,
      message: `The booking status for "${serviceTitle}" has been updated to ${status}.`,
      type: status === 'confirmed' || status === 'completed' ? 'success' : 'info'
    });

    const updatedBooking = await Booking.findById(id)
      .populate('serviceId')
      .populate('providerId', 'name email profilePicUrl phone')
      .populate('customerId', 'name email profilePicUrl phone')
      .populate('slotId');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const exportProviderBookingsCSV = async (req, res) => {
  try {
    const providerId = req.user._id;
    const bookings = await Booking.find({ providerId })
      .populate('serviceId', 'title category rateAmount')
      .populate('customerId', 'name email phone')
      .populate('slotId', 'startTime endTime')
      .sort({ createdAt: -1 });

    let csvContent = 'Booking ID,Customer Name,Customer Email,Service Title,Category,Rate,Status,Start Time,End Time,Address\n';

    bookings.forEach((b) => {
      const customerName = b.customerId ? b.customerId.name.replace(/,/g, ' ') : 'N/A';
      const customerEmail = b.customerId ? b.customerId.email : 'N/A';
      const serviceTitle = b.serviceId ? b.serviceId.title.replace(/,/g, ' ') : 'N/A';
      const category = b.serviceId ? b.serviceId.category : 'N/A';
      const rate = b.serviceId ? b.serviceId.rateAmount : 0;
      const startTime = b.slotId ? new Date(b.slotId.startTime).toISOString() : 'N/A';
      const endTime = b.slotId ? new Date(b.slotId.endTime).toISOString() : 'N/A';
      const address = b.address ? b.address.replace(/,/g, ' ') : 'N/A';

      csvContent += `${b._id},${customerName},${customerEmail},${serviceTitle},${category},${rate},${b.status},${startTime},${endTime},${address}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="provider_bookings.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
