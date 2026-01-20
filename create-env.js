#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Creating .env files...\n');

// Backend .env
const backendEnvPath = path.join(__dirname, 'backend', '.env');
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

// Frontend .env
const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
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

// Create uploads directory
const uploadsDir = path.join(__dirname, 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Uploads directory created');
}

console.log('\n🎉 Environment files created successfully!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running');
console.log('2. Run: npm run seed (to populate database)');
console.log('3. Run: npm run dev (to start both servers)');
console.log('\n🔑 Login credentials:');
console.log('   Admin: admin@jayakody.lk / Admin@123');
console.log('   Agent: agent@jayakody.lk / Agent@123');







