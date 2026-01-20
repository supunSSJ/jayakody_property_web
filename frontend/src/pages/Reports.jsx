import { useQuery } from 'react-query'
import { api } from '../lib/api'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { 
  Download, 
  TrendingUp, 
  Building2, 
  DollarSign,
  Loader2
} from 'lucide-react'
import { formatCurrency, formatNumber } from '../lib/format'

const Reports = () => {
  // Fetch reports data
  const { data: reportsData, isLoading } = useQuery(
    'reports-data',
    () => api.get('/properties/stats').then(res => res.data),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )

  const stats = reportsData?.data || {}

  // Prepare chart data
  const districtData = stats.propertiesByDistrict?.map(item => ({
    name: item._id || 'Unknown',
    value: item.count
  })) || []

  const typeData = stats.propertiesByType?.map(item => ({
    name: item._id || 'Unknown',
    value: item.count
  })) || []

  const COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#F97316']

  const handleExport = async (format) => {
    try {
      const endpoint = format === 'pdf' ? '/export/properties/pdf' : '/export/properties/excel'
      const response = await api.get(endpoint, {
        responseType: 'blob'
      })
      
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `properties-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    }
  }

  if (isLoading) {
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Reports & Analytics</h1>
            <p className="text-slate-400">
              Comprehensive insights into your property portfolio
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <button
              onClick={() => handleExport('pdf')}
              className="btn-outline flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="btn-outline flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Building2 className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-sm font-medium text-green-500">
                +12%
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {formatNumber(stats.totalProperties || 0)}
              </div>
              <div className="text-slate-400 text-sm">
                Total Properties
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-sm font-medium text-green-500">
                +8%
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {formatNumber(stats.availableProperties || 0)}
              </div>
              <div className="text-slate-400 text-sm">
                Available Properties
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-emerald-500/10">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="text-sm font-medium text-green-500">
                +15%
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {formatNumber(stats.soldProperties || 0)}
              </div>
              <div className="text-slate-400 text-sm">
                Sold Properties
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-accent-500/10">
                <DollarSign className="w-6 h-6 text-accent-500" />
              </div>
              <div className="text-sm font-medium text-green-500">
                +18%
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {formatCurrency(stats.totalRevenue || 0)}
              </div>
              <div className="text-slate-400 text-sm">
                Total Revenue
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Properties by District */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Properties by District</h3>
            {districtData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={districtData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#9CA3AF"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="#9CA3AF" fontSize={12} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                  />
                  <Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-400">No district data available</p>
                </div>
              </div>
            )}
          </div>

          {/* Properties by Type */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Properties by Type</h3>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-400">No type data available</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Districts */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Top Districts</h3>
            {districtData.length > 0 ? (
              <div className="space-y-4">
                {districtData.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {index + 1}
                      </div>
                      <span className="text-white font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-slate-700 rounded-full h-2">
                        <div 
                          className="bg-accent-500 h-2 rounded-full"
                          style={{ 
                            width: `${(item.value / districtData[0].value) * 100}%` 
                          }}
                        />
                      </div>
                      <span className="text-slate-400 text-sm w-8 text-right">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">No district data available</p>
              </div>
            )}
          </div>

          {/* Property Types Breakdown */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Property Types</h3>
            {typeData.length > 0 ? (
              <div className="space-y-4">
                {typeData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-white font-medium">{item.name}</span>
                    </div>
                    <div className="text-slate-400 text-sm">
                      {item.value} properties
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

export default Reports
