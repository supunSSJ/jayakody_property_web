# Jayakody Property - Real Estate Website

A comprehensive real estate website for property management in Sri Lanka, built with modern web technologies and featuring a beautiful dark theme UI.

## 🏠 Features

### Public Features
- **Property Browsing**: Browse properties without login
- **Advanced Search & Filters**: Search by location, type, price, size
- **Property Details**: Detailed property pages with image galleries
- **Interactive Maps**: Leaflet maps showing property locations
- **Responsive Design**: Mobile-first responsive design
- **SEO Optimized**: Meta tags and performance optimized

### Admin Features
- **Dashboard**: Comprehensive analytics and KPIs
- **Property Management**: Full CRUD operations for properties
- **Image Management**: Multi-image upload with preview
- **Role-based Access**: Admin and Agent roles
- **Reports & Analytics**: Charts and export functionality
- **User Management**: Profile and settings management

## 🚀 Tech Stack

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **TailwindCSS** for styling
- **React Query** for data fetching
- **Leaflet** for maps
- **Recharts** for analytics
- **Framer Motion** for animations
- **React Hook Form** for forms

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** authentication
- **Multer** for file uploads
- **Cloudinary** integration (optional)
- **Express Rate Limit** for security
- **Helmet** for security headers

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jayakody-property
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=8070
   MONGO_URL=mongodb://localhost:27017/jayakody_property
   JWT_SECRET=your_super_secret_jwt_key
   CLIENT_URL=http://localhost:5173
   ```

4. **Seed the database**
   ```bash
   npm run seed
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start both frontend (http://localhost:5173) and backend (http://localhost:8070) servers.

## 🔑 Default Login Credentials

After seeding the database, you can login with:

- **Admin**: admin@jayakody.lk / Admin@123
- **Agent**: agent@jayakody.lk / Agent@123

## 📁 Project Structure

```
jayakody-property/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts
│   │   ├── lib/            # Utilities and API
│   │   └── styles/         # CSS files
│   └── package.json
├── backend/                 # Node.js backend
│   ├── src/
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   └── server.js       # Server entry point
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## 🛠️ Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend
- `npm run build` - Build frontend for production
- `npm run seed` - Seed database with sample data
- `npm run install-all` - Install all dependencies

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Backend
- `npm run dev` - Start with nodemon
- `npm start` - Start production server
- `npm run seed` - Seed database

## 🗄️ Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  passwordHash: String,
  role: "ADMIN" | "AGENT",
  phone: String,
  isActive: Boolean
}
```

### Property Model
```javascript
{
  code: String (unique), // Auto-generated PROP-00001
  title: String,
  description: String,
  type: "Land" | "House" | "Apartment" | "Commercial",
  priceLKR: Number,
  sizeValue: Number,
  sizeUnit: "perch" | "acre" | "sqft",
  locationText: String,
  district: String,
  province: String,
  coordinates: { lat: Number, lng: Number },
  status: "Available" | "Pending" | "Sold" | "Rented",
  images: [String],
  featured: Boolean,
  agent: ObjectId (ref: User),
  ownerName: String,
  ownerPhone: String
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Properties (Public)
- `GET /api/properties` - Get all properties with filters
- `GET /api/properties/:id` - Get single property

### Properties (Protected)
- `POST /api/properties` - Create property
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property
- `GET /api/properties/stats` - Get property statistics

### Upload
- `POST /api/upload` - Upload single image
- `POST /api/upload/multiple` - Upload multiple images
- `DELETE /api/upload/:filename` - Delete image

## 🎨 UI/UX Features

### Design System
- **Color Scheme**: Dark theme with slate-900 primary and amber-500 accent
- **Typography**: Inter font family for modern look
- **Components**: Consistent card design with rounded corners
- **Animations**: Smooth transitions and hover effects
- **Responsive**: Mobile-first design approach

### Key Components
- **PropertyCard**: Reusable property display component
- **GalleryLightbox**: Image gallery with lightbox functionality
- **MapView**: Interactive Leaflet maps
- **DataTable**: Sortable and filterable data tables
- **PropertyForm**: Comprehensive property creation/editing form

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Role-based Access**: Admin and Agent permissions
- **Rate Limiting**: API rate limiting for security
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: File type and size restrictions
- **CORS Configuration**: Proper CORS setup
- **Helmet**: Security headers

## 📊 Analytics & Reports

- **Dashboard KPIs**: Total properties, sales, revenue
- **Charts**: Properties by district and type
- **Export Functionality**: PDF and Excel export
- **Real-time Updates**: Live data updates

## 🗺️ Maps Integration

- **Leaflet Maps**: OpenStreetMap integration
- **Property Markers**: Interactive property markers
- **Location Search**: Coordinate-based property search
- **Mobile Responsive**: Touch-friendly map controls

## 📱 Mobile Features

- **Responsive Design**: Optimized for all screen sizes
- **Touch Gestures**: Swipe and touch interactions
- **Mobile Navigation**: Collapsible navigation menu
- **Fast Loading**: Optimized for mobile networks

## 🚀 Deployment

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy the 'dist' folder to your hosting service
```

### Backend Deployment
```bash
cd backend
npm start
# Use PM2 or similar for production
```

### Environment Variables
Make sure to set all required environment variables in production:
- `MONGO_URL`
- `JWT_SECRET`
- `CLIENT_URL`
- `NODE_ENV=production`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: info@jayakody.lk

## 🔮 Future Enhancements (Phase 2)

- **User Management**: Buyer/Owner accounts
- **Inquiry System**: Contact forms and notifications
- **Payment Integration**: Stripe/PayHere integration
- **Advanced Analytics**: More detailed reporting
- **Multi-language**: Sinhala/Tamil support
- **Mobile App**: React Native mobile app

---

Built with ❤️ for the Sri Lankan real estate market.







