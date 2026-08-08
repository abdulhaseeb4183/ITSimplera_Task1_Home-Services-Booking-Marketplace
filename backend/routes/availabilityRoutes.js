import express from 'express';
import {
  createAvailabilitySlot,
  getAvailabilityByService,
  deleteAvailabilitySlot
} from '../controllers/availabilityController.js';
import { protect, providerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, providerOnly, createAvailabilitySlot);
router.get('/:serviceId', getAvailabilityByService);
router.delete('/:id', protect, providerOnly, deleteAvailabilitySlot);

export default router;
