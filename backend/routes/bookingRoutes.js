import express from 'express';
import {
  createBooking,
  getMyBookings,
  updateBookingStatus,
  exportProviderBookingsCSV
} from '../controllers/bookingController.js';
import { protect, customerOnly, providerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, customerOnly, createBooking);
router.get('/me', protect, getMyBookings);
router.put('/:id/status', protect, updateBookingStatus);
router.get('/export/csv', protect, providerOnly, exportProviderBookingsCSV);

export default router;
