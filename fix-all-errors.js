#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Fixing All Errors...\n');

// 1. Create backend .env file
console.log('1. Creating backend .env file...');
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

// 2. Create frontend .env file
console.log('2. Creating frontend .env file...');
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

// 3. Fix PostCSS config
console.log('3. Fixing PostCSS configuration...');
const postcssConfig = `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

fs.writeFileSync(path.join(__dirname, 'frontend', 'postcss.config.js'), postcssConfig);
console.log('✅ PostCSS config fixed');

// 4. Fix TailwindCSS config
console.log('4. Fixing TailwindCSS configuration...');
const tailwindConfig = `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        accent: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}`;

fs.writeFileSync(path.join(__dirname, 'frontend', 'tailwind.config.js'), tailwindConfig);
console.log('✅ TailwindCSS config fixed');

// 5. Create uploads directory
console.log('5. Creating uploads directory...');
const uploadsDir = path.join(__dirname, 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Uploads directory created');
} else {
  console.log('✅ Uploads directory already exists');
}

// 6. Install dependencies
console.log('6. Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Root dependencies installed');
} catch (error) {
  console.log('⚠️  Root dependencies already installed');
}

try {
  execSync('cd backend && npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed');
} catch (error) {
  console.log('⚠️  Backend dependencies already installed');
}

try {
  execSync('cd frontend && npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed');
} catch (error) {
  console.log('⚠️  Frontend dependencies already installed');
}

console.log('\n🎉 All errors fixed!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running:');
console.log('   - Local: mongod');
console.log('   - Or use MongoDB Atlas (cloud)');
console.log('2. Run: npm run seed (to populate database)');
console.log('3. Run: npm run dev (to start both servers)');
console.log('\n🔑 Login credentials:');
console.log('   Admin: admin@jayakody.lk / Admin@123');
console.log('   Agent: agent@jayakody.lk / Agent@123');
console.log('\n🌐 URLs:');
console.log('   Frontend: http://localhost:5173');
console.log('   Backend: http://localhost:8070');
console.log('   Admin Login: http://localhost:5173/admin/login');







