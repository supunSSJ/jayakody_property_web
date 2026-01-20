#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🏠 Jayakody Property - Setup Script');
console.log('=====================================\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 16) {
  console.error('❌ Node.js version 16 or higher is required');
  console.error(`   Current version: ${nodeVersion}`);
  process.exit(1);
}

console.log('✅ Node.js version check passed');

// Install root dependencies
console.log('\n📦 Installing root dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Root dependencies installed');
} catch (error) {
  console.error('❌ Failed to install root dependencies');
  process.exit(1);
}

// Install backend dependencies
console.log('\n📦 Installing backend dependencies...');
try {
  execSync('cd backend && npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

// Install frontend dependencies
console.log('\n📦 Installing frontend dependencies...');
try {
  execSync('cd frontend && npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

// Create .env files if they don't exist
console.log('\n⚙️  Setting up environment files...');

// Backend .env
const backendEnvPath = path.join(__dirname, 'backend', '.env');
if (!fs.existsSync(backendEnvPath)) {
  const backendEnvContent = `# Server Configuration
PORT=8070
NODE_ENV=development

# Database
MONGO_URL=mongodb://localhost:27017/jayakody_property

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Client URL for CORS
CLIENT_URL=http://localhost:5173

# File Upload Configuration
UPLOAD_DIR=uploads
MAX_FILE_SIZE=3145728
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;
  fs.writeFileSync(backendEnvPath, backendEnvContent);
  console.log('✅ Backend .env file created');
} else {
  console.log('✅ Backend .env file already exists');
}

// Frontend .env
const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
if (!fs.existsSync(frontendEnvPath)) {
  const frontendEnvContent = `# API Configuration
VITE_API_URL=http://localhost:8070/api

# App Configuration
VITE_APP_NAME=Jayakody Property
VITE_APP_VERSION=1.0.0

# Map Configuration
VITE_MAP_DEFAULT_LAT=7.8731
VITE_MAP_DEFAULT_LNG=80.7718
VITE_MAP_DEFAULT_ZOOM=7

# Upload Configuration
VITE_MAX_FILE_SIZE=3145728
VITE_MAX_FILES=10
`;
  fs.writeFileSync(frontendEnvPath, frontendEnvContent);
  console.log('✅ Frontend .env file created');
} else {
  console.log('✅ Frontend .env file already exists');
}

// Create uploads directory
console.log('\n📁 Creating uploads directory...');
const uploadsDir = path.join(__dirname, 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Uploads directory created');
} else {
  console.log('✅ Uploads directory already exists');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running on your system');
console.log('2. Run "npm run seed" to populate the database with sample data');
console.log('3. Run "npm run dev" to start both frontend and backend servers');
console.log('\n🔑 Default login credentials:');
console.log('   Admin: admin@jayakody.lk / Admin@123');
console.log('   Agent: agent@jayakody.lk / Agent@123');
console.log('\n🌐 URLs:');
console.log('   Frontend: http://localhost:5173');
console.log('   Backend: http://localhost:8070');
console.log('   API Health: http://localhost:8070/api/health');
console.log('\n📚 For more information, check the README.md file');







