import Favorite from '../models/Favorite.js';
import Property from '../models/Property.js';

// @desc    Add property to favorites
// @route   POST /api/favorites
// @access  Private
export const addFavorite = async (req, res) => {
  try {
    const { propertyId } = req.body;
    const userId = req.user._id;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: 'Property ID is required'
      });
    }

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({ user: userId, property: propertyId });
    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Property already in favorites'
      });
    }

    // Create favorite
    const favorite = await Favorite.create({
      user: userId,
      property: propertyId
    });

    res.status(201).json({
      success: true,
      message: 'Property added to favorites',
      data: favorite
    });

  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during add favorite'
    });
  }
};

// @desc    Remove property from favorites
// @route   DELETE /api/favorites/:propertyId
// @access  Private
export const removeFavorite = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const userId = req.user._id;

    const favorite = await Favorite.findOneAndDelete({ user: userId, property: propertyId });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    res.json({
      success: true,
      message: 'Property removed from favorites'
    });

  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during remove favorite'
    });
  }
};

// @desc    Get user's favorite properties
// @route   GET /api/favorites
// @access  Private
export const getFavorites = async (req, res) => {
  try {
    const userId = req.user._id;

    const favorites = await Favorite.find({ user: userId })
      .populate({
        path: 'property',
        select: '-__v',
        populate: {
          path: 'agent',
          select: 'name email phone'
        }
      })
      .sort({ createdAt: -1 });

    // Filter out any favorites where property was deleted
    const validFavorites = favorites.filter(fav => fav.property !== null);

    res.json({
      success: true,
      count: validFavorites.length,
      data: validFavorites
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during get favorites'
    });
  }
};

// @desc    Check if property is favorited by user
// @route   GET /api/favorites/check/:propertyId
// @access  Private
export const checkFavorite = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const userId = req.user._id;

    const favorite = await Favorite.findOne({ user: userId, property: propertyId });

    res.json({
      success: true,
      isFavorited: !!favorite
    });

  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during check favorite'
    });
  }
};





