import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import GalleryLightbox from '../components/GalleryLightbox'
import MapView from '../components/MapView'
import { 
  MapPin, 
  Bed, 
  Bath, 
  Square, 
  Eye, 
  Share2, 
  Heart,
  Phone,
  Mail,
  ArrowLeft,
  Loader2,
  MessageCircle,
  Calendar,
  Send
} from 'lucide-react'
import { formatCurrency, formatSize, getStatusColor, formatPropertyType, formatPropertyCode } from '../lib/format'
import toast from 'react-hot-toast'

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const [showContactForm, setShowContactForm] = useState(false)
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  })

  // Company WhatsApp number (agent number or company number)
  const companyWhatsApp = '94771234567' // Replace with actual company number

  // Fetch property details
  const { data, isLoading, error } = useQuery(
    ['property', id],
    () => api.get(`/properties/${id}`).then(res => res.data),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )

  const property = data?.data

  // Check if property is favorited (only if user is authenticated)
  const { data: favoriteCheck } = useQuery(
    ['favorite-check', id],
    () => api.get(`/favorites/check/${id}`).then(res => res.data),
    {
      enabled: isAuthenticated && !!id,
      staleTime: 1 * 60 * 1000, // 1 minute
    }
  )

  const isFavorited = favoriteCheck?.isFavorited || false

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation(
    async () => {
      if (isFavorited) {
        return api.delete(`/favorites/${id}`)
      } else {
        return api.post('/favorites', { propertyId: id })
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['favorite-check', id])
        queryClient.invalidateQueries(['favorites'])
        toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update favorite')
      }
    }
  )

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add favorites')
      navigate('/login', { state: { from: `/property/${id}` } })
      return
    }
    toggleFavoriteMutation.mutate()
  }

  const handleContactSubmit = (e) => {
    e.preventDefault()
    // TODO: Implement contact form submission
    console.log('Contact form submitted:', contactForm)
    setShowContactForm(false)
    setContactForm({ name: '', email: '', phone: '', message: '' })
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property?.title,
          text: property?.description,
          url: window.location.href,
        })
      } catch (err) {
        console.log('Error sharing:', err)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard!')
    }
  }

  // Handle Send Inquiry - requires login
  const handleSendInquiry = () => {
    if (!isAuthenticated) {
      toast.error('Please login to send an inquiry')
      navigate('/login', { state: { from: `/property/${id}`, action: 'inquiry' } })
      return
    }
    navigate(`/inquiry/${id}`)
  }

  // Handle Book Appointment - requires login
  const handleBookAppointment = () => {
    if (!isAuthenticated) {
      toast.error('Please login to book an appointment')
      navigate('/login', { state: { from: `/property/${id}`, action: 'appointment' } })
      return
    }
    navigate(`/book-appointment/${id}`)
  }

  // Generate WhatsApp link with property info
  const getWhatsAppLink = (phoneNumber) => {
    const message = encodeURIComponent(
      `Hi! I'm interested in this property:\n\n` +
      `📍 ${property?.title}\n` +
      `📋 Property Code: ${formatPropertyCode(property?.code)}\n` +
      `💰 Price: ${formatCurrency(property?.priceLKR)}\n` +
      `🔗 ${window.location.href}\n\n` +
      `Please provide more details.`
    )
    return `https://wa.me/${phoneNumber}?text=${message}`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-500 mb-4">Property Not Found</h2>
          <p className="text-gray-700 mb-6">
            The property you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate('/listings')}
            className="btn-primary"
          >
            Browse Properties
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-primary-500 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Properties</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="card overflow-hidden">
              <GalleryLightbox images={property.images || []} title={property.title} />
            </div>

            {/* Property Info */}
            <div className="card p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-black mb-2">
                    {property.title}
                  </h1>
                  <div className="flex items-center text-gray-700 mb-4">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{property.locationText}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`badge ${getStatusColor(property.status)}`}>
                      {property.status}
                    </span>
                    {property.featured && (
                      <span className="badge bg-accent-500 text-black">
                        Featured
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleShare}
                    className="p-2 bg-primary-500 hover:bg-primary-600 text-white hover:text-accent-500 rounded-lg transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleToggleFavorite}
                    disabled={toggleFavoriteMutation.isLoading}
                    className={`p-2 rounded-lg transition-colors ${
                      isFavorited
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-primary-500 hover:bg-primary-600 text-white hover:text-accent-500'
                    } ${toggleFavoriteMutation.isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="mb-8">
                <div className="text-4xl font-bold text-black mb-2">
                  {formatCurrency(property.priceLKR)}
                </div>
                <div className="text-gray-700">
                  {property.type === 'Land' ? 'per perch' : 'total price'}
                </div>
              </div>

              {/* Description */}
              {property.description && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-black mb-4">Description</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {property.description}
                  </p>
                </div>
              )}

              {/* Key Features */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-black mb-4">Key Features</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-2">
                    <Square className="w-5 h-5 text-accent-500" />
                    <div>
                      <div className="text-gray-700 text-sm">Size</div>
                      <div className="text-black font-medium">
                        {formatSize(property.sizeValue, property.sizeUnit)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 bg-accent-500 rounded flex items-center justify-center">
                      <span className="text-black text-xs font-bold">T</span>
                    </div>
                    <div>
                      <div className="text-gray-700 text-sm">Type</div>
                      <div className="text-black font-medium">
                        {formatPropertyType(property.type)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Eye className="w-5 h-5 text-accent-500" />
                    <div>
                      <div className="text-gray-700 text-sm">Views</div>
                      <div className="text-black font-medium">
                        {property.views || 0}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 bg-accent-500 rounded flex items-center justify-center">
                      <span className="text-black text-xs font-bold">#</span>
                    </div>
                    <div>
                      <div className="text-gray-700 text-sm">Property Code</div>
                      <div className="text-black font-medium">
                        {formatPropertyCode(property.code)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {property.tags && property.tags.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-black mb-4">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {property.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-500 text-white rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Map */}
              {property.coordinates && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-black mb-4">Location</h3>
                  <div className="h-64 rounded-lg overflow-hidden">
                    <MapView
                      lat={property.coordinates.lat}
                      lng={property.coordinates.lng}
                      title={property.title}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Contact - No Login Required */}
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-black mb-4">Quick Contact</h3>
              <p className="text-gray-600 text-sm mb-4">Contact us directly - no login required!</p>
              
              <div className="space-y-3">
                {/* Call Button */}
                <a
                  href={`tel:${property.agent?.phone || '+94771234567'}`}
                  className="flex items-center justify-center space-x-2 w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  <span className="font-medium">Call Now</span>
                </a>

                {/* WhatsApp Button */}
                <a
                  href={getWhatsAppLink(property.agent?.phone?.replace(/[^0-9]/g, '') || companyWhatsApp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="font-medium">WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Actions - Login Required */}
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-black mb-4">Interested?</h3>
              
              <div className="space-y-3">
                {/* Send Inquiry Button */}
                <button
                  onClick={handleSendInquiry}
                  className="flex items-center justify-center space-x-2 w-full py-3 px-4 bg-accent-500 hover:bg-accent-600 text-primary-900 rounded-lg transition-colors font-medium"
                >
                  <Send className="w-5 h-5" />
                  <span>Send Inquiry</span>
                </button>

                {/* Book Appointment Button */}
                <button
                  onClick={handleBookAppointment}
                  className="flex items-center justify-center space-x-2 w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                >
                  <Calendar className="w-5 h-5" />
                  <span>Book Viewing</span>
                </button>

                {!isAuthenticated && (
                  <p className="text-gray-500 text-xs text-center mt-2">
                    * Login required for inquiry & appointments
                  </p>
                )}
              </div>
            </div>

            {/* Contact Agent */}
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-black mb-4">Agent Info</h3>
              
              {property.agent ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {property.agent.name?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="text-black font-medium">{property.agent.name}</div>
                      <div className="text-gray-700 text-sm">Real Estate Agent</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <a
                      href={`tel:${property.agent.phone}`}
                      className="flex items-center space-x-2 text-gray-700 hover:text-black transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{property.agent.phone}</span>
                    </a>
                    <a
                      href={`mailto:${property.agent.email}`}
                      className="flex items-center space-x-2 text-gray-700 hover:text-black transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{property.agent.email}</span>
                    </a>
                  </div>

                  <button
                    onClick={() => setShowContactForm(true)}
                    className="btn-outline w-full"
                  >
                    Send Message
                  </button>
                </div>
              ) : (
                <div className="text-gray-700">
                  Agent information not available
                </div>
              )}
            </div>

            {/* Property Details */}
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-black mb-4">Property Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">Property Code</span>
                  <span className="text-black font-medium">
                    {formatPropertyCode(property.code)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Type</span>
                  <span className="text-black font-medium">
                    {formatPropertyType(property.type)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Status</span>
                  <span className={`badge ${getStatusColor(property.status)}`}>
                    {property.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Size</span>
                  <span className="text-black font-medium">
                    {formatSize(property.sizeValue, property.sizeUnit)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Price</span>
                  <span className="text-black font-medium">
                    {formatCurrency(property.priceLKR)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Location</span>
                  <span className="text-black font-medium text-right">
                    {property.locationText}
                  </span>
                </div>
                {property.district && (
                  <div className="flex justify-between">
                    <span className="text-gray-700">District</span>
                    <span className="text-black font-medium">
                      {property.district}
                    </span>
                  </div>
                )}
                {property.province && (
                  <div className="flex justify-between">
                    <span className="text-gray-700">Province</span>
                    <span className="text-black font-medium">
                      {property.province}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Modal */}
        {showContactForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-brand-cream rounded-2xl p-6 w-full max-w-md border border-primary-600">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-black">Contact Agent</h3>
                <button
                  onClick={() => setShowContactForm(false)}
                  className="text-gray-700 hover:text-black"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">Your Email</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">Your Phone</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-1">Message</label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    className="input w-full h-24 resize-none"
                    placeholder="Tell the agent about your interest in this property..."
                    required
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="btn-outline flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Send Message
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PropertyDetails






