import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema({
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
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true // Format: "10:00 AM"
  },
  status: {
    type: String,
    enum: ['pending_payment', 'confirmed', 'completed', 'cancelled', 'no_show'],
    default: 'pending_payment'
  },
  // Payment details
  payment: {
    amount: {
      type: Number,
      required: true,
      default: 1000 // Default appointment fee in LKR
    },
    method: {
      type: String,
      enum: ['card', 'bank_transfer'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: {
      type: String
    },
    // For bank transfer - slip upload
    bankSlip: {
      type: String // URL to uploaded slip
    },
    paidAt: {
      type: Date
    }
  },
  // Additional info
  notes: {
    type: String,
    maxlength: 500
  },
  // Admin/Agent assignment
  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Cancellation
  cancelledAt: {
    type: Date
  },
  cancelReason: {
    type: String
  }
}, {
  timestamps: true
});

// Index for better query performance
AppointmentSchema.index({ user: 1, appointmentDate: -1 });
AppointmentSchema.index({ property: 1 });
AppointmentSchema.index({ status: 1 });
AppointmentSchema.index({ appointmentDate: 1, appointmentTime: 1 });

// Virtual for formatted appointment ID
AppointmentSchema.virtual('appointmentId').get(function() {
  return `APT${this._id.toString().slice(-8).toUpperCase()}`;
});

// Ensure virtuals are included in JSON
AppointmentSchema.set('toJSON', { virtuals: true });
AppointmentSchema.set('toObject', { virtuals: true });

export default mongoose.model("Appointment", AppointmentSchema);

