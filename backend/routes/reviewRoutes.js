import express from 'express';
import { createReview, getProviderReviews } from '../controllers/reviewController.js';
import { protect, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, customerOnly, createReview);
router.get('/:providerId', getProviderReviews);

export default router;
