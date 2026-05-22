const express = require('express');
const router = express.Router();
const Inquiry = require('../models/Inquiry');
const { protect } = require('../middleware/auth');

// @route  POST /api/inquiries
router.post('/', async (req, res) => {
  try {
    const { property, name, email, phone, message } = req.body;
    const inquiryData = { property, name, email, phone, message };
    
    const inquiry = await Inquiry.create(inquiryData);
    await inquiry.populate('property', 'title address agent');
    
    res.status(201).json({ success: true, inquiry, message: 'Your inquiry has been sent successfully!' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  GET /api/inquiries/agent (for agents to see their inquiries)
router.get('/agent', protect, async (req, res) => {
  try {
    const Property = require('../models/Property');
    const myProperties = await Property.find({ agent: req.user.id }).select('_id');
    const propIds = myProperties.map(p => p._id);
    
    const inquiries = await Inquiry.find({ property: { $in: propIds } })
      .populate('property', 'title address images')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, inquiries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/inquiries/:id/status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id, 
      { status: req.body.status }, 
      { new: true }
    );
    res.json({ success: true, inquiry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
