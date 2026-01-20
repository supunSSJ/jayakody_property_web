import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { 
  createAppointment,
  uploadBankSlip,
  confirmPayment,
  processCardPayment,
  getMyAppointments,
  getAllAppointments,
  getAppointment,
  cancelAppointment,
  getAvailableSlots
} from '../controllers/appointment.controller.js';
import { verifyJWT, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for bank slip uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `slip-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpeg, jpg, png) and PDF files are allowed!'));
  }
});

// @route   GET /api/appointments/slots/:propertyId/:date
// @desc    Get available time slots
// @access  Public
router.get('/slots/:propertyId/:date', getAvailableSlots);

// @route   POST /api/appointments
// @desc    Create new appointment
// @access  Private (User)
router.post('/', [
  verifyJWT,
  body('propertyId')
    .notEmpty()
    .withMessage('Property ID is required'),
  body('appointmentDate')
    .notEmpty()
    .isISO8601()
    .withMessage('Valid appointment date is required'),
  body('appointmentTime')
    .notEmpty()
    .withMessage('Appointment time is required'),
  body('paymentMethod')
    .isIn(['card', 'bank_transfer'])
    .withMessage('Invalid payment method')
], createAppointment);

// @route   GET /api/appointments/my
// @desc    Get user's appointments
// @access  Private (User)
router.get('/my', verifyJWT, getMyAppointments);

// @route   GET /api/appointments
// @desc    Get all appointments
// @access  Private (Admin)
router.get('/', verifyJWT, requireRole(['ADMIN', 'AGENT']), getAllAppointments);

// @route   GET /api/appointments/:id
// @desc    Get single appointment
// @access  Private
router.get('/:id', verifyJWT, getAppointment);

// @route   POST /api/appointments/:id/upload-slip
// @desc    Upload bank slip for payment
// @access  Private (User)
router.post('/:id/upload-slip', verifyJWT, upload.single('bankSlip'), uploadBankSlip);

// @route   POST /api/appointments/:id/pay-card
// @desc    Process card payment
// @access  Private (User)
router.post('/:id/pay-card', verifyJWT, processCardPayment);

// @route   PUT /api/appointments/:id/confirm-payment
// @desc    Confirm payment (Admin)
// @access  Private (Admin)
router.put('/:id/confirm-payment', [
  verifyJWT,
  requireRole(['ADMIN', 'AGENT'])
], confirmPayment);

// @route   PUT /api/appointments/:id/cancel
// @desc    Cancel appointment
// @access  Private
router.put('/:id/cancel', [
  verifyJWT,
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Reason must be less than 500 characters')
], cancelAppointment);

export default router;

