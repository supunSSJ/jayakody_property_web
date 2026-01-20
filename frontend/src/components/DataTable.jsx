import { useState } from 'react'
import { 
  Edit, 
  Trash2, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical,
  Image as ImageIcon
} from 'lucide-react'
import { formatCurrency, formatSize, getStatusColor, formatPropertyType } from '../lib/format'

// Helper component for property images
const PropertyImage = ({ src, alt, className = '' }) => {
  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return ''
    // If already a full URL (http/https), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath
    }
    // If starts with /, it's a relative path from backend
    if (imagePath.startsWith('/')) {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
      const baseUrl = apiUrl.replace('/api', '')
      return `${baseUrl}${imagePath}`
    }
    // Otherwise, assume it's a relative path
    return imagePath
  }

  return (
    <img
      src={getImageUrl(src)}
      alt={alt}
      className={className || 'w-full h-full object-cover rounded-lg'}
      onError={(e) => {
        e.target.style.display = 'none'
        const parent = e.target.parentElement
        if (parent) {
          parent.innerHTML = '<svg class="w-6 h-6 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>'
        }
      }}
    />
  )
}

const DataTable = ({ 
  data, 
  view, 
  onEdit, 
  onDelete, 
  pagination, 
  onPageChange 
}) => {
  const [selectedItems, setSelectedItems] = useState([])

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedItems(data.map(item => item._id))
    } else {
      setSelectedItems([])
    }
  }

  const handleSelectItem = (id, checked) => {
    if (checked) {
      setSelectedItems(prev => [...prev, id])
    } else {
      setSelectedItems(prev => prev.filter(item => item !== id))
    }
  }

  const handleBulkAction = (action) => {
    // TODO: Implement bulk actions
    console.log('Bulk action:', action, selectedItems)
  }

  if (view === 'grid') {
    return (
      <div className="space-y-6">
        {/* Bulk Actions */}
        {selectedItems.length > 0 && (
          <div className="card p-4 bg-accent-500/10 border-accent-500/20">
            <div className="flex items-center justify-between">
              <span className="text-accent-500 font-medium">
                {selectedItems.length} items selected
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="btn-outline text-red-400 border-red-400 hover:bg-red-400/10"
                >
                  Delete Selected
                </button>
                <button
                  onClick={() => handleBulkAction('export')}
                  className="btn-outline"
                >
                  Export Selected
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid View */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((property) => (
            <div key={property._id} className="card overflow-hidden group hover:shadow-2xl transition-all duration-300">
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                {property.images && property.images.length > 0 ? (
                  <PropertyImage 
                    src={property.images[0]} 
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-slate-400" />
                  </div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-4 left-4">
                  <span className={`badge ${getStatusColor(property.status)}`}>
                    {property.status}
                  </span>
                </div>

                {/* Featured Badge */}
                {property.featured && (
                  <div className="absolute top-4 right-4">
                    <span className="badge bg-accent-500 text-white">
                      Featured
                    </span>
                  </div>
                )}

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onEdit(property)}
                      className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(property._id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1 line-clamp-2">
                      {property.title}
                    </h3>
                    <p className="text-slate-400 text-sm">
                      {formatPropertyType(property.type)}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(property._id)}
                      onChange={(e) => handleSelectItem(property._id, e.target.checked)}
                      className="w-4 h-4 text-accent-500 bg-slate-700 border-slate-600 rounded focus:ring-accent-500"
                    />
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-slate-400 text-sm">
                    <span className="w-16">Location:</span>
                    <span className="truncate">{property.locationText}</span>
                  </div>
                  {property.sizeValue && (
                    <div className="flex items-center text-slate-400 text-sm">
                      <span className="w-16">Size:</span>
                      <span>{formatSize(property.sizeValue, property.sizeUnit)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl font-bold text-white">
                      {formatCurrency(property.priceLKR)}
                    </div>
                    <div className="text-slate-400 text-sm">
                      {property.type === 'Land' ? 'per perch' : 'total price'}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onEdit(property)}
                      className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(property._id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center mt-8 space-x-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[...Array(pagination.totalPages)].map((_, index) => {
              const page = index + 1
              const isCurrentPage = page === pagination.currentPage
              const showPage = 
                page === 1 || 
                page === pagination.totalPages || 
                Math.abs(page - pagination.currentPage) <= 2

              if (!showPage) {
                if (page === 2 || page === pagination.totalPages - 1) {
                  return <span key={page} className="text-slate-400">...</span>
                }
                return null
              }

              return (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isCurrentPage
                      ? 'bg-accent-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {page}
                </button>
              )
            })}

            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    )
  }

  // Table View
  return (
    <div className="space-y-6">
      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <div className="card p-4 bg-accent-500/10 border-accent-500/20">
          <div className="flex items-center justify-between">
            <span className="text-accent-500 font-medium">
              {selectedItems.length} items selected
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleBulkAction('delete')}
                className="btn-outline text-red-400 border-red-400 hover:bg-red-400/10"
              >
                Delete Selected
              </button>
              <button
                onClick={() => handleBulkAction('export')}
                className="btn-outline"
              >
                Export Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800">
              <tr>
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === data.length && data.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-accent-500 bg-slate-700 border-slate-600 rounded focus:ring-accent-500"
                  />
                </th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Property</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Type</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Location</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Price</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Status</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Agent</th>
                <th className="px-6 py-4 text-left text-slate-300 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {data.map((property) => (
                <tr key={property._id} className="hover:bg-slate-800/50">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(property._id)}
                      onChange={(e) => handleSelectItem(property._id, e.target.checked)}
                      className="w-4 h-4 text-accent-500 bg-slate-700 border-slate-600 rounded focus:ring-accent-500"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-slate-700 rounded-lg flex items-center justify-center overflow-hidden">
                        {property.images && property.images.length > 0 ? (
                          <PropertyImage src={property.images[0]} alt={property.title} />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="text-white font-medium truncate max-w-xs">
                          {property.title}
                        </div>
                        <div className="text-slate-400 text-sm">
                          {property.code}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-slate-300">
                      {formatPropertyType(property.type)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-300 truncate max-w-xs">
                      {property.locationText}
                    </div>
                    {property.district && (
                      <div className="text-slate-400 text-sm">
                        {property.district}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-white font-semibold">
                      {formatCurrency(property.priceLKR)}
                    </div>
                    {property.sizeValue && (
                      <div className="text-slate-400 text-sm">
                        {formatSize(property.sizeValue, property.sizeUnit)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getStatusColor(property.status)}`}>
                      {property.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-300">
                      {property.agent?.name || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onEdit(property)}
                        className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(property._id)}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-slate-400 text-sm">
            Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
            {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
            {pagination.totalItems} results
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[...Array(pagination.totalPages)].map((_, index) => {
              const page = index + 1
              const isCurrentPage = page === pagination.currentPage
              const showPage = 
                page === 1 || 
                page === pagination.totalPages || 
                Math.abs(page - pagination.currentPage) <= 2

              if (!showPage) {
                if (page === 2 || page === pagination.totalPages - 1) {
                  return <span key={page} className="text-slate-400">...</span>
                }
                return null
              }

              return (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isCurrentPage
                      ? 'bg-accent-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {page}
                </button>
              )
            })}

            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable







