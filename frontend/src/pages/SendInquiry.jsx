import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from 'react-query'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  ArrowLeft, 
  Send, 
  MapPin, 
  DollarSign,
  Loader2,
  CheckCircle,
  Info
} from 'lucide-react'
import toast from 'react-hot-toast'
import { formatCurrency, formatPropertyCode } from '../lib/format'

const inquiryCategories = [
  { value: 'Buying Interest', label: '🏠 Buying Interest', description: 'I want to buy this property' },
  { value: 'Price Negotiation', label: '💰 Price Negotiation', description: 'Discuss pricing options' },
  { value: 'Property Details', label: '📋 Property Details', description: 'Need more information' },
  { value: 'Visit Request', label: '👀 Visit Request', description: 'Schedule a property visit' },
  { value: 'Investment Query', label: '📈 Investment Query', description: 'Investment-related questions' },
  { value: 'Legal Information', label: '⚖️ Legal Information', description: 'Legal documents & paperwork' },
  { value: 'Other', label: '❓ Other', description: 'Any other questions' }
]

const SendInquiry = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [formData, setFormData] = useState({
    category: '',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  // Redirect if not authenticated
  if (!isAuthenticated) {
    navigate('/login', { state: { from: `/inquiry/${id}` } })
    return null
  }

  // Fetch property details
  const { data: propertyData, isLoading: propertyLoading } = useQuery(
    ['property', id],
    () => api.get(`/properties/${id}`).then(res => res.data),
    { enabled: !!id }
  )

  const property = propertyData?.data

  // Submit inquiry mutation
  const submitMutation = useMutation(
    (data) => api.post('/inquiries', data),
    {
      onSuccess: () => {
        setSubmitted(true)
        toast.success('Inquiry sent successfully!')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send inquiry')
      }
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.category) {
      toast.error('Please select an inquiry category')
      return
    }

    if (formData.message.length < 10) {
      toast.error('Please write a detailed message (at least 10 characters)')
      return
    }

    submitMutation.mutate({
      propertyId: id,
      category: formData.category,
      message: formData.message
    })
  }

  if (propertyLoading) {
    return (
      <div className="min-h-screen bg-primary-500 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-primary-500 flex items-center justify-center p-4">
        <div className="card p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-black mb-2">Inquiry Sent!</h2>
          <p className="text-gray-600 mb-6">
            Your inquiry has been sent successfully. We will respond within 24-48 hours.
            You'll receive a confirmation email shortly.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate(`/property/${id}`)}
              className="btn-primary w-full"
            >
              Back to Property
            </button>
            <button
              onClick={() => navigate('/listings')}
              className="btn-outline w-full"
            >
              Browse More Properties
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-primary-500 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-white/70 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Property</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Inquiry Form */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h1 className="text-2xl font-bold text-black mb-2">Send Inquiry</h1>
              <p className="text-gray-600 mb-6">
                Fill out the form below and our team will get back to you within 24-48 hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    What is your inquiry about? *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {inquiryCategories.map((category) => (
                      <button
                        key={category.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, category: category.value }))}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          formData.category === category.value
                            ? 'border-accent-500 bg-accent-50'
                            : 'border-gray-200 hover:border-accent-300'
                        }`}
                      >
                        <div className="font-medium text-black">{category.label}</div>
                        <div className="text-sm text-gray-500">{category.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Message *
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Please describe your inquiry in detail. Include any specific questions you have about the property..."
                    rows={6}
                    className="input w-full resize-none"
                    maxLength={1000}
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-500">Minimum 10 characters</span>
                    <span className="text-xs text-gray-500">{formData.message.length}/1000</span>
                  </div>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Your contact information will be shared</p>
                    <p>We will use your registered email ({user?.email}) and phone to contact you.</p>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitMutation.isLoading}
                  className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
                >
                  {submitMutation.isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Inquiry</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Property Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-black mb-4">Property Summary</h3>
              
              {property && (
                <>
                  {/* Property Image */}
                  {property.images?.[0] && (
                    <div className="aspect-video rounded-lg overflow-hidden mb-4">
                      <img
                        src={property.images[0].startsWith('http') ? property.images[0] : `${import.meta.env.VITE_API_URL?.replace('/api', '')}${property.images[0]}`}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <h4 className="font-medium text-black mb-2">{property.title}</h4>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{property.locationText}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-semibold text-black">{formatCurrency(property.priceLKR)}</span>
                    </div>
                    <div className="text-gray-500">
                      Property Code: {formatPropertyCode(property.code)}
                    </div>
                  </div>

                  <hr className="my-4" />

                  <Link
                    to={`/property/${id}`}
                    className="text-accent-600 hover:text-accent-700 text-sm font-medium"
                  >
                    View Full Property Details →
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SendInquiry

