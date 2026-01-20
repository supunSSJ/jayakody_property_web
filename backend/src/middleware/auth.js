import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verify JWT token
export const verifyJWT = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token or user not found.' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token.' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired.' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication.' 
    });
  }
};

// Require specific role
export const requireRole = (roles) => {
  // Handle both array and spread arguments
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required.' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Insufficient permissions.' 
      });
    }

    next();
  };
};

// Check if user can access property (own property or admin)
export const canAccessProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const Property = (await import('../models/Property.js')).default;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({ 
        success: false, 
        message: 'Property not found.' 
      });
    }

    // Admin can access all properties
    if (req.user.role === 'ADMIN') {
      req.property = property;
      return next();
    }

    // Agent can only access their own properties
    if (property.agent.toString() === req.user._id.toString()) {
      req.property = property;
      return next();
    }

    return res.status(403).json({ 
      success: false, 
      message: 'You can only manage your own properties.' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error during property access check.' 
    });
  }
};

