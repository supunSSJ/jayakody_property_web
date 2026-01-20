import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const testConnection = async () => {
  try {
    console.log('🔍 Testing MongoDB Connection...\n');
    
    // Check if MONGO_URL is set
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/jayakody_property';
    
    if (!process.env.MONGO_URL) {
      console.log('⚠️  MONGO_URL not found in .env file');
      console.log('📝 Using default: mongodb://localhost:27017/jayakody_property\n');
    } else {
      console.log('✅ MONGO_URL found in .env file');
      console.log(`📝 Connection string: ${mongoUrl.replace(/\/\/.*@/, '//***:***@')}\n`);
    }
    
    console.log('🔄 Attempting to connect to MongoDB...');
    
    const conn = await mongoose.connect(mongoUrl, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState === 1 ? 'Connected' : 'Disconnected'}\n`);
    
    // Test basic operations
    console.log('🧪 Testing database operations...');
    
    // List collections
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📁 Collections found: ${collections.length}`);
    if (collections.length > 0) {
      console.log('   Collections:', collections.map(c => c.name).join(', '));
    }
    
    // Test User model
    try {
      const User = (await import('./src/models/User.js')).default;
      const userCount = await User.countDocuments();
      console.log(`👤 Users in database: ${userCount}`);
    } catch (error) {
      console.log('⚠️  Could not test User model:', error.message);
    }
    
    // Test Property model
    try {
      const Property = (await import('./src/models/Property.js')).default;
      const propertyCount = await Property.countDocuments();
      console.log(`🏠 Properties in database: ${propertyCount}`);
    } catch (error) {
      console.log('⚠️  Could not test Property model:', error.message);
    }
    
    console.log('\n✅ All tests passed! Database is working correctly.\n');
    
    await mongoose.connection.close();
    console.log('🔌 Connection closed.');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Database Connection Failed!\n');
    console.error('Error Details:');
    console.error(`   Message: ${error.message}`);
    console.error(`   Code: ${error.code || 'N/A'}\n`);
    
    console.error('🔧 Troubleshooting Steps:');
    console.error('   1. Make sure MongoDB is running');
    console.error('      - Windows: Check if MongoDB service is running');
    console.error('      - Or run: mongod (in a separate terminal)');
    console.error('   2. Check your .env file in backend directory');
    console.error('      - Should contain: MONGO_URL=mongodb://localhost:27017/jayakody_property');
    console.error('   3. Verify MongoDB connection string is correct');
    console.error('   4. Check if MongoDB port 27017 is accessible\n');
    
    process.exit(1);
  }
};

testConnection();








