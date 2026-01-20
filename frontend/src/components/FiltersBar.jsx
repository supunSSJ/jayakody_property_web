import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const FiltersBar = ({ filters, onFilterChange }) => {
  const [expandedSections, setExpandedSections] = useState({
    type: true,
    location: true,
    price: true,
    size: true,
    status: true
  })

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const propertyTypes = [
    { value: '', label: 'All Types' },
    { value: 'Land', label: 'Land' },
    { value: 'House', label: 'House' },
    { value: 'Apartment', label: 'Apartment' },
    { value: 'Commercial', label: 'Commercial' }
  ]

  const districts = [
    { value: '', label: 'All Districts' },
    { value: 'Colombo', label: 'Colombo' },
    { value: 'Gampaha', label: 'Gampaha' },
    { value: 'Kalutara', label: 'Kalutara' },
    { value: 'Kandy', label: 'Kandy' },
    { value: 'Galle', label: 'Galle' },
    { value: 'Matara', label: 'Matara' },
    { value: 'Hambantota', label: 'Hambantota' },
    { value: 'Jaffna', label: 'Jaffna' },
    { value: 'Anuradhapura', label: 'Anuradhapura' },
    { value: 'Polonnaruwa', label: 'Polonnaruwa' },
    { value: 'Trincomalee', label: 'Trincomalee' },
    { value: 'Batticaloa', label: 'Batticaloa' },
    { value: 'Ampara', label: 'Ampara' },
    { value: 'Badulla', label: 'Badulla' },
    { value: 'Monaragala', label: 'Monaragala' },
    { value: 'Ratnapura', label: 'Ratnapura' },
    { value: 'Kegalle', label: 'Kegalle' },
    { value: 'Kurunegala', label: 'Kurunegala' },
    { value: 'Puttalam', label: 'Puttalam' },
    { value: 'Nuwara Eliya', label: 'Nuwara Eliya' },
    { value: 'Mannar', label: 'Mannar' },
    { value: 'Vavuniya', label: 'Vavuniya' },
    { value: 'Mullaitivu', label: 'Mullaitivu' }
  ]

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Available', label: 'Available' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Sold', label: 'Sold' },
    { value: 'Rented', label: 'Rented' }
  ]

  const FilterSection = ({ title, section, children }) => (
    <div className="mb-6">
      <button
        onClick={() => toggleSection(section)}
        className="flex items-center justify-between w-full text-left text-primary-500 font-medium mb-3"
      >
        <span>{title}</span>
        {expandedSections[section] ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>
      
      {expandedSections[section] && (
        <div className="space-y-3">
          {children}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Property Type */}
      <FilterSection title="Property Type" section="type">
        <select
          value={filters.type || ''}
          onChange={(e) => onFilterChange('type', e.target.value)}
          className="input w-full"
        >
          {propertyTypes.map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Location */}
      <FilterSection title="Location" section="location">
        <select
          value={filters.district || ''}
          onChange={(e) => onFilterChange('district', e.target.value)}
          className="input w-full mb-3"
        >
          {districts.map(district => (
            <option key={district.value} value={district.value}>
              {district.label}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range (LKR)" section="price">
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Min Price</label>
            <input
              type="number"
              placeholder="0"
              value={filters.minPrice || ''}
              onChange={(e) => onFilterChange('minPrice', e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Max Price</label>
            <input
              type="number"
              placeholder="No limit"
              value={filters.maxPrice || ''}
              onChange={(e) => onFilterChange('maxPrice', e.target.value)}
              className="input w-full"
            />
          </div>
        </div>
      </FilterSection>

      {/* Size Range */}
      <FilterSection title="Size Range" section="size">
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Min Size</label>
            <input
              type="number"
              placeholder="0"
              value={filters.minSize || ''}
              onChange={(e) => onFilterChange('minSize', e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Max Size</label>
            <input
              type="number"
              placeholder="No limit"
              value={filters.maxSize || ''}
              onChange={(e) => onFilterChange('maxSize', e.target.value)}
              className="input w-full"
            />
          </div>
        </div>
      </FilterSection>

      {/* Status */}
      <FilterSection title="Status" section="status">
        <select
          value={filters.status || ''}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="input w-full"
        >
          {statusOptions.map(status => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Featured Only */}
      <div className="flex items-center space-x-3">
        <input
          type="checkbox"
          id="featured"
          checked={filters.featured || false}
          onChange={(e) => onFilterChange('featured', e.target.checked)}
          className="w-4 h-4 text-accent-500 bg-white border-primary-600 rounded focus:ring-accent-500 focus:ring-2"
        />
        <label htmlFor="featured" className="text-sm text-gray-700">
          Featured properties only
        </label>
      </div>
    </div>
  )
}

export default FiltersBar







