import Property from '../models/Property.js';
import User from '../models/User.js';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

// @desc    Export properties to PDF
// @route   GET /api/properties/export/pdf
// @access  Private (Admin/Agent)
export const exportToPDF = async (req, res) => {
  try {
    const {
      type,
      status,
      district,
      minPrice,
      maxPrice,
      featured
    } = req.query;

    // Build query object
    let query = {};

    // Apply filters
    if (type) query.type = type;
    if (status) query.status = status;
    if (district) query.district = new RegExp(district, 'i');
    if (featured !== undefined) query.featured = featured === 'true';

    // Price range
    if (minPrice || maxPrice) {
      query.priceLKR = {};
      if (minPrice) query.priceLKR.$gte = parseInt(minPrice);
      if (maxPrice) query.priceLKR.$lte = parseInt(maxPrice);
    }

    // Get properties
    const properties = await Property.find(query)
      .populate('agent', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    // Create PDF
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('Jayakody Property - Properties Report', 20, 20);
    
    // Add date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Total Properties: ${properties.length}`, 20, 40);

    // Prepare table data
    const tableData = properties.map((property, index) => [
      index + 1,
      property.code || 'N/A',
      property.title,
      property.type,
      property.status,
      property.locationText,
      property.district || 'N/A',
      `Rs. ${property.priceLKR?.toLocaleString() || 'N/A'}`,
      property.sizeValue ? `${property.sizeValue} ${property.sizeUnit}` : 'N/A',
      property.agent?.name || 'N/A',
      property.featured ? 'Yes' : 'No',
      new Date(property.createdAt).toLocaleDateString()
    ]);

    // Add table
    doc.autoTable({
      head: [['#', 'Code', 'Title', 'Type', 'Status', 'Location', 'District', 'Price (LKR)', 'Size', 'Agent', 'Featured', 'Created']],
      body: tableData,
      startY: 50,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 23, 42] },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
      doc.text('Jayakody Property - Real Estate Management System', doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=properties-report.pdf');
    
    // Send PDF
    res.send(doc.output('arraybuffer'));

  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating PDF report'
    });
  }
};

// @desc    Export properties to Excel
// @route   GET /api/properties/export/excel
// @access  Private (Admin/Agent)
export const exportToExcel = async (req, res) => {
  try {
    const {
      type,
      status,
      district,
      minPrice,
      maxPrice,
      featured
    } = req.query;

    // Build query object
    let query = {};

    // Apply filters
    if (type) query.type = type;
    if (status) query.status = status;
    if (district) query.district = new RegExp(district, 'i');
    if (featured !== undefined) query.featured = featured === 'true';

    // Price range
    if (minPrice || maxPrice) {
      query.priceLKR = {};
      if (minPrice) query.priceLKR.$gte = parseInt(minPrice);
      if (maxPrice) query.priceLKR.$lte = parseInt(maxPrice);
    }

    // Get properties
    const properties = await Property.find(query)
      .populate('agent', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    // Prepare data for Excel
    const excelData = properties.map((property, index) => ({
      'S.No': index + 1,
      'Property Code': property.code || 'N/A',
      'Title': property.title,
      'Type': property.type,
      'Status': property.status,
      'Location': property.locationText,
      'District': property.district || 'N/A',
      'Province': property.province || 'N/A',
      'Price (LKR)': property.priceLKR || 0,
      'Size': property.sizeValue ? `${property.sizeValue} ${property.sizeUnit}` : 'N/A',
      'Agent': property.agent?.name || 'N/A',
      'Agent Email': property.agent?.email || 'N/A',
      'Agent Phone': property.agent?.phone || 'N/A',
      'Featured': property.featured ? 'Yes' : 'No',
      'Owner Name': property.ownerName || 'N/A',
      'Owner Phone': property.ownerPhone || 'N/A',
      'Views': property.views || 0,
      'Created Date': new Date(property.createdAt).toLocaleDateString(),
      'Updated Date': new Date(property.updatedAt).toLocaleDateString()
    }));

    // Create workbook
    const workbook = XLSX.utils.book_new();
    
    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // Set column widths
    const columnWidths = [
      { wch: 5 },   // S.No
      { wch: 12 },  // Property Code
      { wch: 30 },  // Title
      { wch: 10 },  // Type
      { wch: 10 },  // Status
      { wch: 25 },  // Location
      { wch: 15 },  // District
      { wch: 15 },  // Province
      { wch: 15 },  // Price
      { wch: 15 },  // Size
      { wch: 20 },  // Agent
      { wch: 25 },  // Agent Email
      { wch: 15 },  // Agent Phone
      { wch: 8 },   // Featured
      { wch: 20 },  // Owner Name
      { wch: 15 },  // Owner Phone
      { wch: 8 },   // Views
      { wch: 12 },  // Created Date
      { wch: 12 }   // Updated Date
    ];
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Properties');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=properties-report.xlsx');
    
    // Send Excel file
    res.send(Buffer.from(excelBuffer));

  } catch (error) {
    console.error('Excel export error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating Excel report'
    });
  }
};

// @desc    Get export statistics
// @route   GET /api/properties/export/stats
// @access  Private (Admin/Agent)
export const getExportStats = async (req, res) => {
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

    // Get properties by type
    const propertiesByType = await Property.aggregate([
      { $match: query },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get properties by district
    const propertiesByDistrict = await Property.aggregate([
      { $match: query },
      { $group: { _id: '$district', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get recent properties
    const recentProperties = await Property.find(query)
      .populate('agent', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title type status priceLKR locationText createdAt')
      .lean();

    res.json({
      success: true,
      data: {
        totalProperties,
        availableProperties,
        soldProperties,
        featuredProperties,
        propertiesByType,
        propertiesByDistrict,
        recentProperties
      }
    });

  } catch (error) {
    console.error('Export stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching export statistics'
    });
  }
};







