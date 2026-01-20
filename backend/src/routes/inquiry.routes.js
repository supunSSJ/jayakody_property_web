import express from 'express';
import { body } from 'express-validator';
import { 
  createInquiry, 
  getMyInquiries, 
  getAllInquiries, 
  getInquiry,
  respondToInquiry 
} from '../controllers/inquiry.controller.js';
import { verifyJWT, requireRole } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/inquiries
// @desc    Create new inquiry
// @access  Private (User)
router.post('/', [
  verifyJWT,
  body('propertyId')
    .notEmpty()
    .withMessage('Property ID is required'),
  body('category')
    .isIn(['Buying Interest', 'Price Negotiation', 'Property Details', 'Visit Request', 'Investment Query', 'Legal Information', 'Other'])
    .withMessage('Invalid category'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters')
], createInquiry);

// @route   GET /api/inquiries/my
// @desc    Get user's inquiries
// @access  Private (User)
router.get('/my', verifyJWT, getMyInquiries);

// @route   GET /api/inquiries
// @desc    Get all inquiries
// @access  Private (Admin)
router.get('/', verifyJWT, requireRole(['ADMIN', 'AGENT']), getAllInquiries);

// @route   GET /api/inquiries/:id
// @desc    Get single inquiry
// @access  Private
router.get('/:id', verifyJWT, getInquiry);

// @route   PUT /api/inquiries/:id/respond
// @desc    Respond to inquiry
// @access  Private (Admin)
router.put('/:id/respond', [
  verifyJWT,
  requireRole(['ADMIN', 'AGENT']),
  body('response')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Response must be between 10 and 2000 characters')
], respondToInquiry);

export default router;

