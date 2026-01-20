import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Filter, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import { useQuery } from 'react-query'
import { api } from '../lib/api'

const Home = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [currentSlide, setCurrentSlide] = useState(0)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [currentRow, setCurrentRow] = useState(0)
  const [currentPhotoInRow, setCurrentPhotoInRow] = useState(0)
  const [autoSlide, setAutoSlide] = useState(true)
  const videoRef = useRef(null)
  
  // Sample property/gallery images - replace with actual property images
  const galleryImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
    'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
    'https://images.unsplash.com/photo-1600585152915-d0bec743139e?w=800',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
    'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
  ]

  // Fetch featured properties
  const { data: featuredData, isLoading: featuredLoading } = useQuery(
    ['featured-properties'],
    () => api.get('/properties?featured=true&limit=6').then(res => res.data),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )

  // Ensure video plays
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.log('Video autoplay failed:', error)
      })
    }
  }, [])

  // Auto-play: show photos one by one in each row, then move to next row
  useEffect(() => {
    if (!autoSlide) return
    
    const imagesPerRow = 4
    const totalRows = Math.ceil(galleryImages.length / imagesPerRow)
    
    const interval = setInterval(() => {
      setCurrentPhotoInRow((prevPhoto) => {
        if (prevPhoto < 3) {
          // Show next photo in current row
          return prevPhoto + 1
        } else {
          // Move to next row, reset photo index
          setCurrentRow((prevRow) => (prevRow + 1) % totalRows)
          return 0
        }
      })
    }, 2000) // Change photo every 2 seconds

    return () => clearInterval(interval)
  }, [autoSlide, galleryImages.length])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    if (selectedType) params.set('type', selectedType)
    if (selectedCategory) params.set('category', selectedCategory)
    navigate(`/listings?${params.toString()}`)
  }

  const quickFilters = [
    { label: 'All Properties', value: '', count: '500+' },
    { label: 'Land', value: 'Land', count: '200+' },
    { label: 'Houses', value: 'House', count: '150+' },
    { label: 'Apartments', value: 'Apartment', count: '100+' },
    { label: 'Commercial', value: 'Commercial', count: '50+' },
  ]

  const stats = [
    { label: 'Properties Listed', value: '500+', icon: '🏠' },
    { label: 'Happy Customers', value: '1000+', icon: '😊' },
    { label: 'Cities Covered', value: '25+', icon: '🏙️' },
    { label: 'Years Experience', value: '10+', icon: '⭐' },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        {/* Background Video */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover z-0"
          style={{ minWidth: '100%', minHeight: '100%' }}
        >
          <source src="/hero-background.mp4" type="video/mp4" />
          {/* Fallback if video doesn't load */}
          Your browser does not support the video tag.
        </video>
        
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80"></div>
        <div className="absolute inset-0 bg-black/30"></div>
        
        {/* Social Media Links - Left Middle Corner */}
        <div className="absolute left-8 top-1/2 transform -translate-y-1/2 z-20 flex flex-col space-y-4">
          <a
            href="https://www.youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-slate-800/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-all duration-300 hover:scale-110 border border-slate-700/50"
            aria-label="YouTube"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-slate-800/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-all duration-300 hover:scale-110 border border-slate-700/50"
            aria-label="Facebook"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </a>
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-slate-800/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-all duration-300 hover:scale-110 border border-slate-700/50"
            aria-label="LinkedIn"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </a>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-slate-800/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-gradient-to-r hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 transition-all duration-300 hover:scale-110 border border-slate-700/50"
            aria-label="Instagram"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </a>
        </div>
        
        <div className="relative h-full flex items-center justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center w-full">
            <h1 className="text-4xl md:text-6xl font-bold text-brand-cream mb-6 drop-shadow-lg">
              Find Your Dream Home in{' '}
              <span className="gradient-text">Sri Lanka</span>
            </h1>
            <p className="text-xl text-brand-cream/95 mb-8 max-w-3xl mx-auto drop-shadow-md">
              Explore a wide range of properties for sale and rent across the island. 
              From luxury villas to commercial land, we have everything you need.
            </p>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row gap-4 p-2 bg-slate-800/70 backdrop-blur-md rounded-2xl border border-slate-700/50 shadow-2xl">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/70 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by location or property type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-700/70 border border-slate-600 rounded-xl text-brand-cream placeholder-brand-cream/60 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  />
                </div>
                <div className="md:w-40">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-700/70 border border-slate-600 rounded-xl text-brand-cream focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  >
                    <option value="" className="bg-slate-800 text-brand-cream">Sale or Rent</option>
                    <option value="sale" className="bg-slate-800 text-brand-cream">For Sale</option>
                    <option value="rent" className="bg-slate-800 text-brand-cream">For Rent</option>
                  </select>
                </div>
                <div className="md:w-48">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-700/70 border border-slate-600 rounded-xl text-brand-cream focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
                  >
                    <option value="" className="bg-slate-800 text-brand-cream">All Types</option>
                    <option value="Land" className="bg-slate-800 text-brand-cream">Land</option>
                    <option value="House" className="bg-slate-800 text-brand-cream">House</option>
                    <option value="Apartment" className="bg-slate-800 text-brand-cream">Apartment</option>
                    <option value="Commercial" className="bg-slate-800 text-brand-cream">Commercial</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn-primary px-8 py-4 text-lg font-semibold"
                >
                  Search Properties
                </button>
              </div>
            </form>

            {/* Quick Filters */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {quickFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => {
                    setSelectedType(filter.value)
                    navigate(`/listings?type=${filter.value}`)
                  }}
                  className={`px-6 py-3 rounded-full border-2 transition-all duration-200 backdrop-blur-sm ${
                    selectedType === filter.value
                      ? 'border-accent-500 bg-accent-500/90 text-primary-500 shadow-lg'
                      : 'border-slate-600/50 bg-slate-800/70 text-brand-cream hover:border-accent-500 hover:text-accent-500 hover:bg-slate-800/90'
                  }`}
                >
                  {filter.label} ({filter.count})
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-brand-cream mb-1">{stat.value}</div>
                <div className="text-primary-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section id="services" className="py-20 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
              Our Services
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              Offering end to end services to facilitate your real estate investment needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Real Estate Advisory */}
            <div className="group">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square bg-slate-200">
                <img
                  src="/services/advisory.jpg"
                  alt="Real Estate Advisory"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&h=600&fit=crop'
                  }}
                />
              </div>
              <h3 className="text-xl font-bold text-black mb-2">
                Real Estate Advisory
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Our team of property consultants will assist you in giving relevant, research backed investment consultation so that you can make an informed investment decision for buying, selling or renting.
              </p>
            </div>

            {/* Property Marketing */}
            <div className="group">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square bg-slate-200">
                <img
                  src="/services/marketing.jpg"
                  alt="Property Marketing"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1516035069371-29a1b244b32a?w=600&h=600&fit=crop'
                  }}
                />
              </div>
              <h3 className="text-xl font-bold text-black mb-2">
                Property Marketing
              </h3>
              <p className="text-gray-700 leading-relaxed">
                We offer property marketing services through our various digital channels using real estate optimized audience data.
              </p>
            </div>

            {/* Legal Services */}
            <div className="group">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square bg-slate-200">
                <img
                  src="/services/legal.jpg"
                  alt="Legal Services"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&h=600&fit=crop'
                  }}
                />
              </div>
              <h3 className="text-xl font-bold text-black mb-2">
                Legal Services
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Our team of experienced property consultants can assist you with any legal work related to real estate.
              </p>
            </div>

            {/* Survey Services */}
            <div className="group">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square bg-slate-200">
                <img
                  src="/services/survey.jpg"
                  alt="Survey Services"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600&h=600&fit=crop'
                  }}
                />
              </div>
              <h3 className="text-xl font-bold text-black mb-2">
                Survey Services
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Professional land surveying and property measurement services to ensure accurate boundaries and documentation for your real estate transactions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
              Featured Properties
            </h2>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto">
              Discover our handpicked selection of premium properties across Sri Lanka
            </p>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="card p-6 animate-pulse">
                  <div className="skeleton h-48 w-full mb-4"></div>
                  <div className="skeleton h-4 w-3/4 mb-2"></div>
                  <div className="skeleton h-4 w-1/2 mb-4"></div>
                  <div className="skeleton h-6 w-1/3"></div>
                </div>
              ))}
            </div>
          ) : featuredData?.data?.length > 0 ? (
            <div className="relative">
              {/* Carousel Container */}
              <div className="overflow-hidden">
                <div 
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${currentSlide * (100 / Math.min(3, featuredData.data.length))}%)` }}
                >
                  {featuredData.data.map((property) => (
                    <div key={property._id} className="w-full md:w-1/2 lg:w-1/3 flex-shrink-0 px-4">
                      <PropertyCard property={property} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Buttons */}
              {featuredData.data.length > 3 && (
                <>
                  <button
                    onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
                    disabled={currentSlide === 0}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-primary-500 text-brand-cream p-3 rounded-full shadow-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all z-10"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => setCurrentSlide((prev) => Math.min(Math.ceil(featuredData.data.length / 3) - 1, prev + 1))}
                    disabled={currentSlide >= Math.ceil(featuredData.data.length / 3) - 1}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-primary-500 text-brand-cream p-3 rounded-full shadow-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all z-10"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Dots Indicator */}
              {featuredData.data.length > 3 && (
                <div className="flex justify-center mt-8 space-x-2">
                  {[...Array(Math.ceil(featuredData.data.length / 3))].map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`h-3 rounded-full transition-all ${
                        currentSlide === index
                          ? 'bg-primary-500 w-8'
                          : 'bg-primary-300 hover:bg-primary-400 w-3'
                      }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-700 text-lg">No featured properties available at the moment.</p>
            </div>
          )}

          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/listings')}
              className="btn-primary px-8 py-3 text-lg"
            >
              View All Properties
            </button>
          </div>
        </div>
      </section>

      {/* Photo Gallery Section */}
      <section className="py-20 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
              Our Properties
            </h2>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto">
              Explore stunning properties across Sri Lanka
            </p>
          </div>

          {/* Line by Line Slideshow - Photos appear one by one */}
          <div className="relative">
            <div 
              className="overflow-hidden h-[350px] md:h-[400px]"
              onMouseEnter={() => setAutoSlide(false)}
              onMouseLeave={() => setAutoSlide(true)}
            >
              {/* Show current row with photos appearing one by one */}
              <div 
                className="transition-all duration-700 ease-in-out h-full"
                style={{ transform: `translateY(-${currentRow * 100}%)` }}
              >
                {/* Organize images into rows of 4 */}
                {Array.from({ length: Math.ceil(galleryImages.length / 4) }).map((_, rowIndex) => {
                  const rowImages = galleryImages.slice(rowIndex * 4, rowIndex * 4 + 4)
                  return (
                    <div key={rowIndex} className="h-full grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
                      {rowImages.map((image, colIndex) => {
                        const imageIndex = rowIndex * 4 + colIndex
                        const isVisible = rowIndex === currentRow && colIndex <= currentPhotoInRow
                        return (
                          <div 
                            key={imageIndex} 
                            className={`group relative overflow-hidden rounded-xl shadow-lg aspect-[4/3] transition-all duration-500 ${
                              isVisible 
                                ? 'opacity-100 scale-100' 
                                : 'opacity-0 scale-95'
                            } hover:shadow-2xl hover:scale-105`}
                          >
                            <img
                              src={image}
                              alt={`Property ${imageIndex + 1}`}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="absolute bottom-4 left-4 right-4">
                                <p className="text-brand-cream text-sm font-medium">
                                  Property {imageIndex + 1}
              </p>
            </div>
                            </div>
                          </div>
                        )
                      })}
                      {/* Fill empty slots if row has less than 4 images */}
                      {Array.from({ length: 4 - rowImages.length }).map((_, emptyIndex) => (
                        <div key={`empty-${emptyIndex}`} className="hidden md:block"></div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Navigation Arrows - Vertical */}
            <button
              onClick={() => {
                setAutoSlide(false)
                const totalRows = Math.ceil(galleryImages.length / 4)
                if (currentPhotoInRow > 0) {
                  setCurrentPhotoInRow(prev => prev - 1)
                } else {
                  setCurrentRow((prev) => (prev - 1 + totalRows) % totalRows)
                  setCurrentPhotoInRow(3)
                }
              }}
              className="absolute left-1/2 -translate-x-1/2 top-0 -translate-y-4 bg-primary-500 text-brand-cream p-3 rounded-full shadow-lg hover:bg-primary-600 transition-all z-10 rotate-90"
              aria-label="Previous"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => {
                setAutoSlide(false)
                const imagesPerRow = 4
                const totalRows = Math.ceil(galleryImages.length / 4)
                if (currentPhotoInRow < 3) {
                  setCurrentPhotoInRow(prev => prev + 1)
                } else {
                  setCurrentRow((prev) => (prev + 1) % totalRows)
                  setCurrentPhotoInRow(0)
                }
              }}
              className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-4 bg-primary-500 text-brand-cream p-3 rounded-full shadow-lg hover:bg-primary-600 transition-all z-10 rotate-90"
              aria-label="Next"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Progress Indicator - Show all rows */}
            <div className="flex justify-center mt-8 space-x-2">
              {[...Array(Math.ceil(galleryImages.length / 4))].map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setAutoSlide(false)
                    setCurrentRow(index)
                    setCurrentPhotoInRow(0)
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentRow === index
                      ? 'bg-accent-500 w-8'
                      : 'bg-primary-300 hover:bg-primary-400 w-2'
                  }`}
                  aria-label={`Go to row ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home




