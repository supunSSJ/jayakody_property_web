import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import DataTable from '../components/DataTable'
import PropertyForm from '../components/PropertyForm'
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Upload,
  Grid,
  List,
  Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'

const PropertiesManage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showForm, setShowForm] = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)
  const [view, setView] = useState('table')
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    district: ''
  })

  const queryClient = useQueryClient()

  // Build query parameters
  const queryParams = {
    page: parseInt(searchParams.get('page')) || 1,
    limit: parseInt(searchParams.get('limit')) || 10,
    ...filters
  }

  // Remove empty values
  Object.keys(queryParams).forEach(key => {
    if (queryParams[key] === '' || queryParams[key] === null || queryParams[key] === undefined) {
      delete queryParams[key]
    }
  })

  // Fetch properties
  const { data, isLoading, error } = useQuery(
    ['admin-properties', queryParams],
    () => api.get('/properties', { params: queryParams }).then(res => res.data),
    {
      keepPreviousData: true,
    }
  )

  // Delete property mutation
  const deleteMutation = useMutation(
    (id) => api.delete(`/properties/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-properties')
        toast.success('Property deleted successfully')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete property')
      }
    }
  )

  const properties = data?.data || []
  const pagination = data?.pagination || {}

  const handleSearch = (value) => {
    setFilters(prev => ({ ...prev, search: value }))
    setSearchParams({ page: 1 })
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setSearchParams({ page: 1 })
  }

  const handlePageChange = (page) => {
    setSearchParams({ ...Object.fromEntries(searchParams), page })
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleExport = async (format) => {
    try {
      const endpoint = format === 'pdf' ? '/export/properties/pdf' : '/export/properties/excel'
      const response = await api.get(endpoint, {
        params: filters, // Include current filters
        responseType: 'blob'
      })
      
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `properties-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
      link.click()
      window.URL.revokeObjectURL(url)
      toast.success(`${format.toUpperCase()} export completed`)
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Export failed. Please try again.')
    }
  }

  const handleEdit = (property) => {
    setEditingProperty(property)
    setShowForm(true)
  }

  const handleAddNew = () => {
    setEditingProperty(null)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingProperty(null)
  }

  const handleFormSuccess = () => {
    queryClient.invalidateQueries('admin-properties')
    setShowForm(false)
    setEditingProperty(null)
    toast.success(editingProperty ? 'Property updated successfully' : 'Property created successfully')
  }


  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Error Loading Properties</h2>
          <p className="text-slate-400 mb-6">{error.message}</p>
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
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Properties Management</h1>
            <p className="text-slate-400">
              Manage your property listings and track performance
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
            <button
              onClick={handleAddNew}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search properties..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="input w-full pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input w-full sm:w-40"
              >
                <option value="">All Types</option>
                <option value="Land">Land</option>
                <option value="House">House</option>
                <option value="Apartment">Apartment</option>
                <option value="Commercial">Commercial</option>
              </select>
              
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="input w-full sm:w-40"
              >
                <option value="">All Status</option>
                <option value="Available">Available</option>
                <option value="Pending">Pending</option>
                <option value="Sold">Sold</option>
                <option value="Rented">Rented</option>
              </select>
              
              <select
                value={filters.district}
                onChange={(e) => handleFilterChange('district', e.target.value)}
                className="input w-full sm:w-40"
              >
                <option value="">All Districts</option>
                <option value="Colombo">Colombo</option>
                <option value="Gampaha">Gampaha</option>
                <option value="Kandy">Kandy</option>
                <option value="Galle">Galle</option>
                <option value="Matara">Matara</option>
              </select>
            </div>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setView('table')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'table' 
                  ? 'bg-accent-500 text-white' 
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'grid' 
                  ? 'bg-accent-500 text-white' 
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <Grid className="w-5 h-5" />
            </button>
          </div>
          
          <div className="text-slate-400 text-sm">
            {pagination.totalItems} properties found
          </div>
        </div>

        {/* Properties Table/Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
          </div>
        ) : (
          <DataTable
            data={properties}
            view={view}
            onEdit={handleEdit}
            onDelete={handleDelete}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}

        {/* Property Form Modal */}
        {showForm && (
          <PropertyForm
            property={editingProperty}
            onClose={handleFormClose}
            onSuccess={handleFormSuccess}
          />
        )}
      </div>
    </div>
  )
}

export default PropertiesManage
