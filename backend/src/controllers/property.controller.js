import Property from '../models/Property.js';
import User from '../models/User.js';
import { validationResult } from 'express-validator';

// @desc    Get all properties (public)
// @route   GET /api/properties
// @access  Public
export const getProperties = async (req, res) => {
  try {
    const {
      q, // search query
      type,
      status,
      district,
      province,
      minPrice,
      maxPrice,
      minSize,
      maxSize,
      featured,
      page = 1,
      limit = 12,
      sort = 'createdAt'
    } = req.query;

    // Build query object
    let query = {};

    // Text search - only match titles starting with the search query
    if (q) {
      query.title = { $regex: `^${q}`, $options: 'i' };
    }

    // Filters
    if (type) query.type = type;
    if (status) query.status = status;
    if (district) query.district = new RegExp(district, 'i');
    if (province) query.province = new RegExp(province, 'i');
    if (featured !== undefined) query.featured = featured === 'true';

    // Price range
    if (minPrice || maxPrice) {
      query.priceLKR = {};
      if (minPrice) query.priceLKR.$gte = parseInt(minPrice);
      if (maxPrice) query.priceLKR.$lte = parseInt(maxPrice);
    }

    // Size range
    if (minSize || maxSize) {
      query.sizeValue = {};
      if (minSize) query.sizeValue.$gte = parseInt(minSize);
      if (maxSize) query.sizeValue.$lte = parseInt(maxSize);
    }

    // Sort options
    let sortOptions = {};
    switch (sort) {
      case 'price-low':
        sortOptions = { priceLKR: 1 };
        break;
      case 'price-high':
        sortOptions = { priceLKR: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const properties = await Property.find(query)
      .populate('agent', 'name email phone')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Get total count for pagination
    const total = await Property.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: properties,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        itemsPerPage: limitNum,
        hasNextPage,
        hasPrevPage
      }
    });

  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching properties'
    });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
export const getProperty = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Try to find by ID first, then by code
    let property = await Property.findById(id).populate('agent', 'name email phone');
    
    if (!property) {
      property = await Property.findOne({ code: id.toUpperCase() }).populate('agent', 'name email phone');
    }

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Increment view count
    property.views += 1;
    await property.save();

    res.json({
      success: true,
      data: property
    });

  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching property'
    });
  }
};

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (Admin/Agent)
export const createProperty = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const propertyData = {
      ...req.body,
      agent: req.user._id
    };

    const property = new Property(propertyData);
    await property.save();

    const populatedProperty = await Property.findById(property._id)
      .populate('agent', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: populatedProperty
    });

  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating property'
    });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Admin or property owner)
export const updateProperty = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('agent', 'name email phone');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: property
    });

  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating property'
    });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Admin or property owner)
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });

  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting property'
    });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/properties/stats
// @access  Private (Admin/Agent)
export const getPropertyStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    // Build query based on user role
    let query = {};
    if (userRole === 'AGENT') {
      query.agent = userId;
    }

    // Get basic counts
    const totalProperties = await Property.countDocuments(query);
    const availableProperties = await Property.countDocuments({ ...query, status: 'Available' });
    const soldProperties = await Property.countDocuments({ ...query, status: 'Sold' });
    const featuredProperties = await Property.countDocuments({ ...query, featured: true });

    // Get properties sold in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const soldLast30Days = await Property.countDocuments({
      ...query,
      status: 'Sold',
      updatedAt: { $gte: thirtyDaysAgo }
    });

    // Get properties by district
    const propertiesByDistrict = await Property.aggregate([
      { $match: query },
      { $group: { _id: '$district', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get properties by type
    const propertiesByType = await Property.aggregate([
      { $match: query },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalProperties,
        availableProperties,
        soldProperties,
        featuredProperties,
        soldLast30Days,
        propertiesByDistrict,
        propertiesByType
      }
    });

  } catch (error) {
    console.error('Get property stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching stats'
    });
  }
};

