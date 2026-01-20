import Appointment from '../models/Appointment.js';
import Property from '../models/Property.js';
import { validationResult } from 'express-validator';
import { sendEmail, emailTemplates } from '../services/email.service.js';
import { formatPropertyCode, formatDate } from '../utils/format.js';

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private (User)
export const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { propertyId, appointmentDate, appointmentTime, paymentMethod, notes } = req.body;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Check for conflicting appointments
    const existingAppointment = await Appointment.findOne({
      property: propertyId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      status: { $in: ['pending_payment', 'confirmed'] }
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked. Please choose another time.'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      user: req.user._id,
      property: propertyId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      notes,
      payment: {
        amount: 1000, // Appointment fee in LKR
        method: paymentMethod,
        status: 'pending'
      }
    });

    // Populate for response
    await appointment.populate([
      { path: 'user', select: 'name email phone' },
      { path: 'property', select: 'title code locationText images' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Appointment created! Please complete the payment to confirm.',
      data: appointment
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating appointment'
    });
  }
};

// @desc    Upload bank slip for payment
// @route   POST /api/appointments/:id/upload-slip
// @access  Private (User)
export const uploadBankSlip = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user owns this appointment
    if (appointment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a bank slip'
      });
    }

    // Update appointment with slip
    appointment.payment.bankSlip = `/uploads/${req.file.filename}`;
    appointment.payment.status = 'pending'; // Will be confirmed by admin
    await appointment.save();

    // Notify admin about pending payment verification
    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    try {
      await sendEmail({
        to: adminEmail,
        subject: `Payment Verification Required - Appointment #${appointment.appointmentId}`,
        html: `
          <h2>Bank Slip Uploaded</h2>
          <p>A user has uploaded a bank slip for appointment verification.</p>
          <p><strong>Appointment ID:</strong> ${appointment.appointmentId}</p>
          <p><strong>User:</strong> ${req.user.name} (${req.user.email})</p>
          <p><strong>Amount:</strong> LKR ${appointment.payment.amount}</p>
          <p>Please verify the payment in the admin dashboard.</p>
        `
      });
    } catch (emailError) {
      console.error('Failed to send admin notification:', emailError);
    }

    res.json({
      success: true,
      message: 'Bank slip uploaded successfully! We will verify your payment within 24 hours.',
      data: appointment
    });

  } catch (error) {
    console.error('Upload bank slip error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Confirm payment (Admin)
// @route   PUT /api/appointments/:id/confirm-payment
// @access  Private (Admin)
export const confirmPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;

    const appointment = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('property', 'title code locationText');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Update payment status
    appointment.payment.status = 'completed';
    appointment.payment.transactionId = transactionId || `TXN${Date.now()}`;
    appointment.payment.paidAt = new Date();
    appointment.status = 'confirmed';

    await appointment.save();

    // Send confirmation emails
    try {
      // Email to user - appointment confirmation
      await sendEmail({
        to: appointment.user.email,
        subject: 'Appointment Confirmed! - Jayakody Property',
        html: emailTemplates.appointmentConfirmation(
          appointment.user.name,
          appointment.property.title,
          formatPropertyCode(appointment.property.code),
          appointment.property.locationText,
          formatDate(appointment.appointmentDate),
          appointment.appointmentTime,
          appointment.appointmentId
        )
      });

      // Email to user - payment confirmation
      await sendEmail({
        to: appointment.user.email,
        subject: 'Payment Successful - Jayakody Property',
        html: emailTemplates.paymentConfirmation(
          appointment.user.name,
          appointment.payment.amount,
          appointment.payment.method === 'bank_transfer' ? 'Bank Transfer' : 'Card Payment',
          appointment.appointmentId,
          appointment.payment.transactionId
        )
      });
    } catch (emailError) {
      console.error('Failed to send confirmation emails:', emailError);
    }

    res.json({
      success: true,
      message: 'Payment confirmed and appointment scheduled!',
      data: appointment
    });

  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Process card payment
// @route   POST /api/appointments/:id/pay-card
// @access  Private (User)
export const processCardPayment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('property', 'title code locationText');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user owns this appointment
    if (appointment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // In production, integrate with payment gateway (PayHere, etc.)
    // For now, simulate successful payment
    const transactionId = `CARD${Date.now()}`;

    appointment.payment.status = 'completed';
    appointment.payment.transactionId = transactionId;
    appointment.payment.paidAt = new Date();
    appointment.status = 'confirmed';

    await appointment.save();

    // Send confirmation emails
    try {
      await sendEmail({
        to: appointment.user.email,
        subject: 'Appointment Confirmed! - Jayakody Property',
        html: emailTemplates.appointmentConfirmation(
          appointment.user.name,
          appointment.property.title,
          formatPropertyCode(appointment.property.code),
          appointment.property.locationText,
          formatDate(appointment.appointmentDate),
          appointment.appointmentTime,
          appointment.appointmentId
        )
      });

      await sendEmail({
        to: appointment.user.email,
        subject: 'Payment Successful - Jayakody Property',
        html: emailTemplates.paymentConfirmation(
          appointment.user.name,
          appointment.payment.amount,
          'Card Payment',
          appointment.appointmentId,
          transactionId
        )
      });
    } catch (emailError) {
      console.error('Failed to send confirmation emails:', emailError);
    }

    res.json({
      success: true,
      message: 'Payment successful! Your appointment is confirmed.',
      data: appointment
    });

  } catch (error) {
    console.error('Process card payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's appointments
// @route   GET /api/appointments/my
// @access  Private (User)
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .populate('property', 'title code images locationText priceLKR')
      .sort({ appointmentDate: -1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });

  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all appointments (Admin)
// @route   GET /api/appointments
// @access  Private (Admin)
export const getAllAppointments = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.appointmentDate = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'name email phone')
      .populate('property', 'title code images locationText')
      .sort({ appointmentDate: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      count: appointments.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: appointments
    });

  } catch (error) {
    console.error('Get all appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('property', 'title code images locationText priceLKR coordinates')
      .populate('assignedAgent', 'name phone email');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check access
    if (req.user.role === 'USER' && appointment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
export const cancelAppointment = async (req, res) => {
  try {
    const { reason } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check access
    if (req.user.role === 'USER' && appointment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Can only cancel if not completed
    if (appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed appointment'
      });
    }

    appointment.status = 'cancelled';
    appointment.cancelledAt = new Date();
    appointment.cancelReason = reason;

    // If payment was completed, mark for refund
    if (appointment.payment.status === 'completed') {
      appointment.payment.status = 'refunded';
    }

    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });

  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get available time slots for a property on a date
// @route   GET /api/appointments/slots/:propertyId/:date
// @access  Public
export const getAvailableSlots = async (req, res) => {
  try {
    const { propertyId, date } = req.params;

    const allSlots = [
      '09:00 AM', '10:00 AM', '11:00 AM',
      '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ];

    // Get booked slots for this property on this date
    const bookedAppointments = await Appointment.find({
      property: propertyId,
      appointmentDate: new Date(date),
      status: { $in: ['pending_payment', 'confirmed'] }
    }).select('appointmentTime');

    const bookedSlots = bookedAppointments.map(a => a.appointmentTime);
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.json({
      success: true,
      data: {
        date,
        availableSlots,
        bookedSlots
      }
    });

  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

