import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';
import { validationResult } from 'express-validator';
import { sendEmail, emailTemplates } from '../services/email.service.js';
import { formatPropertyCode } from '../utils/format.js';

// @desc    Create new inquiry
// @route   POST /api/inquiries
// @access  Private (User)
export const createInquiry = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { propertyId, category, message } = req.body;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Create inquiry
    const inquiry = await Inquiry.create({
      user: req.user._id,
      property: propertyId,
      category,
      message
    });

    // Populate for response
    await inquiry.populate([
      { path: 'user', select: 'name email phone' },
      { path: 'property', select: 'title code locationText' }
    ]);

    // Send confirmation email to user
    try {
      await sendEmail({
        to: req.user.email,
        subject: 'Inquiry Sent - Jayakody Property',
        html: emailTemplates.inquiryConfirmation(
          req.user.name,
          property.title,
          formatPropertyCode(property.code),
          category
        )
      });
    } catch (emailError) {
      console.error('Failed to send inquiry confirmation email:', emailError);
    }

    // Send notification email to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
      await sendEmail({
        to: adminEmail,
        subject: `New Inquiry - ${property.title}`,
        html: emailTemplates.inquiryNotificationAdmin(
          req.user.name,
          req.user.email,
          req.user.phone,
          property.title,
          formatPropertyCode(property.code),
          category,
          message
        )
      });
    } catch (emailError) {
      console.error('Failed to send admin notification email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Inquiry sent successfully! We will respond within 24-48 hours.',
      data: inquiry
    });

  } catch (error) {
    console.error('Create inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating inquiry'
    });
  }
};

// @desc    Get user's inquiries
// @route   GET /api/inquiries/my
// @access  Private (User)
export const getMyInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ user: req.user._id })
      .populate('property', 'title code images locationText priceLKR')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });

  } catch (error) {
    console.error('Get inquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all inquiries (Admin)
// @route   GET /api/inquiries
// @access  Private (Admin)
export const getAllInquiries = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;

    const inquiries = await Inquiry.find(query)
      .populate('user', 'name email phone')
      .populate('property', 'title code images locationText')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Inquiry.countDocuments(query);

    res.json({
      success: true,
      count: inquiries.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: inquiries
    });

  } catch (error) {
    console.error('Get all inquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Respond to inquiry (Admin)
// @route   PUT /api/inquiries/:id/respond
// @access  Private (Admin)
export const respondToInquiry = async (req, res) => {
  try {
    const { response } = req.body;

    const inquiry = await Inquiry.findById(req.params.id)
      .populate('user', 'name email')
      .populate('property', 'title code');

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    inquiry.adminResponse = response;
    inquiry.status = 'responded';
    inquiry.respondedAt = new Date();
    inquiry.respondedBy = req.user._id;

    await inquiry.save();

    // Send response email to user
    try {
      await sendEmail({
        to: inquiry.user.email,
        subject: `Response to Your Inquiry - ${inquiry.property.title}`,
        html: `
          <h2>Hello ${inquiry.user.name},</h2>
          <p>We have responded to your inquiry about <strong>${inquiry.property.title}</strong>.</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Your Inquiry:</strong></p>
            <p>${inquiry.message}</p>
          </div>
          <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Our Response:</strong></p>
            <p>${response}</p>
          </div>
          <p>Thank you for choosing Jayakody Property!</p>
        `
      });
    } catch (emailError) {
      console.error('Failed to send response email:', emailError);
    }

    res.json({
      success: true,
      message: 'Response sent successfully',
      data: inquiry
    });

  } catch (error) {
    console.error('Respond to inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single inquiry
// @route   GET /api/inquiries/:id
// @access  Private
export const getInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('property', 'title code images locationText priceLKR')
      .populate('respondedBy', 'name');

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check access - user can only see their own inquiries, admin can see all
    if (req.user.role === 'USER' && inquiry.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this inquiry'
      });
    }

    res.json({
      success: true,
      data: inquiry
    });

  } catch (error) {
    console.error('Get inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

