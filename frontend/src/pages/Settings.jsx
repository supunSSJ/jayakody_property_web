import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { api } from '../lib/api'
import { 
  User, 
  Lock, 
  Bell, 
  Shield, 
  Save,
  Loader2,
  Heart,
  Trash2,
  MapPin,
  Eye,
  Square
} from 'lucide-react'
import { formatCurrency, formatSize, getStatusColor, formatPropertyType } from '../lib/format'
import toast from 'react-hot-toast'

const Settings = () => {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('profile')
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Update profile mutation
  const updateProfileMutation = useMutation(
    (data) => api.put('/auth/profile', data),
    {
      onSuccess: () => {
        toast.success('Profile updated successfully')
        setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }))
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update profile')
      }
    }
  )

  // Change password mutation
  const changePasswordMutation = useMutation(
    (data) => api.put('/auth/change-password', data),
    {
      onSuccess: () => {
        toast.success('Password changed successfully')
        setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }))
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to change password')
      }
    }
  )

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    updateProfileMutation.mutate({
      name: formData.name,
      phone: formData.phone
    })
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    changePasswordMutation.mutate({
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword
    })
  }

  // Fetch favorites
  const { data: favoritesData, isLoading: favoritesLoading, error: favoritesError } = useQuery(
    ['favorites'],
    async () => {
      try {
        const response = await api.get('/favorites')
        return response.data
      } catch (error) {
        console.error('Favorites API error:', error)
        throw error
      }
    },
    {
      enabled: activeTab === 'favorites' && !!isAuthenticated,
      staleTime: 1 * 60 * 1000, // 1 minute
      retry: 1,
      onError: (error) => {
        console.error('Favorites fetch error:', error)
        if (error.response?.status !== 401) {
          toast.error('Failed to load favorites')
        }
      }
    }
  )

  const favorites = favoritesData?.data || []

  // Remove favorite mutation
  const removeFavoriteMutation = useMutation(
    (propertyId) => api.delete(`/favorites/${propertyId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['favorites'])
        toast.success('Removed from favorites')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to remove favorite')
      }
    }
  )

  const handleRemoveFavorite = (propertyId) => {
    if (window.confirm('Are you sure you want to remove this property from favorites?')) {
      removeFavoriteMutation.mutate(propertyId)
    }
  }

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath
    }
    if (imagePath.startsWith('/')) {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
      const baseUrl = apiUrl.replace('/api', '')
      return `${baseUrl}${imagePath}`
    }
    return imagePath
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'favorites', label: 'Favorites', icon: Heart },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield }
  ]

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-slate-400">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-accent-500 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="card p-8">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Profile Information</h2>
                  
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Full Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="input w-full"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Email</label>
                        <input
                          type="email"
                          value={user?.email || ''}
                          className="input w-full bg-slate-700 cursor-not-allowed"
                          disabled
                        />
                        <p className="text-slate-500 text-sm mt-1">Email cannot be changed</p>
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="input w-full"
                          placeholder="+94 77 123 4567"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Role</label>
                        <input
                          type="text"
                          value={user?.role || ''}
                          className="input w-full bg-slate-700 cursor-not-allowed"
                          disabled
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={updateProfileMutation.isLoading}
                        className="btn-primary flex items-center space-x-2"
                      >
                        {updateProfileMutation.isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        <span>
                          {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Security Settings</h2>
                  
                  <form onSubmit={handlePasswordSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Current Password</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        className="input w-full"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-slate-400 mb-2">New Password</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        className="input w-full"
                        required
                        minLength={6}
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="input w-full"
                        required
                        minLength={6}
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={changePasswordMutation.isLoading}
                        className="btn-primary flex items-center space-x-2"
                      >
                        {changePasswordMutation.isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                        <span>
                          {changePasswordMutation.isLoading ? 'Changing...' : 'Change Password'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Notification Preferences</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                      <div>
                        <h3 className="text-white font-medium">Email Notifications</h3>
                        <p className="text-slate-400 text-sm">Receive updates via email</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-500"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                      <div>
                        <h3 className="text-white font-medium">Property Alerts</h3>
                        <p className="text-slate-400 text-sm">Get notified about new properties</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-500"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                      <div>
                        <h3 className="text-white font-medium">System Updates</h3>
                        <p className="text-slate-400 text-sm">Receive system maintenance notifications</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-500"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Favorites Tab */}
              {activeTab === 'favorites' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">My Favorite Properties</h2>
                  
                  {favoritesError ? (
                    <div className="text-center py-12">
                      <p className="text-red-400 text-lg mb-2">Error loading favorites</p>
                      <p className="text-slate-400 text-sm mb-6">
                        {favoritesError.response?.data?.message || favoritesError.message || 'Please try again later'}
                      </p>
                      <button
                        onClick={() => queryClient.invalidateQueries(['favorites'])}
                        className="btn-primary"
                      >
                        Retry
                      </button>
                    </div>
                  ) : favoritesLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
                    </div>
                  ) : favorites.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400 text-lg mb-2">No favorite properties yet</p>
                      <p className="text-slate-500 text-sm mb-6">
                        Start exploring properties and add them to your favorites!
                      </p>
                      <button
                        onClick={() => navigate('/listings')}
                        className="btn-primary"
                      >
                        Browse Properties
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {favorites.map((favorite) => {
                        const property = favorite.property
                        if (!property) return null

                        const mainImage = property.images?.[0] 
                          ? getImageUrl(property.images[0]) 
                          : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'

                        return (
                          <div key={favorite._id} className="card overflow-hidden group hover:shadow-2xl transition-all duration-300">
                            {/* Image */}
                            <div className="relative h-48 overflow-hidden">
                              <img
                                src={mainImage}
                                alt={property.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
                                }}
                              />
                              <div className="absolute top-2 right-2 flex gap-2">
                                {property.featured && (
                                  <span className="badge bg-accent-500 text-black">Featured</span>
                                )}
                                <span className={`badge ${getStatusColor(property.status)}`}>
                                  {property.status}
                                </span>
                              </div>
                              <button
                                onClick={() => handleRemoveFavorite(property._id)}
                                disabled={removeFavoriteMutation.isLoading}
                                className="absolute top-2 left-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                                title="Remove from favorites"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                              <h3 
                                className="text-lg font-semibold text-white mb-2 line-clamp-1 cursor-pointer hover:text-accent-500 transition-colors"
                                onClick={() => navigate(`/property/${property._id}`)}
                              >
                                {property.title}
                              </h3>
                              
                              <div className="flex items-center text-slate-400 text-sm mb-3">
                                <MapPin className="w-4 h-4 mr-1" />
                                <span className="line-clamp-1">{property.locationText}</span>
                              </div>

                              <div className="flex items-center justify-between mb-3">
                                <div className="text-2xl font-bold text-accent-500">
                                  {formatCurrency(property.priceLKR)}
                                </div>
                                <div className="flex items-center text-slate-400 text-sm">
                                  <Eye className="w-4 h-4 mr-1" />
                                  <span>{property.views || 0}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-sm text-slate-400">
                                <div className="flex items-center">
                                  <Square className="w-4 h-4 mr-1" />
                                  <span>{formatSize(property.sizeValue, property.sizeUnit)}</span>
                                </div>
                                <span className="badge bg-slate-700 text-slate-300">
                                  {formatPropertyType(property.type)}
                                </span>
                              </div>

                              <button
                                onClick={() => navigate(`/property/${property._id}`)}
                                className="btn-outline w-full mt-4"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Privacy Settings</h2>
                  
                  <div className="space-y-6">
                    <div className="p-6 bg-slate-800 rounded-lg">
                      <h3 className="text-white font-semibold mb-2">Data Collection</h3>
                      <p className="text-slate-400 text-sm mb-4">
                        We collect and process your data to provide our services. 
                        You can control how your data is used.
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Allow data collection for analytics</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-500"></div>
                        </label>
                      </div>
                    </div>

                    <div className="p-6 bg-slate-800 rounded-lg">
                      <h3 className="text-white font-semibold mb-2">Account Deletion</h3>
                      <p className="text-slate-400 text-sm mb-4">
                        Permanently delete your account and all associated data. 
                        This action cannot be undone.
                      </p>
                      <button className="btn-outline text-red-400 border-red-400 hover:bg-red-400/10">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings







