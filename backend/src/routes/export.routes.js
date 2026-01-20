import express from 'express';
import { verifyJWT, requireRole } from '../middleware/auth.js';
import { exportToPDF, exportToExcel, getExportStats } from '../controllers/export.controller.js';

const router = express.Router();

// @route   GET /api/export/properties/pdf
// @desc    Export properties to PDF
// @access  Private (Admin/Agent)
router.get('/properties/pdf', verifyJWT, requireRole('ADMIN', 'AGENT'), exportToPDF);

// @route   GET /api/export/properties/excel
// @desc    Export properties to Excel
// @access  Private (Admin/Agent)
router.get('/properties/excel', verifyJWT, requireRole('ADMIN', 'AGENT'), exportToExcel);

// @route   GET /api/export/stats
// @desc    Get export statistics
// @access  Private (Admin/Agent)
router.get('/stats', verifyJWT, requireRole('ADMIN', 'AGENT'), getExportStats);

export default router;
