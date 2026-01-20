import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Property from './models/Property.js';

// Load environment variables
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

// Sample data for Sri Lanka properties
const sampleProperties = [
  {
    title: "Luxury Villa with Ocean View",
    description: "This stunning villa offers breathtaking ocean views and luxurious amenities. Located in a prime coastal area, it's perfect for those seeking a tranquil and upscale living experience.",
    type: "House",
    priceLKR: 50000000,
    sizeValue: 1,
    sizeUnit: "acre",
    locationText: "Galle",
    district: "Galle",
    province: "Southern Province",
    coordinates: { lat: 6.0329, lng: 80.2169 },
    status: "Available",
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
      "https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800"
    ],
    tags: ["Ocean View", "Luxury", "Beachfront", "Modern"]
  },
  {
    title: "Modern Apartment in Colombo 7",
    description: "Contemporary apartment in the heart of Colombo 7 with modern amenities and city views.",
    type: "Apartment",
    priceLKR: 35000000,
    sizeValue: 1200,
    sizeUnit: "sqft",
    locationText: "Colombo 7",
    district: "Colombo",
    province: "Western Province",
    coordinates: { lat: 6.9271, lng: 79.8612 },
    status: "Available",
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
    ],
    tags: ["Modern", "City View", "Apartment", "Colombo"]
  },
  {
    title: "Spacious House in Kandy",
    description: "Beautiful family house in Kandy with garden and mountain views.",
    type: "House",
    priceLKR: 25000000,
    sizeValue: 0.5,
    sizeUnit: "acre",
    locationText: "Kandy",
    district: "Kandy",
    province: "Central Province",
    coordinates: { lat: 7.2906, lng: 80.6337 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
    ],
    tags: ["Family", "Garden", "Mountain View", "Kandy"]
  },
  {
    title: "Commercial Land in Negombo",
    description: "Prime commercial land in Negombo suitable for business development.",
    type: "Land",
    priceLKR: 30000000,
    sizeValue: 20,
    sizeUnit: "perch",
    locationText: "Negombo",
    district: "Gampaha",
    province: "Western Province",
    coordinates: { lat: 7.2086, lng: 79.8356 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"
    ],
    tags: ["Commercial", "Business", "Development", "Negombo"]
  },
  {
    title: "Beachfront Villa in Mount Lavinia",
    description: "Stunning beachfront villa with direct beach access and modern amenities.",
    type: "House",
    priceLKR: 45000000,
    sizeValue: 0.75,
    sizeUnit: "acre",
    locationText: "Mount Lavinia",
    district: "Colombo",
    province: "Western Province",
    coordinates: { lat: 6.8394, lng: 79.8631 },
    status: "Available",
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
    ],
    tags: ["Beachfront", "Luxury", "Ocean View", "Modern"]
  },
  {
    title: "Cozy Apartment in Dehiwala",
    description: "Comfortable apartment in Dehiwala with all modern conveniences.",
    type: "Apartment",
    priceLKR: 18000000,
    sizeValue: 800,
    sizeUnit: "sqft",
    locationText: "Dehiwala",
    district: "Colombo",
    province: "Western Province",
    coordinates: { lat: 6.8567, lng: 79.8756 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"
    ],
    tags: ["Cozy", "Modern", "Convenient", "Dehiwala"]
  },
  {
    title: "Agricultural Land in Kurunegala",
    description: "Fertile agricultural land in Kurunegala suitable for farming or development.",
    type: "Land",
    priceLKR: 12000000,
    sizeValue: 2,
    sizeUnit: "acre",
    locationText: "Kurunegala",
    district: "Kurunegala",
    province: "North Western Province",
    coordinates: { lat: 7.4863, lng: 80.3647 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"
    ],
    tags: ["Agricultural", "Farming", "Development", "Kurunegala"]
  },
  {
    title: "Modern House in Gampaha",
    description: "Newly built modern house in Gampaha with contemporary design.",
    type: "House",
    priceLKR: 22000000,
    sizeValue: 0.4,
    sizeUnit: "acre",
    locationText: "Gampaha",
    district: "Gampaha",
    province: "Western Province",
    coordinates: { lat: 7.0883, lng: 79.9925 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800"
    ],
    tags: ["Modern", "New", "Contemporary", "Gampaha"]
  },
  {
    title: "Commercial Building in Colombo 3",
    description: "Prime commercial building in Colombo 3 suitable for office or retail.",
    type: "Commercial",
    priceLKR: 40000000,
    sizeValue: 2000,
    sizeUnit: "sqft",
    locationText: "Colombo 3",
    district: "Colombo",
    province: "Western Province",
    coordinates: { lat: 6.9271, lng: 79.8612 },
    status: "Available",
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1486406146926-c627a92b1b70?w=800"
    ],
    tags: ["Commercial", "Office", "Retail", "Colombo"]
  },
  {
    title: "Residential Land in Anuradhapura",
    description: "Residential land in Anuradhapura perfect for building your dream home.",
    type: "Land",
    priceLKR: 8000000,
    sizeValue: 15,
    sizeUnit: "perch",
    locationText: "Anuradhapura",
    district: "Anuradhapura",
    province: "North Central Province",
    coordinates: { lat: 8.3114, lng: 80.4037 },
    status: "Available",
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"
    ],
    tags: ["Residential", "Development", "Anuradhapura"]
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URL);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Property.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@jayakody.lk',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '+94771234567',
      isActive: true
    });
    await adminUser.save();
    console.log('Created admin user');

    // Create agent user
    const agentPassword = await bcrypt.hash('Agent@123', 10);
    const agentUser = new User({
      name: 'Samantha Perera',
      email: 'agent@jayakody.lk',
      passwordHash: agentPassword,
      role: 'AGENT',
      phone: '+94771234568',
      isActive: true
    });
    await agentUser.save();
    console.log('Created agent user');

    // Create sample properties
    const propertiesWithAgent = sampleProperties.map(property => ({
      ...property,
      agent: agentUser._id
    }));

    await Property.insertMany(propertiesWithAgent);
    console.log(`Created ${sampleProperties.length} sample properties`);

    console.log('Database seeded successfully!');
    console.log('\n=== Login Credentials ===');
    console.log('Admin: admin@jayakody.lk / Admin@123');
    console.log('Agent: agent@jayakody.lk / Agent@123');
    console.log('\n=== API Endpoints ===');
    console.log('Health Check: http://localhost:8070/api/health');
    console.log('Properties: http://localhost:8070/api/properties');
    console.log('Login: http://localhost:8070/api/auth/login');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
};

// Run seed function
seedDatabase();
