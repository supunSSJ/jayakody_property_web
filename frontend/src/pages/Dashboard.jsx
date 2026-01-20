import { useQuery } from 'react-query'
import { api } from '../lib/api'
import { 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Star,
  Eye,
  MapPin,
  Calendar,
  Loader2
} from 'lucide-react'
import { formatCurrency, formatNumber } from '../lib/format'

const Dashboard = () => {
  // Fetch dashboard stats
  const { data: statsData, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    () => api.get('/properties/stats').then(res => res.data),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )

  // Fetch recent properties
  const { data: recentData, isLoading: recentLoading } = useQuery(
    'recent-properties',
    () => api.get('/properties?limit=5&sort=newest').then(res => res.data),
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  )

  const stats = statsData?.data || {}
  const recentProperties = recentData?.data || []

  const kpiCards = [
    {
      title: 'Total Properties',
      value: formatNumber(stats.totalProperties || 0),
      icon: Building2,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Available Properties',
      value: formatNumber(stats.availableProperties || 0),
      icon: Building2,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      change: '+8%',
      changeType: 'positive'
    },
    {
      title: 'Sold Properties',
      value: formatNumber(stats.soldProperties || 0),
      icon: TrendingUp,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      change: '+15%',
      changeType: 'positive'
    },
    {
      title: 'Featured Properties',
      value: formatNumber(stats.featuredProperties || 0),
      icon: Star,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      change: '+5%',
      changeType: 'positive'
    },
    {
      title: 'Sold Last 30 Days',
      value: formatNumber(stats.soldLast30Days || 0),
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      change: '+22%',
      changeType: 'positive'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue || 0),
      icon: DollarSign,
      color: 'text-accent-500',
      bgColor: 'bg-accent-500/10',
      change: '+18%',
      changeType: 'positive'
    }
  ]

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-slate-400">
            Welcome back! Here's an overview of your property management system.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {kpiCards.map((card, index) => {
            const Icon = card.icon
            return (
              <div key={index} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${card.bgColor}`}>
                    <Icon className={`w-6 h-6 ${card.color}`} />
                  </div>
                  <div className={`text-sm font-medium ${
                    card.changeType === 'positive' ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {card.change}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white mb-1">
                    {card.value}
                  </div>
                  <div className="text-slate-400 text-sm">
                    {card.title}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Properties */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Recent Properties</h3>
              <a
                href="/admin/properties"
                className="text-accent-500 hover:text-accent-400 text-sm font-medium"
              >
                View All
              </a>
            </div>

            {recentLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-accent-500" />
              </div>
            ) : recentProperties.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">No properties found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentProperties.map((property) => (
                  <div key={property._id} className="flex items-center space-x-4 p-4 bg-slate-800 rounded-lg">
                    <div className="w-12 h-12 bg-slate-700 rounded-lg flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-medium truncate">
                        {property.title}
                      </h4>
                      <div className="flex items-center text-slate-400 text-sm">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="truncate">{property.locationText}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-semibold">
                        {formatCurrency(property.priceLKR)}
                      </div>
                      <div className="text-slate-400 text-sm">
                        {property.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Properties by District */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Properties by District</h3>
            
            {stats.propertiesByDistrict && stats.propertiesByDistrict.length > 0 ? (
              <div className="space-y-4">
                {stats.propertiesByDistrict.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {index + 1}
                      </div>
                      <span className="text-white font-medium">{item._id || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-slate-700 rounded-full h-2">
                        <div 
                          className="bg-accent-500 h-2 rounded-full"
                          style={{ 
                            width: `${(item.count / stats.propertiesByDistrict[0].count) * 100}%` 
                          }}
                        />
                      </div>
                      <span className="text-slate-400 text-sm w-8 text-right">
                        {item.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">No district data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Properties by Type */}
        <div className="mt-8">
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Properties by Type</h3>
            
            {stats.propertiesByType && stats.propertiesByType.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.propertiesByType.map((item, index) => (
                  <div key={index} className="text-center p-4 bg-slate-800 rounded-lg">
                    <div className="text-2xl font-bold text-white mb-1">
                      {item.count}
                    </div>
                    <div className="text-slate-400 text-sm">
                      {item._id || 'Unknown'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">No type data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard







