import mongoose from "mongoose";

const PropertySchema = new mongoose.Schema({
  code: { 
    type: String, 
    unique: true, 
    index: true,
    uppercase: true
  }, // PROP-00001
  title: { 
    type: String, 
    required: true, 
    trim: true,
    minlength: 5,
    maxlength: 200
  },
  description: { 
    type: String, 
    trim: true,
    maxlength: 2000
  },
  type: { 
    type: String, 
    enum: ["Land", "House", "Apartment", "Commercial"], 
    required: true 
  },
  priceLKR: { 
    type: Number, 
    required: true, 
    min: 0,
    max: 999999999999 // 999 billion LKR max
  },
  sizeValue: {
    type: Number,
    min: 0,
    max: 999999
  },
  sizeUnit: { 
    type: String, 
    enum: ["perch", "acre", "sqft"], 
    default: "perch" 
  },
  locationText: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 200
  },
  district: {
    type: String,
    trim: true,
    maxlength: 100
  },
  province: {
    type: String,
    trim: true,
    maxlength: 100
  },
  coordinates: { 
    lat: { 
      type: Number, 
      min: -90, 
      max: 90 
    }, 
    lng: { 
      type: Number, 
      min: -180, 
      max: 180 
    } 
  },
  status: { 
    type: String, 
    enum: ["Available", "Pending", "Sold", "Rented"], 
    default: "Available" 
  },
  images: [{
    type: String
  }],
  featured: { 
    type: Boolean, 
    default: false 
  },
  agent: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true
  },
  ownerName: {
    type: String,
    trim: true,
    maxlength: 100
  },
  ownerPhone: {
    type: String,
    match: [/^(\+94|0)[0-9]{9}$/, 'Please enter a valid Sri Lankan phone number']
  },
  views: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 50
  }]
}, { 
  timestamps: true 
});

// Indexes for better query performance
PropertySchema.index({ type: 1 });
PropertySchema.index({ status: 1 });
PropertySchema.index({ district: 1 });
PropertySchema.index({ province: 1 });
PropertySchema.index({ priceLKR: 1 });
PropertySchema.index({ featured: 1 });
PropertySchema.index({ agent: 1 });
PropertySchema.index({ createdAt: -1 });
PropertySchema.index({ "coordinates.lat": 1, "coordinates.lng": 1 });

// Text search index
PropertySchema.index({
  title: "text",
  description: "text",
  locationText: "text",
  district: "text",
  province: "text"
});

// Pre-save middleware to generate property code
PropertySchema.pre('save', async function(next) {
  if (!this.code) {
    const count = await this.constructor.countDocuments();
    this.code = `PROP-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

export default mongoose.model("Property", PropertySchema);
