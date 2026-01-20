import express from 'express';
import { upload, uploadImage, uploadMultipleImages, deleteImage } from '../controllers/upload.controller.js';
import { verifyJWT } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/upload
// @desc    Upload single image
// @access  Private
router.post('/', [verifyJWT, upload.single('image')], uploadImage);

// @route   POST /api/upload/multiple
// @desc    Upload multiple images
// @access  Private
router.post('/multiple', [verifyJWT, upload.array('images', 10)], uploadMultipleImages);

// @route   DELETE /api/upload/:filename
// @desc    Delete image
// @access  Private
router.delete('/:filename', [verifyJWT], deleteImage);

export default router;







