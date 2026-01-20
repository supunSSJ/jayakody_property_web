import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { useProperty } from '../contexts/PropertyContext'
import { api } from '../lib/api'
import PropertyCard from '../components/PropertyCard'
import FiltersBar from '../components/FiltersBar'
import { 
  Grid, 
  List, 
  SlidersHorizontal, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Loader2
} from 'lucide-react'

const Listings = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { 
    filters, 
    sort, 
    view, 
    currentPage, 
    itemsPerPage,
    setFilter,
    clearFilters,
    setSort,
    setView,
    setPage,
    setItemsPerPage
  } = useProperty()

  const [showFilters, setShowFilters] = useState(false)

  // Initialize filters from URL params
  useEffect(() => {
    const urlFilters = {}
    for (const [key, value] of searchParams.entries()) {
      if (value) {
        urlFilters[key] = value
      }
    }
    
    // Update context with URL params
    Object.entries(urlFilters).forEach(([key, value]) => {
      setFilter(key, value)
    })
  }, [searchParams, setFilter])

  // Build query parameters
  const queryParams = {
    ...filters,
    page: currentPage,
    limit: itemsPerPage,
    sort
  }

  // Remove empty values
  Object.keys(queryParams).forEach(key => {
    if (queryParams[key] === '' || queryParams[key] === null || queryParams[key] === undefined) {
      delete queryParams[key]
    }
  })

  // Fetch properties
  const { data, isLoading, error } = useQuery(
    ['properties', queryParams],
    () => api.get('/properties', { params: queryParams }).then(res => res.data),
    {
      keepPreviousData: true,
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  )

  const properties = data?.data || []
  const pagination = data?.pagination || {}

  // Update URL when filters change
  const updateURL = (newFilters) => {
    const params = new URLSearchParams()
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== '') {
        params.set(key, value)
      }
    })
    setSearchParams(params)
  }

  const handleFilterChange = (key, value) => {
    setFilter(key, value)
    setPage(1) // Reset to first page
    
    const newFilters = { ...filters, [key]: value }
    updateURL(newFilters)
  }

  const handleClearFilters = () => {
    clearFilters()
    setSearchParams({})
  }

  const handleSortChange = (newSort) => {
    setSort(newSort)
    setPage(1)
    
    const newFilters = { ...filters, sort: newSort }
    updateURL(newFilters)
  }

  const handlePageChange = (page) => {
    setPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'title', label: 'Title A-Z' },
  ]

  if (error) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-500 mb-4">Error Loading Properties</h2>
          <p className="text-gray-700 mb-6">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-500 mb-2">
            Properties for Sale
          </h1>
          <p className="text-gray-700">
            {pagination.totalItems ? `${pagination.totalItems} properties found` : 'Searching...'}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden bg-white border border-primary-600 text-primary-500 hover:bg-primary-50 font-medium px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          {/* Search and Sort */}
          <div className="flex-1 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search properties..."
                value={filters.q || ''}
                onChange={(e) => handleFilterChange('q', e.target.value)}
                className="input w-full"
              />
            </div>
            
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="input w-full sm:w-48"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'grid' 
                  ? 'bg-accent-500 text-primary-500' 
                  : 'bg-white text-primary-500 hover:bg-primary-50 border border-primary-200'
              }`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'list' 
                  ? 'bg-accent-500 text-primary-500' 
                  : 'bg-white text-primary-500 hover:bg-primary-50 border border-primary-200'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="lg:sticky lg:top-24 lg:-ml-16">
              <div className="p-6 rounded-2xl shadow-lg border border-primary-600 bg-[#B3FF99]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-primary-500">Filters</h3>
                  <button
                    onClick={handleClearFilters}
                    className="text-primary-600 hover:text-primary-500 text-sm font-medium"
                  >
                    Clear All
                  </button>
                </div>
                
                <FiltersBar
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
          </div>

          {/* Properties Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-20">
                <h3 className="text-xl font-semibold text-primary-500 mb-2">No Properties Found</h3>
                <p className="text-gray-700 mb-6">
                  Try adjusting your search criteria or browse all properties
                </p>
                <button
                  onClick={handleClearFilters}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${
                  view === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {properties.map((property) => (
                    <PropertyCard 
                      key={property._id} 
                      property={property}
                      view={view}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center mt-12 space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                      className="p-2 rounded-lg bg-white text-primary-500 hover:bg-primary-50 border border-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {[...Array(pagination.totalPages)].map((_, index) => {
                      const page = index + 1
                      const isCurrentPage = page === currentPage
                      const showPage = 
                        page === 1 || 
                        page === pagination.totalPages || 
                        Math.abs(page - currentPage) <= 2

                      if (!showPage) {
                        if (page === 2 || page === pagination.totalPages - 1) {
                          return <span key={page} className="text-primary-400">...</span>
                        }
                        return null
                      }

                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            isCurrentPage
                              ? 'bg-accent-500 text-primary-500'
                              : 'bg-white text-primary-500 hover:bg-primary-50 border border-primary-200'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    })}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                      className="p-2 rounded-lg bg-white text-primary-500 hover:bg-primary-50 border border-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Listings






