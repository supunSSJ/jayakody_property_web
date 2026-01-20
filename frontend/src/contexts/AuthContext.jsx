import { createContext, useContext, useReducer, useEffect } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext()

// Get initial state from localStorage if available
const getInitialState = () => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null
  
  return {
    user: user,
    token: token,
    isAuthenticated: !!(token && user),
    loading: true,
    error: null
  }
}

const initialState = getInitialState()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        loading: true,
        error: null
      }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null
      }
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Set up axios interceptor for token
  useEffect(() => {
    if (state.token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
      localStorage.setItem('token', state.token)
    } else {
      delete api.defaults.headers.common['Authorization']
      localStorage.removeItem('token')
    }
  }, [state.token])

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      if (state.token) {
        try {
          const response = await api.get('/auth/me')
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: response.data.user,
              token: state.token
            }
          })
        } catch (error) {
          dispatch({ type: 'LOGOUT' })
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }

    checkAuth()
  }, [])

  const login = async (email, password) => {
    dispatch({ type: 'LOGIN_START' })
    
    try {
      const response = await api.post('/auth/login', { email, password })
      
      // Store user data and token in localStorage immediately
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user))
      }
      if (response.data.token) {
        localStorage.setItem('token', response.data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
      }
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: response.data
      })
      return { success: true, user: response.data.user, token: response.data.token }
    } catch (error) {
      console.error('Login API error:', error)
      
      let message = 'Login failed'
      
      if (error.response) {
        // Server responded with error
        message = error.response.data?.message || error.response.statusText || message
      } else if (error.request) {
        // Request made but no response - network error
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
        message = `Cannot connect to server at ${apiUrl}. Please check if the backend server is running.`
      } else if (error.message) {
        // Error in request setup
        if (error.message.includes('timeout')) {
          message = 'Request timeout. Please check your connection and try again.'
        } else if (error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
          const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
          message = `Network error: Cannot connect to ${apiUrl}. Please make sure the backend server is running.`
        } else {
          message = error.message
        }
      }
      
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: message
      })
      return { success: false, error: message }
    }
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    dispatch({ type: 'LOGOUT' })
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const value = {
    ...state,
    login,
    logout,
    clearError
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}







