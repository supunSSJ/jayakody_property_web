import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Simple User schema for testing
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  passwordHash: String,
  role: String,
  phone: String,
  isActive: Boolean
});

const User = mongoose.model('User', userSchema);

const checkUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/jayakody_property');
    console.log('Connected to MongoDB');

    // Check if users exist
    const users = await User.find({});
    console.log(`Found ${users.length} users in database:`);
    
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role} - Active: ${user.isActive}`);
    });

    if (users.length === 0) {
      console.log('\n🔧 No users found. Creating users...');
      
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
      console.log('✅ Admin user created');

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
      console.log('✅ Agent user created');
    }

    // Test password verification
    console.log('\n🔑 Testing password verification:');
    
    const testCredentials = [
      { email: 'admin@jayakody.lk', password: 'Admin@123', role: 'ADMIN' },
      { email: 'agent@jayakody.lk', password: 'Agent@123', role: 'AGENT' }
    ];

    for (const cred of testCredentials) {
      const user = await User.findOne({ email: cred.email });
      if (user) {
        const isMatch = await bcrypt.compare(cred.password, user.passwordHash);
        console.log(`${cred.email} (${cred.role}): ${isMatch ? '✅ Valid' : '❌ Invalid'}`);
        if (!isMatch) {
          console.log(`  - User found but password doesn't match`);
          console.log(`  - User active: ${user.isActive}`);
        }
      } else {
        console.log(`${cred.email} (${cred.role}): ❌ User not found`);
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

checkUsers();







