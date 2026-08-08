import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

import User from './models/User.js';
import Service from './models/Service.js';
import AvailabilitySlot from './models/AvailabilitySlot.js';
import Booking from './models/Booking.js';
import Review from './models/Review.js';
import Notification from './models/Notification.js';
import Favorite from './models/Favorite.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixora_db');
    console.log('Connected to MongoDB for Seeding...');

    // Clear existing data
    await User.deleteMany();
    await Service.deleteMany();
    await AvailabilitySlot.deleteMany();
    await Booking.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();
    await Favorite.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('password123', salt);

    // Create Users
    const customer = await User.create({
      name: 'Jane Customer',
      email: 'customer@example.com',
      passwordHash: defaultPasswordHash,
      role: 'customer',
      profilePicUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      phone: '+1 555-0192',
      bio: 'Homeowner seeking reliable local home service providers.'
    });

    const provider1 = await User.create({
      name: 'Alex Turner',
      email: 'electrician@example.com',
      passwordHash: defaultPasswordHash,
      role: 'provider',
      profilePicUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
      phone: '+1 555-0144',
      bio: 'Licensed master electrician with 10+ years experience in commercial & residential wiring.',
      rating: 4.9,
      totalReviews: 24
    });

    const provider2 = await User.create({
      name: 'David Miller',
      email: 'plumber@example.com',
      passwordHash: defaultPasswordHash,
      role: 'provider',
      profilePicUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      phone: '+1 555-0188',
      bio: '24/7 Emergency plumbing expert specializing in leak detection and pipe fittings.',
      rating: 4.8,
      totalReviews: 18
    });

    const provider3 = await User.create({
      name: 'Sarah Jenkins',
      email: 'cleaner@example.com',
      passwordHash: defaultPasswordHash,
      role: 'provider',
      profilePicUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      phone: '+1 555-0177',
      bio: 'Eco-friendly deep cleaning service for modern homes and office spaces.',
      rating: 4.95,
      totalReviews: 32
    });

    const provider4 = await User.create({
      name: 'Robert Chen',
      email: 'acspecialist@example.com',
      passwordHash: defaultPasswordHash,
      role: 'provider',
      profilePicUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      phone: '+1 555-0199',
      bio: 'Certified HVAC engineer for AC maintenance, chemical wash, and gas refilling.',
      rating: 4.7,
      totalReviews: 15
    });

    console.log('Users seeded successfully');

    // Create Services
    const service1 = await Service.create({
      providerId: provider1._id,
      title: 'Full Home Electrical Inspection & Wiring Repair',
      description: 'Comprehensive electrical diagnostics, circuit breaker fixes, light fixture installs, and outlet grounding.',
      category: 'electrical',
      rateType: 'hourly',
      rateAmount: 65,
      serviceArea: 'Downtown & Suburbs',
      imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
      isActive: true
    });

    const service2 = await Service.create({
      providerId: provider2._id,
      title: 'Emergency Pipe Leak Repair & Unclogging',
      description: 'Fast leak sealing, drain hydro-jetting, sink unclogging, and water heater troubleshooting.',
      category: 'plumbing',
      rateType: 'fixed',
      rateAmount: 120,
      serviceArea: 'Greater Metro Area',
      imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600',
      isActive: true
    });

    const service3 = await Service.create({
      providerId: provider3._id,
      title: 'Deep Eco-Home Cleaning & Sanitization',
      description: 'Full house deep scrubbing, kitchen degreasing, bathroom disinfection, and carpet vacuuming using non-toxic products.',
      category: 'cleaning',
      rateType: 'hourly',
      rateAmount: 45,
      serviceArea: 'Westside & Central',
      imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
      isActive: true
    });

    const service4 = await Service.create({
      providerId: provider4._id,
      title: 'Split AC Chemical Wash & Freon Refill',
      description: 'Complete split air conditioner servicing, blower coil washing, filter replacement, and gas pressure top-up.',
      category: 'ac repair',
      rateType: 'fixed',
      rateAmount: 95,
      serviceArea: 'North & East Districts',
      imageUrl: 'https://images.unsplash.com/photo-1631545806161-d7a8d5dbcf38?w=600',
      isActive: true
    });

    console.log('Services seeded successfully');

    // Create Availability Slots
    const now = new Date();
    const todaySlot1Start = new Date(now.valueOf() + 2 * 3600 * 1000);
    const todaySlot1End = new Date(now.valueOf() + 4 * 3600 * 1000);

    const todaySlot2Start = new Date(now.valueOf() + 5 * 3600 * 1000);
    const todaySlot2End = new Date(now.valueOf() + 7 * 3600 * 1000);

    const tomorrowSlot1Start = new Date(now.valueOf() + 26 * 3600 * 1000);
    const tomorrowSlot1End = new Date(now.valueOf() + 28 * 3600 * 1000);

    const slot1 = await AvailabilitySlot.create({
      serviceId: service1._id,
      providerId: provider1._id,
      startTime: todaySlot1Start,
      endTime: todaySlot1End,
      isBooked: true
    });

    const slot2 = await AvailabilitySlot.create({
      serviceId: service1._id,
      providerId: provider1._id,
      startTime: tomorrowSlot1Start,
      endTime: tomorrowSlot1End,
      isBooked: false
    });

    const slot3 = await AvailabilitySlot.create({
      serviceId: service2._id,
      providerId: provider2._id,
      startTime: todaySlot2Start,
      endTime: todaySlot2End,
      isBooked: false
    });

    const slot4 = await AvailabilitySlot.create({
      serviceId: service3._id,
      providerId: provider3._id,
      startTime: tomorrowSlot1Start,
      endTime: tomorrowSlot1End,
      isBooked: false
    });

    const slot5 = await AvailabilitySlot.create({
      serviceId: service4._id,
      providerId: provider4._id,
      startTime: todaySlot1Start,
      endTime: todaySlot1End,
      isBooked: false
    });

    console.log('Availability Slots seeded successfully');

    // Create Bookings
    const booking1 = await Booking.create({
      customerId: customer._id,
      providerId: provider1._id,
      serviceId: service1._id,
      slotId: slot1._id,
      status: 'completed',
      notes: 'Need circuit breaker check in main kitchen.',
      address: '742 Evergreen Terrace, Apt 4B'
    });

    console.log('Bookings seeded successfully');

    // Create Reviews
    await Review.create({
      bookingId: booking1._id,
      customerId: customer._id,
      providerId: provider1._id,
      rating: 5,
      comment: 'Alex was super professional! He fixed our circuit breaker in under 45 minutes. Highly recommended!'
    });

    console.log('Reviews seeded successfully');

    // Create Initial Notifications
    await Notification.create({
      userId: customer._id,
      title: 'Welcome to Fixora!',
      message: 'Explore top-rated home service experts in your area and book instant time slots.',
      type: 'info'
    });

    await Notification.create({
      userId: provider1._id,
      title: 'Booking Completed',
      message: 'Jane Customer left a 5-star review for your electrical inspection service.',
      type: 'success'
    });

    console.log('Database Seeding Finished Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
