// Currency formatting for Sri Lankan Rupees
export const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return 'N/A'
  
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format number with thousand separators
export const formatNumber = (number) => {
  if (!number && number !== 0) return 'N/A'
  
  return new Intl.NumberFormat('en-LK').format(number)
}

// Format date
export const formatDate = (date) => {
  if (!date) return 'N/A'
  
  return new Intl.DateTimeFormat('en-LK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

// Format date and time
export const formatDateTime = (date) => {
  if (!date) return 'N/A'
  
  return new Intl.DateTimeFormat('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

// Format relative time (e.g., "2 days ago")
export const formatRelativeTime = (date) => {
  if (!date) return 'N/A'
  
  const now = new Date()
  const past = new Date(date)
  const diffInSeconds = Math.floor((now - past) / 1000)
  
  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`
  return `${Math.floor(diffInSeconds / 31536000)} years ago`
}

// Format property size
export const formatSize = (value, unit) => {
  if (!value && value !== 0) return 'N/A'
  
  const formattedValue = formatNumber(value)
  
  switch (unit) {
    case 'perch':
      return `${formattedValue} perch${value !== 1 ? 'es' : ''}`
    case 'acre':
      return `${formattedValue} acre${value !== 1 ? 's' : ''}`
    case 'sqft':
      return `${formattedValue} sq ft`
    default:
      return `${formattedValue} ${unit}`
  }
}

// Format property type for display
export const formatPropertyType = (type) => {
  const types = {
    'Land': 'Land',
    'House': 'House',
    'Apartment': 'Apartment',
    'Commercial': 'Commercial Property'
  }
  return types[type] || type
}

// Format status for display
export const formatStatus = (status) => {
  const statuses = {
    'Available': 'Available',
    'Pending': 'Pending',
    'Sold': 'Sold',
    'Rented': 'Rented'
  }
  return statuses[status] || status
}

// Get status badge color
export const getStatusColor = (status) => {
  const colors = {
    'Available': 'badge-available',
    'Pending': 'badge-pending',
    'Sold': 'badge-sold',
    'Rented': 'badge-rented'
  }
  return colors[status] || 'badge-available'
}

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Generate property code display
export const formatPropertyCode = (code) => {
  if (!code) return 'N/A'
  return code.toUpperCase()
}

// Format phone number
export const formatPhone = (phone) => {
  if (!phone) return 'N/A'
  
  // Remove any non-digit characters
  const cleaned = phone.replace(/\D/g, '')
  
  // Format Sri Lankan phone numbers
  if (cleaned.startsWith('94')) {
    return `+${cleaned.substring(0, 2)} ${cleaned.substring(2, 5)} ${cleaned.substring(5, 8)} ${cleaned.substring(8)}`
  } else if (cleaned.startsWith('0')) {
    return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6)}`
  }
  
  return phone
}

// Capitalize first letter of each word
export const capitalizeWords = (str) => {
  if (!str) return ''
  return str.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  )
}

// Generate search query string
export const generateSearchQuery = (filters) => {
  const params = new URLSearchParams()
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.append(key, value)
    }
  })
  
  return params.toString()
}

// Parse search query string
export const parseSearchQuery = (searchParams) => {
  const filters = {}
  
  for (const [key, value] of searchParams.entries()) {
    if (value !== '') {
      filters[key] = value
    }
  }
  
  return filters
}







