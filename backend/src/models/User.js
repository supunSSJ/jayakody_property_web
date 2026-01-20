import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  passwordHash: { 
    type: String, 
    required: true,
    minlength: 6
  },
  role: { 
    type: String, 
    enum: ["ADMIN", "AGENT", "USER"], 
    default: "USER" 
  },
  phone: {
    type: String,
    match: [/^(\+94|0)[0-9]{9}$/, 'Please enter a valid Sri Lankan phone number']
  },
  address: {
    type: String,
    maxlength: 200
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date
  }
}, { 
  timestamps: true 
});

// Index for better query performance
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });

export default mongoose.model("User", UserSchema);
