# Export Functionality Documentation

## Overview
The Jayakody Property system includes comprehensive PDF and Excel export functionality for property data. This document explains how the export system works with the database and how to use it.

## Database Integration

### 1. Database Models Used
- **Property Model**: Main data source for exports
- **User Model**: For agent information in exports
- **MongoDB Aggregation**: For statistics and analytics

### 2. Export Data Sources
The export functionality pulls data from the following database collections:

```javascript
// Property fields exported
{
  code: String,           // Property code
  title: String,          // Property title
  type: String,           // Land, House, Apartment, Commercial
  status: String,        // Available, Pending, Sold, Rented
  priceLKR: Number,      // Price in Sri Lankan Rupees
  sizeValue: Number,     // Size value
  sizeUnit: String,      // perch, acre, sqft
  locationText: String,  // Location description
  district: String,      // District name
  province: String,      // Province name
  featured: Boolean,    // Featured property flag
  agent: ObjectId,       // Reference to User
  ownerName: String,     // Owner name
  ownerPhone: String,    // Owner phone
  views: Number,         // View count
  createdAt: Date,       // Creation date
  updatedAt: Date        // Last update date
}
```

## API Endpoints

### 1. PDF Export
```
GET /api/export/properties/pdf
```
**Query Parameters:**
- `type`: Filter by property type
- `status`: Filter by status
- `district`: Filter by district
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter
- `featured`: Filter featured properties

**Response:** PDF file download

### 2. Excel Export
```
GET /api/export/properties/excel
```
**Query Parameters:** Same as PDF export

**Response:** Excel (.xlsx) file download

### 3. Export Statistics
```
GET /api/export/stats
```
**Response:** JSON with export statistics

## Database Queries

### 1. Basic Property Query
```javascript
const properties = await Property.find(query)
  .populate('agent', 'name email phone')
  .sort({ createdAt: -1 })
  .lean();
```

### 2. Filtered Query Example
```javascript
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
```

### 3. Aggregation for Statistics
```javascript
// Properties by type
const propertiesByType = await Property.aggregate([
  { $match: query },
  { $group: { _id: '$type', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);

// Properties by district
const propertiesByDistrict = await Property.aggregate([
  { $match: query },
  { $group: { _id: '$district', count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 10 }
]);
```

## PDF Export Features

### 1. PDF Content
- **Header**: Company name and report title
- **Metadata**: Generation date and total count
- **Table**: Comprehensive property data
- **Footer**: Page numbers and company info

### 2. PDF Table Columns
1. Serial Number
2. Property Code
3. Title
4. Type
5. Status
6. Location
7. District
8. Price (LKR)
9. Size
10. Agent
11. Featured
12. Created Date

### 3. PDF Styling
- Professional table layout
- Alternating row colors
- Company branding colors
- Responsive column widths

## Excel Export Features

### 1. Excel Content
- **Comprehensive Data**: All property fields
- **Multiple Columns**: 19 data columns
- **Formatted Values**: Proper data types
- **Auto-sizing**: Column width optimization

### 2. Excel Columns
1. S.No
2. Property Code
3. Title
4. Type
5. Status
6. Location
7. District
8. Province
9. Price (LKR)
10. Size
11. Agent
12. Agent Email
13. Agent Phone
14. Featured
15. Owner Name
16. Owner Phone
17. Views
18. Created Date
19. Updated Date

### 3. Excel Formatting
- Auto-sized columns
- Proper data types
- Professional layout
- Multiple worksheets support

## Frontend Integration

### 1. Export Buttons
Located in:
- **Reports Page**: `/admin/reports`
- **Properties Management**: `/admin/properties`

### 2. Export Function
```javascript
const handleExport = async (format) => {
  try {
    const endpoint = format === 'pdf' ? '/export/properties/pdf' : '/export/properties/excel'
    const response = await api.get(endpoint, {
      params: filters, // Include current filters
      responseType: 'blob'
    })
    
    const blob = new Blob([response.data])
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `properties-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
    link.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Export failed:', error)
  }
}
```

## Database Performance

### 1. Indexes Used
```javascript
// Property model indexes
PropertySchema.index({ type: 1 });
PropertySchema.index({ status: 1 });
PropertySchema.index({ district: 1 });
PropertySchema.index({ province: 1 });
PropertySchema.index({ priceLKR: 1 });
PropertySchema.index({ featured: 1 });
PropertySchema.index({ agent: 1 });
PropertySchema.index({ createdAt: -1 });
```

### 2. Query Optimization
- Uses `.lean()` for better performance
- Populates only necessary fields
- Applies filters at database level
- Sorts by indexed fields

## Security Features

### 1. Authentication Required
- All export endpoints require JWT authentication
- Role-based access (ADMIN/AGENT only)

### 2. Data Filtering
- Agents can only export their own properties
- Admins can export all properties
- Filters applied at database level

## Usage Examples

### 1. Export All Properties
```javascript
// Frontend call
const response = await api.get('/export/properties/pdf');
```

### 2. Export with Filters
```javascript
// Frontend call with filters
const response = await api.get('/export/properties/excel', {
  params: {
    type: 'Land',
    status: 'Available',
    district: 'Colombo',
    minPrice: 1000000,
    maxPrice: 5000000
  }
});
```

### 3. Export Statistics
```javascript
// Get export statistics
const stats = await api.get('/export/stats');
```

## File Naming Convention

### 1. PDF Files
- Format: `properties-report.pdf`
- Timestamp: Included in filename for filtered exports

### 2. Excel Files
- Format: `properties-report.xlsx`
- Timestamp: Included in filename for filtered exports

## Error Handling

### 1. Backend Errors
- Database connection errors
- Query execution errors
- File generation errors
- Authentication errors

### 2. Frontend Errors
- Network errors
- File download errors
- Authentication failures
- User feedback via toast notifications

## Dependencies

### 1. Backend Dependencies
```json
{
  "jspdf": "^2.5.1",
  "jspdf-autotable": "^3.8.1",
  "xlsx": "^0.18.5"
}
```

### 2. Frontend Dependencies
- React Query for data fetching
- Axios for API calls
- React Router for navigation
- Toast notifications for user feedback

## Troubleshooting

### 1. Common Issues
- **Empty exports**: Check database connection and data
- **Authentication errors**: Verify JWT token
- **File download issues**: Check browser settings
- **Large file performance**: Consider pagination

### 2. Debug Steps
1. Check database connection
2. Verify user authentication
3. Test API endpoints directly
4. Check browser console for errors
5. Verify file permissions

## Future Enhancements

### 1. Planned Features
- Scheduled exports
- Email delivery of reports
- Custom report templates
- Advanced filtering options
- Export history tracking

### 2. Performance Improvements
- Caching for large datasets
- Background processing
- Progress indicators
- Chunked data processing

This export functionality provides a comprehensive solution for data export needs while maintaining security, performance, and user experience standards.







