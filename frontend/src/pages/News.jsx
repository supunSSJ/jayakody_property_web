import { useState } from 'react'
import { Calendar, User, ArrowRight, Search } from 'lucide-react'

const News = () => {
  const [searchQuery, setSearchQuery] = useState('')

  // Sample news articles - replace with actual data from backend
  const newsArticles = [
    {
      id: 1,
      title: 'Real Estate Market Shows Strong Growth in 2024',
      excerpt: 'The Sri Lankan real estate market has demonstrated remarkable resilience and growth throughout 2024, with property values increasing by an average of 15% across major cities.',
      content: 'The Sri Lankan real estate market has demonstrated remarkable resilience and growth throughout 2024, with property values increasing by an average of 15% across major cities. This growth is attributed to increased foreign investment, improved infrastructure development, and growing demand for residential and commercial properties.',
      author: 'Jayakody Property Team',
      date: '2024-01-15',
      category: 'Market Trends',
      image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop'
    },
    {
      id: 2,
      title: 'New Property Development Projects Launched in Colombo',
      excerpt: 'Several major property development projects have been announced in the Colombo metropolitan area, promising modern residential and commercial spaces.',
      content: 'Several major property development projects have been announced in the Colombo metropolitan area, promising modern residential and commercial spaces. These developments are expected to transform the city skyline and provide new opportunities for investors and homebuyers alike.',
      author: 'Jayakody Property Team',
      date: '2024-01-10',
      category: 'Development',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop'
    },
    {
      id: 3,
      title: 'Tips for First-Time Home Buyers in Sri Lanka',
      excerpt: 'Navigating the property market as a first-time buyer can be challenging. Here are essential tips to help you make informed decisions.',
      content: 'Navigating the property market as a first-time buyer can be challenging. Here are essential tips to help you make informed decisions: research the area thoroughly, understand the legal requirements, get a professional property inspection, and work with a reputable real estate agency.',
      author: 'Jayakody Property Team',
      date: '2024-01-05',
      category: 'Tips & Advice',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'
    },
    {
      id: 4,
      title: 'Commercial Real Estate Investment Opportunities',
      excerpt: 'The commercial real estate sector in Sri Lanka offers promising investment opportunities for both local and international investors.',
      content: 'The commercial real estate sector in Sri Lanka offers promising investment opportunities for both local and international investors. With growing business activity and infrastructure development, commercial properties in prime locations are showing strong rental yields and capital appreciation potential.',
      author: 'Jayakody Property Team',
      date: '2023-12-28',
      category: 'Investment',
      image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop'
    },
    {
      id: 5,
      title: 'Property Tax Changes: What You Need to Know',
      excerpt: 'Recent changes to property tax regulations may affect property owners and investors. Stay informed about the latest updates.',
      content: 'Recent changes to property tax regulations may affect property owners and investors. Stay informed about the latest updates to ensure compliance and optimize your property investment strategy. Our team of experts can help you understand how these changes impact your portfolio.',
      author: 'Jayakody Property Team',
      date: '2023-12-20',
      category: 'Legal',
      image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=600&fit=crop'
    },
    {
      id: 6,
      title: 'Luxury Property Market Trends in Sri Lanka',
      excerpt: 'The luxury property market continues to attract high-net-worth individuals seeking premium residential and commercial spaces.',
      content: 'The luxury property market continues to attract high-net-worth individuals seeking premium residential and commercial spaces. With increasing demand for high-end properties featuring modern amenities and prime locations, the luxury segment is experiencing steady growth.',
      author: 'Jayakody Property Team',
      date: '2023-12-15',
      category: 'Market Trends',
      image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&h=600&fit=crop'
    }
  ]

  const categories = ['All', 'Market Trends', 'Development', 'Tips & Advice', 'Investment', 'Legal']

  const filteredNews = searchQuery
    ? newsArticles.filter(article =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : newsArticles

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-brand-cream py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">
            News & Updates
          </h1>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            Stay informed about the latest trends, developments, and insights in the Sri Lankan real estate market
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search news articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-accent-500 hover:text-white hover:border-accent-500 transition-colors"
            >
              {category}
            </button>
          ))}
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredNews.map((article) => (
            <article
              key={article.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x600?text=News+Image'
                  }}
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-accent-500 text-primary-900 px-3 py-1 rounded-full text-sm font-semibold">
                    {article.category}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{formatDate(article.date)}</span>
                  <span className="mx-2">•</span>
                  <User className="w-4 h-4 mr-2" />
                  <span>{article.author}</span>
                </div>
                <h2 className="text-xl font-bold text-black mb-3 group-hover:text-accent-500 transition-colors">
                  {article.title}
                </h2>
                <p className="text-gray-700 mb-4 line-clamp-3">
                  {article.excerpt}
                </p>
                <a
                  href={`/news/${article.id}`}
                  className="inline-flex items-center text-accent-500 font-semibold hover:text-accent-600 transition-colors"
                >
                  Read More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {filteredNews.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-700 text-lg">No news articles found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default News






