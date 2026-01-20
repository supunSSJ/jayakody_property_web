import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const testAdminLogin = async () => {
  try {
    console.log('🔍 Testing Admin Login...\n');
    
    // Connect to MongoDB
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/jayakody_property';
    await mongoose.connect(mongoUrl);
    console.log('✅ Connected to MongoDB\n');
    
    // Check for admin users
    const adminUsers = await User.find({ role: 'ADMIN' });
    console.log(`📊 Found ${adminUsers.length} admin user(s):`);
    adminUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - Active: ${user.isActive}`);
    });
    
    // Check for agent users
    const agentUsers = await User.find({ role: 'AGENT' });
    console.log(`\n📊 Found ${agentUsers.length} agent user(s):`);
    agentUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - Active: ${user.isActive}`);
    });
    
    // Test admin login
    console.log('\n🔑 Testing Admin Login Credentials:');
    const testEmail = 'admin@jayakody.lk';
    const testPassword = 'Admin@123';
    
    const user = await User.findOne({ email: testEmail.toLowerCase() });
    
    if (!user) {
      console.log(`❌ User not found: ${testEmail}`);
      console.log('\n💡 Creating admin user...');
      
      const passwordHash = await bcrypt.hash(testPassword, 10);
      const newAdmin = new User({
        name: 'Admin User',
        email: testEmail.toLowerCase(),
        passwordHash: passwordHash,
        role: 'ADMIN',
        phone: '+94771234567',
        isActive: true
      });
      await newAdmin.save();
      console.log('✅ Admin user created successfully!');
      console.log(`   Email: ${testEmail}`);
      console.log(`   Password: ${testPassword}`);
    } else {
      console.log(`✅ User found: ${user.name} (${user.email})`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.isActive}`);
      
      // Test password
      const isMatch = await bcrypt.compare(testPassword, user.passwordHash);
      if (isMatch) {
        console.log('✅ Password verification: SUCCESS');
      } else {
        console.log('❌ Password verification: FAILED');
        console.log('💡 Password might be different. Resetting password...');
        const passwordHash = await bcrypt.hash(testPassword, 10);
        user.passwordHash = passwordHash;
        await user.save();
        console.log('✅ Password reset to: Admin@123');
      }
    }
    
    // Test agent login
    console.log('\n🔑 Testing Agent Login Credentials:');
    const agentEmail = 'agent@jayakody.lk';
    const agentPassword = 'Agent@123';
    
    const agent = await User.findOne({ email: agentEmail.toLowerCase() });
    
    if (!agent) {
      console.log(`❌ Agent not found: ${agentEmail}`);
      console.log('\n💡 Creating agent user...');
      
      const passwordHash = await bcrypt.hash(agentPassword, 10);
      const newAgent = new User({
        name: 'Samantha Perera',
        email: agentEmail.toLowerCase(),
        passwordHash: passwordHash,
        role: 'AGENT',
        phone: '+94771234568',
        isActive: true
      });
      await newAgent.save();
      console.log('✅ Agent user created successfully!');
    } else {
      console.log(`✅ Agent found: ${agent.name} (${agent.email})`);
      const isMatch = await bcrypt.compare(agentPassword, agent.passwordHash);
      if (isMatch) {
        console.log('✅ Password verification: SUCCESS');
      } else {
        console.log('❌ Password verification: FAILED');
        console.log('💡 Resetting password...');
        const passwordHash = await bcrypt.hash(agentPassword, 10);
        agent.passwordHash = passwordHash;
        await agent.save();
        console.log('✅ Password reset to: Agent@123');
      }
    }
    
    console.log('\n✅ Admin login test completed!');
    console.log('\n📝 Login Credentials:');
    console.log('   Admin: admin@jayakody.lk / Admin@123');
    console.log('   Agent: agent@jayakody.lk / Agent@123');
    
    await mongoose.connection.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

testAdminLogin();







