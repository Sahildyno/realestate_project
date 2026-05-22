const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route  GET /api/properties
router.get('/', async (req, res) => {
  try {
    const { 
      search, type, listingType, city, state, minPrice, maxPrice, 
      bedrooms, bathrooms, status, featured, sort, page = 1, limit = 12 
    } = req.query;

    const query = {};

    // Text search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
        { 'address.state': { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (type) query.type = type;
    if (listingType) query.listingType = listingType;
    if (city) query['address.city'] = { $regex: city, $options: 'i' };
    if (state) query['address.state'] = { $regex: state, $options: 'i' };
    if (status) query.status = status;
    else query.status = 'Available';
    if (featured === 'true') query.featured = true;
    if (bedrooms) query['features.bedrooms'] = { $gte: parseInt(bedrooms) };
    if (bathrooms) query['features.bathrooms'] = { $gte: parseInt(bathrooms) };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }

    // Sorting
    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'popular') sortObj = { views: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('agent', 'name email phone avatar role')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: properties.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      properties
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/properties/featured
router.get('/featured', async (req, res) => {
  try {
    const properties = await Property.find({ featured: true, status: 'Available' })
      .populate('agent', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .limit(6);
    res.json({ success: true, properties });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/properties/stats
router.get('/stats', async (req, res) => {
  try {
    const totalProperties = await Property.countDocuments();
    const forSale = await Property.countDocuments({ listingType: 'Sale', status: 'Available' });
    const forRent = await Property.countDocuments({ listingType: 'Rent', status: 'Available' });
    const sold = await Property.countDocuments({ status: 'Sold' });
    const cities = await Property.distinct('address.city');
    const totalAgents = await User.countDocuments({ role: 'agent' });

    res.json({ 
      success: true, 
      stats: { totalProperties, forSale, forRent, sold, totalCities: cities.length, totalAgents }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/properties/:id
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id, 
      { $inc: { views: 1 } }, 
      { new: true }
    ).populate('agent', 'name email phone avatar bio role');

    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    res.json({ success: true, property });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  POST /api/properties
router.post('/', protect, authorize('agent', 'admin'), async (req, res) => {
  try {
    req.body.agent = req.user.id;
    const property = await Property.create(req.body);
    await property.populate('agent', 'name email phone avatar');
    res.status(201).json({ success: true, property });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/properties/:id
router.put('/:id', protect, async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    if (property.agent.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('agent', 'name email phone avatar');
    res.json({ success: true, property });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  DELETE /api/properties/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    if (property.agent.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await property.deleteOne();
    res.json({ success: true, message: 'Property removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/properties/:id/save
router.put('/:id/save', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const propId = req.params.id;
    const idx = user.savedProperties.indexOf(propId);
    
    if (idx === -1) {
      user.savedProperties.push(propId);
    } else {
      user.savedProperties.splice(idx, 1);
    }
    await user.save();
    res.json({ success: true, saved: idx === -1, savedProperties: user.savedProperties });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/properties/agent/my
router.get('/agent/my', protect, async (req, res) => {
  try {
    const properties = await Property.find({ agent: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
