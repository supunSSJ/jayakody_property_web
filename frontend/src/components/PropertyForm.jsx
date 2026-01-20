import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import { api } from '../lib/api'
import { X, Upload, Trash2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

const PropertyForm = ({ property, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'Land',
    priceLKR: '',
    sizeValue: '',
    sizeUnit: 'perch',
    locationText: '',
    district: '',
    province: '',
    coordinates: { lat: '', lng: '' },
    status: 'Available',
    featured: false,
    ownerName: '',
    ownerPhone: '',
    tags: []
  })

  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [tagInput, setTagInput] = useState('')

  const queryClient = useQueryClient()

  // Initialize form data
  useEffect(() => {
    if (property) {
      setFormData({
        title: property.title || '',
        description: property.description || '',
        type: property.type || 'Land',
        priceLKR: property.priceLKR || '',
        sizeValue: property.sizeValue || '',
        sizeUnit: property.sizeUnit || 'perch',
        locationText: property.locationText || '',
        district: property.district || '',
        province: property.province || '',
        coordinates: {
          lat: property.coordinates?.lat || '',
          lng: property.coordinates?.lng || ''
        },
        status: property.status || 'Available',
        featured: property.featured || false,
        ownerName: property.ownerName || '',
        ownerPhone: property.ownerPhone || '',
        tags: property.tags || []
      })
      setImages(property.images || [])
    }
  }, [property])

  // Create/Update property mutation
  const propertyMutation = useMutation(
    (data) => {
      if (property) {
        return api.put(`/properties/${property._id}`, data)
      } else {
        return api.post('/properties', data)
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-properties')
        onSuccess()
      },
      onError: (error) => {
        console.error('Property save error:', error)
        const errorMessage = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Failed to save property'
        toast.error(errorMessage)
        // Log validation errors if any
        if (error.response?.data?.errors) {
          console.error('Validation errors:', error.response.data.errors)
        }
      }
    }
  )

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }))
    }
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    // File size validation (10MB = 10485760 bytes)
    const maxFileSize = 10 * 1024 * 1024 // 10MB
    const invalidFiles = files.filter(file => file.size > maxFileSize)
    
    if (invalidFiles.length > 0) {
      const fileNames = invalidFiles.map(f => f.name).join(', ')
      toast.error(`File size too large! Maximum size is 10MB per file. Please compress: ${fileNames}`)
      return
    }

    // Check total size (max 50MB for all files combined)
    const totalSize = files.reduce((sum, file) => sum + file.size, 0)
    const maxTotalSize = 50 * 1024 * 1024 // 50MB total
    
    if (totalSize > maxTotalSize) {
      toast.error(`Total file size too large! Maximum total size is 50MB. Please select fewer or smaller images.`)
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      files.forEach(file => {
        formData.append('images', file)
      })

      const response = await api.post('/upload/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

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

      const newImages = response.data.data.map(img => {
        // Store the original URL (relative path) but display with full URL
        return img.url
      })
      setImages(prev => [...prev, ...newImages])
      toast.success(`${files.length} images uploaded successfully`)
    } catch (error) {
      console.error('Image upload error:', error)
      const errorMessage = error.response?.data?.message || 'Failed to upload images'
      toast.error(errorMessage)
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate coordinates if provided
    if (formData.coordinates.lat || formData.coordinates.lng) {
      const lat = parseFloat(formData.coordinates.lat)
      const lng = parseFloat(formData.coordinates.lng)
      
      if (isNaN(lat) || lat < -90 || lat > 90) {
        toast.error('Latitude must be a number between -90 and 90')
        return
      }
      
      if (isNaN(lng) || lng < -180 || lng > 180) {
        toast.error('Longitude must be a number between -180 and 180')
        return
      }
      
      if (!formData.coordinates.lat || !formData.coordinates.lng) {
        toast.error('Please provide both latitude and longitude for map location')
        return
      }
    }
    
    const submitData = {
      ...formData,
      priceLKR: parseFloat(formData.priceLKR),
      sizeValue: formData.sizeValue ? parseFloat(formData.sizeValue) : undefined,
      coordinates: formData.coordinates.lat && formData.coordinates.lng ? {
        lat: parseFloat(formData.coordinates.lat),
        lng: parseFloat(formData.coordinates.lng)
      } : undefined,
      images
    }

    propertyMutation.mutate(submitData)
  }

  const propertyTypes = [
    { value: 'Land', label: 'Land' },
    { value: 'House', label: 'House' },
    { value: 'Apartment', label: 'Apartment' },
    { value: 'Commercial', label: 'Commercial' }
  ]

  const statusOptions = [
    { value: 'Available', label: 'Available' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Sold', label: 'Sold' },
    { value: 'Rented', label: 'Rented' }
  ]

  const sizeUnits = [
    { value: 'perch', label: 'Perch' },
    { value: 'acre', label: 'Acre' },
    { value: 'sqft', label: 'Square Feet' }
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              {property ? 'Edit Property' : 'Add New Property'}
            </h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Basic Information</h3>
              
              <div>
                <label className="block text-sm text-slate-400 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input w-full h-24 resize-none"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Type *</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="input w-full"
                    required
                  >
                    {propertyTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="input w-full"
                  >
                    {statusOptions.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="w-4 h-4 text-accent-500 bg-slate-700 border-slate-600 rounded focus:ring-accent-500"
                />
                <label className="text-slate-300">Featured Property</label>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Pricing & Size</h3>
              
              <div>
                <label className="block text-sm text-slate-400 mb-2">Price (LKR) *</label>
                <input
                  type="number"
                  name="priceLKR"
                  value={formData.priceLKR}
                  onChange={handleChange}
                  className="input w-full"
                  required
                  min="0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Size Value</label>
                  <input
                    type="number"
                    name="sizeValue"
                    value={formData.sizeValue}
                    onChange={handleChange}
                    className="input w-full"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Size Unit</label>
                  <select
                    name="sizeUnit"
                    value={formData.sizeUnit}
                    onChange={handleChange}
                    className="input w-full"
                  >
                    {sizeUnits.map(unit => (
                      <option key={unit.value} value={unit.value}>
                        {unit.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Location</h3>
            
            <div>
              <label className="block text-sm text-slate-400 mb-2">Location Text *</label>
              <input
                type="text"
                name="locationText"
                value={formData.locationText}
                onChange={handleChange}
                className="input w-full"
                required
                placeholder="e.g., 123 Main Street, Colombo 05"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">District</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="input w-full"
                  placeholder="e.g., Colombo"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Province</label>
                <input
                  type="text"
                  name="province"
                  value={formData.province}
                  onChange={handleChange}
                  className="input w-full"
                  placeholder="e.g., Western Province"
                />
              </div>
            </div>

            {/* Google Maps Coordinates */}
            <div className="p-4 bg-slate-700/50 rounded-lg border border-slate-600">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">
                    Google Maps Coordinates
                  </label>
                  <p className="text-xs text-slate-400">
                    Required for displaying location on map. Get coordinates from{' '}
                    <a
                      href="https://www.google.com/maps"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-400 hover:text-accent-300 underline"
                    >
                      Google Maps
                    </a>
                    {' '}or use GPS coordinates
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Latitude <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    name="coordinates.lat"
                    value={formData.coordinates.lat}
                    onChange={handleChange}
                    className="input w-full"
                    step="any"
                    placeholder="e.g., 6.9271"
                    min="-90"
                    max="90"
                    required={!!formData.coordinates.lng}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Range: -90 to 90 (Sri Lanka: ~6-10)
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Longitude <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    name="coordinates.lng"
                    value={formData.coordinates.lng}
                    onChange={handleChange}
                    className="input w-full"
                    step="any"
                    placeholder="e.g., 79.8612"
                    min="-180"
                    max="180"
                    required={!!formData.coordinates.lat}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Range: -180 to 180 (Sri Lanka: ~79-82)
                  </p>
                </div>
              </div>

              {formData.coordinates.lat && formData.coordinates.lng && (
                <div className="mt-3 pt-3 border-t border-slate-600">
                  <a
                    href={`https://www.google.com/maps?q=${formData.coordinates.lat},${formData.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-accent-400 hover:text-accent-300 underline flex items-center gap-1"
                  >
                    <span>📍 View location on Google Maps</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Owner Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Owner Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Owner Name</label>
                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Owner Phone</label>
                <input
                  type="tel"
                  name="ownerPhone"
                  value={formData.ownerPhone}
                  onChange={handleChange}
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Images</h3>
            
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-6">
              <div className="text-center">
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-400 mb-4">
                  Upload property images (max 10 images, up to 10MB each)
                  <br />
                  <span className="text-xs text-green-400">✓ Files larger than 1MB are supported</span>
                  <br />
                  <span className="text-xs text-slate-500">High quality images recommended for better display</span>
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="btn-outline cursor-pointer"
                >
                  {uploading ? 'Uploading...' : 'Choose Images'}
                </label>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => {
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
                  <div key={index} className="relative group">
                    <img
                      src={getImageUrl(image)}
                      alt={`Property ${index + 1}`}
                      className="w-full h-40 md:h-48 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x400?text=Image+Not+Found'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Tags</h3>
            
            <div className="flex space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="input flex-1"
                placeholder="Add a tag..."
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="btn-outline"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="flex items-center space-x-1 px-3 py-1 bg-slate-700 text-slate-300 rounded-full text-sm"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex space-x-4 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={propertyMutation.isLoading}
              className="btn-primary flex-1"
            >
              {propertyMutation.isLoading ? 'Saving...' : (property ? 'Update Property' : 'Create Property')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PropertyForm







