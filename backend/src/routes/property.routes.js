import express from 'express';
import { body, query } from 'express-validator';
import { 
  getProperties, 
  getProperty, 
  createProperty, 
  updateProperty, 
  deleteProperty,
  getPropertyStats 
} from '../controllers/property.controller.js';
import { verifyJWT, requireRole, canAccessProperty } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/properties
// @desc    Get all properties (public)
// @access  Public
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('minPrice')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Min price must be a positive number'),
  query('maxPrice')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Max price must be a positive number'),
  query('minSize')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Min size must be a positive number'),
  query('maxSize')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Max size must be a positive number')
], getProperties);

// @route   GET /api/properties/stats
// @desc    Get property statistics
// @access  Private (Admin/Agent)
router.get('/stats', [verifyJWT, requireRole('ADMIN', 'AGENT')], getPropertyStats);

// @route   GET /api/properties/:id
// @desc    Get single property
// @access  Public
router.get('/:id', getProperty);

// @route   POST /api/properties
// @desc    Create new property
// @access  Private (Admin/Agent)
router.post('/', [
  verifyJWT,
  requireRole('ADMIN', 'AGENT'),
  body('title')
    .notEmpty()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('type')
    .isIn(['Land', 'House', 'Apartment', 'Commercial'])
    .withMessage('Type must be one of: Land, House, Apartment, Commercial'),
  body('priceLKR')
    .isFloat({ min: 0, max: 999999999999 })
    .withMessage('Price must be between 0 and 999,999,999,999 LKR'),
  body('sizeValue')
    .optional()
    .isFloat({ min: 0, max: 999999 })
    .withMessage('Size value must be between 0 and 999,999'),
  body('sizeUnit')
    .optional()
    .isIn(['perch', 'acre', 'sqft'])
    .withMessage('Size unit must be one of: perch, acre, sqft'),
  body('locationText')
    .notEmpty()
    .isLength({ max: 200 })
    .withMessage('Location text is required and must not exceed 200 characters'),
  body('district')
    .optional()
    .isLength({ max: 100 })
    .withMessage('District must not exceed 100 characters'),
  body('province')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Province must not exceed 100 characters'),
  body('coordinates.lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('status')
    .optional()
    .isIn(['Available', 'Pending', 'Sold', 'Rented'])
    .withMessage('Status must be one of: Available, Pending, Sold, Rented'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean value'),
  body('ownerName')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Owner name must not exceed 100 characters'),
  body('ownerPhone')
    .optional()
    .matches(/^(\+94|0)[0-9]{9}$/)
    .withMessage('Please enter a valid Sri Lankan phone number'),
  body('images')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 images allowed'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 tags allowed')
], createProperty);

// @route   PUT /api/properties/:id
// @desc    Update property
// @access  Private (Admin or property owner)
router.put('/:id', [
  verifyJWT,
  canAccessProperty,
  body('title')
    .optional()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('type')
    .optional()
    .isIn(['Land', 'House', 'Apartment', 'Commercial'])
    .withMessage('Type must be one of: Land, House, Apartment, Commercial'),
  body('priceLKR')
    .optional()
    .isFloat({ min: 0, max: 999999999999 })
    .withMessage('Price must be between 0 and 999,999,999,999 LKR'),
  body('sizeValue')
    .optional()
    .isFloat({ min: 0, max: 999999 })
    .withMessage('Size value must be between 0 and 999,999'),
  body('sizeUnit')
    .optional()
    .isIn(['perch', 'acre', 'sqft'])
    .withMessage('Size unit must be one of: perch, acre, sqft'),
  body('locationText')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Location text must not exceed 200 characters'),
  body('district')
    .optional()
    .isLength({ max: 100 })
    .withMessage('District must not exceed 100 characters'),
  body('province')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Province must not exceed 100 characters'),
  body('coordinates.lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('status')
    .optional()
    .isIn(['Available', 'Pending', 'Sold', 'Rented'])
    .withMessage('Status must be one of: Available, Pending, Sold, Rented'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean value'),
  body('ownerName')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Owner name must not exceed 100 characters'),
  body('ownerPhone')
    .optional()
    .matches(/^(\+94|0)[0-9]{9}$/)
    .withMessage('Please enter a valid Sri Lankan phone number'),
  body('images')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 images allowed'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 tags allowed')
], updateProperty);

// @route   DELETE /api/properties/:id
// @desc    Delete property
// @access  Private (Admin or property owner)
router.delete('/:id', [verifyJWT, canAccessProperty], deleteProperty);

export default router;

