const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Property = require('./models/Property');

dotenv.config();

const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
  'https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=800',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany();
    await Property.deleteMany();

    // Create users
    const admin = await User.create({
      name: 'Admin User', email: 'admin@luxestate.com', password: 'password123',
      role: 'admin', phone: '+91-9876543210', bio: 'Platform Administrator'
    });

    const agent1 = await User.create({
      name: 'Priya Sharma', email: 'priya@luxestate.com', password: 'password123',
      role: 'agent', phone: '+91-9876543211',
      bio: 'Luxury real estate specialist with 8+ years experience in Mumbai and Pune markets.'
    });

    const agent2 = await User.create({
      name: 'Rahul Mehta', email: 'rahul@luxestate.com', password: 'password123',
      role: 'agent', phone: '+91-9876543212',
      bio: 'Commercial and residential property expert focusing on premium locations across India.'
    });

    const user1 = await User.create({
      name: 'Anjali Patel', email: 'user@luxestate.com', password: 'password123',
      role: 'user', phone: '+91-9876543213'
    });

    console.log('✅ Users created');

    // Create properties
    const properties = [
      {
        title: 'Luxury Sea-View Villa in Bandra',
        description: 'Stunning 5-bedroom villa with panoramic Arabian Sea views. Features a private infinity pool, manicured gardens, and state-of-the-art smart home technology. This architectural masterpiece blends contemporary design with classic elegance.',
        type: 'Villa', listingType: 'Sale', price: 45000000,
        address: { street: '14 Sea View Road', city: 'Mumbai', state: 'Maharashtra', zipCode: '400050' },
        features: { bedrooms: 5, bathrooms: 6, area: 6500, areaUnit: 'sqft', parking: 3, yearBuilt: 2021 },
        amenities: ['Swimming Pool', 'Garden', 'Security', 'Smart Home', 'Balcony', 'Air Conditioning'],
        images: [{ url: PROPERTY_IMAGES[0] }, { url: PROPERTY_IMAGES[1] }],
        featured: true, agent: agent1._id, status: 'Available'
      },
      {
        title: 'Modern 3BHK Apartment in Koregaon Park',
        description: 'Beautifully designed apartment in the heart of Pune\'s premium locality. High ceilings, Italian marble flooring, and a private terrace overlooking lush greenery. Walking distance to premium restaurants and boutiques.',
        type: 'Apartment', listingType: 'Sale', price: 12500000,
        address: { street: '7 Kalyani Nagar Road', city: 'Pune', state: 'Maharashtra', zipCode: '411006' },
        features: { bedrooms: 3, bathrooms: 3, area: 2200, areaUnit: 'sqft', parking: 2, yearBuilt: 2020 },
        amenities: ['Gym', 'Security', 'Elevator', 'Air Conditioning', 'Terrace'],
        images: [{ url: PROPERTY_IMAGES[2] }, { url: PROPERTY_IMAGES[3] }],
        featured: true, agent: agent1._id, status: 'Available'
      },
      {
        title: 'Premium Office Space in BKC',
        description: 'Grade A commercial office space in Bandra Kurla Complex, Mumbai\'s premier business district. Open floor plan, fiber internet, 24/7 security, and dedicated parking. Ideal for corporate headquarters.',
        type: 'Office', listingType: 'Lease', price: 350000, priceUnit: 'per_month',
        address: { street: 'G Block, BKC', city: 'Mumbai', state: 'Maharashtra', zipCode: '400051' },
        features: { bedrooms: 0, bathrooms: 4, area: 5000, areaUnit: 'sqft', parking: 10, floors: 12, yearBuilt: 2019 },
        amenities: ['Security', 'Elevator', 'Air Conditioning', 'Internet', 'Concierge'],
        images: [{ url: PROPERTY_IMAGES[4] }],
        featured: false, agent: agent2._id, status: 'Available'
      },
      {
        title: 'Charming 2BHK in Indiranagar',
        description: 'Cozy and well-maintained apartment in Bangalore\'s most sought-after neighborhood. Open kitchen, wooden floors, and a beautiful balcony garden. Close to metro station and all amenities.',
        type: 'Apartment', listingType: 'Rent', price: 45000, priceUnit: 'per_month',
        address: { street: '3rd Cross, 100 Feet Road', city: 'Bangalore', state: 'Karnataka', zipCode: '560038' },
        features: { bedrooms: 2, bathrooms: 2, area: 1200, areaUnit: 'sqft', parking: 1, yearBuilt: 2018 },
        amenities: ['Security', 'Air Conditioning', 'Balcony', 'Pet Friendly'],
        images: [{ url: PROPERTY_IMAGES[5] }],
        featured: true, agent: agent2._id, status: 'Available'
      },
      {
        title: 'Sprawling Farmhouse in Lonavala',
        description: 'An exquisite farmhouse retreat set amidst the Sahyadri hills. Perfect weekend getaway or permanent residence. Features include a swimming pool, outdoor barbecue area, organic garden, and breathtaking mountain views.',
        type: 'House', listingType: 'Sale', price: 28000000,
        address: { street: 'Old Mumbai-Pune Highway', city: 'Lonavala', state: 'Maharashtra', zipCode: '410401' },
        features: { bedrooms: 6, bathrooms: 5, area: 8000, areaUnit: 'sqft', parking: 5, yearBuilt: 2017 },
        amenities: ['Swimming Pool', 'Garden', 'Security', 'Balcony', 'Fireplace', 'Solar Panels'],
        images: [{ url: PROPERTY_IMAGES[6] }, { url: PROPERTY_IMAGES[7] }],
        featured: true, agent: agent1._id, status: 'Available'
      },
      {
        title: 'Studio Apartment in Cyber City',
        description: 'Smart studio apartment in Gurgaon\'s tech hub. Fully furnished with modern appliances, high-speed internet, and flexible lease terms. Perfect for young professionals.',
        type: 'Apartment', listingType: 'Rent', price: 28000, priceUnit: 'per_month',
        address: { street: 'DLF Cyber City', city: 'Gurgaon', state: 'Haryana', zipCode: '122002' },
        features: { bedrooms: 1, bathrooms: 1, area: 600, areaUnit: 'sqft', parking: 1, yearBuilt: 2022 },
        amenities: ['Gym', 'Security', 'Elevator', 'Internet', 'Laundry'],
        images: [{ url: PROPERTY_IMAGES[0] }],
        featured: false, agent: agent2._id, status: 'Available'
      },
      {
        title: '4BHK Penthouse in Hiranandani',
        description: 'Ultra-luxury penthouse atop the prestigious Hiranandani towers in Powai. Two-level living space with a private rooftop terrace, jacuzzi, and 360-degree views of Powai Lake.',
        type: 'Apartment', listingType: 'Sale', price: 65000000,
        address: { street: 'Hiranandani Gardens', city: 'Mumbai', state: 'Maharashtra', zipCode: '400076' },
        features: { bedrooms: 4, bathrooms: 5, area: 4800, areaUnit: 'sqft', parking: 3, yearBuilt: 2020, floors: 2 },
        amenities: ['Swimming Pool', 'Gym', 'Security', 'Elevator', 'Balcony', 'Smart Home', 'Concierge', 'Rooftop'],
        images: [{ url: PROPERTY_IMAGES[1] }, { url: PROPERTY_IMAGES[2] }],
        featured: true, agent: agent1._id, status: 'Available'
      },
      {
        title: 'Commercial Plot in Electronic City',
        description: 'Prime commercial plot in Bangalore\'s Electronic City Phase 2. Excellent connectivity, near multiple IT parks, and approved for commercial construction up to 10 floors.',
        type: 'Land', listingType: 'Sale', price: 15000000,
        address: { street: 'Electronics City Phase 2', city: 'Bangalore', state: 'Karnataka', zipCode: '560100' },
        features: { bedrooms: 0, bathrooms: 0, area: 10000, areaUnit: 'sqft', parking: 0 },
        amenities: [],
        images: [{ url: PROPERTY_IMAGES[3] }],
        featured: false, agent: agent2._id, status: 'Available'
      }
    ];

    await Property.insertMany(properties);
    console.log('✅ Properties created');
    console.log('\n🎉 Database seeded successfully!');
    console.log('👤 Admin: admin@luxestate.com / password123');
    console.log('🏠 Agent 1: priya@luxestate.com / password123');
    console.log('🏠 Agent 2: rahul@luxestate.com / password123');
    console.log('👤 User: user@luxestate.com / password123');
    
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();
