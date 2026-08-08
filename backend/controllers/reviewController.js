import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

export const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const customerId = req.user._id;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({ message: 'Booking ID, rating (1-5), and comment are required' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // RESTRICTION: A customer can ONLY review a provider for a booking that belongs to them AND is completed!
    if (booking.customerId.toString() !== customerId.toString()) {
      return res.status(403).json({ message: 'Not authorized to review this booking' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'You can only leave a review after the service is completed' });
    }

    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already submitted a review for this booking' });
    }

    const review = await Review.create({
      bookingId,
      customerId,
      providerId: booking.providerId,
      rating: Number(rating),
      comment
    });

    // Recalculate Provider Rating Stats
    const providerReviews = await Review.find({ providerId: booking.providerId });
    const totalReviews = providerReviews.length;
    const avgRating = providerReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

    await User.findByIdAndUpdate(booking.providerId, {
      rating: Number(avgRating.toFixed(1)),
      totalReviews
    });

    const populatedReview = await Review.findById(review._id).populate('customerId', 'name profilePicUrl');

    res.status(201).json(populatedReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProviderReviews = async (req, res) => {
  try {
    const { providerId } = req.params;
    const reviews = await Review.find({ providerId })
      .populate('customerId', 'name profilePicUrl')
      .sort({ createdAt: -1 });

    const stats = {
      total: reviews.length,
      average: reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 5.0
    };

    res.json({ reviews, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
