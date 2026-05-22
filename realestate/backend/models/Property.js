const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  type: {
    type: String,
    required: [true, 'Property type is required'],
    enum: ['House', 'Apartment', 'Villa', 'Condo', 'Townhouse', 'Land', 'Commercial', 'Office']
  },
  listingType: {
    type: String,
    required: [true, 'Listing type is required'],
    enum: ['Sale', 'Rent', 'Lease']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  priceUnit: {
    type: String,
    enum: ['total', 'per_month', 'per_year'],
    default: 'total'
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String },
    country: { type: String, default: 'India' },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  features: {
    bedrooms: { type: Number, default: 0, min: 0 },
    bathrooms: { type: Number, default: 0, min: 0 },
    area: { type: Number, required: true, min: 0 },
    areaUnit: { type: String, enum: ['sqft', 'sqm', 'acres'], default: 'sqft' },
    parking: { type: Number, default: 0 },
    floors: { type: Number, default: 1 },
    yearBuilt: { type: Number }
  },
  amenities: [{
    type: String,
    enum: ['Swimming Pool', 'Gym', 'Garden', 'Security', 'Elevator', 'Balcony', 
           'Air Conditioning', 'Heating', 'Internet', 'Cable TV', 'Laundry',
           'Pet Friendly', 'Fireplace', 'Solar Panels', 'Smart Home', 'Terrace',
           'Basement', 'Storage', 'Concierge', 'Rooftop']
  }],
  images: [{
    url: { type: String },
    caption: { type: String }
  }],
  status: {
    type: String,
    enum: ['Available', 'Sold', 'Rented', 'Pending', 'Off Market'],
    default: 'Available'
  },
  featured: {
    type: Boolean,
    default: false
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  inquiries: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inquiry'
  }],
  tags: [String]
}, {
  timestamps: true
});

// Index for search
propertySchema.index({ 
  title: 'text', 
  description: 'text', 
  'address.city': 'text',
  'address.state': 'text',
  tags: 'text'
});

propertySchema.index({ 'address.city': 1, type: 1, listingType: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ featured: 1 });

module.exports = mongoose.model('Property', propertySchema);
