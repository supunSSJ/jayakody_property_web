import express from 'express';
import { verifyJWT } from '../middleware/auth.js';
import { addFavorite, removeFavorite, getFavorites, checkFavorite } from '../controllers/favorite.controller.js';

const router = express.Router();

// All routes require authentication
router.use(verifyJWT);

// @route   POST /api/favorites
// @desc    Add property to favorites
// @access  Private
router.post('/', addFavorite);

// @route   GET /api/favorites
// @desc    Get user's favorite properties
// @access  Private
router.get('/', getFavorites);

// @route   GET /api/favorites/check/:propertyId
// @desc    Check if property is favorited
// @access  Private
router.get('/check/:propertyId', checkFavorite);

// @route   DELETE /api/favorites/:propertyId
// @desc    Remove property from favorites
// @access  Private
router.delete('/:propertyId', removeFavorite);

export default router;





