import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'
import { MapPin, Bed, Bath, Square, Eye, Heart } from 'lucide-react'
import { formatCurrency, formatSize, getStatusColor, formatPropertyType } from '../lib/format'
import toast from 'react-hot-toast'

const PropertyCard = ({ property }) => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isHovered, setIsHovered] = useState(false)
  
  // Check if property is favorited
  const { data: favoriteCheck } = useQuery(
    ['favorite-check', property._id],
    () => api.get(`/favorites/check/${property._id}`).then(res => res.data),
    {
      enabled: isAuthenticated && !!property._id,
      retry: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
  
  const isFavorited = favoriteCheck?.isFavorited || false
  
  // Add/Remove favorite mutation
  const toggleFavoriteMutation = useMutation(
    async () => {
      if (isFavorited) {
        return api.delete(`/favorites/${property._id}`)
      } else {
        return api.post('/favorites', { propertyId: property._id })
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['favorite-check', property._id])
        queryClient.invalidateQueries(['favorites'])
        toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites')
      },
      onError: (error) => {
        if (error.response?.status === 401) {
          toast.error('Please login to add favorites')
          navigate('/login')
        } else {
          toast.error(error.response?.data?.message || 'Failed to update favorite')
        }
      }
    }
  )
  
  const handleFavoriteClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      toast.error('Please login to add favorites')
      navigate('/login')
      return
    }
    
    toggleFavoriteMutation.mutate()
  }

  if (!property) return null

  const {
    _id,
    title,
    type,
    priceLKR,
    sizeValue,
    sizeUnit,
    locationText,
    status,
    images,
    views,
    featured
  } = property

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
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

  const mainImage = images?.[0] ? getImageUrl(images[0]) : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'

  return (
    <div className="card overflow-hidden group hover:shadow-2xl transition-all duration-300">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={mainImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
          }}
        />
        
        {/* Status Badge */}
        <div className="absolute top-4 left-4">
          <span className={`badge ${getStatusColor(status)}`}>
            {status}
          </span>
        </div>

        {/* Top Right Badges Container */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          {/* Favorite Icon - Only for authenticated users */}
          {isAuthenticated && (
            <button
              onClick={handleFavoriteClick}
              disabled={toggleFavoriteMutation.isLoading}
              className={`p-2 rounded-full transition-all duration-200 z-10 ${
                isFavorited
                  ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg'
                  : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-110 shadow-md'
              } ${toggleFavoriteMutation.isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart 
                className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} 
              />
            </button>
          )}
          
          {/* Featured Badge */}
          {featured && (
            <span className="badge bg-accent-500 text-black">
              Featured
            </span>
          )}
        </div>

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Link
            to={`/property/${_id}`}
            className="btn-primary flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>View Details</span>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title and Type */}
        <div className="mb-3">
          <h3 className="text-lg font-semibold text-black mb-1 line-clamp-2">
            {title}
          </h3>
          <p className="text-gray-700 text-sm">
            {formatPropertyType(type)}
          </p>
        </div>

        {/* Location */}
        <div className="flex items-center text-gray-700 mb-3">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="text-sm truncate">{locationText}</span>
        </div>

        {/* Property Details */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-gray-700 text-sm">
            {sizeValue && (
              <div className="flex items-center">
                <Square className="w-4 h-4 mr-1" />
                <span>{formatSize(sizeValue, sizeUnit)}</span>
              </div>
            )}
            {views > 0 && (
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                <span>{views}</span>
              </div>
            )}
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-black">
              {formatCurrency(priceLKR)}
            </div>
            <div className="text-sm text-gray-700">
              {type === 'Land' ? 'per perch' : 'total price'}
            </div>
          </div>
          
          <Link
            to={`/property/${_id}`}
            className="btn-outline text-sm px-4 py-2"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PropertyCard




