import mongoose from "mongoose";

const InquirySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  category: {
    type: String,
    enum: [
      'Buying Interest',
      'Price Negotiation',
      'Property Details',
      'Visit Request',
      'Investment Query',
      'Legal Information',
      'Other'
    ],
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000
  },
  status: {
    type: String,
    enum: ['pending', 'responded', 'closed'],
    default: 'pending'
  },
  adminResponse: {
    type: String,
    maxlength: 2000
  },
  respondedAt: {
    type: Date
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for better query performance
InquirySchema.index({ user: 1, createdAt: -1 });
InquirySchema.index({ property: 1 });
InquirySchema.index({ status: 1 });

export default mongoose.model("Inquiry", InquirySchema);

