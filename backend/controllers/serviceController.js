import Service from '../models/Service.js';
import User from '../models/User.js';

const DEFAULT_CATEGORY_IMAGES = {
  electrical: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
  plumbing: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600',
  cleaning: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
  'ac repair': 'https://images.unsplash.com/photo-1631545806161-d7a8d5dbcf38?w=600',
  carpentry: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600',
  painting: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600',
  'appliance repair': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
  'general repair': 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600'
};

export const createService = async (req, res) => {
  try {
    const { title, description, category, rateType, rateAmount, serviceArea, imageUrl } = req.body;

    const catLower = (category || 'electrical').toLowerCase();
    const finalImageUrl = imageUrl && imageUrl.trim() !== '' ? imageUrl : (DEFAULT_CATEGORY_IMAGES[catLower] || DEFAULT_CATEGORY_IMAGES.electrical);

    const service = await Service.create({
      providerId: req.user._id,
      title,
      description,
      category,
      rateType: rateType || 'hourly',
      rateAmount: Number(rateAmount),
      serviceArea,
      imageUrl: finalImageUrl
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getServices = async (req, res) => {
  try {
    const { search, category, area, maxPrice, minRating, sort, page = 1, limit = 10 } = req.query;

    let query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category.toLowerCase();
    }

    if (area) {
      query.serviceArea = { $regex: area, $options: 'i' };
    }

    if (maxPrice) {
      query.rateAmount = { $lte: Number(maxPrice) };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { rateAmount: 1 };
    if (sort === 'price_desc') sortOptions = { rateAmount: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    let services = await Service.find(query)
      .populate('providerId', 'name email profilePicUrl phone bio rating totalReviews')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    if (minRating) {
      services = services.filter((s) => s.providerId && s.providerId.rating >= Number(minRating));
    }

    const total = await Service.countDocuments(query);

    res.json({
      services,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('providerId', 'name email profilePicUrl phone bio rating totalReviews');
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    if (service.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this service' });
    }

    const { title, description, category, rateType, rateAmount, serviceArea, imageUrl, isActive } = req.body;

    service.title = title || service.title;
    service.description = description || service.description;
    service.category = category || service.category;
    service.rateType = rateType || service.rateType;
    if (rateAmount !== undefined) service.rateAmount = Number(rateAmount);
    service.serviceArea = serviceArea || service.serviceArea;
    if (imageUrl !== undefined) service.imageUrl = imageUrl;
    if (isActive !== undefined) service.isActive = isActive;

    const updatedService = await service.save();
    res.json(updatedService);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    if (service.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this service' });
    }

    await Service.deleteOne({ _id: service._id });
    res.json({ message: 'Service removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
