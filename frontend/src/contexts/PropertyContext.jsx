import { createContext, useContext, useReducer } from 'react'

const PropertyContext = createContext()

const initialState = {
  filters: {
    q: '',
    type: '',
    status: '',
    district: '',
    province: '',
    minPrice: '',
    maxPrice: '',
    minSize: '',
    maxSize: '',
    featured: false
  },
  sort: 'newest',
  view: 'grid', // grid or list
  currentPage: 1,
  itemsPerPage: 12
}

const propertyReducer = (state, action) => {
  switch (action.type) {
    case 'SET_FILTER':
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.key]: action.payload.value
        },
        currentPage: 1 // Reset to first page when filters change
      }
    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: initialState.filters,
        currentPage: 1
      }
    case 'SET_SORT':
      return {
        ...state,
        sort: action.payload,
        currentPage: 1
      }
    case 'SET_VIEW':
      return {
        ...state,
        view: action.payload
      }
    case 'SET_PAGE':
      return {
        ...state,
        currentPage: action.payload
      }
    case 'SET_ITEMS_PER_PAGE':
      return {
        ...state,
        itemsPerPage: action.payload,
        currentPage: 1
      }
    case 'RESET_PAGINATION':
      return {
        ...state,
        currentPage: 1
      }
    default:
      return state
  }
}

export const PropertyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(propertyReducer, initialState)

  const setFilter = (key, value) => {
    dispatch({ type: 'SET_FILTER', payload: { key, value } })
  }

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' })
  }

  const setSort = (sort) => {
    dispatch({ type: 'SET_SORT', payload: sort })
  }

  const setView = (view) => {
    dispatch({ type: 'SET_VIEW', payload: view })
  }

  const setPage = (page) => {
    dispatch({ type: 'SET_PAGE', payload: page })
  }

  const setItemsPerPage = (itemsPerPage) => {
    dispatch({ type: 'SET_ITEMS_PER_PAGE', payload: itemsPerPage })
  }

  const resetPagination = () => {
    dispatch({ type: 'RESET_PAGINATION' })
  }

  const value = {
    ...state,
    setFilter,
    clearFilters,
    setSort,
    setView,
    setPage,
    setItemsPerPage,
    resetPagination
  }

  return (
    <PropertyContext.Provider value={value}>
      {children}
    </PropertyContext.Provider>
  )
}

export const useProperty = () => {
  const context = useContext(PropertyContext)
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider')
  }
  return context
}







