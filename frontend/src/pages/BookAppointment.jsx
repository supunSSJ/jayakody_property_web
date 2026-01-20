import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from 'react-query'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  ArrowLeft, 
  Calendar,
  Clock,
  MapPin, 
  DollarSign,
  CreditCard,
  Building,
  Upload,
  Loader2,
  CheckCircle,
  Info,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { formatCurrency, formatPropertyCode } from '../lib/format'

const timeSlots = [
  '09:00 AM', '10:00 AM', '11:00 AM',
  '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
]

const BookAppointment = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [step, setStep] = useState(1) // 1: Date/Time, 2: Payment, 3: Confirmation
  const [formData, setFormData] = useState({
    appointmentDate: '',
    appointmentTime: '',
    paymentMethod: 'card',
    notes: ''
  })
  const [bankSlip, setBankSlip] = useState(null)
  const [appointmentId, setAppointmentId] = useState(null)
  const [availableSlots, setAvailableSlots] = useState([])

  // Redirect if not authenticated
  if (!isAuthenticated) {
    navigate('/login', { state: { from: `/book-appointment/${id}` } })
    return null
  }

  // Fetch property details
  const { data: propertyData, isLoading: propertyLoading } = useQuery(
    ['property', id],
    () => api.get(`/properties/${id}`).then(res => res.data),
    { enabled: !!id }
  )

  const property = propertyData?.data

  // Fetch available slots when date changes
  useEffect(() => {
    if (formData.appointmentDate) {
      api.get(`/appointments/slots/${id}/${formData.appointmentDate}`)
        .then(res => {
          setAvailableSlots(res.data.data.availableSlots)
          // Clear selected time if it's no longer available
          if (!res.data.data.availableSlots.includes(formData.appointmentTime)) {
            setFormData(prev => ({ ...prev, appointmentTime: '' }))
          }
        })
        .catch(err => {
          console.error('Failed to fetch slots:', err)
          setAvailableSlots(timeSlots) // Fallback to all slots
        })
    }
  }, [formData.appointmentDate, id])

  // Create appointment mutation
  const createMutation = useMutation(
    (data) => api.post('/appointments', data),
    {
      onSuccess: (response) => {
        setAppointmentId(response.data.data._id)
        setStep(2) // Move to payment step
        toast.success('Appointment created! Please complete the payment.')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create appointment')
      }
    }
  )

  // Process card payment mutation
  const cardPaymentMutation = useMutation(
    () => api.post(`/appointments/${appointmentId}/pay-card`),
    {
      onSuccess: () => {
        setStep(3)
        toast.success('Payment successful! Your appointment is confirmed.')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Payment failed')
      }
    }
  )

  // Upload bank slip mutation
  const uploadSlipMutation = useMutation(
    (formData) => api.post(`/appointments/${appointmentId}/upload-slip`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    {
      onSuccess: () => {
        setStep(3)
        toast.success('Bank slip uploaded! We will verify your payment within 24 hours.')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to upload slip')
      }
    }
  )

  const handleDateTimeSubmit = (e) => {
    e.preventDefault()

    if (!formData.appointmentDate) {
      toast.error('Please select a date')
      return
    }

    if (!formData.appointmentTime) {
      toast.error('Please select a time slot')
      return
    }

    // Check if date is in the future
    const selectedDate = new Date(formData.appointmentDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      toast.error('Please select a future date')
      return
    }

    createMutation.mutate({
      propertyId: id,
      appointmentDate: formData.appointmentDate,
      appointmentTime: formData.appointmentTime,
      paymentMethod: formData.paymentMethod,
      notes: formData.notes
    })
  }

  const handlePayment = async (e) => {
    e.preventDefault()

    if (formData.paymentMethod === 'card') {
      // Process card payment
      cardPaymentMutation.mutate()
    } else {
      // Upload bank slip
      if (!bankSlip) {
        toast.error('Please upload your bank slip')
        return
      }

      const formDataUpload = new FormData()
      formDataUpload.append('bankSlip', bankSlip)
      uploadSlipMutation.mutate(formDataUpload)
    }
  }

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  }

  // Get maximum date (30 days from now)
  const getMaxDate = () => {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 30)
    return maxDate.toISOString().split('T')[0]
  }

  if (propertyLoading) {
    return (
      <div className="min-h-screen bg-primary-500 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    )
  }

  // Step 3: Confirmation
  if (step === 3) {
    return (
      <div className="min-h-screen bg-primary-500 flex items-center justify-center p-4">
        <div className="card p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-black mb-2">
            {formData.paymentMethod === 'card' ? 'Appointment Confirmed!' : 'Slip Uploaded!'}
          </h2>
          <p className="text-gray-600 mb-6">
            {formData.paymentMethod === 'card' 
              ? 'Your appointment has been confirmed. You will receive a confirmation email shortly.'
              : 'Your bank slip has been uploaded. We will verify your payment within 24 hours and confirm your appointment.'}
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h4 className="font-medium text-black mb-2">Appointment Details</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p><strong>Property:</strong> {property?.title}</p>
              <p><strong>Date:</strong> {new Date(formData.appointmentDate).toLocaleDateString('en-LK', { dateStyle: 'full' })}</p>
              <p><strong>Time:</strong> {formData.appointmentTime}</p>
              <p><strong>Location:</strong> {property?.locationText}</p>
            </div>
          </div>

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
          onClick={() => step === 1 ? navigate(-1) : setStep(1)}
          className="flex items-center space-x-2 text-white/70 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{step === 1 ? 'Back to Property' : 'Back to Date Selection'}</span>
        </button>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-accent-500' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-accent-500 text-black' : 'bg-white/20'}`}>
                1
              </div>
              <span className="hidden sm:inline">Select Date</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30" />
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-accent-500' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-accent-500 text-black' : 'bg-white/20'}`}>
                2
              </div>
              <span className="hidden sm:inline">Payment</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30" />
            <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-accent-500' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-accent-500 text-black' : 'bg-white/20'}`}>
                3
              </div>
              <span className="hidden sm:inline">Confirmed</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              {/* Step 1: Date & Time Selection */}
              {step === 1 && (
                <>
                  <h1 className="text-2xl font-bold text-black mb-2">Book Property Viewing</h1>
                  <p className="text-gray-600 mb-6">Select your preferred date and time to view this property.</p>

                  <form onSubmit={handleDateTimeSubmit} className="space-y-6">
                    {/* Date Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Select Date *
                      </label>
                      <input
                        type="date"
                        value={formData.appointmentDate}
                        onChange={(e) => setFormData(prev => ({ ...prev, appointmentDate: e.target.value }))}
                        min={getMinDate()}
                        max={getMaxDate()}
                        className="input w-full"
                      />
                    </div>

                    {/* Time Slot Selection */}
                    {formData.appointmentDate && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Clock className="w-4 h-4 inline mr-2" />
                          Select Time *
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {timeSlots.map((slot) => {
                            const isAvailable = availableSlots.includes(slot)
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => setFormData(prev => ({ ...prev, appointmentTime: slot }))}
                                className={`py-3 px-4 rounded-lg border-2 text-center transition-all ${
                                  !isAvailable
                                    ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : formData.appointmentTime === slot
                                    ? 'border-accent-500 bg-accent-50 text-black'
                                    : 'border-gray-200 hover:border-accent-300'
                                }`}
                              >
                                {slot}
                                {!isAvailable && <div className="text-xs">Booked</div>}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Payment Method Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Method *
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'card' }))}
                          className={`p-4 rounded-lg border-2 flex items-center space-x-3 ${
                            formData.paymentMethod === 'card'
                              ? 'border-accent-500 bg-accent-50'
                              : 'border-gray-200 hover:border-accent-300'
                          }`}
                        >
                          <CreditCard className="w-6 h-6 text-blue-600" />
                          <div className="text-left">
                            <div className="font-medium text-black">Card Payment</div>
                            <div className="text-xs text-gray-500">Pay now with card</div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'bank_transfer' }))}
                          className={`p-4 rounded-lg border-2 flex items-center space-x-3 ${
                            formData.paymentMethod === 'bank_transfer'
                              ? 'border-accent-500 bg-accent-50'
                              : 'border-gray-200 hover:border-accent-300'
                          }`}
                        >
                          <Building className="w-6 h-6 text-green-600" />
                          <div className="text-left">
                            <div className="font-medium text-black">Bank Transfer</div>
                            <div className="text-xs text-gray-500">Upload slip later</div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Any special requirements or questions..."
                        rows={3}
                        className="input w-full resize-none"
                        maxLength={500}
                      />
                    </div>

                    {/* Fee Info */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-medium">Appointment Fee: LKR 1,000</p>
                        <p>This fee secures your appointment slot and is non-refundable.</p>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={createMutation.isLoading || !formData.appointmentDate || !formData.appointmentTime}
                      className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
                    >
                      {createMutation.isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Creating Appointment...</span>
                        </>
                      ) : (
                        <span>Continue to Payment</span>
                      )}
                    </button>
                  </form>
                </>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <>
                  <h1 className="text-2xl font-bold text-black mb-2">Complete Payment</h1>
                  <p className="text-gray-600 mb-6">
                    {formData.paymentMethod === 'card' 
                      ? 'Complete your card payment to confirm the appointment.'
                      : 'Upload your bank deposit slip to confirm the appointment.'}
                  </p>

                  <form onSubmit={handlePayment} className="space-y-6">
                    {/* Payment Amount */}
                    <div className="bg-gray-50 rounded-lg p-6 text-center">
                      <p className="text-gray-500 text-sm mb-1">Amount to Pay</p>
                      <p className="text-4xl font-bold text-black">LKR 1,000</p>
                    </div>

                    {formData.paymentMethod === 'card' ? (
                      /* Card Payment Form */
                      <div className="space-y-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <Info className="w-5 h-5 text-blue-600 inline mr-2" />
                          <span className="text-sm text-blue-800">
                            For demo purposes, clicking "Pay Now" will simulate a successful payment.
                          </span>
                        </div>

                        <button
                          type="submit"
                          disabled={cardPaymentMutation.isLoading}
                          className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
                        >
                          {cardPaymentMutation.isLoading ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Processing...</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-5 h-5" />
                              <span>Pay LKR 1,000</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      /* Bank Transfer */
                      <div className="space-y-4">
                        {/* Bank Details */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-medium text-black mb-3">Bank Account Details</h4>
                          <div className="space-y-2 text-sm">
                            <p><strong>Bank:</strong> Bank of Ceylon</p>
                            <p><strong>Account Name:</strong> Jayakody Property (Pvt) Ltd</p>
                            <p><strong>Account Number:</strong> 1234567890</p>
                            <p><strong>Branch:</strong> Colombo Main Branch</p>
                          </div>
                        </div>

                        {/* Upload Slip */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Upload Bank Slip *
                          </label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            {bankSlip ? (
                              <div className="space-y-2">
                                <CheckCircle className="w-8 h-8 text-green-600 mx-auto" />
                                <p className="text-sm text-gray-600">{bankSlip.name}</p>
                                <button
                                  type="button"
                                  onClick={() => setBankSlip(null)}
                                  className="text-red-600 text-sm hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            ) : (
                              <label className="cursor-pointer">
                                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                                <p className="text-xs text-gray-400">PNG, JPG or PDF (max 5MB)</p>
                                <input
                                  type="file"
                                  accept="image/*,.pdf"
                                  onChange={(e) => setBankSlip(e.target.files[0])}
                                  className="hidden"
                                />
                              </label>
                            )}
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={uploadSlipMutation.isLoading || !bankSlip}
                          className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
                        >
                          {uploadSlipMutation.isLoading ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-5 h-5" />
                              <span>Upload Slip & Confirm</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Property Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-black mb-4">Booking Summary</h3>
              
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
                  
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{property.locationText}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-semibold text-black">{formatCurrency(property.priceLKR)}</span>
                    </div>
                  </div>

                  <hr className="my-4" />

                  {/* Selected Date/Time */}
                  {formData.appointmentDate && (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="text-black font-medium">
                          {new Date(formData.appointmentDate).toLocaleDateString('en-LK', { dateStyle: 'medium' })}
                        </span>
                      </div>
                      {formData.appointmentTime && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Time:</span>
                          <span className="text-black font-medium">{formData.appointmentTime}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment:</span>
                        <span className="text-black font-medium">
                          {formData.paymentMethod === 'card' ? 'Card' : 'Bank Transfer'}
                        </span>
                      </div>
                    </div>
                  )}

                  <hr className="my-4" />

                  <div className="flex justify-between font-semibold">
                    <span>Appointment Fee:</span>
                    <span className="text-accent-600">LKR 1,000</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookAppointment

